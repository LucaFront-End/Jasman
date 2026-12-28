import { serviciosPorZona } from '../data/serviciosPorZonaData.js';
import { CANONICAL_ORIGIN, DEFAULT_OG_IMAGE } from '../data/seoMetadata.js';
import { buildServiceJsonLd } from '../data/seoHtmlInjector.js';
import {
  buildAutomotrizDynamicContent,
  buildFaqJsonLd,
  normalizeFraseMidSentence,
} from './dynamicSeoService.js';

// Compartido por React y Vercel. La ficha nunca modifica la ubicación de Supabase,
// que también se usa en la página de zona, las migas de pan y los enlaces de WhatsApp.
export function buildServicioZonaSeo(landing, service, isCiudadAlias = false) {
  const template = serviciosPorZona[service.slug];
  const zona = landing.zona;
  const h1 = `${service.title} en ${zona}`;
  const frase = normalizeFraseMidSentence(template?.frase || service.title, zona);
  const render = (text) => text.replace(/\(Zona,Estado\)|\(Frase\)/g, (token) =>
    token === '(Frase)' ? `${frase} en ${zona}` : zona
  );

  const page = {
    ...landing,
    tituloPagina: h1,
    imageTitle: h1,
    excerpt: template ? render(template.excerpt) : service.description,
    tituloSeo: template ? render(template.tituloSeo) : `${h1} | JASMAN Automotriz`,
    metadescripcion: template ? render(template.metadescripcion) : `${h1}. ${service.description}`,
    parrafoSeo: template ? render(template.parrafoSeo) : landing.parrafoSeo,
  };
  const content = buildAutomotrizDynamicContent(landing);
  if (template) {
    content.faqHook = render(template.faqHook);
    content.faqExcerpt = render(template.faqExcerpt);
    content.faqs = template.faqs.map(({ question, answer }) => ({
      question: render(question),
      answer: render(answer),
    }));
  }

  const path = `${encodeURIComponent(landing.slug)}/${encodeURIComponent(service.slug)}`;
  const meta = {
    title: page.tituloSeo,
    description: page.metadescripcion,
    canonicalUrl: `${CANONICAL_ORIGIN}/servicios/${path}`,
    ogImage: DEFAULT_OG_IMAGE,
    imageTitle: h1,
    robots: isCiudadAlias ? 'noindex, follow' : 'index, follow',
    faqJsonLd: buildFaqJsonLd(content.faqs),
    serviceJsonLd: buildServiceJsonLd({
      title: h1,
      description: page.metadescripcion,
      slug: path,
      areaServed: zona,
    }),
  };
  return { page, content, meta };
}
