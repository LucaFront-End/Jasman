/**
 * Post-build static HTML prerender script for Jasman Automotriz + Jasman TIRES.
 * Generates dist/<route>/index.html for all indexable static, branch, service,
 * branch-service, job vacancy, legal policy, and Wix Store product routes so
 * Vercel's CDN serves route-specific <title>, <meta name="description">,
 * <link rel="canonical">, Open Graph, and JSON-LD directly from disk.
 *
 * Intentionally excludes query-parameterized catalog views (/llantas/catalogo)
 * and promotional CMS landings (/promociones/*, /alineacion-y-balanceo*) so
 * Vercel routes them through /api/promo-page for live query & CMS resolution.
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import { createClient, OAuthStrategy } from '@wix/sdk';
import { items } from '@wix/data';

import { servicios, paquetes } from '../src/data/serviciosData.js';
import { sucursales as staticSucursales } from '../src/data/sucursalesData.js';
import { vacantes as staticVacantes } from '../src/data/vacantesData.js';
import {
  LEGAL_POLICIES_CONFIG,
  DEDICATED_POLICY_COLLECTIONS,
} from '../src/data/legalPoliciesData.js';
import {
  CANONICAL_ORIGIN,
  DEFAULT_OG_IMAGE,
  DEFAULT_STORE_OG_IMAGE,
  TALLER_ROUTE_SEO,
  buildProductSeoMeta,
  resolveSeoForLocation,
} from '../src/data/seoMetadata.js';
import {
  buildBranchJsonLd,
  buildOrganizationJsonLd,
  buildProductJsonLd,
  buildServiceJsonLd,
  injectSeoIntoHtml,
} from '../src/data/seoHtmlInjector.js';

const WIX_CLIENT_ID = '5aabc542-16cf-44de-bedf-d8eb7ad08c46';
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');

function slugifySegment(text = '') {
  return String(text || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function buildProductSlug(skuOrId, cleanTitle) {
  const skuSlug = slugifySegment(skuOrId);
  const titleSlug = slugifySegment(cleanTitle);
  if (skuSlug && titleSlug) {
    return titleSlug.startsWith(`${skuSlug}-`) ? titleSlug : `${skuSlug}-${titleSlug}`;
  }
  return skuSlug || titleSlug || String(skuOrId || '');
}

function formatWixImageUrl(wixUri, fallback = DEFAULT_STORE_OG_IMAGE) {
  if (!wixUri || typeof wixUri !== 'string') return fallback;
  if (wixUri.includes('missing-media')) return fallback;
  if (wixUri.startsWith('http://') || wixUri.startsWith('https://')) return wixUri;
  if (wixUri.startsWith('/')) return `${CANONICAL_ORIGIN}${wixUri}`;
  const match = wixUri.match(/wix:image:\/\/v1\/([^/]+)/);
  if (match && match[1]) return `https://static.wixstatic.com/media/${match[1]}`;
  return fallback;
}

async function fetchWixCollectionAll(collectionId, limitPerPage = 100, maxPages = 15, timeoutMs = 15000) {
  let timer;
  const timeoutPromise = new Promise((resolve) => {
    timer = setTimeout(() => resolve([]), timeoutMs);
  });

  const queryPromise = (async () => {
    try {
      const client = createClient({
        modules: { items },
        auth: OAuthStrategy({ clientId: WIX_CLIENT_ID }),
      });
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
  })();

  try {
    return await Promise.race([queryPromise, timeoutPromise]);
  } finally {
    clearTimeout(timer);
  }
}

async function writeRouteHtml(routePath, htmlContent) {
  const clean = String(routePath || '/').replace(/^\/+|\/+$/g, '');
  const targetFile = clean
    ? path.join(DIST_DIR, clean, 'index.html')
    : path.join(DIST_DIR, 'index.html');
  await fs.mkdir(path.dirname(targetFile), { recursive: true });
  await fs.writeFile(targetFile, htmlContent, 'utf8');
}

async function main() {
  const startedAt = Date.now();
  const templatePath = path.join(DIST_DIR, 'index.html');
  const templateHtml = await fs.readFile(templatePath, 'utf8');

  const [wixProducts, wixPolicies, wixSucursales, wixVacantes, ...dedicatedPolicyLists] =
    await Promise.all([
      fetchWixCollectionAll('Stores/Products', 100, 15, 18000),
      fetchWixCollectionAll('politicas', 50, 2, 10000),
      fetchWixCollectionAll('Sucursales', 100, 4, 10000),
      fetchWixCollectionAll('Vacantes', 50, 2, 10000),
      ...DEDICATED_POLICY_COLLECTIONS.map((spec) =>
        fetchWixCollectionAll(spec.collectionId, 20, 1, 10000)
      ),
    ]);

  const pagesToWrite = [];
  const queuedRoutes = new Set();

  const enqueue = (routePath, meta) => {
    const normalized = routePath === '/' ? '/' : `/${String(routePath).replace(/^\/+|\/+$/g, '')}`;
    if (queuedRoutes.has(normalized)) return;
    queuedRoutes.add(normalized);
    pagesToWrite.push({ routePath: normalized, html: injectSeoIntoHtml(templateHtml, meta) });
  };

  // 1. Live Wix `politicas` CMS lookup to keep core policies in sync with CMS edits
  const corePolicyKeyBySlug = new Map([
    ['aviso-de-privacidad', 'privacy'],
    ['politica-de-privacidad', 'privacy'],
    ['privacidad', 'privacy'],
    ['terminos-y-condiciones', 'terms'],
    ['terminos', 'terms'],
    ['politica-de-reembolso', 'refund'],
    ['politica-de-reembolsos', 'refund'],
    ['politica-de-devoluciones', 'refund'],
    ['politica-de-envios', 'shipping'],
    ['politica-de-envio', 'shipping'],
    ['envios', 'shipping'],
  ]);
  const livePolicyOverrides = new Map();
  const extraCmsPolicies = [];

  for (const row of wixPolicies) {
    const data = row?.data && typeof row.data === 'object' ? row.data : row;
    if (!data || data.activo === false || data.visible === false) continue;
    const slug = slugifySegment(data.slug || data.title || '');
    if (!slug) continue;
    const coreKey = corePolicyKeyBySlug.get(slug);
    if (coreKey && LEGAL_POLICIES_CONFIG[coreKey]) {
      const cfg = LEGAL_POLICIES_CONFIG[coreKey];
      livePolicyOverrides.set(cfg.path, {
        title: String(data.tituloSeo || data.metaTitle || '').trim() || cfg.metaTitle,
        description:
          String(data.metadescripcion || data.description || data.subtitulo || '').trim() ||
          cfg.metaDesc,
      });
    } else {
      extraCmsPolicies.push({
        slug,
        title: String(data.tituloSeo || data.metaTitle || data.title || slug).trim(),
        description:
          String(data.metadescripcion || data.description || data.subtitulo || '').trim() ||
          `Consulta ${data.title || slug} oficial de JASMAN Automotriz en México.`,
      });
    }
  }

  // Dedicated policy collections override unified `politicas` metadata when active
  DEDICATED_POLICY_COLLECTIONS.forEach((spec, idx) => {
    const rows = dedicatedPolicyLists[idx] || [];
    const active = rows
      .map((row) => (row?.data && typeof row.data === 'object' ? row.data : row))
      .filter((d) => d && d.activo !== false && d.visible !== false);
    if (!active.length) return;
    const d = active[0];
    const cfg = LEGAL_POLICIES_CONFIG[spec.key];
    if (!cfg) return;
    livePolicyOverrides.set(cfg.path, {
      title: String(d.tituloSeo || d.metaTitle || '').trim() || cfg.metaTitle,
      description:
        String(d.metadescripcion || d.description || d.subtitulo || '').trim() || cfg.metaDesc,
    });
  });

  // 2. Corporate pages, store landings, aliases & private noindex utility pages
  const staticPaths = [
    ...Object.keys(TALLER_ROUTE_SEO),
    '/llantas',
    '/llantas-negro',
    '/llantas-negro-suave',
    '/landing-tienda-preview',
    '/landing-tienda-wix',
    '/landing-tienda-preview-copia',
    '/landing-tienda-preview/copia',
    '/landing-tienda-copia',
    '/home-tienda-preview',
    '/landing-negro',
    '/landing-negro-suave',
    '/llantas/cuenta',
    '/landing-tienda-preview/cuenta',
    '/thank-you',
    '/llantas/thank-you',
    '/gracias',
    '/admin-meta',
    '/meta-pixel',
    '/configuracion-meta',
    '/politicas',
    '/legal',
  ];

  for (const pol of Object.values(LEGAL_POLICIES_CONFIG)) {
    staticPaths.push(pol.path, ...(pol.aliasPaths || []));
  }

  for (const p of staticPaths) {
    const seo = resolveSeoForLocation({ pathname: p });
    if (!seo) continue;
    const override = livePolicyOverrides.get(p);
    const meta = {
      ...seo,
      ...(override || {}),
      jsonLd:
        p === '/'
          ? buildOrganizationJsonLd(false)
          : p === '/llantas'
            ? buildOrganizationJsonLd(true)
            : null,
    };
    enqueue(p, meta);
  }

  for (const extraPol of extraCmsPolicies) {
    enqueue(`/politicas/${extraPol.slug}`, {
      title: `${extraPol.title} | JASMAN Automotriz`,
      description: extraPol.description,
      canonicalUrl: `${CANONICAL_ORIGIN}/politicas/${extraPol.slug}`,
      ogImage: DEFAULT_OG_IMAGE,
      robots: 'index, follow',
    });
  }

  // 3. Services (/servicios/:slug)
  const allServices = [...servicios, ...paquetes];
  for (const srv of allServices) {
    const route = `/servicios/${srv.slug}`;
    const seo = resolveSeoForLocation({ pathname: route });
    if (!seo) continue;
    enqueue(route, {
      ...seo,
      jsonLd: buildServiceJsonLd({
        title: srv.title,
        description: seo.description,
        slug: srv.slug,
      }),
    });
  }

  // 4. Branches (/sucursales/:slug) + Branch Services (/sucursales/:branchSlug/:serviceSlug)
  const branchesMap = new Map();
  for (const b of staticSucursales) {
    if (b?.id) branchesMap.set(b.id, b);
  }
  for (const row of wixSucursales) {
    const data = row?.data && typeof row.data === 'object' ? row.data : row;
    const rawBranchSlug =
      data?.slug ||
      data?.id ||
      String(data?.title || data?.nombre || '').replace(
        /^jasman\s+automotriz\s*-?\s*(?:suc\.?)?\s*/i,
        ''
      );
    const id = slugifySegment(rawBranchSlug);
    if (!id || branchesMap.has(id)) continue;
    branchesMap.set(id, {
      id,
      name:
        String(data.title || data.nombre || id)
          .replace(/^jasman\s+automotriz\s*-?\s*(?:suc\.?)?\s*/i, '')
          .trim() || id,
      city: data.ciudad || data.city || 'México',
      state: data.estado || data.state || '',
      address: data.direccion || data.address || '',
      phone: String(data.nmeroDeTelfono || data.telefono || data.phone || '').trim(),
      cp: data.cp || '',
    });
  }

  for (const branch of branchesMap.values()) {
    const branchRoute = `/sucursales/${branch.id}`;
    const branchSeo = resolveSeoForLocation({ pathname: branchRoute }) || {
      title: `Taller Mecánico Automotriz en ${branch.city} JASMAN Suc. ${branch.name} | Alineación y Balanceo, Cambio de Aceite`,
      description: `JASMAN ${branch.name}: taller mecánico automotriz en ${branch.city}. Servicio de alineación y balanceo, cambio de aceite y mantenimiento para tu auto. ¡Agenda tu visita!`,
      canonicalUrl: `${CANONICAL_ORIGIN}${branchRoute}`,
      ogImage: DEFAULT_OG_IMAGE,
      robots: 'index, follow',
    };
    enqueue(branchRoute, {
      ...branchSeo,
      jsonLd: buildBranchJsonLd(branch),
    });

    for (const srv of allServices) {
      const bsRoute = `/sucursales/${branch.id}/${srv.slug}`;
      const bsSeo = resolveSeoForLocation({ pathname: bsRoute }) || {
        title: `${srv.title} en Taller Mecánico Automotriz JASMAN Suc. ${branch.name} | ${branch.city}`,
        description: `${srv.description} Agenda ${srv.title} en Taller Mecánico Automotriz JASMAN Suc. ${branch.name} en ${branch.city}, ${branch.state}. Escaneo de 72 puntos y garantía.`,
        canonicalUrl: `${CANONICAL_ORIGIN}${bsRoute}`,
        ogImage: DEFAULT_OG_IMAGE,
        robots: 'index, follow',
      };
      enqueue(bsRoute, {
        ...bsSeo,
        jsonLd: buildServiceJsonLd({
          title: srv.title,
          description: bsSeo.description,
          slug: srv.slug,
          branch,
        }),
      });
    }
  }

  // 5. Vacancies (/bolsa-de-trabajo/:id)
  const vacanciesMap = new Map();
  for (const v of staticVacantes) {
    if (v?.id) vacanciesMap.set(v.id, v);
  }
  for (const row of wixVacantes) {
    const data = row?.data && typeof row.data === 'object' ? row.data : row;
    const id = slugifySegment(data?.slug || data?.id || data?._id || '');
    if (!id || vacanciesMap.has(id)) continue;
    vacanciesMap.set(id, {
      id,
      title: data.title || data.puesto || 'Vacante Automotriz',
      city: data.city || data.ciudad || 'México',
      description: data.description || data.descripcion || '',
    });
  }
  for (const vac of vacanciesMap.values()) {
    const vacRoute = `/bolsa-de-trabajo/${vac.id}`;
    const seo = resolveSeoForLocation({ pathname: vacRoute }) || {
      title: `Vacante ${vac.title} en ${vac.city} | Bolsa de Trabajo JASMAN`,
      description: `${vac.description} Postúlate a la vacante de ${vac.title} (${vac.city}) en JASMAN Automotriz.`.trim(),
      canonicalUrl: `${CANONICAL_ORIGIN}${vacRoute}`,
      ogImage: DEFAULT_OG_IMAGE,
      robots: 'index, follow',
    };
    enqueue(vacRoute, seo);
  }

  // 6. Live Wix Stores Tire Products (/llantas/producto/:slug)
  const seenProductSlugs = new Set();
  for (const p of wixProducts) {
    if (!p || !p._id || !p.name || p.visible === false) continue;
    const sku = String(p.sku || p._id || '').trim();
    const cleanTitle = String(p.name || '')
      .replace(/^copia de\s+/i, '')
      .replace(/^Paquete de 2 Llantas\s+/i, 'Llanta ')
      .trim();
    const slug = buildProductSlug(sku, cleanTitle);
    if (!slug || seenProductSlugs.has(slug)) continue;
    seenProductSlugs.add(slug);

    const image = formatWixImageUrl(p.mainMedia, DEFAULT_STORE_OG_IMAGE);
    const meta = buildProductSeoMeta({
      sku,
      cleanTitle,
      slug,
      image,
    });
    const price = Number(
      p.discountedPrice && p.discountedPrice > 0 ? p.discountedPrice : p.price || 0
    );

    enqueue(`/llantas/producto/${slug}`, {
      ...meta,
      jsonLd: buildProductJsonLd({
        name: cleanTitle,
        sku,
        brand: p.brand || '',
        description: meta.description,
        canonicalUrl: meta.canonicalUrl,
        image: meta.ogImage,
        price,
        inStock: p.inStock !== false,
      }),
    });
  }

  // Batch writes to disk for speed without exhausting file descriptors
  const BATCH_SIZE = 100;
  for (let i = 0; i < pagesToWrite.length; i += BATCH_SIZE) {
    const batch = pagesToWrite.slice(i, i + BATCH_SIZE);
    await Promise.all(batch.map((entry) => writeRouteHtml(entry.routePath, entry.html)));
  }

  const elapsedMs = Date.now() - startedAt;
  console.log(
    `[prerender-seo] Generated ${pagesToWrite.length} static HTML pages (${seenProductSlugs.size} products, ${branchesMap.size} branches) in ${elapsedMs}ms.`
  );
}

main().catch((err) => {
  console.error('[prerender-seo] Fatal error:', err);
  process.exit(1);
});
