import { useState, useEffect } from 'react';
import { createClient, OAuthStrategy } from '@wix/sdk';
import { items } from '@wix/data';
import { formatWixImageUrl, WIX_CLIENT_ID } from '../services/wixService';
import {
  LEGAL_POLICIES_CONFIG,
  DEDICATED_POLICY_COLLECTIONS,
  DEFAULT_LEGAL_CONTENT,
  DEFAULT_LEGAL_SUBTITLE,
} from '../data/legalPoliciesData';

export const POLITICAS_COLLECTION_ID = 'politicas';

const CORE_SLUG_TO_KEY = {
  'aviso-de-privacidad': 'privacy',
  'politica-de-privacidad': 'privacy',
  privacidad: 'privacy',
  avisodeprivacidad: 'privacy',
  privacy: 'privacy',

  'terminos-y-condiciones': 'terms',
  terminos: 'terms',
  terminosycondiciones: 'terms',
  terminosycondciones: 'terms',
  terms: 'terms',

  'politica-de-reembolso': 'refund',
  'politica-de-reembolsos': 'refund',
  'politica-de-devoluciones': 'refund',
  reembolso: 'refund',
  reembolsos: 'refund',
  devoluciones: 'refund',
  garantias: 'refund',
  refund: 'refund',

  'politica-de-envios': 'shipping',
  'politica-de-envio': 'shipping',
  envios: 'shipping',
  shipping: 'shipping',
};

const CORE_ROOT_SLUGS = new Set([
  'aviso-de-privacidad',
  'terminos-y-condiciones',
  'politica-de-reembolso',
  'politica-de-devoluciones',
  'politica-de-envios',
]);

const DEFAULT_CORE_ORDER = {
  privacy: 1,
  terms: 2,
  refund: 3,
  shipping: 4,
};

const CONTENT_FIELD_KEYS = [
  'contenido',
  'texto',
  'politica',
  'cuerpo',
  'richtext',
  'content',
];

function createFreshPublicDataClient() {
  return createClient({
    modules: { items },
    auth: OAuthStrategy({ clientId: WIX_CLIENT_ID }),
  });
}

function escapeHtml(text = '') {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function slugifyPolicy(raw = '') {
  let decoded = String(raw || '');
  try {
    decoded = decodeURIComponent(decoded);
  } catch {
    // ignore
  }
  return decoded
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/^https?:\/\/[^/]+/i, '')
    .replace(/^\/?(?:politicas|legal)\//i, '')
    .replace(/^\/+|\/+$/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function renderRicosTextNode(node) {
  const rawText = node?.textData?.text ?? '';
  let html = escapeHtml(rawText);
  const decorations = node?.textData?.decorations || [];

  for (const dec of decorations) {
    if (dec.type === 'BOLD') html = `<strong>${html}</strong>`;
    else if (dec.type === 'ITALIC') html = `<em>${html}</em>`;
    else if (dec.type === 'UNDERLINE') html = `<u>${html}</u>`;
    else if (dec.type === 'LINK' && dec.linkData?.link?.url) {
      const href = escapeHtml(dec.linkData.link.url);
      html = `<a href="${href}" target="_blank" rel="noopener noreferrer">${html}</a>`;
    }
  }
  return html;
}

function renderRicosNodes(nodes = []) {
  if (!Array.isArray(nodes)) return '';
  return nodes
    .map((node) => {
      if (!node || typeof node !== 'object') return '';
      if (node.type === 'TEXT') return renderRicosTextNode(node);

      const childrenHtml = renderRicosNodes(node.nodes || []);
      if (node.type === 'HEADING') {
        const level = Math.min(4, Math.max(2, Number(node.headingData?.level) || 2));
        return `<h${level}>${childrenHtml}</h${level}>`;
      }
      if (node.type === 'PARAGRAPH') {
        return childrenHtml ? `<p>${childrenHtml}</p>` : '';
      }
      if (node.type === 'BULLETED_LIST') {
        return `<ul>${childrenHtml}</ul>`;
      }
      if (node.type === 'ORDERED_LIST') {
        return `<ol>${childrenHtml}</ol>`;
      }
      if (node.type === 'LIST_ITEM') {
        return `<li>${childrenHtml}</li>`;
      }
      if (node.type === 'BLOCKQUOTE') {
        return `<blockquote>${childrenHtml}</blockquote>`;
      }
      if (node.type === 'DIVIDER') {
        return '<hr />';
      }
      return childrenHtml;
    })
    .filter(Boolean)
    .join('\n');
}

function formatPlainOrHtmlString(raw = '') {
  const trimmed = String(raw || '').trim();
  if (!trimmed) return '';
  if (
    /<(h[1-6]|p|ul|ol|li|div|strong|br|section|article|blockquote|table|thead|tbody|tr|td|th|span|em|u|a)\b/i.test(
      trimmed
    )
  ) {
    return trimmed;
  }
  return trimmed
    .split(/\n{2,}/)
    .map((block) => `<p>${escapeHtml(block.trim()).replace(/\n/g, '<br />')}</p>`)
    .join('\n');
}

const IGNORED_META_KEYS = new Set([
  '_id',
  '_owner',
  '_createdDate',
  '_updatedDate',
  '_publishDate',
  '_draftDate',
  '_publishStatus',
  'title',
  'titulo',
  'slug',
  'subtitulo',
  'subtitle',
  'description',
  'descripcion',
  'descripcin',
  'tituloSeo',
  'metadescripcion',
  'metadescripcin',
  'metaTitle',
  'image',
  'imageAltText',
  'tag',
  'etiqueta',
  'orden',
  'order',
  'activo',
  'visible',
]);

export function extractPolicyHtmlContent(rawItem) {
  if (!rawItem) return '';
  const data = rawItem.data && typeof rawItem.data === 'object' ? rawItem.data : rawItem;

  for (const key of CONTENT_FIELD_KEYS) {
    const val = data[key];
    if (!val) continue;
    if (typeof val === 'string' && val.trim()) {
      return formatPlainOrHtmlString(val);
    }
    if (typeof val === 'object' && Array.isArray(val.nodes)) {
      const converted = renderRicosNodes(val.nodes);
      if (converted.trim()) return converted;
    }
  }

  for (const [key, val] of Object.entries(data)) {
    if (IGNORED_META_KEYS.has(key) || !val) continue;
    if (typeof val === 'string' && val.trim().length > 20) {
      return formatPlainOrHtmlString(val);
    }
    if (typeof val === 'object' && Array.isArray(val.nodes)) {
      const converted = renderRicosNodes(val.nodes);
      if (converted.trim().length > 20) return converted;
    }
  }
  return '';
}

function resolveDateIso(rawDate) {
  if (!rawDate) return null;
  if (typeof rawDate === 'object' && rawDate.$date) return rawDate.$date;
  return rawDate;
}

function inferCoreKey(slug, title) {
  if (CORE_SLUG_TO_KEY[slug]) return CORE_SLUG_TO_KEY[slug];
  const norm = slugifyPolicy(title);
  if (/privacidad|arco|datos/.test(norm)) return 'privacy';
  if (/termino|condicion/.test(norm)) return 'terms';
  if (/reembolso|devolucion|garantia|cambio/.test(norm)) return 'refund';
  if (/envio|entrega/.test(norm)) return 'shipping';
  return '';
}

function buildDefaultPoliciesCatalog() {
  const orderedKeys = ['privacy', 'terms', 'refund', 'shipping'];
  return orderedKeys.map((key, idx) => {
    const cfg = LEGAL_POLICIES_CONFIG[key];
    const cleanSlug = cfg.path.replace(/^\/+/, '');
    return {
      id: `default-${key}`,
      key,
      coreKey: key,
      slug: cleanSlug,
      path: cfg.path,
      label: cfg.label,
      title: cfg.label,
      tag: cfg.tag,
      subtitle: DEFAULT_LEGAL_SUBTITLE,
      metaTitle: cfg.metaTitle,
      metaDesc: cfg.metaDesc,
      heroImage: '',
      heroImageAlt: '',
      content: DEFAULT_LEGAL_CONTENT[key] || '',
      orden: idx + 1,
      lastUpdated: cfg.lastUpdated,
      isLive: false,
    };
  });
}

export function normalizePoliticasRow(rawItem, index = 0, options = {}) {
  if (!rawItem || typeof rawItem !== 'object') return null;
  const data = rawItem.data && typeof rawItem.data === 'object' ? rawItem.data : rawItem;
  const {
    forcedCoreKey = '',
    defaultOrden = null,
    sourceCollection = POLITICAS_COLLECTION_ID,
  } = options;

  // Respect Wix CMS visibility toggle (`activo` / `visible`)
  if (data.activo === false || data.visible === false || data.oculto === true) {
    return null;
  }

  const rawTitle = String(data.title || data.titulo || '').trim();
  const initialSlug = slugifyPolicy(data.slug || rawTitle);
  const coreKey = forcedCoreKey || inferCoreKey(initialSlug, rawTitle);
  const fallbackCfg = coreKey ? LEGAL_POLICIES_CONFIG[coreKey] : null;

  const title = rawTitle || fallbackCfg?.label || '';
  if (!title) return null;

  const slug = slugifyPolicy(data.slug || fallbackCfg?.path || title);
  if (!slug) return null;

  const uniqueKey = coreKey || slug;
  const path = CORE_ROOT_SLUGS.has(slug)
    ? `/${slug}`
    : fallbackCfg?.path && slug === fallbackCfg.path.replace(/^\/+/, '')
      ? fallbackCfg.path
      : `/politicas/${slug}`;

  const descFallbackHtml =
    typeof data.description === 'string' && data.description.trim().length > 260
      ? formatPlainOrHtmlString(data.description)
      : '';
  const htmlContent =
    extractPolicyHtmlContent(data) ||
    descFallbackHtml ||
    (coreKey ? DEFAULT_LEGAL_CONTENT[coreKey] || '' : '');

  const rawOrden = data.orden ?? data.order ?? data.posicion;
  const orden =
    rawOrden !== undefined && rawOrden !== null && rawOrden !== '' && Number.isFinite(Number(rawOrden))
      ? Number(rawOrden)
      : defaultOrden ?? DEFAULT_CORE_ORDER[coreKey] ?? 100 + index;

  const createdIso = resolveDateIso(data._createdDate || rawItem.createdDate);
  const updatedIso = resolveDateIso(data._updatedDate || rawItem.updatedDate);
  const createdTime = createdIso ? new Date(createdIso).getTime() : index;
  const updatedTime = updatedIso ? new Date(updatedIso).getTime() : createdTime;

  return {
    id: data._id || rawItem.id || `cms-${slug}`,
    collection: data._collection || sourceCollection,
    key: uniqueKey,
    coreKey: coreKey || 'custom',
    slug,
    path,
    label: title,
    title,
    tag: String(data.tag || data.etiqueta || fallbackCfg?.tag || 'DOCUMENTO LEGAL JASMAN').trim(),
    subtitle: String(
      data.subtitulo || data.subtitle || DEFAULT_LEGAL_SUBTITLE
    ).trim(),
    metaTitle:
      String(data.tituloSeo || data.metaTitle || '').trim() ||
      `${title} | JASMAN Automotriz`,
    metaDesc: String(
      data.metadescripcion ||
        data.metadescripcin ||
        data.description ||
        data.descripcion ||
        fallbackCfg?.metaDesc ||
        DEFAULT_LEGAL_SUBTITLE
    ).trim(),
    heroImage: data.image ? formatWixImageUrl(data.image, '') : '',
    heroImageAlt: String(data.imageAltText || title).trim(),
    content: htmlContent,
    orden,
    createdTime,
    updatedTime,
    lastUpdated: updatedIso || createdIso || fallbackCfg?.lastUpdated || '2026-11-27',
    isLive: true,
  };
}

// Shared live memory snapshot + subscribers so LegalPage & Footer update together instantly
let liveCatalogSnapshot = null;
let inflightCatalogPromise = null;
const catalogSubscribers = new Set();

function notifySubscribers(list) {
  liveCatalogSnapshot = list;
  for (const fn of catalogSubscribers) {
    try {
      fn(list);
    } catch {
      // ignore subscriber errors
    }
  }
}

export async function refreshLivePoliticasCatalog() {
  if (inflightCatalogPromise) return inflightCatalogPromise;

  inflightCatalogPromise = (async () => {
    const mergedMap = new Map();
    const dedicatedKeys = new Set();
    const disabledCoreKeys = new Set();
    let totalFetchedRows = 0;

    // 1. Direct parallel query to dedicated collections + unified `politicas` via fresh stateless Wix SDK client
    try {
      const client = createFreshPublicDataClient();
      const [dedicatedResults, unifiedResult] = await Promise.all([
        Promise.allSettled(
          DEDICATED_POLICY_COLLECTIONS.map((spec) =>
            client.items.query(spec.collectionId).limit(20).find()
          )
        ),
        Promise.allSettled([
          client.items.query(POLITICAS_COLLECTION_ID).limit(50).find(),
        ]).then((arr) => arr[0]),
      ]);

      DEDICATED_POLICY_COLLECTIONS.forEach((spec, idx) => {
        const res = dedicatedResults[idx];
        if (res.status !== 'fulfilled') return;
        const rows = Array.isArray(res.value?.items) ? res.value.items : [];
        if (rows.length === 0) return;
        totalFetchedRows += rows.length;

        const normalizedRows = rows
          .map((item, rIdx) =>
            normalizePoliticasRow(item, rIdx, {
              forcedCoreKey: spec.key,
              defaultOrden: spec.orden,
              sourceCollection: spec.collectionId,
            })
          )
          .filter(Boolean)
          .sort((a, b) => b.updatedTime - a.updatedTime);

        if (normalizedRows.length === 0) {
          disabledCoreKeys.add(spec.key);
          return;
        }

        dedicatedKeys.add(spec.key);
        mergedMap.set(spec.key, normalizedRows[0]);
      });

      if (unifiedResult.status === 'fulfilled') {
        const rows = Array.isArray(unifiedResult.value?.items)
          ? unifiedResult.value.items
          : [];
        totalFetchedRows += rows.length;

        rows.forEach((item, idx) => {
          const normalized = normalizePoliticasRow(item, idx, {
            sourceCollection: POLITICAS_COLLECTION_ID,
          });
          if (!normalized) return;
          if (disabledCoreKeys.has(normalized.coreKey)) return;

          const mapKey = normalized.key;
          if (dedicatedKeys.has(mapKey)) {
            const existingDedicated = mergedMap.get(mapKey);
            if (
              existingDedicated &&
              normalized.updatedTime > existingDedicated.updatedTime
            ) {
              mergedMap.set(mapKey, normalized);
            }
            return;
          }
          if (!mergedMap.has(mapKey)) {
            mergedMap.set(mapKey, normalized);
          }
        });
      }
    } catch {
      // Fall through to serverless API
    }

    // 2. Fallback to serverless `/api/legal-policies` (uses WIX_API_KEY + consistentRead)
    if (totalFetchedRows === 0) {
      try {
        const apiRes = await fetch(`/api/legal-policies?t=${Date.now()}`, {
          cache: 'no-store',
        });
        const ct = apiRes.headers.get('content-type') || '';
        if (apiRes.ok && ct.includes('application/json')) {
          const json = await apiRes.json();
          const apiItems = Array.isArray(json?.items) ? json.items : [];
          if (apiItems.length > 0) {
            apiItems.forEach((item, idx) => {
              const normalized = normalizePoliticasRow(item, idx, {
                sourceCollection: item._collection || POLITICAS_COLLECTION_ID,
              });
              if (normalized && !mergedMap.has(normalized.key)) {
                mergedMap.set(normalized.key, normalized);
              }
            });
          }
        }
      } catch {
        // Offline or local static preview without API
      }
    }

    if (mergedMap.size > 0) {
      // Ensure core policies missing from partial errors still have local fallback (unless explicitly disabled)
      for (const fallbackItem of buildDefaultPoliciesCatalog()) {
        if (
          !mergedMap.has(fallbackItem.key) &&
          !disabledCoreKeys.has(fallbackItem.key)
        ) {
          mergedMap.set(fallbackItem.key, fallbackItem);
        }
      }

      const finalCatalog = [...mergedMap.values()].sort((a, b) => {
        if (a.orden !== b.orden) return a.orden - b.orden;
        return a.createdTime - b.createdTime;
      });
      notifySubscribers(finalCatalog);
      return finalCatalog;
    }

    const fallback = liveCatalogSnapshot || buildDefaultPoliciesCatalog();
    notifySubscribers(fallback);
    return fallback;
  })().finally(() => {
    inflightCatalogPromise = null;
  });

  return inflightCatalogPromise;
}

function findMatchingPolicy(catalog, identifier) {
  if (!Array.isArray(catalog) || catalog.length === 0) return null;
  const cleanId = slugifyPolicy(identifier);
  const mappedCore = CORE_SLUG_TO_KEY[cleanId] || identifier;

  return (
    catalog.find(
      (p) =>
        p.slug === cleanId ||
        p.key === identifier ||
        p.key === mappedCore ||
        p.coreKey === mappedCore ||
        slugifyPolicy(p.path) === cleanId
    ) || catalog[0]
  );
}

/**
 * Lightweight hook for Footer / menus to render live policy links from Wix CMS `politicas`.
 */
export function useLegalPoliciesList() {
  const [policies, setPolicies] = useState(
    () => liveCatalogSnapshot || buildDefaultPoliciesCatalog()
  );

  useEffect(() => {
    const handleUpdate = (nextList) => setPolicies(nextList);
    catalogSubscribers.add(handleUpdate);

    refreshLivePoliticasCatalog();

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        refreshLivePoliticasCatalog();
      }
    };
    window.addEventListener('focus', refreshLivePoliticasCatalog);
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      catalogSubscribers.delete(handleUpdate);
      window.removeEventListener('focus', refreshLivePoliticasCatalog);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, []);

  return policies;
}

/**
 * Full hook for LegalPage — resolves any core policy OR custom policy row added by the client in Wix CMS `politicas`.
 */
export function useLegalCMS(identifier = 'privacy') {
  const [catalog, setCatalog] = useState(() => liveCatalogSnapshot);

  useEffect(() => {
    const handleUpdate = (nextList) => setCatalog(nextList);
    catalogSubscribers.add(handleUpdate);

    refreshLivePoliticasCatalog();

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        refreshLivePoliticasCatalog();
      }
    };
    window.addEventListener('focus', refreshLivePoliticasCatalog);
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      catalogSubscribers.delete(handleUpdate);
      window.removeEventListener('focus', refreshLivePoliticasCatalog);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [identifier]);

  const effectiveCatalog = catalog || buildDefaultPoliciesCatalog();
  const activePolicy =
    findMatchingPolicy(effectiveCatalog, identifier) || effectiveCatalog[0];
  const loading = !catalog;

  return {
    config: activePolicy,
    activePolicy,
    data: activePolicy,
    content: activePolicy?.content || '',
    title: activePolicy?.title || 'Políticas Legales',
    subtitle: activePolicy?.subtitle || DEFAULT_LEGAL_SUBTITLE,
    tag: activePolicy?.tag || 'DOCUMENTO LEGAL JASMAN',
    heroImage: activePolicy?.heroImage || '',
    heroImageAlt: activePolicy?.heroImageAlt || '',
    lastUpdated: activePolicy?.lastUpdated || '2026-11-27',
    loading,
    error: null,
    isCMSLive: Boolean(activePolicy?.isLive),
    allPolicies: effectiveCatalog,
  };
}
