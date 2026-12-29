/**
 * Isomorphic Supabase Dynamic SEO Service (Browser Vite + Node Vercel Serverless)
 * Connects JASMAN Automotriz ("JAMAN SEO") & JASMAN Tires ("JASMAN TIRES SEO").
 */

const DEFAULT_SUPABASE_URL = 'https://oujffqtgchjkjvlymdnd.supabase.co';
const DEFAULT_SUPABASE_PUBLISHABLE_KEY =
  'sb_publishable_NA8xJ3trPZpPCXJjhHiEGw_nzPmEte7';
const DEFAULT_SERVICIOS_TABLE = 'JAMAN SEO';
const DEFAULT_TIRES_TABLE = 'JASMAN TIRES SEO';
const DEFAULT_FLOTILLAS_TABLE = 'JASMAN FLOTILLAS';
const FALLBACK_TIRES_TABLES = ['JASMAN TIRES', 'Tienda Dinamicas'];
const FALLBACK_FLOTILLAS_TABLES = ['JASMAN FLOTILLAS SEO'];
const REQUEST_TIMEOUT_MS = 12000;

function readEnvVar(name) {
  try {
    if (
      typeof import.meta !== 'undefined' &&
      import.meta.env &&
      import.meta.env[name]
    ) {
      return String(import.meta.env[name]).trim();
    }
  } catch {
    // ignore
  }
  try {
    if (
      typeof globalThis !== 'undefined' &&
      globalThis.process &&
      globalThis.process.env &&
      globalThis.process.env[name]
    ) {
      return String(globalThis.process.env[name]).trim();
    }
  } catch {
    // ignore
  }
  return '';
}

export const SUPABASE_URL = (
  readEnvVar('VITE_SUPABASE_URL') ||
  readEnvVar('NEXT_PUBLIC_SUPABASE_URL') ||
  readEnvVar('SUPABASE_URL') ||
  DEFAULT_SUPABASE_URL
).replace(/\/+$/, '');

export const SUPABASE_KEY =
  readEnvVar('VITE_SUPABASE_PUBLISHABLE_KEY') ||
  readEnvVar('NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY') ||
  readEnvVar('SUPABASE_PUBLISHABLE_KEY') ||
  readEnvVar('VITE_SUPABASE_ANON_KEY') ||
  readEnvVar('SUPABASE_ANON_KEY') ||
  DEFAULT_SUPABASE_PUBLISHABLE_KEY;

export const SERVICIOS_SEO_TABLE = (
  readEnvVar('VITE_SUPABASE_SERVICIOS_TABLE') ||
  readEnvVar('SUPABASE_SERVICIOS_TABLE') ||
  DEFAULT_SERVICIOS_TABLE
)
  .replace(/^"|"$/g, '')
  .trim();

export const TIRES_SEO_TABLE = (
  readEnvVar('VITE_SUPABASE_TIRES_TABLE') ||
  readEnvVar('SUPABASE_TIRES_TABLE') ||
  DEFAULT_TIRES_TABLE
)
  .replace(/^"|"$/g, '')
  .trim();

export const FLOTILLAS_SEO_TABLE = (
  readEnvVar('VITE_SUPABASE_FLOTILLAS_TABLE') ||
  readEnvVar('SUPABASE_FLOTILLAS_TABLE') ||
  DEFAULT_FLOTILLAS_TABLE
)
  .replace(/^"|"$/g, '')
  .trim();

export function buildSupabaseHeaders(extra = {}) {
  const headers = {
    apikey: SUPABASE_KEY,
    Accept: 'application/json',
    ...extra,
  };
  if (SUPABASE_KEY && !SUPABASE_KEY.startsWith('sb_publishable_')) {
    headers.Authorization = `Bearer ${SUPABASE_KEY}`;
  }
  return headers;
}

async function fetchWithTimeout(url, options = {}, timeoutMs = REQUEST_TIMEOUT_MS) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

export function cleanDynamicSlug(rawSlug = '') {
  let decoded = String(rawSlug || '');
  try {
    decoded = decodeURIComponent(decoded);
  } catch {
    // keep raw
  }
  return decoded
    .trim()
    .replace(/^https?:\/\/[^/]+/i, '')
    .replace(/^\/+|\/+$/g, '')
    .toLowerCase();
}

function getField(obj, ...keys) {
  if (!obj || typeof obj !== 'object') return '';
  for (const k of keys) {
    if (obj[k] !== undefined && obj[k] !== null && String(obj[k]).trim() !== '') {
      return String(obj[k]).trim();
    }
  }
  return '';
}

export function computeDynamicZona(ciudadRaw = '', estadoRaw = '') {
  const c = String(ciudadRaw || '').trim();
  const e = String(estadoRaw || '').trim();
  if (
    c &&
    e &&
    c.toLowerCase() !== e.toLowerCase() &&
    e.toLowerCase() !== 'méxico' &&
    e.toLowerCase() !== 'mexico'
  ) {
    return `${c}, ${e}`;
  }
  return c || e || 'México';
}

export function normalizeFraseMidSentence(rawFrase = '', zona = '', kind = 'servicios') {
  const defaultFallback =
    kind === 'tires'
      ? 'llantas para auto'
      : kind === 'flotillas'
        ? 'mantenimiento de flotillas'
        : 'servicio automotriz';
  let f = String(rawFrase || defaultFallback).trim();
  if (!f) return defaultFallback;

  if (zona) {
    const escapedZona = String(zona).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const stripped = f.replace(new RegExp(`\\s+en\\s+${escapedZona}$`, 'i'), '').trim();
    if (stripped) f = stripped;
  }

  const firstWord = f.split(/\s+/)[0] || '';
  if (firstWord.length > 1 && firstWord === firstWord.toUpperCase()) {
    return f;
  }
  return f.charAt(0).toLowerCase() + f.slice(1);
}

export function normalizeDynamicLandingRow(raw, kind = 'servicios') {
  if (!raw || typeof raw !== 'object') return null;

  const id = getField(raw, 'id', '_id');
  const slug = cleanDynamicSlug(getField(raw, 'Slug', 'slug', 'id'));
  if (!slug) return null;

  const titulo = getField(raw, 'Titulo', 'Título', 'title', 'titulo');
  const tituloPagina =
    getField(
      raw,
      'Título de página',
      'Titulo de pagina',
      'tituloPagina',
      'titulo_pagina'
    ) ||
    titulo ||
    slug.replace(/-/g, ' ');
  const ciudad = getField(raw, 'Ciudad o Zona', 'ciudadOEstado', 'ciudad', 'zona');
  const estado = getField(raw, 'Estado', 'estado', 'pais', 'País');
  const zona = computeDynamicZona(ciudad, estado);
  const fraseOriginal =
    getField(
      raw,
      'Frase de búsqueda',
      'Frase de busqueda',
      'fraseDeBusqueda',
      'frase_de_busqueda',
      'frase'
    ) || titulo;
  const frase = normalizeFraseMidSentence(fraseOriginal, zona, kind);

  const excerpt =
    getField(raw, 'Excerpt', 'excerpt', 'Excerpt de página', 'excerptPagina') ||
    (kind === 'tires'
      ? `Encuentra opciones de ${frase} en ${zona} con JASMAN Tires. Explora marcas reconocidas, medidas compatibles y envío gratis a todo México.`
      : kind === 'flotillas'
        ? `Si tu empresa busca ${frase} en ${zona}, consulta las soluciones de mantenimiento preventivo y correctivo para flotillas de JASMAN Automotriz.`
        : `Si buscas ${frase} en ${zona}, consulta con JASMAN Automotriz nuestras opciones de mantenimiento, diagnóstico y reparación profesional para tu vehículo.`);

  const tituloSeo =
    getField(raw, 'Titulo de SEO', 'Título de SEO', 'tituloSeo', 'titulo_seo') ||
    (kind === 'tires'
      ? `${tituloPagina} | JASMAN TIRES`
      : `${tituloPagina} | JASMAN Automotriz`);

  const metadescripcion =
    getField(
      raw,
      'Metadescripción',
      'Metadescripcion',
      'metadescripcion',
      'metadescripcionSeo'
    ) || excerpt;

  const parrafoSeo =
    getField(
      raw,
      'Párrafo SEO amplio',
      'Parrafo SEO amplio',
      'parrafoSeo',
      'parrafo_de_seo'
    ) || excerpt;

  return {
    id: id || slug,
    slug,
    kind,
    titulo: titulo || tituloPagina,
    tituloPagina,
    ciudad,
    estado,
    zona,
    fraseOriginal,
    frase,
    excerpt,
    tituloSeo,
    metadescripcion,
    parrafoSeo,
  };
}

/**
 * Verbatim FAQ Hook, Excerpt, 8 Questions/Answers & Commercial CTA for JASMAN Automotriz.
 */
export function buildAutomotrizDynamicContent(landing) {
  const zona = landing?.zona || 'México';
  const frase =
    landing?.frase ||
    normalizeFraseMidSentence(landing?.fraseOriginal || landing?.titulo, zona, 'servicios');

  return {
    faqHook: `Todo lo que necesitas saber sobre ${frase} en ${zona}`,
    faqExcerpt: `Resuelve tus dudas sobre ${frase} en ${zona} con JASMAN Automotriz. Conoce nuestros servicios de mantenimiento, diagnóstico y reparación automotriz, y descubre cómo podemos ayudarte a cuidar tu vehículo.`,
    faqs: [
      {
        question: `¿Cómo puede ayudarme JASMAN Automotriz con ${frase} en ${zona}?`,
        answer: `En JASMAN Automotriz somos especialistas en mantenimiento y reparación de vehículos. Si buscas información relacionada con ${frase} en ${zona}, nuestro equipo puede orientarte sobre los servicios disponibles, desde afinación y cambio de aceite hasta frenos, suspensión, amortiguadores y diagnóstico automotriz.`,
      },
      {
        question: `¿Por qué elegir JASMAN Automotriz si busco ${frase} en ${zona}?`,
        answer: `En JASMAN Automotriz trabajamos para ofrecer un servicio profesional, atención especializada y soluciones adaptadas a las necesidades de cada vehículo. Si buscas ${frase} en ${zona}, puedes consultar nuestros servicios y recibir información sobre los trabajos que requiere tu automóvil antes de autorizar una reparación.`,
      },
      {
        question: `¿Qué marcas de vehículos atiende JASMAN Automotriz para servicios relacionados con ${frase} en ${zona}?`,
        answer: `JASMAN Automotriz ofrece servicios de taller mecánico multimarca para vehículos Nissan, Chevrolet, Volkswagen, Toyota, Mazda, Ford, Honda, Kia, Hyundai y otras marcas. Si buscas ${frase} en ${zona}, comparte la marca, modelo y año de tu automóvil para confirmar la disponibilidad del servicio.`,
      },
      {
        question: `¿Cuánto cuesta un servicio relacionado con ${frase} en ${zona}?`,
        answer: `El precio de un servicio relacionado con ${frase} en ${zona} depende de la marca, modelo y año del vehículo, las refacciones necesarias y el alcance del trabajo. En JASMAN Automotriz puedes solicitar una cotización personalizada y consultar las promociones vigentes antes de realizar tu servicio.`,
      },
      {
        question: `¿JASMAN Automotriz realiza diagnósticos relacionados con ${frase} en ${zona}?`,
        answer: `Sí. En JASMAN Automotriz contamos con servicios de diagnóstico y revisión mecánica que permiten identificar posibles fallas y necesidades de mantenimiento. Si tu consulta está relacionada con ${frase} en ${zona}, nuestro equipo puede orientarte sobre la revisión que necesita tu vehículo.`,
      },
      {
        question: `¿Existen promociones de JASMAN Automotriz relacionadas con ${frase} en ${zona}?`,
        answer: `En JASMAN Automotriz ofrecemos diferentes promociones en servicios de mantenimiento y reparación automotriz durante el año. Si buscas ${frase} en ${zona}, consulta nuestras ofertas vigentes, condiciones comerciales y disponibilidad en la sucursal correspondiente.`,
      },
      {
        question: `¿Cómo encuentro una sucursal de JASMAN Automotriz para solicitar ${frase} en ${zona}?`,
        answer: `Puedes consultar nuestro directorio de sucursales para localizar el taller mecánico JASMAN Automotriz más conveniente para ti. Si buscas información sobre ${frase} en ${zona}, verifica la sucursal disponible, sus horarios de atención y los servicios que ofrece.`,
      },
      {
        question: `¿Cómo agendar una cita relacionada con ${frase} en ${zona}?`,
        answer: `Agenda tu cita con JASMAN Automotriz a través de nuestro sitio web o comunícate por WhatsApp al 55 1002 4945. Comparte tu consulta sobre ${frase} en ${zona}, los datos de tu vehículo y el servicio que necesitas para recibir atención personalizada.`,
      },
    ],
    ctaHook: `¿Buscas ${frase} en ${zona}? ¡Confía en JASMAN Automotriz!`,
    ctaExcerpt:
      'Pon tu vehículo en manos de especialistas. Consulta nuestros servicios, solicita una cotización y encuentra tu sucursal JASMAN Automotriz.',
    ctaPrimaryLabel: 'Agenda tu servicio',
    ctaSecondaryLabel: 'Cotiza por WhatsApp',
  };
}

/**
 * Verbatim FAQ Hook, Excerpt, 8 Questions/Answers & Commercial CTA for JASMAN Tires.
 */
export function buildTiresDynamicContent(landing) {
  const zona = landing?.zona || 'México';
  const frase =
    landing?.frase ||
    normalizeFraseMidSentence(landing?.fraseOriginal || landing?.titulo, zona, 'tires');

  return {
    faqHook: `Todo lo que necesitas saber sobre ${frase} en ${zona}`,
    faqExcerpt: `Resuelve tus dudas sobre ${frase} en ${zona} con JASMAN Tires. Descubre nuestras marcas, medidas, precios, promociones, opciones de instalación y beneficios de comprar tus llantas en línea.`,
    faqs: [
      {
        question: `¿Dónde puedo encontrar información sobre ${frase} en ${zona}?`,
        answer: `En JASMAN Tires contamos con un amplio catálogo de llantas para autos, camionetas, SUV, deportivos y vehículos comerciales. Si buscas ${frase} en ${zona}, explora nuestra tienda en línea, compara precios y encuentra las opciones disponibles para tu vehículo con envío gratis a todo México.`,
      },
      {
        question: `¿Qué marcas ofrece JASMAN Tires para quienes buscan ${frase} en ${zona}?`,
        answer: `En JASMAN Tires comercializamos llantas de marcas reconocidas como Bridgestone, Firestone, Michelin, Continental, Hankook, Pirelli, Goodyear, Euzkadi, General Tire, Laufenn, BFGoodrich, Kelly y Barum. Consulta nuestro catálogo y encuentra las opciones relacionadas con ${frase} en ${zona}.`,
      },
      {
        question: `¿Cómo saber qué llantas son compatibles con mi vehículo si busco ${frase} en ${zona}?`,
        answer: `En nuestra tienda en línea puedes explorar llantas por medida, marca, tipo de vehículo y modelo de automóvil. Si buscas ${frase} en ${zona}, verifica la medida, los índices de carga y velocidad recomendados por el fabricante de tu vehículo. Nuestro equipo puede orientarte durante tu proceso de compra.`,
      },
      {
        question: `¿Qué precios y promociones puedo encontrar al buscar ${frase} en ${zona}?`,
        answer: `JASMAN Tires cuenta con diferentes opciones de llantas para cada presupuesto. Consulta los precios actualizados, las promociones vigentes y nuestros beneficios de compra, como el 2% de descuento en pares y el 5% en juegos de cuatro llantas, sujetos a las condiciones aplicables. Encuentra las opciones disponibles de ${frase} en ${zona}.`,
      },
      {
        question: `¿JASMAN Tires ofrece envío gratis para compras relacionadas con ${frase} en ${zona}?`,
        answer: `Sí. En JASMAN Tires contamos con envío gratis a todo México. Si buscas ${frase} en ${zona}, puedes realizar tu compra desde nuestra tienda en línea y consultar las condiciones y tiempos de entrega correspondientes a tu código postal.`,
      },
      {
        question: `¿Dónde puedo instalar mis llantas si realizo una compra en ${zona}?`,
        answer: `JASMAN cuenta con más de 70 sucursales donde puedes consultar opciones de instalación y servicios complementarios, como alineación y balanceo. Si realizas una compra relacionada con ${frase} en ${zona}, consulta la sucursal más conveniente y las condiciones del servicio de instalación.`,
      },
      {
        question: '¿Puedo comprar llantas a meses sin intereses en JASMAN Tires?',
        answer: `En JASMAN Tires puedes consultar las opciones de pago y promociones disponibles al realizar tu compra en línea. Si buscas ${frase} en ${zona}, revisa las alternativas de financiamiento, tarjetas participantes y meses sin intereses que se encuentren vigentes al momento de tu pedido.`,
      },
      {
        question: `¿Cómo puedo comprar o solicitar una cotización de ${frase} en ${zona}?`,
        answer: `Puedes realizar tu compra directamente en la tienda en línea de JASMAN Tires, seleccionar las llantas que necesitas y proceder al pago seguro. Si buscas asesoría sobre ${frase} en ${zona}, también puedes contactar a nuestro equipo por WhatsApp para solicitar información o una cotización personalizada.`,
      },
    ],
    ctaHook: `¿Buscas ${frase} en ${zona}? ¡Encuentra tus próximas llantas en JASMAN Tires!`,
    ctaExcerpt:
      'Compra tus llantas en línea con JASMAN Tires. Encuentra las mejores marcas, consulta nuestras promociones y disfruta de envío gratis a todo México.',
    ctaPrimaryLabel: 'Comprar llantas ahora',
    ctaSecondaryLabel: 'Cotizar por WhatsApp',
  };
}

/**
 * Verbatim FAQ Hook, Excerpt, 8 Questions/Answers & Commercial CTA for JASMAN Flotillas.
 */
export function buildFlotillasDynamicContent(landing) {
  const zona = landing?.zona || 'México';
  const frase =
    landing?.frase ||
    normalizeFraseMidSentence(
      landing?.fraseOriginal || landing?.titulo,
      zona,
      'flotillas'
    );

  return {
    faqHook: `Todo lo que tu empresa necesita saber sobre ${frase} en ${zona}`,
    faqExcerpt:
      'Descubre cómo JASMAN Automotriz puede ayudarte a mantener tu flotilla en movimiento, optimizar tus procesos de mantenimiento y atender las necesidades de tus vehículos empresariales.',
    faqs: [
      {
        question: `¿Qué soluciones ofrece JASMAN Automotriz relacionadas con ${frase} en ${zona}?`,
        answer: `En JASMAN Automotriz ofrecemos soluciones de mantenimiento preventivo y correctivo, diagnóstico automotriz, frenos, suspensión, alineación, balanceo y suministro de llantas. Si tu empresa busca ${frase} en ${zona}, podemos ayudarte a identificar los servicios que necesita tu parque vehicular.`,
      },
      {
        question: `¿Qué beneficios obtiene mi empresa al contratar servicios relacionados con ${frase} en ${zona}?`,
        answer: `Con JASMAN Automotriz puedes organizar el mantenimiento de tus unidades, prevenir fallas mecánicas, controlar los gastos de reparación y reducir las interrupciones operativas. Nuestras soluciones relacionadas con ${frase} en ${zona} están orientadas a mantener tu flotilla en movimiento.`,
      },
      {
        question: '¿Qué tipos de flotillas atiende JASMAN Automotriz?',
        answer: `Ofrecemos servicios para flotillas de automóviles, camionetas, SUV, pickups y vehículos comerciales ligeros. Si buscas ${frase} en ${zona}, comparte las características de tus unidades para conocer las opciones de mantenimiento disponibles para tu empresa.`,
      },
      {
        question: `¿JASMAN Automotriz ofrece mantenimiento de flotillas multimarca en ${zona}?`,
        answer: `Sí. Atendemos vehículos de diferentes marcas, como Nissan, Chevrolet, Volkswagen, Toyota, Ford, Mazda y otras. Si necesitas información sobre ${frase} en ${zona}, consulta con nuestros especialistas la disponibilidad de servicios y refacciones para las unidades de tu flotilla.`,
      },
      {
        question: `¿Cuánto cuesta contratar servicios relacionados con ${frase} en ${zona}?`,
        answer: `El costo depende del número de vehículos, sus características, kilometraje, servicios requeridos y frecuencia de mantenimiento. En JASMAN Automotriz puedes solicitar una cotización empresarial personalizada de acuerdo con las necesidades de tu flotilla.`,
      },
      {
        question: `¿JASMAN puede ayudarme a reducir los costos de mantenimiento de mi flotilla en ${zona}?`,
        answer: `La planificación del mantenimiento preventivo puede ayudar a identificar desgastes, evitar reparaciones imprevistas y controlar los costos operativos. Nuestras soluciones relacionadas con ${frase} en ${zona} buscan contribuir a una administración más eficiente de tus vehículos empresariales.`,
      },
      {
        question: '¿JASMAN Automotriz cuenta con cobertura para flotillas a nivel nacional?',
        answer: `JASMAN cuenta con una red de más de 70 sucursales en México. Si tu empresa busca ${frase} en ${zona}, consulta nuestras opciones de atención y la disponibilidad de servicios en las sucursales correspondientes a tus operaciones.`,
      },
      {
        question: `¿Cómo solicitar una propuesta empresarial relacionada con ${frase} en ${zona}?`,
        answer: `Contacta directamente al equipo de JASMAN Automotriz a través de nuestro formulario o WhatsApp. Comparte el número de unidades, tipos de vehículos, ubicaciones y servicios requeridos para conocer las opciones comerciales y solicitar una propuesta adaptada a tu empresa.`,
      },
    ],
    ctaHook: `¿Tu empresa busca soluciones de ${frase} en ${zona}? ¡Mantén tu flotilla en movimiento con JASMAN!`,
    ctaExcerpt:
      'Tu negocio no puede detenerse. Optimiza el mantenimiento de tus vehículos empresariales con JASMAN Automotriz y nuestra red de sucursales en México. Solicita una propuesta personalizada para tu flotilla.',
    ctaPrimaryLabel: 'Solicitar propuesta empresarial',
    ctaSecondaryLabel: 'Cotizar mi flotilla por WhatsApp',
  };
}

export function buildDynamicFaqJsonLd(landing, kind = 'servicios') {
  const content =
    kind === 'tires'
      ? buildTiresDynamicContent(landing)
      : kind === 'flotillas'
        ? buildFlotillasDynamicContent(landing)
        : buildAutomotrizDynamicContent(landing);
  return buildFaqJsonLd(content.faqs);
}

export function buildFaqJsonLd(faqs) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  };
}

const landingCache = new Map();
const CACHE_TTL_MS = 2 * 60 * 1000;

async function queryTableBySlug(tableName, slug) {
  const base = `${SUPABASE_URL}/rest/v1/${encodeURIComponent(tableName)}`;
  const headers = buildSupabaseHeaders();

  const exactRes = await fetchWithTimeout(
    `${base}?select=*&Slug=eq.${encodeURIComponent(slug)}&limit=1`,
    { headers }
  );
  if (exactRes.ok) {
    const rows = await exactRes.json();
    if (Array.isArray(rows) && rows.length > 0) return rows[0];
  } else if (exactRes.status === 404) {
    return null;
  }

  const ilikeRes = await fetchWithTimeout(
    `${base}?select=*&Slug=ilike.${encodeURIComponent(slug)}&limit=1`,
    { headers }
  );
  if (ilikeRes.ok) {
    const rows2 = await ilikeRes.json();
    if (Array.isArray(rows2) && rows2.length > 0) return rows2[0];
  }
  return null;
}

export function readInitialDynamicLanding(expectedSlug, expectedKind) {
  if (typeof window === 'undefined' || !window.__INITIAL_DYNAMIC_LANDING__) {
    return null;
  }
  const ssr = window.__INITIAL_DYNAMIC_LANDING__;
  const cleanExpected = cleanDynamicSlug(expectedSlug);
  if (
    ssr &&
    cleanDynamicSlug(ssr.slug) === cleanExpected &&
    (!expectedKind || ssr.kind === expectedKind)
  ) {
    return ssr;
  }
  return null;
}

export async function fetchDynamicLandingBySlug(rawSlug, kind = 'servicios') {
  const slug = cleanDynamicSlug(rawSlug);
  if (!slug) return null;

  const ssrHit = readInitialDynamicLanding(slug, kind);
  if (ssrHit) {
    landingCache.set(`${kind}:${slug}`, {
      entry: ssrHit,
      expiresAt: Date.now() + CACHE_TTL_MS,
    });
    return ssrHit;
  }

  const cacheKey = `${kind}:${slug}`;
  const cached = landingCache.get(cacheKey);
  if (cached && Date.now() < cached.expiresAt) {
    return cached.entry;
  }

  const tablesToCheck =
    kind === 'tires'
      ? [TIRES_SEO_TABLE, ...FALLBACK_TIRES_TABLES]
      : kind === 'flotillas'
        ? [FLOTILLAS_SEO_TABLE, ...FALLBACK_FLOTILLAS_TABLES]
        : [SERVICIOS_SEO_TABLE];

  for (const tbl of tablesToCheck) {
    try {
      const rawRow = await queryTableBySlug(tbl, slug);
      if (rawRow) {
        const normalized = normalizeDynamicLandingRow(rawRow, kind);
        if (normalized) {
          landingCache.set(cacheKey, {
            entry: normalized,
            expiresAt: Date.now() + CACHE_TTL_MS,
          });
          return normalized;
        }
      }
    } catch {
      // try next table if applicable
    }
  }

  return null;
}

// Different search phrases can describe the same place. Keep the first valid
// landing in ID order for each city/state pair, even across Supabase pages.
export async function fetchServiceZoneSitemapSlugs() {
  const table = `${SUPABASE_URL}/rest/v1/${encodeURIComponent(SERVICIOS_SEO_TABLE)}`;
  const query = 'select=Slug,Ciudad%20o%20Zona,Estado&order=id.asc';
  const zones = new Map();

  async function readPage(offset, limit) {
    const response = await fetchWithTimeout(`${table}?${query}&limit=${limit}&offset=${offset}`, {
      headers: buildSupabaseHeaders(offset === 0 ? { Prefer: 'count=exact' } : {}),
      cache: 'no-store',
    });
    if (!response.ok) throw new Error(`Service zones query failed (${response.status})`);
    const rows = await response.json();
    if (!Array.isArray(rows) || (offset > 0 && rows.length !== limit)) {
      throw new Error('Incomplete service zones response');
    }
    return { rows, range: response.headers.get('content-range') };
  }

  function addZones(rows) {
    for (const row of rows) {
      const slug = cleanDynamicSlug(row.Slug);
      const city = getField(row, 'Ciudad o Zona').toLowerCase();
      const state = getField(row, 'Estado').toLowerCase();
      if (!slug || slug.includes('/') || (!city && !state)) continue;
      const key = JSON.stringify([city, state]);
      if (!zones.has(key)) zones.set(key, slug);
    }
  }

  const first = await readPage(0, 1000);
  const total = Number(first.range?.split('/')[1]);
  const pageSize = first.rows.length;
  if (!Number.isSafeInteger(total) || total < pageSize || (total && !pageSize)) {
    throw new Error('Invalid service zones count');
  }
  addZones(first.rows);
  const waveSize = 8;
  for (let start = pageSize; start < total; start += waveSize * pageSize) {
    const pages = [];
    const end = Math.min(start + waveSize * pageSize, total);
    for (let offset = start; offset < end; offset += pageSize) {
      pages.push(readPage(offset, Math.min(pageSize, total - offset)));
    }
    // Promise.all preserves ID order even if later pages arrive first.
    for (const page of await Promise.all(pages)) addZones(page.rows);
  }
  return [...zones.values()];
}

export async function fetchAllDynamicSitemapSlugs(kind = 'servicios', maxUrls = 50000, start = 0) {
  const limit = Math.min(Math.max(1, Number(maxUrls) || 50000), 50000);
  const rpcName =
    kind === 'tires'
      ? 'get_tires_sitemap_slugs'
      : kind === 'flotillas'
        ? 'get_flotillas_sitemap_slugs_json'
        : 'get_servicios_sitemap_slugs';
  const tableName =
    kind === 'tires'
      ? TIRES_SEO_TABLE
      : kind === 'flotillas'
        ? FLOTILLAS_SEO_TABLE
        : SERVICIOS_SEO_TABLE;

  try {
    // The RPC returns one JSON array in ID order. Fetch only the requested slice.
    const rpcRes = await fetchWithTimeout(
      `${SUPABASE_URL}/rest/v1/rpc/${rpcName}`,
      {
        method: 'POST',
        headers: buildSupabaseHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ p_limit: limit, p_offset: start }),
      },
      15000
    );
    if (rpcRes.ok) {
      const arr = await rpcRes.json();
      if (Array.isArray(arr)) {
        return arr.map((s) => cleanDynamicSlug(s)).filter(Boolean);
      }
    }
  } catch {
    // fallback to paginated table query
  }

  const pageSize = Math.min(limit, 1000);
  const waveSize = 8;
  const base = `${SUPABASE_URL}/rest/v1/${encodeURIComponent(tableName)}`;
  const headers = buildSupabaseHeaders();
  const uniqueSlugs = new Set();
  let offset = 0;

  while (offset < limit) {
    const remainingPages = Math.ceil((limit - offset) / pageSize);
    const pagesInWave = Math.min(waveSize, remainingPages);
    const promises = [];
    for (let i = 0; i < pagesInWave; i++) {
      const pageOffset = start + offset + i * pageSize;
      promises.push(
        fetchWithTimeout(`${base}?select=Slug&order=id.asc&limit=${pageSize}&offset=${pageOffset}`, {
          headers,
        }).then((r) => (r.ok ? r.json() : []))
      );
    }
    const batches = await Promise.all(promises);
    let reachedEnd = false;
    for (const batch of batches) {
      if (!Array.isArray(batch) || batch.length < pageSize) reachedEnd = true;
      if (!Array.isArray(batch)) continue;
      for (const row of batch) {
        const s = cleanDynamicSlug(row?.Slug || row?.slug || '');
        if (s) uniqueSlugs.add(s);
      }
    }
    if (reachedEnd || uniqueSlugs.size >= limit) break;
    offset += pagesInWave * pageSize;
  }

  return [...uniqueSlugs].slice(0, limit);
}

/* ─── Reactive Client Store for FloatingWhatsAppButton Context ─── */
let activeDynamicContext = null;
const contextListeners = new Set();

export function setActiveDynamicLandingContext(ctx) {
  activeDynamicContext = ctx || null;
  for (const fn of contextListeners) {
    try {
      fn(activeDynamicContext);
    } catch {
      // ignore listener errors
    }
  }
}

export function getActiveDynamicLandingContext() {
  return activeDynamicContext;
}

export function subscribeActiveDynamicLandingContext(listener) {
  contextListeners.add(listener);
  return () => contextListeners.delete(listener);
}

export function syncPrimarySeoImageAttributes(pageTitle) {
  if (typeof document === 'undefined' || !pageTitle) return;
  const cleanTitle = String(pageTitle).trim();
  if (!cleanTitle) return;

  const tagged = document.querySelectorAll(
    'img[data-seo-hero-img], img[data-seo-landing-img]'
  );
  if (tagged.length > 0) {
    tagged.forEach((img) => {
      img.setAttribute('alt', cleanTitle);
      img.setAttribute('title', cleanTitle);
    });
    return;
  }

  // Flotillas has a gradient hero. Its first image is a client logo.
  if (document.querySelector('main .flotillas-hero-sec')) return;
  const fallbackImg = document.querySelector('main img');
  if (fallbackImg) {
    fallbackImg.setAttribute('alt', cleanTitle);
    fallbackImg.setAttribute('title', cleanTitle);
  }
}

/**
 * Updates browser <head> tags & FAQPage JSON-LD dynamically when navigating via SPA.
 */
export function applyDynamicHeadTags({
  title,
  description,
  canonicalUrl,
  ogImage,
  imageTitle = '',
  robots = 'index, follow',
  faqJsonLd = null,
  serviceJsonLd = null,
}) {
  if (typeof document === 'undefined') return () => {};

  const upsertTag = (selector, createEl, attr, val) => {
    if (!val) return;
    let el = document.head.querySelector(selector);
    if (!el) {
      el = createEl();
      document.head.appendChild(el);
    }
    el.setAttribute(attr, val);
  };

  if (title) {
    document.title = title;
    syncPrimarySeoImageAttributes(imageTitle || title);
    upsertTag(
      'meta[property="og:title"]',
      () => {
        const m = document.createElement('meta');
        m.setAttribute('property', 'og:title');
        return m;
      },
      'content',
      title
    );
    upsertTag(
      'meta[name="twitter:title"]',
      () => {
        const m = document.createElement('meta');
        m.setAttribute('name', 'twitter:title');
        return m;
      },
      'content',
      title
    );
  }

  if (description) {
    upsertTag(
      'meta[name="description"]',
      () => {
        const m = document.createElement('meta');
        m.setAttribute('name', 'description');
        return m;
      },
      'content',
      description
    );
    upsertTag(
      'meta[property="og:description"]',
      () => {
        const m = document.createElement('meta');
        m.setAttribute('property', 'og:description');
        return m;
      },
      'content',
      description
    );
    upsertTag(
      'meta[name="twitter:description"]',
      () => {
        const m = document.createElement('meta');
        m.setAttribute('name', 'twitter:description');
        return m;
      },
      'content',
      description
    );
  }

  if (robots) {
    upsertTag(
      'meta[name="robots"]',
      () => {
        const m = document.createElement('meta');
        m.setAttribute('name', 'robots');
        return m;
      },
      'content',
      robots
    );
  }

  if (canonicalUrl) {
    upsertTag(
      'link[rel="canonical"]',
      () => {
        const l = document.createElement('link');
        l.setAttribute('rel', 'canonical');
        return l;
      },
      'href',
      canonicalUrl
    );
    upsertTag(
      'meta[property="og:url"]',
      () => {
        const m = document.createElement('meta');
        m.setAttribute('property', 'og:url');
        return m;
      },
      'content',
      canonicalUrl
    );
  }

  if (ogImage) {
    upsertTag(
      'meta[property="og:image"]',
      () => {
        const m = document.createElement('meta');
        m.setAttribute('property', 'og:image');
        return m;
      },
      'content',
      ogImage
    );
  }

  // Reuse the server-rendered scripts on first load and replace them on navigation.
  const setJsonLd = (id, data) => {
    let scriptEl = document.getElementById(id);
    if (!data) {
      scriptEl?.remove();
      return;
    }
    if (!scriptEl) {
      scriptEl = document.createElement('script');
      scriptEl.type = 'application/ld+json';
      scriptEl.id = id;
      document.head.appendChild(scriptEl);
    }
    scriptEl.textContent = JSON.stringify(data);
    return scriptEl;
  };
  const faqScript = setJsonLd('jasman-dynamic-faq-jsonld', faqJsonLd);
  const serviceScript = setJsonLd('jasman-dynamic-service-jsonld', serviceJsonLd);

  return () => {
    faqScript?.remove();
    serviceScript?.remove();
  };
}
