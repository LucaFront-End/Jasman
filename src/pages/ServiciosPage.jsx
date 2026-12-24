import { useState, useMemo, useEffect } from 'react';
import { Link } from 'react-router-dom';
import PageHero from '../components/PageHero';
import ServiceActionCard from '../components/ServiceActionCard';
import DynamicLocationSeoSections from '../components/DynamicLocationSeoSections';
import { C, F } from '../hooks/useAnimations';
import { useDynamicSeoLanding } from '../hooks/useDynamicSeoLanding';
import { servicios, paquetes, serviceCategories } from '../data/serviciosData';
import {
  CANONICAL_ORIGIN,
  DEFAULT_OG_IMAGE,
} from '../data/seoMetadata';
import {
  applyDynamicHeadTags,
  buildDynamicFaqJsonLd,
  setActiveDynamicLandingContext,
} from '../services/dynamicSeoService';
import { buildDynamicLandingWhatsAppUrl } from '../utils/whatsappLinks';
import {
  ArrowRight,
  Sparkles,
  Search,
  MessageCircle,
  MapPin,
} from 'lucide-react';

export default function ServiciosPage({ dynamicSlug = '' }) {
  const {
    isDynamicRoute,
    landing: dynamicLanding,
    loading: loadingDynamic,
    notFound: notFoundDynamic,
  } = useDynamicSeoLanding(dynamicSlug, 'servicios');

  const [activeCategory, setActiveCategory] = useState('Todos');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    if (!isDynamicRoute) {
      setActiveDynamicLandingContext(null);
      return undefined;
    }

    if (dynamicLanding) {
      setActiveDynamicLandingContext({
        landing: dynamicLanding,
        serviceTitle: '',
      });
      const cleanupHead = applyDynamicHeadTags({
        title: dynamicLanding.tituloSeo,
        description: dynamicLanding.metadescripcion,
        canonicalUrl: `${CANONICAL_ORIGIN}/servicios/${encodeURIComponent(dynamicLanding.slug)}`,
        ogImage: DEFAULT_OG_IMAGE,
        imageTitle: dynamicLanding.titulo || dynamicLanding.tituloPagina,
        robots: 'index, follow',
        faqJsonLd: buildDynamicFaqJsonLd(dynamicLanding, 'servicios'),
      });
      return () => {
        setActiveDynamicLandingContext(null);
        cleanupHead();
      };
    }

    if (notFoundDynamic) {
      setActiveDynamicLandingContext(null);
      return applyDynamicHeadTags({
        title: 'Página no encontrada | JASMAN Automotriz',
        description:
          'La página solicitada no existe o ya no está disponible en JASMAN Automotriz.',
        canonicalUrl: '',
        ogImage: DEFAULT_OG_IMAGE,
        robots: 'noindex, nofollow',
        faqJsonLd: null,
      });
    }

    return undefined;
  }, [isDynamicRoute, dynamicLanding, notFoundDynamic]);

  const filteredPackages = useMemo(() => {
    if (!searchTerm.trim()) return paquetes;
    const term = searchTerm.toLowerCase();
    return paquetes.filter(
      (pkg) =>
        pkg.title.toLowerCase().includes(term) ||
        pkg.description.toLowerCase().includes(term) ||
        pkg.includes.some((inc) => inc.toLowerCase().includes(term))
    );
  }, [searchTerm]);

  const filteredServices = useMemo(() => {
    let list = servicios;
    if (activeCategory !== 'Todos' && activeCategory !== 'Paquetes') {
      list = list.filter((s) => s.category === activeCategory);
    }
    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      list = list.filter(
        (s) =>
          s.title.toLowerCase().includes(term) ||
          s.description.toLowerCase().includes(term) ||
          s.category.toLowerCase().includes(term)
      );
    }
    return list;
  }, [activeCategory, searchTerm]);

  if (isDynamicRoute && loadingDynamic && !dynamicLanding) {
    return (
      <section
        style={{
          minHeight: '72vh',
          background: C.navy,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '140px 24px 80px',
          color: C.white,
        }}
      >
        <div
          style={{
            width: 42,
            height: 42,
            borderRadius: '50%',
            border: '3px solid rgba(255,255,255,0.16)',
            borderTopColor: C.redLight,
            animation: 'jasmanDynSpin 0.8s linear infinite',
            marginBottom: 16,
          }}
        />
        <div
          style={{
            fontFamily: F.heading,
            fontSize: 13,
            fontWeight: 700,
            letterSpacing: '0.1em',
            textTransform: 'uppercase',
            color: 'rgba(255,255,255,0.72)',
          }}
        >
          Cargando servicios automotrices...
        </div>
        <style>{`@keyframes jasmanDynSpin { to { transform: rotate(360deg); } }`}</style>
      </section>
    );
  }

  if (isDynamicRoute && notFoundDynamic && !dynamicLanding) {
    return (
      <>
        <PageHero
          tag="SERVICIOS JASMAN"
          title="Página"
          highlight="no encontrada"
          subtitle="La ubicación o consulta solicitada no se encuentra disponible. Explora todos nuestros servicios automotrices."
          breadcrumbs={[{ label: 'Servicios', href: '/servicios' }, { label: '404' }]}
        />
        <div style={{ padding: '4rem 1.5rem', textAlign: 'center', background: C.light }}>
          <Link
            to="/servicios"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              padding: '13px 26px',
              borderRadius: 14,
              background: C.red,
              color: C.white,
              fontFamily: F.heading,
              fontWeight: 700,
              fontSize: 14,
              textDecoration: 'none',
            }}
          >
            Ver todos los servicios <ArrowRight size={16} />
          </Link>
        </div>
      </>
    );
  }

  const showPackages =
    (activeCategory === 'Todos' || activeCategory === 'Paquetes') &&
    filteredPackages.length > 0;
  const landingTitle = dynamicLanding?.tituloPagina || dynamicLanding?.titulo || '';
  const whatsappLandingTitle =
    dynamicLanding?.titulo || dynamicLanding?.tituloPagina || '';
  const heroWhatsappHref = dynamicLanding
    ? buildDynamicLandingWhatsAppUrl(whatsappLandingTitle)
    : '';

  return (
    <>
      <PageHero
        tag={
          dynamicLanding
            ? `JASMAN AUTOMOTRIZ · ${dynamicLanding.zona}`
            : 'NUESTROS SERVICIOS'
        }
        title={dynamicLanding ? landingTitle : 'Soluciones integrales'}
        highlight={dynamicLanding ? undefined : 'para tu vehículo'}
        subtitle={
          dynamicLanding
            ? dynamicLanding.excerpt
            : 'Más de 30 servicios especializados con técnicos certificados, equipos de última generación y garantía por escrito.'
        }
        breadcrumbs={
          dynamicLanding
            ? [{ label: 'Servicios', href: '/servicios' }, { label: landingTitle }]
            : [{ label: 'Servicios' }]
        }
        image="https://images.unsplash.com/photo-1619642751034-765dfdf7c58e?w=1920&q=80"
        imageTitle={
          dynamicLanding
            ? dynamicLanding.titulo || dynamicLanding.tituloPagina
            : 'Servicios de Taller Mecánico Automotriz | JASMAN'
        }
      >
        {dynamicLanding && (
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              gap: 12,
              marginTop: 26,
            }}
          >
            <a
              href={heroWhatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                padding: '13px 24px',
                borderRadius: 14,
                background: '#25D366',
                color: '#FFFFFF',
                fontFamily: F.heading,
                fontWeight: 800,
                fontSize: 14,
                textDecoration: 'none',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                boxShadow: '0 10px 26px rgba(37, 211, 102, 0.3)',
              }}
            >
              <MessageCircle size={17} />
              <span>Cotizar por WhatsApp</span>
            </a>

            <Link
              to="/sucursales"
              style={{
                padding: '13px 22px',
                borderRadius: 14,
                background: 'rgba(255, 255, 255, 0.1)',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                color: '#FFFFFF',
                fontFamily: F.heading,
                fontWeight: 700,
                fontSize: 14,
                textDecoration: 'none',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
              }}
            >
              <MapPin size={16} color={C.redLight} />
              <span>Ver Sucursales JASMAN</span>
            </Link>
          </div>
        )}
      </PageHero>

      <section
        id="catalogo-servicios"
        style={{ padding: 'clamp(3rem, 6vw, 5rem) 1.5rem', background: C.light }}
      >
        <div style={{ maxWidth: 1300, margin: '0 auto' }}>
          {/* Search + Category tabs on top */}
          <div
            className="servicios-filter-bar"
            style={{
              display: 'flex',
              gap: 16,
              marginBottom: 40,
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '20px 24px',
              borderRadius: 20,
              background: C.white,
              border: `1px solid ${C.border}`,
              boxShadow: '0 4px 20px rgba(0,0,0,0.04)',
            }}
          >
            <div
              className="servicios-filter-cats"
              style={{
                display: 'flex',
                gap: 6,
                flexWrap: 'wrap',
                flex: '1 1 420px',
                minWidth: 0,
              }}
            >
              {serviceCategories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  style={{
                    padding: '9px 20px',
                    borderRadius: 12,
                    border: `1px solid ${activeCategory === cat ? C.red : C.border}`,
                    background: activeCategory === cat ? C.red : C.white,
                    color: activeCategory === cat ? C.white : C.navy,
                    fontFamily: F.heading,
                    fontWeight: 600,
                    fontSize: 13,
                    cursor: 'pointer',
                    transition: 'all 0.3s',
                    boxShadow:
                      activeCategory === cat
                        ? '0 4px 16px rgba(196,30,36,0.2)'
                        : 'none',
                  }}
                >
                  {cat}
                </button>
              ))}
            </div>
            <div
              className="servicios-filter-search"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                padding: '10px 16px',
                borderRadius: 12,
                background: C.light,
                border: `1px solid ${C.border}`,
                flex: '1 1 240px',
                minWidth: 220,
                boxSizing: 'border-box',
              }}
            >
              <Search size={16} color={C.gray} style={{ flexShrink: 0 }} />
              <input
                type="text"
                placeholder="Buscar servicio..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{
                  border: 'none',
                  background: 'none',
                  outline: 'none',
                  flex: 1,
                  minWidth: 0,
                  fontSize: 14,
                  color: C.navy,
                  fontFamily: F.body,
                }}
              />
            </div>
          </div>

          {/* Paquetes destacados con botón de WhatsApp + Ver más detalles */}
          {showPackages && (
            <div style={{ marginBottom: 52 }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  marginBottom: 24,
                }}
              >
                <Sparkles size={24} color={C.red} />
                <h2
                  style={{
                    fontFamily: F.heading,
                    fontWeight: 800,
                    fontSize: 'clamp(1.4rem, 3vw, 2rem)',
                    color: C.navy,
                    margin: 0,
                  }}
                >
                  {dynamicLanding
                    ? `Paquetes de Servicio en ${dynamicLanding.zona}`
                    : 'Paquetes de Servicio'}
                </h2>
              </div>
              <div className="servicios-cards-grid">
                {filteredPackages.map((pkg) => (
                  <ServiceActionCard
                    key={pkg.slug}
                    service={pkg}
                    dynamicLanding={dynamicLanding}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Servicios grid con botón de WhatsApp + Ver más detalles */}
          {activeCategory !== 'Paquetes' && (
            <>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  marginBottom: 24,
                  flexWrap: 'wrap',
                }}
              >
                <h2
                  style={{
                    fontFamily: F.heading,
                    fontWeight: 800,
                    fontSize: 'clamp(1.4rem, 3vw, 2rem)',
                    color: C.navy,
                    margin: 0,
                  }}
                >
                  {activeCategory === 'Todos'
                    ? dynamicLanding
                      ? `Servicios Automotrices · ${dynamicLanding.zona}`
                      : 'Todos los Servicios'
                    : activeCategory}
                </h2>
                <span
                  style={{
                    padding: '4px 14px',
                    borderRadius: 9999,
                    background: 'rgba(196,30,36,0.08)',
                    color: C.red,
                    fontSize: 12,
                    fontWeight: 700,
                    fontFamily: F.heading,
                  }}
                >
                  {filteredServices.length}
                </span>
              </div>

              {activeCategory === 'Llantas' && (
                <div
                  style={{
                    marginBottom: 28,
                    padding: '22px 28px',
                    borderRadius: 20,
                    background: `linear-gradient(135deg, ${C.navy} 0%, #1F2438 100%)`,
                    color: C.white,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: 18,
                    border: '1px solid rgba(255,255,255,0.1)',
                    boxShadow: '0 8px 32px rgba(0,0,0,0.12)',
                  }}
                >
                  <div style={{ maxWidth: 640 }}>
                    <div
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 6,
                        fontSize: 11,
                        fontWeight: 700,
                        color: C.redLight,
                        letterSpacing: '0.08em',
                        textTransform: 'uppercase',
                        marginBottom: 4,
                      }}
                    >
                      <Sparkles size={13} /> TIENDA EN LÍNEA
                    </div>
                    <h3
                      style={{
                        fontFamily: F.heading,
                        fontWeight: 800,
                        fontSize: 20,
                        color: C.white,
                      }}
                    >
                      ¿Buscas comprar llantas en línea con envío o montaje?
                    </h3>
                    <p
                      style={{
                        fontSize: 13,
                        color: 'rgba(255,255,255,0.7)',
                        marginTop: 4,
                        lineHeight: 1.5,
                      }}
                    >
                      Visita nuestro catálogo digital con las mejores marcas
                      (Michelin, Continental, Pirelli, Goodyear, Bridgestone y
                      más) en nuestra <strong>Tienda Jasman en Línea</strong>.
                    </p>
                  </div>
                  <Link
                    to="/llantas"
                    style={{
                      padding: '13px 28px',
                      borderRadius: 14,
                      background: C.red,
                      color: C.white,
                      fontFamily: F.heading,
                      fontWeight: 700,
                      fontSize: 14,
                      textDecoration: 'none',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 8,
                      boxShadow: '0 4px 18px rgba(196,30,36,0.35)',
                      transition: 'all 0.3s ease',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = 'translateY(-2px)';
                      e.currentTarget.style.background = C.redDark;
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = 'translateY(0)';
                      e.currentTarget.style.background = C.red;
                    }}
                  >
                    Ir a Tienda de Llantas <ArrowRight size={16} />
                  </Link>
                </div>
              )}

              <div className="servicios-cards-grid">
                {filteredServices.map((s) => (
                  <ServiceActionCard
                    key={s.slug}
                    service={s}
                    dynamicLanding={dynamicLanding}
                  />
                ))}
              </div>
            </>
          )}

          {filteredServices.length === 0 && activeCategory !== 'Paquetes' && (
            <div
              style={{
                textAlign: 'center',
                padding: '48px 0',
                color: C.gray,
              }}
            >
              No se encontraron servicios. Intenta con otro término de búsqueda.
            </div>
          )}
        </div>
      </section>

      {/* Dynamic Location Map + SEO Paragraph + 8 FAQs + Commercial CTA */}
      {dynamicLanding && (
        <DynamicLocationSeoSections
          landing={dynamicLanding}
          kind="servicios"
        />
      )}

      <style>{`
        .servicios-cards-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 18px;
        }
        .jasman-service-action-card:hover {
          transform: translateY(-3px);
          box-shadow: 0 14px 34px rgba(26, 31, 54, 0.08) !important;
          border-color: rgba(196, 30, 36, 0.22) !important;
        }
        .jasman-service-detail-btn:hover {
          background: #C41E24 !important;
        }
        @media (max-width: 1040px) {
          .servicios-cards-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }
        @media (max-width: 768px) {
          .servicios-filter-bar {
            flex-direction: column !important;
            align-items: stretch !important;
            padding: 14px !important;
            gap: 10px !important;
          }
          .servicios-filter-search {
            order: 1 !important;
            flex: none !important;
            width: 100% !important;
            min-width: 0 !important;
          }
          .servicios-filter-cats {
            order: 2 !important;
            flex: none !important;
            width: 100% !important;
            flex-wrap: nowrap !important;
            overflow-x: auto !important;
            -webkit-overflow-scrolling: touch;
            scrollbar-width: none;
            -ms-overflow-style: none;
            padding-bottom: 2px;
          }
          .servicios-filter-cats::-webkit-scrollbar {
            display: none;
          }
          .servicios-filter-cats button {
            flex: 0 0 auto !important;
            white-space: nowrap !important;
          }
        }
        @media (max-width: 640px) {
          .servicios-cards-grid {
            grid-template-columns: minmax(0, 1fr);
          }
        }
      `}</style>
    </>
  );
}
