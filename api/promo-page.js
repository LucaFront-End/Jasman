/**
 * Server-Side Promo HTML Preloader & Dynamic SEO Head Injector (Jasman Automotriz)
 *
 * Serves promotional landing URLs (/promociones/:slug, /promocion/:slug, /promocion-*, /alineacion-y-balanceo*)
 * with real Wix CMS `Landingdepromociones` metadata (<title>, <meta name="description">, Open Graph, canonical,
 * fechaDeInicio/fechaFinal availability, and `window.__INITIAL_PROMO__`) injected directly into index.html
 * so crawlers and browsers receive the exact SEO tags and zero Alignment-$750 preload flash.
 */

import process from 'node:process';
import { createClient, OAuthStrategy } from '@wix/sdk';
import { items } from '@wix/data';

const WIX_API_BASE = 'https://www.wixapis.com';
const WIX_CLIENT_ID = '5aabc542-16cf-44de-bedf-d8eb7ad08c46';
const DEFAULT_WIX_SITE_ID = '7fd3b8ea-a3f3-4b51-9b48-4ec1f53d2cc9';
const DEFAULT_ORIGIN = 'https://www.jasman.com.mx';

const ALIGNMENT_ROUTE_SLUGS = new Set([
  'alineacion-y-balanceo',
  'alineacion-y-balanceo-promo',
  'alineacion-y-balanceo-ads',
  'promocion-alineacion-y-balanceo',
]);

function escapeHtml(str = '') {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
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

export default async function handler(req, res) {
  const origin = resolveRequestOrigin(req);
  const rawUrlPath = String(req.url || '/promociones').split('?')[0] || '/promociones';
  const rawSlug = String(req.query?.slug || rawUrlPath || '').trim();
  const cleanSlug = normalizePromoSlug(rawSlug);

  const [htmlResult, itemsList] = await Promise.all([
    fetch(`${origin}/index.html`, {
      headers: { Accept: 'text/html' },
    })
      .then((r) => (r.ok ? r.text() : ''))
      .catch(() => ''),
    fetchPromotionsFromWix(),
  ]);

  if (!htmlResult) {
    res.setHeader('Location', '/index.html');
    return res.status(302).end();
  }

  const promo = resolvePromoForRequest(itemsList, cleanSlug);
  let html = htmlResult;

  if (promo) {
    const cleanPath =
      rawUrlPath && rawUrlPath !== '/api/promo-page'
        ? rawUrlPath
        : `/${promo.slug || 'promociones'}`;
    const canonicalUrl = `${DEFAULT_ORIGIN}${cleanPath}`;
    const ogImage = promo.bannerImage.startsWith('http')
      ? promo.bannerImage
      : `${DEFAULT_ORIGIN}${promo.bannerImage.startsWith('/') ? '' : '/'}${promo.bannerImage}`;

    html = html
      .replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(promo.seoTitle)}</title>`)
      .replace(
        /<meta\s+name=["']description["'][^>]*>/i,
        `<meta name="description" content="${escapeHtml(promo.seoDescription)}" />`
      );

    const safeJson = JSON.stringify(promo).replace(/</g, '\\u003c');
    const extraHeadTags = [
      `<link rel="canonical" href="${escapeHtml(canonicalUrl)}" />`,
      `<meta property="og:type" content="website" />`,
      `<meta property="og:title" content="${escapeHtml(promo.seoTitle)}" />`,
      `<meta property="og:description" content="${escapeHtml(promo.seoDescription)}" />`,
      `<meta property="og:image" content="${escapeHtml(ogImage)}" />`,
      `<meta property="og:url" content="${escapeHtml(canonicalUrl)}" />`,
      `<script>window.__INITIAL_PROMO__=${safeJson};</script>`,
    ].join('\n    ');

    html = html.replace('</head>', `    ${extraHeadTags}\n  </head>`);
  }

  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'public, s-maxage=30, stale-while-revalidate=120');
  return res.status(200).send(html);
}
