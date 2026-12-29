/**
 * 100% Real-Time Dynamic XML Sitemap Index & Child Sitemaps Endpoint
 * (Jasman Automotriz + Jasman TIRES + Jasman Flotillas)
 *
 * Zero-cache ("no-store") architecture matching Hagash & Arxem so every
 * addition, edit, or removal in Supabase or Wix CMS reflects immediately:
 *  - /sitemap.xml                    -> <sitemapindex> pointing to all active child sitemaps
 *  - /sitemap-paginas.xml            -> Core pages + live Wix CMS policies & job vacancies
 *  - /sitemap-servicios.xml          -> All /servicios/:slug workshop services & packages
 *  - /sitemap-servicios-dinamicos.xml-> Live Supabase "JAMAN SEO" (/servicios/:slug)
 *  - /sitemap-servicios-por-zona.xml -> Supabase locations × services and packages
 *  - /sitemap-llantas-dinamicas.xml  -> Live Supabase "JASMAN TIRES SEO" (/llantas/catalogo/:slug)
 *  - /sitemap-flotillas-dinamicas.xml-> Live Supabase "JASMAN FLOTILLAS" (/flotillas/:slug)
 *  - /sitemap-sucursales.xml         -> Live Wix CMS "Sucursales" merged with branch routes
 *  - /sitemap-sucursal-servicios.xml -> Live merged branches × all workshop services
 *  - /sitemap-promocion.xml          -> Active promo routes + live Wix CMS "Landingdepromociones"
 *  - /sitemap-tienda-categorias.xml  -> Store categories + live catalog brands & tire measures
 *  - /sitemap-productos.xml          -> Live visible Wix Stores "Stores/Products" (/llantas/producto/:slug)
 */

import { Buffer } from 'node:buffer';
import { gzipSync } from 'node:zlib';
import { createClient, OAuthStrategy } from '@wix/sdk';
import { items } from '@wix/data';
import { servicios, paquetes } from '../src/data/serviciosData.js';
import { sucursales as staticSucursales } from '../src/data/sucursalesData.js';
import { vacantes as staticVacantes } from '../src/data/vacantesData.js';
import { fetchAllDynamicSitemapSlugs } from '../src/services/dynamicSeoService.js';

const WIX_CLIENT_ID = '5aabc542-16cf-44de-bedf-d8eb7ad08c46';
const DEFAULT_ORIGIN = 'https://www.jasman.com.mx';

const BASE_CHILD_SITEMAPS = [
  '/sitemap-paginas.xml',
  '/sitemap-servicios.xml',
  '/sitemap-sucursales.xml',
  '/sitemap-sucursal-servicios.xml',
  '/sitemap-promocion.xml',
  '/sitemap-tienda-categorias.xml',
  '/sitemap-productos.xml',
];

const STATIC_TALLER_PATHS = [
  { path: '/', changefreq: 'weekly', priority: '1.0' },
  { path: '/nosotros', changefreq: 'monthly', priority: '0.8' },
  { path: '/servicios', changefreq: 'weekly', priority: '0.9' },
  { path: '/sucursales', changefreq: 'weekly', priority: '0.9' },
  { path: '/flotillas', changefreq: 'weekly', priority: '0.9' },
  { path: '/contacto', changefreq: 'monthly', priority: '0.7' },
  { path: '/bolsa-de-trabajo', changefreq: 'weekly', priority: '0.7' },
  { path: '/proveedores', changefreq: 'monthly', priority: '0.6' },
  { path: '/linktree', changefreq: 'weekly', priority: '0.7' },
  { path: '/aviso-de-privacidad', changefreq: 'monthly', priority: '0.5' },
  { path: '/terminos-y-condiciones', changefreq: 'monthly', priority: '0.5' },
  { path: '/politica-de-reembolso', changefreq: 'monthly', priority: '0.5' },
  { path: '/politica-de-envios', changefreq: 'monthly', priority: '0.5' },
];

const STATIC_PROMO_PATHS = [
  { path: '/alineacion-y-balanceo', changefreq: 'weekly', priority: '0.9' },
  { path: '/alineacion-y-balanceo-promocion-cdmx-octubre', changefreq: 'weekly', priority: '0.8' },
];

const TIENDA_CORE_PATHS = [
  { path: '/llantas', changefreq: 'daily', priority: '1.0' },
  { path: '/llantas/catalogo', changefreq: 'daily', priority: '0.9' },
];

const TIENDA_BRANDS = [
  'Michelin',
  'BFGoodrich',
  'Goodyear',
  'Kelly',
  'Hankook',
  'Laufenn',
  'Pirelli',
  'Firestone',
  'Bridgestone',
  'Euzkadi',
  'Continental',
  'General Tire',
  'Barum',
];

const TIENDA_CAR_MODELS = [
  'Versa',
  'Aveo',
  'March',
  'Jetta',
  'Sentra',
  'Corolla',
  'Civic',
  'Mazda 3',
  'GTI / Cupra',
  'Mustang',
  'CR-V',
  'RAV4',
  'Tiguan',
  'Tahoe',
];

const TIENDA_VEHICLE_TYPES = [
  'Auto',
  'Deportivo',
  'Camioneta',
  'SUV',
  'Light Truck',
  'Van',
  'Comercial Ligero',
];

const TIENDA_MEASURES = [
  '205/55R16',
  '185/65R15',
  '195/65R15',
  '175/70R14',
  '185/60R15',
  '235/75R15',
  '215/55R17',
  '245/75R17',
  '215/45R17',
  '225/45R17',
  '195/60R15',
  '285/45R21',
];

function escapeXml(str = '') {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function slugifySegment(text = '') {
  return String(text || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function normalizePromoSlug(raw = '') {
  let decoded = String(raw || '');
  try {
    decoded = decodeURIComponent(decoded);
  } catch {
    // ignore malformed URI sequences
  }
  return decoded
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/^https?:\/\/[^/]+/i, '')
    .replace(/^\/?(?:promociones|promocion|llantas)\//i, '')
    .replace(/^\/+|\/+$/g, '')
    .replace(/[\s_]+/g, '-');
}

function buildProductSlug(skuOrId, cleanTitle) {
  const skuSlug = slugifySegment(skuOrId);
  const titleSlug = slugifySegment(cleanTitle);
  if (skuSlug && titleSlug) {
    return titleSlug.startsWith(`${skuSlug}-`) ? titleSlug : `${skuSlug}-${titleSlug}`;
  }
  return skuSlug || titleSlug || String(skuOrId || '');
}

function toIsoDate(raw, fallback) {
  if (!raw) return fallback;
  const val = typeof raw === 'object' && raw.$date ? raw.$date : raw;
  const d = new Date(val);
  return Number.isNaN(d.getTime()) ? fallback : d.toISOString().split('T')[0];
}

function resolveOrigin(req) {
  const host = String(
    req.headers?.['x-forwarded-host'] || req.headers?.host || ''
  )
    .split(',')[0]
    .trim();
  if (!host || /^(localhost|127\.0\.0\.1)(:\d+)?$/i.test(host)) {
    return DEFAULT_ORIGIN;
  }
  const proto = String(req.headers?.['x-forwarded-proto'] || 'https')
    .split(',')[0]
    .trim();
  return `${proto}://${host}`;
}

function getWixClient() {
  return createClient({
    modules: { items },
    auth: OAuthStrategy({ clientId: WIX_CLIENT_ID }),
  });
}

async function fetchWixCollectionAll(collectionId, limitPerPage = 100, maxPages = 20) {
  try {
    const client = getWixClient();
    const allItems = [];
    let res = await client.items.query(collectionId).limit(limitPerPage).find();
    if (res?.items?.length) allItems.push(...res.items);
    let safety = 0;
    while (typeof res?.hasNext === 'function' && res.hasNext() && safety < maxPages) {
      safety += 1;
      res = await res.next();
      if (res?.items?.length) allItems.push(...res.items);
      else break;
    }
    return allItems;
  } catch {
    return [];
  }
}

async function fetchMergedLiveBranches(todayIso) {
  const branchesById = new Map();
  for (const b of staticSucursales || []) {
    if (!b?.id) continue;
    branchesById.set(b.id, { id: b.id, lastmod: todayIso });
  }

  const wixBranches = await fetchWixCollectionAll('Sucursales', 100, 4);
  for (const row of wixBranches) {
    const data = row?.data && typeof row.data === 'object' ? row.data : row;
    if (!data || data.activo === false || data.visible === false) continue;
    const rawBranchSlug =
      data.slug ||
      data.id ||
      String(data.title || data.nombre || '').replace(
        /^jasman\s+automotriz\s*-?\s*(?:suc\.?)?\s*/i,
        ''
      );
    const id = slugifySegment(rawBranchSlug);
    if (!id) continue;
    const lastmod = toIsoDate(data._updatedDate || data._createdDate, todayIso);
    branchesById.set(id, { id, lastmod });
  }

  return [...branchesById.values()];
}

function renderUrlsetXml(entries) {
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...entries.map(
      (u) =>
        `  <url>\n    <loc>${escapeXml(u.loc)}</loc>\n    <lastmod>${escapeXml(u.lastmod)}</lastmod>\n    <changefreq>${u.changefreq}</changefreq>\n    <priority>${u.priority}</priority>\n  </url>`
    ),
    '</urlset>',
  ].join('\n');
}

// Keep each response small even before gzip. Split only between locations so
// every service for a given location is always in the same XML file.
const SERVICE_SLUGS = [...new Set([...servicios, ...paquetes].map((s) => s.slug).filter(Boolean))];
const ZONES_PER_FILE = Math.max(1, Math.floor(10000 / SERVICE_SLUGS.length));

async function getServiceZones(limit, start) {
  const slugs = await fetchAllDynamicSitemapSlugs('servicios', limit, start);
  return [...new Set(slugs.filter((slug) => slug && !slug.includes('/')))];
}

function renderDynamicSupabaseUrlsetXml(origin, prefixPath, slugs, todayIso, children = null) {
  const seen = new Set();
  const suffixes = children ? children.map((slug) => `/${encodeURIComponent(slug)}`) : [''];
  const parts = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ];
  for (const rawSlug of slugs) {
    const slug = String(rawSlug || '').trim();
    if (!slug || seen.has(slug)) continue;
    seen.add(slug);
    const base = `${origin}${prefixPath}/${encodeURIComponent(slug)}`;
    for (const suffix of suffixes) {
      parts.push(`  <url><loc>${escapeXml(base + suffix)}</loc><lastmod>${todayIso}</lastmod></url>`);
    }
  }
  parts.push('</urlset>');
  return parts.join('\n');
}

function renderSitemapIndexXml(origin, todayIso, sitemapPaths) {
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...sitemapPaths.map(
      (path) =>
        `  <sitemap>\n    <loc>${escapeXml(`${origin}${path}`)}</loc>\n    <lastmod>${escapeXml(todayIso)}</lastmod>\n  </sitemap>`
    ),
    '</sitemapindex>',
  ].join('\n');
}

const SITEMAP_BUILDERS = {
  paginas: async ({ origin, todayIso }) => {
    const byPath = new Map();
    const put = (
      locPath,
      { changefreq = 'weekly', priority = '0.7', lastmod = todayIso } = {}
    ) => {
      byPath.set(locPath, {
        loc: `${origin}${locPath}`,
        lastmod,
        changefreq,
        priority,
      });
    };

    for (const item of STATIC_TALLER_PATHS) {
      put(item.path, item);
    }

    const [cmsPolicies, cmsPriv, cmsRef, cmsShip, cmsVacantes] = await Promise.all([
      fetchWixCollectionAll('politicas', 50, 2),
      fetchWixCollectionAll('Avisodeprivacidad', 20, 1),
      fetchWixCollectionAll('Devoluciones', 20, 1),
      fetchWixCollectionAll('Politicadeenvios', 20, 1),
      fetchWixCollectionAll('Vacantes', 50, 2),
    ]);

    const corePolicyRouteBySlug = new Map([
      ['aviso-de-privacidad', '/aviso-de-privacidad'],
      ['politica-de-privacidad', '/aviso-de-privacidad'],
      ['privacidad', '/aviso-de-privacidad'],
      ['terminos-y-condiciones', '/terminos-y-condiciones'],
      ['terminos', '/terminos-y-condiciones'],
      ['politica-de-reembolso', '/politica-de-reembolso'],
      ['politica-de-reembolsos', '/politica-de-reembolso'],
      ['politica-de-devoluciones', '/politica-de-reembolso'],
      ['devoluciones', '/politica-de-reembolso'],
      ['politica-de-envios', '/politica-de-envios'],
      ['politica-de-envio', '/politica-de-envios'],
      ['envios', '/politica-de-envios'],
    ]);

    const applyPolicyRows = (rows, forcedRoute = '') => {
      for (const row of rows) {
        const data = row?.data && typeof row.data === 'object' ? row.data : row;
        if (!data || data.activo === false || data.visible === false) continue;
        const slug = slugifySegment(data.slug || data.title || '');
        const locPath =
          forcedRoute ||
          (slug ? corePolicyRouteBySlug.get(slug) || `/politicas/${slug}` : '');
        if (!locPath) continue;
        put(locPath, {
          changefreq: 'monthly',
          priority: '0.5',
          lastmod: toIsoDate(data._updatedDate || data._createdDate, todayIso),
        });
      }
    };

    applyPolicyRows(cmsPolicies);
    applyPolicyRows(cmsPriv, '/aviso-de-privacidad');
    applyPolicyRows(cmsRef, '/politica-de-reembolso');
    applyPolicyRows(cmsShip, '/politica-de-envios');

    // Job vacancies (/bolsa-de-trabajo/:id) merged with live Wix CMS `Vacantes`
    for (const v of staticVacantes || []) {
      const vacId = slugifySegment(v?.id || '');
      if (!vacId) continue;
      put(`/bolsa-de-trabajo/${encodeURIComponent(vacId)}`, {
        changefreq: 'weekly',
        priority: '0.6',
      });
    }
    for (const row of cmsVacantes) {
      const data = row?.data && typeof row.data === 'object' ? row.data : row;
      if (!data || data.activo === false || data.visible === false) continue;
      const vacId = slugifySegment(data.slug || data.id || data._id || '');
      if (!vacId) continue;
      put(`/bolsa-de-trabajo/${encodeURIComponent(vacId)}`, {
        changefreq: 'weekly',
        priority: '0.6',
        lastmod: toIsoDate(data._updatedDate || data._createdDate, todayIso),
      });
    }

    return renderUrlsetXml([...byPath.values()]);
  },

  servicios: async ({ origin, todayIso }) => {
    const entries = [];
    for (const srv of [...(servicios || []), ...(paquetes || [])]) {
      if (!srv?.slug) continue;
      entries.push({
        loc: `${origin}/servicios/${encodeURIComponent(srv.slug)}`,
        lastmod: todayIso,
        changefreq: 'monthly',
        priority: '0.7',
      });
    }
    return renderUrlsetXml(entries);
  },

  sucursales: async ({ origin, todayIso }) => {
    const liveBranches = await fetchMergedLiveBranches(todayIso);
    const entries = liveBranches.map((branch) => ({
      loc: `${origin}/sucursales/${encodeURIComponent(branch.id)}`,
      lastmod: branch.lastmod,
      changefreq: 'weekly',
      priority: '0.7',
    }));
    return renderUrlsetXml(entries);
  },

  'sucursal-servicios': async ({ origin, todayIso }) => {
    const liveBranches = await fetchMergedLiveBranches(todayIso);
    const allServices = [...(servicios || []), ...(paquetes || [])];
    const entries = [];
    for (const branch of liveBranches) {
      const branchSeg = encodeURIComponent(branch.id);
      for (const srv of allServices) {
        if (!srv?.slug) continue;
        entries.push({
          loc: `${origin}/sucursales/${branchSeg}/${encodeURIComponent(srv.slug)}`,
          lastmod: branch.lastmod,
          changefreq: 'monthly',
          priority: '0.6',
        });
      }
    }
    return renderUrlsetXml(entries);
  },

  promocion: async ({ origin, todayIso }) => {
    const byPath = new Map();
    for (const item of STATIC_PROMO_PATHS) {
      byPath.set(item.path, {
        loc: `${origin}${item.path}`,
        lastmod: todayIso,
        changefreq: item.changefreq,
        priority: item.priority,
      });
    }

    const cmsPromos = await fetchWixCollectionAll('Landingdepromociones', 50, 4);
    const todayMexico = (() => {
      try {
        return new Intl.DateTimeFormat('en-CA', {
          timeZone: 'America/Mexico_City',
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
        }).format(new Date());
      } catch {
        return todayIso;
      }
    })();

    for (const p of cmsPromos) {
      const slug = normalizePromoSlug(p?.slug || p?.title || '');
      if (!slug || slug === 'promociones') continue;

      const startRaw =
        typeof p?.fechaDeInicio === 'object' ? p?.fechaDeInicio?.$date : p?.fechaDeInicio;
      const endRaw = typeof p?.fechaFinal === 'object' ? p?.fechaFinal?.$date : p?.fechaFinal;
      const startDate = String(startRaw || '').trim().match(/^(\d{4}-\d{2}-\d{2})/)?.[1] || '';
      const endDate = String(endRaw || '').trim().match(/^(\d{4}-\d{2}-\d{2})/)?.[1] || '';
      if (startDate && todayMexico < startDate) continue;
      if (endDate && todayMexico > endDate) continue;

      const promoPath = `/${encodeURIComponent(slug)}`;
      const lastmod = toIsoDate(p?._updatedDate || p?.lastUpdated, todayIso);
      const existing = byPath.get(promoPath);
      byPath.set(promoPath, {
        loc: `${origin}${promoPath}`,
        lastmod,
        changefreq: existing?.changefreq || 'weekly',
        priority: existing?.priority || '0.9',
      });
    }

    return renderUrlsetXml([...byPath.values()]);
  },

  'tienda-categorias': async ({ origin, todayIso }) => {
    const byLoc = new Map();
    const push = (locPath, { changefreq = 'weekly', priority = '0.8' } = {}) => {
      const loc = `${origin}${locPath}`;
      if (!byLoc.has(loc)) {
        byLoc.set(loc, { loc, lastmod: todayIso, changefreq, priority });
      }
    };

    for (const item of TIENDA_CORE_PATHS) {
      push(item.path, item);
    }

    // Merge static brands & measures with live Wix Stores catalog brands & measures
    const brandMap = new Map(TIENDA_BRANDS.map((b) => [b.toLowerCase(), b]));
    const measureSet = new Set(TIENDA_MEASURES.map((m) => m.toUpperCase()));

    const wixItems = await fetchWixCollectionAll('Stores/Products', 100, 20);
    for (const p of wixItems) {
      if (!p || p.visible === false) continue;
      const liveBrand = String(p.brand || '').trim();
      if (liveBrand && !brandMap.has(liveBrand.toLowerCase())) {
        brandMap.set(liveBrand.toLowerCase(), liveBrand);
      }
      const titleMatch = String(p.name || '').match(/\b(\d{3}\/\d{2})\s*R\s*(\d{2}(?:\.\d)?)\b/i);
      if (titleMatch) {
        measureSet.add(`${titleMatch[1]}R${titleMatch[2]}`.toUpperCase());
      }
    }

    for (const brand of brandMap.values()) {
      push(`/llantas/catalogo?brand=${encodeURIComponent(brand)}`, {
        changefreq: 'daily',
        priority: '0.8',
      });
    }
    for (const model of TIENDA_CAR_MODELS) {
      push(`/llantas/catalogo?carModel=${encodeURIComponent(model)}`, {
        changefreq: 'weekly',
        priority: '0.8',
      });
    }
    for (const vehicle of TIENDA_VEHICLE_TYPES) {
      push(`/llantas/catalogo?vehicle=${encodeURIComponent(vehicle)}`, {
        changefreq: 'weekly',
        priority: '0.8',
      });
    }
    for (const measure of measureSet) {
      push(`/llantas/catalogo?measure=${encodeURIComponent(measure)}`, {
        changefreq: 'weekly',
        priority: '0.8',
      });
    }
    return renderUrlsetXml([...byLoc.values()]);
  },

  productos: async ({ origin, todayIso }) => {
    const entries = [];
    const wixItems = await fetchWixCollectionAll('Stores/Products', 100, 20);
    const seenSlugs = new Set();

    for (const p of wixItems) {
      if (!p || !p._id || !p.name || p.visible === false) continue;
      const sku = String(p.sku || p._id || '').trim();
      const cleanTitle = String(p.name || '')
        .replace(/^copia de\s+/i, '')
        .replace(/^Paquete de 2 Llantas\s+/i, 'Llanta ')
        .trim();
      const slug = buildProductSlug(sku, cleanTitle);
      if (!slug || seenSlugs.has(slug)) continue;
      seenSlugs.add(slug);

      entries.push({
        loc: `${origin}/llantas/producto/${encodeURIComponent(slug)}`,
        lastmod: toIsoDate(p._updatedDate || p.lastUpdated, todayIso),
        changefreq: 'daily',
        priority: '0.7',
      });
    }

    return renderUrlsetXml(entries);
  },

  'servicios-dinamicos': async ({ origin, todayIso }) => {
    const slugs = await fetchAllDynamicSitemapSlugs('servicios', 50000);
    return renderDynamicSupabaseUrlsetXml(origin, '/servicios', slugs, todayIso);
  },

  'servicios-por-zona': async ({ origin, todayIso, page = '1' }) => {
    if (!/^[1-9]\d*$/.test(String(page))) return null;
    const start = (Number(page) - 1) * ZONES_PER_FILE;
    if (start >= 50000) return null;
    const zones = await getServiceZones(ZONES_PER_FILE, start);
    if (!zones.length) return null;
    return renderDynamicSupabaseUrlsetXml(
      origin, '/servicios', zones, todayIso, SERVICE_SLUGS
    );
  },

  'llantas-dinamicas': async ({ origin, todayIso }) => {
    const slugs = await fetchAllDynamicSitemapSlugs('tires', 50000);
    return renderDynamicSupabaseUrlsetXml(origin, '/llantas/catalogo', slugs, todayIso);
  },

  'flotillas-dinamicas': async ({ origin, todayIso }) => {
    const slugs = await fetchAllDynamicSitemapSlugs('flotillas', 50000);
    return renderDynamicSupabaseUrlsetXml(origin, '/flotillas', slugs, todayIso);
  },
};

export default async function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    return res.status(405).end();
  }

  const origin = resolveOrigin(req);
  const todayIso = new Date().toISOString().split('T')[0];
  const rawType = Array.isArray(req.query?.type) ? req.query.type[0] : req.query?.type;
  const sitemapType = String(rawType || '').trim().toLowerCase();

  let xml;
  if (!sitemapType || sitemapType === 'index') {
    const [serviceZones, tiresSample, flotillasSample] = await Promise.all([
      getServiceZones().catch(() => []),
      fetchAllDynamicSitemapSlugs('tires', 1).catch(() => []),
      fetchAllDynamicSitemapSlugs('flotillas', 1).catch(() => []),
    ]);

    const dynamicPaths = [];
    if (serviceZones.length > 0) {
      dynamicPaths.push('/sitemap-servicios-dinamicos.xml');
      const files = Math.ceil(serviceZones.length / ZONES_PER_FILE);
      for (let page = 1; page <= files; page++) {
        const suffix = page === 1 ? '' : `-${page}`;
        dynamicPaths.push(`/sitemap-servicios-por-zona${suffix}.xml`);
      }
    }
    if (Array.isArray(tiresSample) && tiresSample.length > 0) {
      dynamicPaths.push('/sitemap-llantas-dinamicas.xml');
    }
    if (Array.isArray(flotillasSample) && flotillasSample.length > 0) {
      dynamicPaths.push('/sitemap-flotillas-dinamicas.xml');
    }

    const orderedPaths = [
      BASE_CHILD_SITEMAPS[0], // /sitemap-paginas.xml
      BASE_CHILD_SITEMAPS[1], // /sitemap-servicios.xml
      ...dynamicPaths,
      ...BASE_CHILD_SITEMAPS.slice(2),
    ];
    xml = renderSitemapIndexXml(origin, todayIso, orderedPaths);
  } else if (Object.hasOwn(SITEMAP_BUILDERS, sitemapType)) {
    xml = await SITEMAP_BUILDERS[sitemapType]({ origin, todayIso, page: req.query?.page });
    if (xml === null) return res.status(404).json({ error: 'Unknown sitemap page' });
  } else {
    return res.status(404).json({ error: 'Unknown sitemap type' });
  }

  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  res.setHeader(
    'Cache-Control',
    'no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0, s-maxage=0'
  );
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
  res.setHeader('Vary', 'Accept-Encoding');
  if (req.method === 'HEAD') return res.status(200).end();

  const acceptEncoding = String(req.headers?.['accept-encoding'] || '');
  if (/\bgzip\b/i.test(acceptEncoding) && xml.length > 32768) {
    res.setHeader('Content-Encoding', 'gzip');
    return res.status(200).send(gzipSync(Buffer.from(xml, 'utf8')));
  }

  return res.status(200).send(xml);
}
