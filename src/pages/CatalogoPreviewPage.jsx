import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { C, F } from '../hooks/useAnimations';
import { useDynamicSeoLanding } from '../hooks/useDynamicSeoLanding';
import TiendaNavbar from '../components/tienda/TiendaNavbar';
import TiendaCatalogSection from '../components/tienda/TiendaCatalogSection';
import TiendaCartDrawer from '../components/tienda/TiendaCartDrawer';
import TiendaAuthModal from '../components/tienda/TiendaAuthModal';
import FirstPurchasePopup from '../components/tienda/FirstPurchasePopup';
import TiendaLiveChatWidget from '../components/tienda/TiendaLiveChatWidget';
import DynamicLocationSeoSections from '../components/DynamicLocationSeoSections';
import {
  CANONICAL_ORIGIN,
  DEFAULT_STORE_OG_IMAGE,
} from '../data/seoMetadata';
import {
  applyDynamicHeadTags,
  buildDynamicFaqJsonLd,
} from '../services/dynamicSeoService';
import {
  ArrowLeft,
  ArrowRight,
  Truck,
  MapPin,
} from 'lucide-react';

export default function CatalogoPreviewPage() {
  const { slug: rawDynamicSlug } = useParams();
  const {
    isDynamicRoute,
    landing: dynamicLanding,
    loading: loadingDynamic,
    notFound: notFoundDynamic,
  } = useDynamicSeoLanding(rawDynamicSlug, 'tires');

  useEffect(() => {
    if (!isDynamicRoute) return undefined;

    if (dynamicLanding) {
      return applyDynamicHeadTags({
        title: dynamicLanding.tituloSeo,
        description: dynamicLanding.metadescripcion,
        canonicalUrl: `${CANONICAL_ORIGIN}/llantas/catalogo/${encodeURIComponent(dynamicLanding.slug)}`,
        ogImage: DEFAULT_STORE_OG_IMAGE,
        imageTitle: dynamicLanding.titulo || dynamicLanding.tituloPagina,
        robots: 'index, follow',
        faqJsonLd: buildDynamicFaqJsonLd(dynamicLanding, 'tires'),
      });
    }

    if (notFoundDynamic) {
      return applyDynamicHeadTags({
        title: 'Página no encontrada | JASMAN TIRES',
        description:
          'La página solicitada no existe o ya no está disponible en el catálogo de JASMAN TIRES.',
        canonicalUrl: '',
        ogImage: DEFAULT_STORE_OG_IMAGE,
        robots: 'noindex, nofollow',
        faqJsonLd: null,
      });
    }

    return undefined;
  }, [isDynamicRoute, dynamicLanding, notFoundDynamic]);

  return (
    <div style={{ background: '#F5F5F7', minHeight: '100vh', color: C.navy }}>
      <TiendaNavbar />
      <TiendaCartDrawer />
      <TiendaAuthModal />
      <FirstPurchasePopup />
      <TiendaLiveChatWidget />
      <figure
        aria-hidden="true"
        style={{ margin: 0, width: 0, height: 0, overflow: 'hidden' }}
      >
        <img
          src="/images/service-tires.png"
          alt={
            dynamicLanding
              ? dynamicLanding.titulo || dynamicLanding.tituloPagina
              : 'Catálogo de Llantas en México | JASMAN TIRES'
          }
          title={
            dynamicLanding
              ? dynamicLanding.titulo || dynamicLanding.tituloPagina
              : 'Catálogo de Llantas en México | JASMAN TIRES'
          }
          data-seo-hero-img="true"
          width="1200"
          height="630"
        />
      </figure>

      {/* Minimalist Architectural Top Header for the Full Catalog Page */}
      <div
        className="jasman-catalogo-top-header"
        style={{
          background: '#F5F5F7',
          padding: '106px 24px 6px',
        }}
      >
        <div
          className="jasman-catalogo-top-inner"
          style={{
            maxWidth: 1260,
            margin: '0 auto',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 14,
          }}
        >
          {/* Left: Back to Store Landing */}
          <div
            className="jasman-catalogo-back-wrap"
            style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}
          >
            <Link
              to={dynamicLanding ? '/llantas/catalogo' : '/llantas'}
              className="jasman-catalogo-back-pill"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                padding: '9px 18px',
                borderRadius: 9999,
                background: '#FFFFFF',
                border: '1px solid rgba(26, 31, 54, 0.08)',
                boxShadow: '0 4px 14px rgba(26, 31, 54, 0.03)',
                color: C.navy,
                fontFamily: F.heading,
                fontSize: 11.5,
                fontWeight: 800,
                letterSpacing: '0.06em',
                textTransform: 'uppercase',
                textDecoration: 'none',
              }}
            >
              <ArrowLeft size={14} color={C.red} />{' '}
              {dynamicLanding ? 'Catálogo General' : 'Inicio Tienda'}
            </Link>
          </div>

          {/* Right: Store Value Pills */}
          <div
            className="jasman-catalogo-perks-wrap"
            style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}
          >
            {[
              { icon: Truck, label: 'Entrega a Domicilio Gratis', short: 'Envío Gratis' },
              { icon: MapPin, label: '+80 Sucursales Jasman', short: '+80 Sucursales' },
            ].map((item) => {
              const IconComp = item.icon;
              return (
                <div
                  key={item.label}
                  className="jasman-catalogo-perk-pill"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    padding: '7px 13px',
                    borderRadius: 9999,
                    background: '#FFFFFF',
                    border: '1px solid rgba(26, 31, 54, 0.07)',
                    fontSize: 11.5,
                    fontWeight: 700,
                    color: C.navy,
                  }}
                >
                  <IconComp size={13} color={C.red} style={{ flexShrink: 0 }} />
                  <span className="jasman-perk-full">{item.label}</span>
                  <span className="jasman-perk-short" style={{ display: 'none' }}>
                    {item.short}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {isDynamicRoute && loadingDynamic && !dynamicLanding ? (
        <div
          style={{
            minHeight: '60vh',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '80px 24px',
          }}
        >
          <div
            style={{
              width: 38,
              height: 38,
              borderRadius: '50%',
              border: '3px solid rgba(26,31,54,0.12)',
              borderTopColor: C.red,
              animation: 'jasmanTiresDynSpin 0.8s linear infinite',
              marginBottom: 14,
            }}
          />
          <span
            style={{
              fontFamily: F.heading,
              fontSize: 12,
              fontWeight: 800,
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              color: '#64748B',
            }}
          >
            Cargando catálogo JASMAN Tires...
          </span>
          <style>{`@keyframes jasmanTiresDynSpin { to { transform: rotate(360deg); } }`}</style>
        </div>
      ) : isDynamicRoute && notFoundDynamic && !dynamicLanding ? (
        <div
          style={{
            maxWidth: 620,
            margin: '48px auto 96px',
            padding: '44px 32px',
            borderRadius: 28,
            background: '#FFFFFF',
            border: '1px solid rgba(26, 31, 54, 0.08)',
            boxShadow: '0 14px 40px rgba(26, 31, 54, 0.05)',
            textAlign: 'center',
          }}
        >
          <span
            style={{
              fontFamily: F.heading,
              fontSize: 11,
              fontWeight: 800,
              letterSpacing: '0.16em',
              textTransform: 'uppercase',
              color: C.red,
            }}
          >
            JASMAN TIRES · 404
          </span>
          <h1
            style={{
              fontFamily: F.heading,
              fontSize: 'clamp(1.6rem, 3vw, 2.1rem)',
              fontWeight: 900,
              color: C.navy,
              margin: '10px 0 12px',
            }}
          >
            Esta página del catálogo no está disponible
          </h1>
          <p
            style={{
              fontSize: 14.5,
              color: '#475569',
              lineHeight: 1.65,
              margin: '0 0 24px',
            }}
          >
            Explora nuestro catálogo oficial de llantas con envío gratis a todo México e
            instalación en más de 70 sucursales JASMAN.
          </p>
          <Link
            to="/llantas/catalogo"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              padding: '13px 26px',
              borderRadius: 14,
              background: C.red,
              color: '#FFFFFF',
              fontFamily: F.heading,
              fontWeight: 800,
              fontSize: 13.5,
              textDecoration: 'none',
            }}
          >
            Ver catálogo de llantas <ArrowRight size={16} />
          </Link>
        </div>
      ) : (
        <>
          {/* Full Interactive Catalog with Dynamic Hook & Excerpt on top when active */}
          <TiendaCatalogSection
            id="catalogo-tienda"
            isFullCatalogPage={true}
            dynamicLanding={dynamicLanding}
          />

          {/* Dynamic 32-State Vector Map + SEO Paragraph + 8 JASMAN Tires FAQs + CTA */}
          {dynamicLanding && (
            <DynamicLocationSeoSections
              landing={dynamicLanding}
              kind="tires"
              onPrimaryAction={() => {
                const el = document.getElementById('catalogo-tienda');
                if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }}
            />
          )}
        </>
      )}

      <style>{`
        @media (max-width: 640px) {
          .jasman-catalogo-top-header {
            padding: 90px 14px 2px !important;
          }
          .jasman-catalogo-top-inner {
            flex-wrap: nowrap !important;
            overflow-x: auto !important;
            gap: 8px !important;
            scrollbar-width: none;
            -ms-overflow-style: none;
          }
          .jasman-catalogo-top-inner::-webkit-scrollbar {
            display: none;
          }
          .jasman-catalogo-back-wrap,
          .jasman-catalogo-perks-wrap {
            flex-wrap: nowrap !important;
            gap: 6px !important;
            flex-shrink: 0 !important;
          }
          .jasman-catalogo-back-pill {
            padding: 6px 12px !important;
            font-size: 10px !important;
            gap: 5px !important;
            white-space: nowrap !important;
          }
          .jasman-catalogo-perk-pill {
            padding: 6px 10px !important;
            font-size: 10px !important;
            gap: 5px !important;
            white-space: nowrap !important;
          }
          .jasman-perk-full {
            display: none !important;
          }
          .jasman-perk-short {
            display: inline !important;
          }
        }
      `}</style>
    </div>
  );
}
