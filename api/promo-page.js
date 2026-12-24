/**
 * Server-Side Dynamic SEO Head Injector, Preloader & 404 Handler (Jasman Automotriz)
 *
 * Handles:
 *  - Query-parameterized Store Catalog routes (/llantas/catalogo?brand=..., ?carModel=..., ?vehicle=..., ?measure=...)
 *  - Live promotional landings (/promociones/:slug, /promocion/:slug, /promocion-*, /alineacion-y-balanceo*)
 *    with Wix CMS `Landingdepromociones` metadata + `window.__INITIAL_PROMO__`
 *  - Post-build fallback for newly created Wix Products (/llantas/producto/:slug),
 *    Policies (/politicas/:slug), Branches, and Vacancies
 *  - True HTTP 404 + `noindex, nofollow` for unknown URLs (eliminating Soft-404s)
 */

import process from 'node:process';
import { createClient, OAuthStrategy } from '@wix/sdk';
import { items } from '@wix/data';
import {
  CANONICAL_ORIGIN,
  DEFAULT_OG_IMAGE,
  DEFAULT_STORE_OG_IMAGE,
  buildProductSeoMeta,
  resolveSeoForLocation,
} from '../src/data/seoMetadata.js';
import { servicios, paquetes } from '../src/data/serviciosData.js';
import {
  buildDynamicLandingSsrBodyHtml,
  buildProductJsonLd,
  buildServiceJsonLd,
  injectSeoIntoHtml,
} from '../src/data/seoHtmlInjector.js';
import {
  buildAutomotrizDynamicContent,
  buildDynamicFaqJsonLd,
  buildFlotillasDynamicContent,
  buildTiresDynamicContent,
  fetchDynamicLandingBySlug,
} from '../src/services/dynamicSeoService.js';

const WIX_API_BASE = 'https://www.wixapis.com';
const WIX_CLIENT_ID = '5aabc542-16cf-44de-bedf-d8eb7ad08c46';
const DEFAULT_WIX_SITE_ID = '7fd3b8ea-a3f3-4b51-9b48-4ec1f53d2cc9';
const DEFAULT_ORIGIN = CANONICAL_ORIGIN;

const ALIGNMENT_ROUTE_SLUGS = new Set([
  'alineacion-y-balanceo',
  'alineacion-y-balanceo-promo',
  'alineacion-y-balanceo-ads',
  'promocion-alineacion-y-balanceo',
]);

const PAID_ADS_ALIGNMENT_ALIASES = new Set([
  'alineacion-y-balanceo-promo',
  'alineacion-y-balanceo-ads',
  'promocion-alineacion-y-balanceo',
]);

let cachedTemplateHtml = '';
let cachedProducts = { items: null, expiresAt: 0 };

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

function formatWixImageUrl(wixUri, fallbackUrl = '/images/promo-landing-banner.jpg') {
  if (!wixUri || typeof wixUri !== 'string') return fallbackUrl;
  if (wixUri.includes('missing-media')) return fallbackUrl;
  if (wixUri.startsWith('http://') || wixUri.startsWith('https://') || wixUri.startsWith('/')) {
    return wixUri;
  }
  const match = wixUri.match(/wix:image:\/\/v1\/([^/]+)/);
  if (match && match[1]) {
    return `https://static.wixstatic.com/media/${match[1]}`;
  }
  return fallbackUrl;
}

function normalizeCmsDateOnly(raw) {
  if (!raw) return '';
  if (raw instanceof Date) {
    return Number.isNaN(raw.getTime()) ? '' : raw.toISOString().slice(0, 10);
  }
  if (typeof raw === 'object' && raw.$date) {
    return normalizeCmsDateOnly(raw.$date);
  }
  const match = String(raw).trim().match(/^(\d{4}-\d{2}-\d{2})/);
  return match ? match[1] : '';
}

function getMexicoTodayIsoDate() {
  try {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: 'America/Mexico_City',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(new Date());
  } catch {
    return new Date().toISOString().slice(0, 10);
  }
}

function evaluatePromoDateWindow(startDateRaw, endDateRaw) {
  const todayStr = getMexicoTodayIsoDate();
  const startDate = normalizeCmsDateOnly(startDateRaw);
  const endDate = normalizeCmsDateOnly(endDateRaw);

  if (startDate && todayStr < startDate) {
    return { isAvailable: false, status: 'upcoming', startDate, endDate };
  }
  if (endDate && todayStr > endDate) {
    return { isAvailable: false, status: 'expired', startDate, endDate };
  }
  return { isAvailable: true, status: 'active', startDate, endDate };
}

function resolveRequestOrigin(req) {
  const host = String(
    req.headers?.['x-forwarded-host'] || req.headers?.host || ''
  )
    .split(',')[0]
    .trim();
  if (!host) return DEFAULT_ORIGIN;
  const proto = String(req.headers?.['x-forwarded-proto'] || 'https')
    .split(',')[0]
    .trim();
  return `${proto}://${host}`;
}

async function getHtmlTemplate(origin) {
  if (cachedTemplateHtml) return cachedTemplateHtml;
  const html = await fetch(`${origin}/index.html`, {
    headers: { Accept: 'text/html' },
  })
    .then((r) => (r.ok ? r.text() : ''))
    .catch(() => '');
  if (html) cachedTemplateHtml = html;
  return html;
}

async function fetchPromotionsFromWix() {
  const apiKey = (process.env.WIX_API_KEY || process.env.VITE_WIX_API_KEY || '').trim();
  const siteId = (
    process.env.WIX_SITE_ID ||
    process.env.VITE_WIX_SITE_ID ||
    DEFAULT_WIX_SITE_ID
  ).trim();

  if (apiKey) {
    try {
      const res = await fetch(`${WIX_API_BASE}/wix-data/v2/items/query`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: apiKey,
          'wix-site-id': siteId,
        },
        body: JSON.stringify({
          dataCollectionId: 'Landingdepromociones',
          query: { paging: { limit: 50 }, sort: [{ fieldName: '_updatedDate', order: 'DESC' }] },
          consistentRead: true,
        }),
      });
      if (res.ok) {
        const json = await res.json();
        return (json?.dataItems || []).map((entry) => ({
          ...(entry?.data || {}),
          _id: entry?.id || entry?.data?._id,
          _createdDate: entry?.createdDate || entry?.data?._createdDate,
          _updatedDate: entry?.updatedDate || entry?.data?._updatedDate,
        }));
      }
    } catch {
      // Fallback to public OAuth SDK below
    }
  }

  try {
    const client = createClient({
      modules: { items },
      auth: OAuthStrategy({ clientId: WIX_CLIENT_ID }),
    });
    const res = await client.items
      .query('Landingdepromociones')
      .descending('_updatedDate')
      .limit(50)
      .find({ consistentRead: true });
    return Array.isArray(res?.items) ? res.items : [];
  } catch {
    return [];
  }
}

async function fetchWixCollectionSimple(collectionId, limit = 100, paginate = false) {
  try {
    const client = createClient({
      modules: { items },
      auth: OAuthStrategy({ clientId: WIX_CLIENT_ID }),
    });
    const allItems = [];
    let res = await client.items.query(collectionId).limit(limit).find();
    if (res?.items?.length) allItems.push(...res.items);
    let safety = 0;
    while (paginate && typeof res?.hasNext === 'function' && res.hasNext() && safety < 15) {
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

async function getWixProductsCached() {
  if (cachedProducts.items && Date.now() < cachedProducts.expiresAt) {
    return cachedProducts.items;
  }
  const all = await fetchWixCollectionSimple('Stores/Products', 100, true);
  if (all.length > 0) {
    cachedProducts = { items: all, expiresAt: Date.now() + 60 * 1000 };
  }
  return all;
}

function buildProductSlug(skuOrId, cleanTitle) {
  const skuSlug = slugifySegment(skuOrId);
  const titleSlug = slugifySegment(cleanTitle);
  if (skuSlug && titleSlug) {
    return titleSlug.startsWith(`${skuSlug}-`) ? titleSlug : `${skuSlug}-${titleSlug}`;
  }
  return skuSlug || titleSlug || String(skuOrId || '');
}

function humanizePromoSlug(rawSlug = '') {
  const clean = normalizePromoSlug(rawSlug)
    .replace(/^promocion-/, '')
    .replace(/-/g, ' ')
    .trim();
  if (!clean) return '';
  return clean.replace(/\b\w/g, (ch) => ch.toUpperCase());
}

function buildCompactPromoPayload(rawItem, cleanSlug, matchedExactSlug) {
  const headline = String(
    rawItem.tituloDePromocin ||
      rawItem.title ||
      rawItem.tituloSeo ||
      humanizePromoSlug(rawItem.slug || cleanSlug) ||
      'Promoción Jasman'
  ).trim();
  const fallbackSub = rawItem.title && rawItem.title !== headline ? rawItem.title : '';
  const subheadline = rawItem.secundariaDePromocin || fallbackSub;
  const seoTitle =
    String(rawItem.tituloSeo || rawItem.seoTitle || '').trim() ||
    `${headline} | JASMAN Automotriz`;
  const seoDescription =
    String(
      rawItem.metadescripcin ||
        rawItem.metadescripcion ||
        rawItem.metaDescription ||
        ''
    ).trim() ||
    String(
      subheadline ||
        `Aprovecha ${headline} en sucursales participantes de JASMAN Automotriz en México.`
    ).trim();
  const seoContent = String(
    rawItem.contenidoSeo ||
      rawItem.contenidoDeSeo ||
      rawItem.textoSeo ||
      rawItem.descripcionSeo ||
      ''
  ).trim();
  const windowInfo = evaluatePromoDateWindow(rawItem.fechaDeInicio, rawItem.fechaFinal);

  return {
    id: rawItem._id,
    title: rawItem.title || headline,
    slug: rawItem.slug || cleanSlug || 'alineacion-y-balanceo',
    headline,
    subheadline,
    seoTitle,
    seoDescription,
    seoContent,
    bannerImage: formatWixImageUrl(rawItem.imagenDePromocin, '/images/promo-landing-banner.jpg'),
    startDate: windowInfo.startDate,
    endDate: windowInfo.endDate,
    isAvailable: windowInfo.isAvailable,
    availabilityStatus: windowInfo.status,
    matchedExactSlug,
    hasValidBranches: Array.isArray(rawItem.sucursalesVlidas) && rawItem.sucursalesVlidas.length > 0,
    source: 'wix-cms',
  };
}

function resolvePromoForRequest(itemsList, cleanSlug) {
  if (cleanSlug && cleanSlug !== 'promociones') {
    const exactBySlug = itemsList.find((it) => normalizePromoSlug(it.slug) === cleanSlug);
    if (exactBySlug) return buildCompactPromoPayload(exactBySlug, cleanSlug, true);

    const exactByTitle = itemsList.find((it) => normalizePromoSlug(it.title) === cleanSlug);
    if (exactByTitle) return buildCompactPromoPayload(exactByTitle, cleanSlug, true);

    if (ALIGNMENT_ROUTE_SLUGS.has(cleanSlug)) {
      const alignmentMatch = itemsList.find((it) => {
        const s = normalizePromoSlug(it.slug);
        const t = normalizePromoSlug(it.title);
        return s.startsWith('alineacion-y-balanceo') || t.startsWith('alineacion-y-balanceo');
      });
      if (alignmentMatch) return buildCompactPromoPayload(alignmentMatch, cleanSlug, false);

      return {
        id: 'default-alineacion',
        title: 'Alineación y Balanceo',
        slug: cleanSlug,
        headline: 'Alineación y Balanceo en las 4 Llantas',
        subheadline: 'Desde $750.00 MXN (IVA Incluido) · Rin 13" al 17"',
        seoTitle: 'Promoción Alineación y Balanceo desde $750 | JASMAN Automotriz',
        seoDescription:
          'Aprovecha nuestra promoción de Alineación Computarizada 3D y Balanceo en las 4 llantas desde $750 MXN en sucursales participantes JASMAN.',
        seoContent: '',
        bannerImage: '/images/promo-landing-banner.jpg',
        startDate: '',
        endDate: '',
        isAvailable: true,
        availabilityStatus: 'active',
        matchedExactSlug: false,
        source: 'local-fallback',
      };
    }

    return {
      id: `unmatched-${cleanSlug}`,
      title: 'Promoción Jasman Automotriz',
      slug: cleanSlug,
      headline: 'Promoción Jasman Automotriz',
      subheadline: 'Esta promoción ya no se encuentra disponible por el momento.',
      seoTitle: 'Promoción no disponible | JASMAN Automotriz',
      seoDescription:
        'La promoción solicitada ya no está disponible por el momento. Visita la página de inicio de JASMAN Automotriz para conocer nuestras promociones vigentes.',
      seoContent: '',
      bannerImage: '/images/promo-landing-banner.jpg',
      startDate: '',
      endDate: '',
      isAvailable: false,
      availabilityStatus: 'not-found',
      matchedExactSlug: false,
      notFound: true,
      source: 'slug-not-found',
    };
  }

  if (itemsList.length > 0) {
    return buildCompactPromoPayload(itemsList[0], cleanSlug, false);
  }

  return null;
}

function sendNotFoundHtml(res, templateHtml, { title, description, isStore = false, extraHeadScript = '' }) {
  const html = injectSeoIntoHtml(templateHtml, {
    title: title || 'Página no encontrada | JASMAN Automotriz',
    description:
      description ||
      'La página solicitada no existe o ya no está disponible en JASMAN Automotriz.',
    canonicalUrl: '',
    ogImage: isStore ? DEFAULT_STORE_OG_IMAGE : DEFAULT_OG_IMAGE,
    robots: 'noindex, nofollow',
    extraHeadScript,
  });
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'public, s-maxage=30, stale-while-revalidate=60');
  return res.status(404).send(html);
}

export default async function handler(req, res) {
  const origin = resolveRequestOrigin(req);
  const host = String(req.headers?.['x-forwarded-host'] || req.headers?.host || '').split(',')[0].trim();
  const rawReqUrl = String(req.url || '/');
  const qMarkIdx = rawReqUrl.indexOf('?');
  const urlPathname = (qMarkIdx >= 0 ? rawReqUrl.slice(0, qMarkIdx) : rawReqUrl) || '/';
  const rawSearch = qMarkIdx >= 0 ? rawReqUrl.slice(qMarkIdx) : '';
  const queryPathRaw = Array.isArray(req.query?.__path)
    ? req.query.__path[0]
    : req.query?.__path;
  const headerUriPath = String(req.headers?.['x-forwarded-uri'] || '').split('?')[0];
  const resolvedRawPathname =
    queryPathRaw
      ? `/${String(queryPathRaw).replace(/^\/+/, '')}`
      : urlPathname && urlPathname !== '/api/promo-page'
        ? urlPathname
        : headerUriPath || '/';
  const cleanPathname =
    resolvedRawPathname !== '/' ? resolvedRawPathname.replace(/\/+$/, '') : '/';
  const lowerPathname = cleanPathname.toLowerCase();

  const templateHtml = await getHtmlTemplate(origin);
  if (!templateHtml) {
    res.setHeader('Location', '/index.html');
    return res.status(302).end();
  }

  // 1. Exact static/catalog SEO match via shared resolver (covers /llantas/catalogo?brand=..., etc.)
  const resolvedSeo = resolveSeoForLocation({
    pathname: cleanPathname,
    search: rawSearch,
    hostname: host,
  });
  if (resolvedSeo) {
    const html = injectSeoIntoHtml(templateHtml, resolvedSeo);
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400');
    return res.status(200).send(html);
  }

  // 2. Dynamic Product fallback (/llantas/producto/:param or /landing-tienda-preview/producto/:param)
  if (
    lowerPathname.startsWith('/llantas/producto/') ||
    lowerPathname.startsWith('/landing-tienda-preview/producto/')
  ) {
    const isPreview = lowerPathname.startsWith('/landing-tienda-preview/');
    const rawParam = cleanPathname.split('/producto/')[1] || '';
    let decodedParam = rawParam;
    try {
      decodedParam = decodeURIComponent(rawParam);
    } catch {
      // keep raw
    }
    const targetLower = decodedParam.toLowerCase();
    const leadingToken = targetLower.split('-')[0] || '';

    const products = await getWixProductsCached();
    const match = products.find((p) => {
      if (!p || !p._id || !p.name || p.visible === false) return false;
      const cleanTitle = String(p.name || '')
        .replace(/^copia de\s+/i, '')
        .replace(/^Paquete de 2 Llantas\s+/i, 'Llanta ')
        .trim();
      const sku = String(p.sku || p._id || '').trim();
      const canonSlug = buildProductSlug(sku, cleanTitle);
      return (
        canonSlug === targetLower ||
        sku.toLowerCase() === targetLower ||
        String(p._id).toLowerCase() === targetLower ||
        (leadingToken && slugifySegment(sku) === leadingToken)
      );
    });

    if (!match) {
      return sendNotFoundHtml(res, templateHtml, {
        title: 'Producto no encontrado | JASMAN TIRES',
        description: 'La llanta solicitada ya no se encuentra disponible en nuestro catálogo.',
        isStore: true,
      });
    }

    const cleanTitle = String(match.name || '')
      .replace(/^copia de\s+/i, '')
      .replace(/^Paquete de 2 Llantas\s+/i, 'Llanta ')
      .trim();
    const sku = String(match.sku || match._id || '').trim();
    const canonSlug = buildProductSlug(sku, cleanTitle);
    const meta = buildProductSeoMeta({
      sku,
      cleanTitle,
      slug: canonSlug,
      image: formatWixImageUrl(match.mainMedia, DEFAULT_STORE_OG_IMAGE),
    });
    const price = Number(
      match.discountedPrice && match.discountedPrice > 0 ? match.discountedPrice : match.price || 0
    );

    const html = injectSeoIntoHtml(templateHtml, {
      ...meta,
      robots: isPreview ? 'noindex, follow' : 'index, follow',
      jsonLd: buildProductJsonLd({
        name: cleanTitle,
        sku,
        brand: match.brand || '',
        description: meta.description,
        canonicalUrl: meta.canonicalUrl,
        image: meta.ogImage,
        price,
        inStock: match.inStock !== false,
      }),
    });
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=3600');
    return res.status(200).send(html);
  }

  // 3. Dynamic Policy fallback (/politicas/:slug, /legal/:slug)
  if (lowerPathname.startsWith('/politicas/') || lowerPathname.startsWith('/legal/')) {
    const reqSlug = slugifySegment(cleanPathname.split('/').pop() || '');
    const [cmsPolicies, cmsPriv, cmsRef, cmsShip] = await Promise.all([
      fetchWixCollectionSimple('politicas', 50, false),
      fetchWixCollectionSimple('Avisodeprivacidad', 20, false),
      fetchWixCollectionSimple('Devoluciones', 20, false),
      fetchWixCollectionSimple('Politicadeenvios', 20, false),
    ]);
    const allPolicyRows = [...cmsPriv, ...cmsRef, ...cmsShip, ...cmsPolicies];
    const hit = allPolicyRows
      .map((row) => (row?.data && typeof row.data === 'object' ? row.data : row))
      .find(
        (d) =>
          d &&
          d.activo !== false &&
          d.visible !== false &&
          slugifySegment(d.slug || d.title || '') === reqSlug
      );

    if (!hit) {
      return sendNotFoundHtml(res, templateHtml, {
        title: 'Política no encontrada | JASMAN Automotriz',
        description: 'El documento legal solicitado no existe en JASMAN Automotriz.',
      });
    }

    const html = injectSeoIntoHtml(templateHtml, {
      title:
        String(hit.tituloSeo || hit.metaTitle || '').trim() ||
        `${String(hit.title || reqSlug).trim()} | JASMAN Automotriz`,
      description:
        String(hit.metadescripcion || hit.description || hit.subtitulo || '').trim() ||
        `Consulta ${hit.title || reqSlug} oficial de JASMAN Automotriz en México.`,
      canonicalUrl: `${DEFAULT_ORIGIN}/politicas/${reqSlug}`,
      ogImage: DEFAULT_OG_IMAGE,
      robots: 'index, follow',
    });
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=3600');
    return res.status(200).send(html);
  }

  // 4. Dynamic Job Vacancy fallback (/bolsa-de-trabajo/:id)
  if (lowerPathname.startsWith('/bolsa-de-trabajo/')) {
    const vacSlug = slugifySegment(cleanPathname.replace(/^\/bolsa-de-trabajo\//i, ''));
    const cmsVacancies = await fetchWixCollectionSimple('Vacantes', 50, false);
    const hit = cmsVacancies
      .map((row) => (row?.data && typeof row.data === 'object' ? row.data : row))
      .find(
        (v) =>
          v &&
          (slugifySegment(v.slug || v.id || '') === vacSlug ||
            String(v._id || '').toLowerCase() === vacSlug)
      );

    if (!hit) {
      return sendNotFoundHtml(res, templateHtml, {
        title: 'Vacante no encontrada | Bolsa de Trabajo JASMAN',
        description: 'La vacante solicitada ya no se encuentra disponible.',
      });
    }

    const title = hit.title || hit.puesto || 'Vacante Automotriz';
    const city = hit.city || hit.ciudad || 'México';
    const html = injectSeoIntoHtml(templateHtml, {
      title: `Vacante ${title} en ${city} | Bolsa de Trabajo JASMAN`,
      description: `${hit.description || hit.descripcion || ''} Postúlate en JASMAN Automotriz.`.trim(),
      canonicalUrl: `${DEFAULT_ORIGIN}/bolsa-de-trabajo/${vacSlug}`,
      ogImage: DEFAULT_OG_IMAGE,
      robots: 'index, follow',
    });
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=3600');
    return res.status(200).send(html);
  }

  // 4b. Dynamic JASMAN Tires Catalog Landing (/llantas/catalogo/:slug or /landing-tienda-preview/catalogo/:slug)
  if (
    lowerPathname.startsWith('/llantas/catalogo/') ||
    lowerPathname.startsWith('/landing-tienda-preview/catalogo/')
  ) {
    const isPreview = lowerPathname.startsWith('/landing-tienda-preview/');
    const subParts = cleanPathname
      .replace(/^\/(?:llantas|landing-tienda-preview)\/catalogo\//i, '')
      .split('/')
      .filter(Boolean);
    if (subParts.length !== 1) {
      return sendNotFoundHtml(res, templateHtml, {
        title: 'Página no encontrada | JASMAN TIRES',
        description:
          'La página solicitada no existe o ya no está disponible en el catálogo de JASMAN TIRES.',
        isStore: true,
      });
    }

    const hit = await fetchDynamicLandingBySlug(subParts[0], 'tires');
    if (!hit) {
      return sendNotFoundHtml(res, templateHtml, {
        title: 'Página no encontrada | JASMAN TIRES',
        description:
          'La página solicitada no existe o ya no está disponible en el catálogo de JASMAN TIRES.',
        isStore: true,
      });
    }

    const safeJson = JSON.stringify(hit).replace(/</g, '\\u003c');
    const html = injectSeoIntoHtml(templateHtml, {
      title: hit.tituloSeo,
      description: hit.metadescripcion,
      canonicalUrl: `${DEFAULT_ORIGIN}/llantas/catalogo/${encodeURIComponent(hit.slug)}`,
      ogImage: DEFAULT_STORE_OG_IMAGE,
      robots: isPreview ? 'noindex, follow' : 'index, follow',
      jsonLd: buildDynamicFaqJsonLd(hit, 'tires'),
      extraHeadScript: `<script>window.__INITIAL_DYNAMIC_LANDING__=${safeJson};</script>`,
      ssrBodyHtml: buildDynamicLandingSsrBodyHtml(
        hit,
        buildTiresDynamicContent(hit),
        true
      ),
    });
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=3600');
    return res.status(200).send(html);
  }

  // 4c. Dynamic JASMAN Automotriz Services Landing (/servicios/:slug, /servicios/:landingSlug/:serviceSlug, /ciudad/*)
  if (lowerPathname.startsWith('/servicios/') || lowerPathname.startsWith('/ciudad/')) {
    const isCiudadAlias = lowerPathname.startsWith('/ciudad/');
    const subParts = cleanPathname
      .replace(/^\/(?:servicios|ciudad)\//i, '')
      .split('/')
      .filter(Boolean);

    if (subParts.length === 1) {
      const hit = await fetchDynamicLandingBySlug(subParts[0], 'servicios');
      if (!hit) {
        return sendNotFoundHtml(res, templateHtml, {
          title: 'Servicio o ubicación no encontrada | JASMAN Automotriz',
          description:
            'La página de servicio solicitada no existe o ya no está disponible en JASMAN Automotriz.',
        });
      }

      const safeJson = JSON.stringify(hit).replace(/</g, '\\u003c');
      const html = injectSeoIntoHtml(templateHtml, {
        title: hit.tituloSeo,
        description: hit.metadescripcion,
        canonicalUrl: `${DEFAULT_ORIGIN}/servicios/${encodeURIComponent(hit.slug)}`,
        ogImage: DEFAULT_OG_IMAGE,
        robots: isCiudadAlias ? 'noindex, follow' : 'index, follow',
        jsonLd: buildDynamicFaqJsonLd(hit, 'servicios'),
        extraHeadScript: `<script>window.__INITIAL_DYNAMIC_LANDING__=${safeJson};</script>`,
        ssrBodyHtml: buildDynamicLandingSsrBodyHtml(
          hit,
          buildAutomotrizDynamicContent(hit),
          false
        ),
      });
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=3600');
      return res.status(200).send(html);
    }

    if (subParts.length === 2) {
      const [rawLandingSlug, rawServiceSlug] = subParts;
      const cleanSrvSlug = String(rawServiceSlug || '').trim().toLowerCase();
      const matchedService = [...servicios, ...paquetes].find(
        (sv) => sv.slug === cleanSrvSlug
      );
      if (!matchedService) {
        return sendNotFoundHtml(res, templateHtml, {
          title: 'Servicio no encontrado | JASMAN Automotriz',
          description:
            'El servicio solicitado no existe o ya no está disponible en JASMAN Automotriz.',
        });
      }

      const hit = await fetchDynamicLandingBySlug(rawLandingSlug, 'servicios');
      if (!hit) {
        return sendNotFoundHtml(res, templateHtml, {
          title: 'Ubicación no encontrada | JASMAN Automotriz',
          description:
            'La ubicación solicitada no existe o ya no está disponible en JASMAN Automotriz.',
        });
      }

      const landingTitle = hit.tituloPagina || hit.titulo || 'JASMAN Automotriz';
      const safeJson = JSON.stringify(hit).replace(/</g, '\\u003c');
      const html = injectSeoIntoHtml(templateHtml, {
        title: `${matchedService.title} en ${hit.zona} — ${landingTitle} | JASMAN Automotriz`,
        description: `${matchedService.description} Solicita ${matchedService.title} en ${hit.zona} con JASMAN Automotriz (${landingTitle}). Escaneo de 72 puntos y garantía por escrito.`,
        canonicalUrl: `${DEFAULT_ORIGIN}/servicios/${encodeURIComponent(hit.slug)}/${encodeURIComponent(matchedService.slug)}`,
        ogImage: DEFAULT_OG_IMAGE,
        robots: isCiudadAlias ? 'noindex, follow' : 'index, follow',
        jsonLd: [
          buildServiceJsonLd({
            title: `${matchedService.title} en ${hit.zona}`,
            description: matchedService.description,
            slug: `${hit.slug}/${matchedService.slug}`,
          }),
          buildDynamicFaqJsonLd(hit, 'servicios'),
        ],
        extraHeadScript: `<script>window.__INITIAL_DYNAMIC_LANDING__=${safeJson};</script>`,
      });
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=3600');
      return res.status(200).send(html);
    }

    return sendNotFoundHtml(res, templateHtml, {});
  }

  // 4d. Dynamic JASMAN Flotillas Landing (/flotillas/:slug)
  if (lowerPathname.startsWith('/flotillas/')) {
    const subParts = cleanPathname
      .replace(/^\/flotillas\//i, '')
      .split('/')
      .filter(Boolean);
    if (subParts.length !== 1) {
      return sendNotFoundHtml(res, templateHtml, {
        title: 'Página no encontrada | Flotillas JASMAN Automotriz',
        description:
          'La página de flotillas solicitada no existe o ya no está disponible en JASMAN Automotriz.',
      });
    }

    const hit = await fetchDynamicLandingBySlug(subParts[0], 'flotillas');
    if (!hit) {
      return sendNotFoundHtml(res, templateHtml, {
        title: 'Página no encontrada | Flotillas JASMAN Automotriz',
        description:
          'La página de flotillas solicitada no existe o ya no está disponible en JASMAN Automotriz.',
      });
    }

    const safeJson = JSON.stringify(hit).replace(/</g, '\\u003c');
    const html = injectSeoIntoHtml(templateHtml, {
      title: hit.tituloSeo,
      description: hit.metadescripcion,
      canonicalUrl: `${DEFAULT_ORIGIN}/flotillas/${encodeURIComponent(hit.slug)}`,
      ogImage: DEFAULT_OG_IMAGE,
      robots: 'index, follow',
      jsonLd: buildDynamicFaqJsonLd(hit, 'flotillas'),
      extraHeadScript: `<script>window.__INITIAL_DYNAMIC_LANDING__=${safeJson};</script>`,
      ssrBodyHtml: buildDynamicLandingSsrBodyHtml(
        hit,
        buildFlotillasDynamicContent(hit),
        false
      ),
    });
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=3600');
    return res.status(200).send(html);
  }

  // 5. Known structured prefixes with invalid/unknown params -> 404 (not promotional catch-all)
  const segments = cleanPathname.split('/').filter(Boolean);
  const isPromoExplicitPrefix =
    lowerPathname === '/promociones' ||
    lowerPathname.startsWith('/promociones/') ||
    lowerPathname.startsWith('/promocion/') ||
    lowerPathname.startsWith('/llantas/');

  if (segments.length > 1 && !isPromoExplicitPrefix) {
    return sendNotFoundHtml(res, templateHtml, {});
  }

  // 4d. Dynamic JASMAN Flotillas Landing (/flotillas/:slug)
  if (lowerPathname.startsWith('/flotillas/')) {
    const subParts = cleanPathname
      .replace(/^\/flotillas\//i, '')
      .split('/')
      .filter(Boolean);
    if (subParts.length !== 1) {
      return sendNotFoundHtml(res, templateHtml, {
        title: 'Página no encontrada | Flotillas JASMAN Automotriz',
        description:
          'La página de flotillas solicitada no existe o ya no está disponible en JASMAN Automotriz.',
      });
    }

    const hit = await fetchDynamicLandingBySlug(subParts[0], 'flotillas');
    if (!hit) {
      return sendNotFoundHtml(res, templateHtml, {
        title: 'Página no encontrada | Flotillas JASMAN Automotriz',
        description:
          'La página de flotillas solicitada no existe o ya no está disponible en JASMAN Automotriz.',
      });
    }

    const safeJson = JSON.stringify(hit).replace(/</g, '\\u003c');
    const html = injectSeoIntoHtml(templateHtml, {
      title: hit.tituloSeo,
      description: hit.metadescripcion,
      canonicalUrl: `${DEFAULT_ORIGIN}/flotillas/${encodeURIComponent(hit.slug)}`,
      ogImage: DEFAULT_OG_IMAGE,
      robots: 'index, follow',
      jsonLd: buildDynamicFaqJsonLd(hit, 'flotillas'),
      extraHeadScript: `<script>window.__INITIAL_DYNAMIC_LANDING__=${safeJson};</script>`,
      ssrBodyHtml: buildDynamicLandingSsrBodyHtml(
        hit,
        buildFlotillasDynamicContent(hit),
        false
      ),
    });
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=3600');
    return res.status(200).send(html);
  }

  // 6. Promotional landing routes (/promociones, /promociones/:slug, /llantas/:slug, or root /:slug)
  const rawSlug = String(req.query?.slug || cleanPathname || '').trim();
  const cleanSlug = normalizePromoSlug(rawSlug);
  const itemsList = await fetchPromotionsFromWix();
  const promo = resolvePromoForRequest(itemsList, cleanSlug);

  if (promo?.notFound) {
    const safeJson = JSON.stringify(promo).replace(/</g, '\\u003c');
    return sendNotFoundHtml(res, templateHtml, {
      title: 'Página no encontrada | JASMAN Automotriz',
      description:
        'La página o promoción solicitada ya no está disponible por el momento en JASMAN Automotriz.',
      extraHeadScript: `<script>window.__INITIAL_PROMO__=${safeJson};</script>`,
    });
  }

  let html = templateHtml;
  if (promo) {
    const cleanPath =
      cleanPathname && cleanPathname !== '/api/promo-page'
        ? cleanPathname
        : `/${promo.slug || 'promociones'}`;
    const isPaidAdsAlias = PAID_ADS_ALIGNMENT_ALIASES.has(cleanSlug);
    const canonicalUrl = isPaidAdsAlias
      ? `${DEFAULT_ORIGIN}/alineacion-y-balanceo`
      : `${DEFAULT_ORIGIN}${cleanPath}`;
    const ogImage = promo.bannerImage.startsWith('http')
      ? promo.bannerImage
      : `${DEFAULT_ORIGIN}${promo.bannerImage.startsWith('/') ? '' : '/'}${promo.bannerImage}`;
    const safeJson = JSON.stringify(promo).replace(/</g, '\\u003c');

    html = injectSeoIntoHtml(templateHtml, {
      title: promo.seoTitle,
      description: promo.seoDescription,
      canonicalUrl,
      ogImage,
      robots: isPaidAdsAlias ? 'noindex, follow' : 'index, follow',
      extraHeadScript: `<script>window.__INITIAL_PROMO__=${safeJson};</script>`,
    });
  }

  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'public, s-maxage=30, stale-while-revalidate=120');
  return res.status(200).send(html);
}
