/**
 * Pure Node/Browser HTML <head> injector shared between build-time static
 * prerendering (scripts/prerender-seo.mjs) and Vercel SSR fallback (api/promo-page.js).
 */

import { CANONICAL_ORIGIN, DEFAULT_OG_IMAGE } from './seoMetadata.js';

export function escapeHtmlAttr(str = '') {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function buildSeoHeadMarkup({
  title = 'JASMAN | Taller Mecánico Automotriz #1 de México',
  description = 'Conoce JASMAN, Taller Mecánico Automotriz #1 de México. Servicios de alineación y balanceo, cambio de aceite y mantenimiento para tu auto.',
  canonicalUrl = `${CANONICAL_ORIGIN}/`,
  ogImage = DEFAULT_OG_IMAGE,
  ogType = 'website',
  robots = 'index, follow',
  jsonLd = null,
  extraHeadScript = '',
} = {}) {
  const safeTitle = escapeHtmlAttr(title);
  const safeDesc = escapeHtmlAttr(description);
  const safeCanon = canonicalUrl ? escapeHtmlAttr(canonicalUrl) : '';
  const safeRobots = robots ? escapeHtmlAttr(robots) : '';
  const safeOgImage = escapeHtmlAttr(ogImage || DEFAULT_OG_IMAGE);
  const safeOgType = escapeHtmlAttr(ogType || 'website');

  const lines = [
    `<title>${safeTitle}</title>`,
    `<meta name="description" content="${safeDesc}" />`,
  ];

  if (safeRobots) {
    lines.push(`<meta name="robots" content="${safeRobots}" />`);
  }
  if (safeCanon) {
    lines.push(`<link rel="canonical" href="${safeCanon}" />`);
  }

  lines.push(
    `<meta property="og:type" content="${safeOgType}" />`,
    `<meta property="og:site_name" content="JASMAN Automotriz" />`,
    `<meta property="og:locale" content="es_MX" />`,
    `<meta property="og:title" content="${safeTitle}" />`,
    `<meta property="og:description" content="${safeDesc}" />`
  );

  if (safeCanon) {
    lines.push(`<meta property="og:url" content="${safeCanon}" />`);
  }

  lines.push(
    `<meta property="og:image" content="${safeOgImage}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${safeTitle}" />`,
    `<meta name="twitter:description" content="${safeDesc}" />`,
    `<meta name="twitter:image" content="${safeOgImage}" />`
  );

  if (jsonLd) {
    const ldObjects = Array.isArray(jsonLd) ? jsonLd : [jsonLd];
    for (const obj of ldObjects) {
      if (!obj) continue;
      const serialized = JSON.stringify(obj).replace(/</g, '\\u003c');
      const id = obj['@type'] === 'FAQPage'
        ? ' id="jasman-dynamic-faq-jsonld"'
        : obj['@type'] === 'Service'
          ? ' id="jasman-dynamic-service-jsonld"'
          : '';
      lines.push(`<script type="application/ld+json"${id}>${serialized}</script>`);
    }
  }

  if (extraHeadScript) {
    lines.push(extraHeadScript);
  }

  return `<!-- JASMAN_SEO_HEAD_START -->\n    ${lines.join('\n    ')}\n    <!-- JASMAN_SEO_HEAD_END -->`;
}

export function escapeHtmlText(str = '') {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function replaceRootInnerHtml(html, innerHtml = '') {
  const rootMarkerRegex =
    /<!--\s*JASMAN_ROOT_START\s*-->[\s\S]*?<!--\s*JASMAN_ROOT_END\s*-->/i;
  const wrapped = `<!-- JASMAN_ROOT_START -->${innerHtml}<!-- JASMAN_ROOT_END -->`;

  if (rootMarkerRegex.test(html)) {
    return html.replace(rootMarkerRegex, wrapped);
  }
  return html.replace(
    /<div\s+id=["']root["']\s*><\/div>/i,
    `<div id="root">${wrapped}</div>`
  );
}

export function injectSeoIntoHtml(templateHtml = '', meta = {}) {
  const block = buildSeoHeadMarkup(meta);
  const markerRegex =
    /<!--\s*JASMAN_SEO_HEAD_START\s*-->[\s\S]*?<!--\s*JASMAN_SEO_HEAD_END\s*-->/i;

  let nextHtml = markerRegex.test(templateHtml)
    ? templateHtml.replace(markerRegex, block)
    : templateHtml
        .replace(/<title>[\s\S]*?<\/title>/i, '')
        .replace(/<meta\s+name=["']description["'][^>]*>/i, '')
        .replace('</head>', `    ${block}\n  </head>`);

  if (meta.ssrBodyHtml) {
    nextHtml = replaceRootInnerHtml(nextHtml, meta.ssrBodyHtml);
  } else if (meta.title && !/^noindex/i.test(String(meta.robots || ''))) {
    const safeImgTitle = escapeHtmlAttr(meta.imageTitle || meta.title);
    const safeImgSrc = escapeHtmlAttr(meta.ogImage || DEFAULT_OG_IMAGE);
    nextHtml = replaceRootInnerHtml(
      nextHtml,
      `<figure aria-hidden="true" style="margin:0;width:0;height:0;overflow:hidden;"><img data-seo-hero-img="true" src="${safeImgSrc}" alt="${safeImgTitle}" title="${safeImgTitle}" width="1200" height="630" /></figure>`
    );
  } else {
    nextHtml = replaceRootInnerHtml(nextHtml, '');
  }

  return nextHtml;
}

export function buildDynamicLandingSsrBodyHtml(landing, content, isLight = false) {
  if (!landing) return '';
  const isFlotillas = landing.kind === 'flotillas';
  const bg = isFlotillas
    ? 'linear-gradient(155deg, #0B1120 0%, #131B33 55%, #0F152A 100%)'
    : isLight ? '#F5F5F7' : '#0B1120';
  const fg = isLight ? '#1A1F36' : '#FFFFFF';
  const muted = isLight ? '#475569' : 'rgba(255,255,255,0.8)';
  const imgTitle = landing.imageTitle || landing.titulo || landing.tituloPagina || 'JASMAN Automotriz';
  const imgSrc =
    landing.kind === 'tires'
      ? `${CANONICAL_ORIGIN}/images/service-tires.png`
      : `${CANONICAL_ORIGIN}/images/home-about-jasman.jpg`;
  const heroImage = isFlotillas ? '' : `<img data-seo-hero-img="true" src="${escapeHtmlAttr(
    imgSrc
  )}" alt="${escapeHtmlAttr(imgTitle)}" title="${escapeHtmlAttr(
    imgTitle
  )}" width="1200" height="630" style="width:100%;max-width:720px;height:auto;border-radius:16px;margin:0 0 28px;display:block;" />`;
  const faqHtml = Array.isArray(content?.faqs)
    ? content.faqs
        .map(
          (item) =>
            `<article style="margin-bottom:16px;"><h3 style="font-size:17px;margin:0 0 6px;">${escapeHtmlText(
              item.question
            )}</h3><p style="margin:0;line-height:1.65;">${escapeHtmlText(item.answer)}</p></article>`
        )
        .join('')
    : '';

  return `<main style="background:${bg};color:${fg};min-height:100vh;padding:112px 24px 56px;font-family:Montserrat,Inter,sans-serif;"><div style="max-width:1120px;margin:0 auto;"><h1 style="font-size:34px;line-height:1.15;margin:0 0 16px;">${escapeHtmlText(
    landing.tituloPagina || landing.titulo
  )}</h1><p style="font-size:16px;line-height:1.65;color:${muted};margin:0 0 24px;">${escapeHtmlText(
    landing.excerpt
  )}</p>${heroImage}<section style="margin-bottom:32px;"><h2 style="font-size:24px;margin:0 0 12px;">Cobertura en ${escapeHtmlText(
    landing.zona
  )}</h2><p style="font-size:15px;line-height:1.7;color:${muted};margin:0;">${escapeHtmlText(
    landing.parrafoSeo
  )}</p></section>${
    content
      ? `<section style="margin-bottom:32px;"><h2 style="font-size:24px;margin:0 0 10px;">${escapeHtmlText(
          content.faqHook
        )}</h2><p style="font-size:15px;line-height:1.65;color:${muted};margin:0 0 18px;">${escapeHtmlText(
          content.faqExcerpt
        )}</p>${faqHtml}</section><section><h2 style="font-size:24px;margin:0 0 10px;">${escapeHtmlText(
          content.ctaHook
        )}</h2><p style="font-size:15px;line-height:1.65;color:${muted};margin:0;">${escapeHtmlText(
          content.ctaExcerpt
        )}</p></section>`
      : ''
  }</div></main>`;
}

export function buildOrganizationJsonLd(isStore = false) {
  return {
    '@context': 'https://schema.org',
    '@type': isStore ? 'TireShop' : 'AutoRepair',
    name: isStore ? 'JASMAN TIRES' : 'JASMAN Automotriz',
    url: isStore ? `${CANONICAL_ORIGIN}/llantas` : `${CANONICAL_ORIGIN}/`,
    logo: `${CANONICAL_ORIGIN}/favicon.png`,
    telephone: '+52 55 5001 8370',
    areaServed: 'MX',
  };
}

export function buildServiceJsonLd({ title, description, slug, branch = null, areaServed = 'México' }) {
  const url = branch
    ? `${CANONICAL_ORIGIN}/sucursales/${branch.id}/${slug}`
    : `${CANONICAL_ORIGIN}/servicios/${slug}`;
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: branch ? `${title} - JASMAN Suc. ${branch.name}` : title,
    description,
    url,
    provider: {
      '@type': 'AutoRepair',
      name: branch ? `JASMAN Suc. ${branch.name}` : 'JASMAN Automotriz',
      ...(branch?.address
        ? {
            address: {
              '@type': 'PostalAddress',
              streetAddress: branch.address,
              addressLocality: branch.city || '',
              addressRegion: branch.state || '',
              addressCountry: 'MX',
            },
          }
        : {}),
      ...(branch?.phone ? { telephone: branch.phone } : {}),
    },
    areaServed: branch?.city || areaServed,
  };
}

export function buildBranchJsonLd(branch) {
  return {
    '@context': 'https://schema.org',
    '@type': 'AutoRepair',
    name: `JASMAN Automotriz Suc. ${branch.name}`,
    url: `${CANONICAL_ORIGIN}/sucursales/${branch.id}`,
    image: `${CANONICAL_ORIGIN}/images/timeline-2015-presencia-nacional.jpg`,
    ...(branch.phone ? { telephone: branch.phone } : {}),
    address: {
      '@type': 'PostalAddress',
      streetAddress: branch.address || '',
      addressLocality: branch.city || '',
      addressRegion: branch.state || '',
      postalCode: branch.cp || '',
      addressCountry: 'MX',
    },
  };
}

export function buildProductJsonLd({
  name,
  sku,
  brand,
  description,
  canonicalUrl,
  image,
  price,
  inStock = true,
}) {
  const numericPrice = Number(price) || 0;
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name,
    description,
    sku: String(sku || ''),
    image: image ? [image] : undefined,
    brand: brand ? { '@type': 'Brand', name: brand } : undefined,
    ...(numericPrice > 0
      ? {
          offers: {
            '@type': 'Offer',
            url: canonicalUrl,
            priceCurrency: 'MXN',
            price: numericPrice.toFixed(2),
            availability: inStock
              ? 'https://schema.org/InStock'
              : 'https://schema.org/OutOfStock',
            itemCondition: 'https://schema.org/NewCondition',
          },
        }
      : {}),
  };
}
