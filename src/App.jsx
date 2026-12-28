import { lazy, Suspense, useEffect } from 'react';
import { Routes, Route, useLocation, useParams } from 'react-router-dom';
import { servicios, paquetes } from './data/serviciosData';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ScrollProgress from './components/ScrollProgress';
import FloatingWhatsAppButton from './components/FloatingWhatsAppButton';
import TiendaLiveChatWidget from './components/tienda/TiendaLiveChatWidget';
import HomePage from './pages/HomePage';
import NosotrosPage from './pages/NosotrosPage';
import ServiciosPage from './pages/ServiciosPage';
import SucursalesPage from './pages/SucursalesPage';
import SucursalDetailPage from './pages/SucursalDetailPage';
import FlotillasPage from './pages/FlotillasPage';
import BolsaTrabajoPage from './pages/BolsaTrabajoPage';
import VacanteDetailPage from './pages/VacanteDetailPage';
import ProveedoresPage from './pages/ProveedoresPage';
import ContactoPage from './pages/ContactoPage';
import LandingAlineacionPage from './pages/LandingAlineacionPage';
import LandingTiendaPreviewPage from './pages/LandingTiendaPreviewPage';
import LandingTiendaPreviewCopyPage from './pages/LandingTiendaPreviewCopyPage';
import CatalogoPreviewPage from './pages/CatalogoPreviewPage';
import ProductoPreviewPage from './pages/ProductoPreviewPage';
import HomeTiendaPreviewPage from './pages/HomeTiendaPreviewPage';
import CuentaPreviewPage from './pages/CuentaPreviewPage';
import ThankYouPage from './pages/ThankYouPage';
import MetaAdminPage from './pages/MetaAdminPage';
import LinktreePage from './pages/LinktreePage';
import LegalPage from './pages/LegalPage';
import SeoManager from './components/SeoManager';
import TrackingScriptsManager from './components/TrackingScriptsManager';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

const STATIC_SERVICE_SLUGS = new Set(
  [...servicios, ...paquetes].map((s) => String(s.slug || '').toLowerCase())
);

// Keep the full service FAQ library out of the home and store bundles.
const ServiceDetail = lazy(() => import('./pages/ServicioDetailPage'));

function ServicioDetailPage() {
  return (
    <Suspense fallback={
      <div role="status" style={{ minHeight: '72vh', background: '#1A1F36', color: 'white', padding: '140px 24px', textAlign: 'center' }}>
        Cargando servicio…
      </div>
    }>
      <ServiceDetail />
    </Suspense>
  );
}

function ServiciosSlugRouter() {
  const { slug } = useParams();
  const clean = String(slug || '').trim().toLowerCase();
  if (STATIC_SERVICE_SLUGS.has(clean)) {
    return <ServicioDetailPage />;
  }
  return <ServiciosPage dynamicSlug={slug} />;
}

function CiudadSlugRouter() {
  const { slug } = useParams();
  return <ServiciosPage dynamicSlug={slug} />;
}

export default function App() {
  const { pathname } = useLocation();

  // Subdomain detection
  const hostname =
    typeof window !== 'undefined' ? window.location.hostname.toLowerCase() : '';
  const isLlantasSubdomain = hostname.startsWith('llantas.');
  const isPromoSubdomain =
    hostname.startsWith('promociones.') ||
    hostname.startsWith('promocion.') ||
    hostname.startsWith('alineacion.') ||
    hostname.startsWith('landing.');

  const isLlantasStoreRoute =
    isLlantasSubdomain ||
    pathname === '/llantas' ||
    pathname === '/llantas-negro' ||
    pathname === '/llantas-negro-suave' ||
    pathname.startsWith('/llantas/catalogo') ||
    pathname.startsWith('/llantas/producto') ||
    pathname.startsWith('/llantas/cuenta') ||
    pathname.startsWith('/llantas/thank-you') ||
    pathname.startsWith('/thank-you') ||
    pathname.startsWith('/gracias');

  const isDedicatedStoreLanding =
    isLlantasStoreRoute ||
    pathname.startsWith('/landing-tienda-preview') ||
    pathname.startsWith('/landing-tienda-copia') ||
    pathname.startsWith('/landing-tienda-wix');

  const isPromoSlugUnderLlantas =
    pathname.startsWith('/llantas/') && !isLlantasStoreRoute;

  const isMetaAdminRoute =
    pathname === '/admin-meta' ||
    pathname === '/meta-pixel' ||
    pathname === '/configuracion-meta';

  const cleanPathname = pathname.replace(/\/+$/, '').toLowerCase() || '/';
  const isLinktreeSubdomain =
    hostname.startsWith('links.') ||
    hostname.startsWith('linktree.') ||
    hostname.startsWith('bio.') ||
    hostname.startsWith('taplink.');

  const isLinktreeRoute =
    isLinktreeSubdomain ||
    cleanPathname === '/linktree' ||
    cleanPathname === '/links' ||
    cleanPathname === '/taplink' ||
    cleanPathname === '/bio';

  return (
    <>
      <ScrollToTop />
      <SeoManager />
      <TrackingScriptsManager />
      {!isDedicatedStoreLanding && !isMetaAdminRoute && !isLinktreeRoute && <Navbar />}
      {!isLinktreeRoute && <ScrollProgress />}
      <main>
        <Routes>
          <Route
            path="/"
            element={
              isLinktreeSubdomain ? (
                <LinktreePage />
              ) : isLlantasSubdomain ? (
                <LandingTiendaPreviewPage />
              ) : isPromoSubdomain ? (
                <LandingAlineacionPage />
              ) : (
                <HomePage />
              )
            }
          />
          {/* Official Online Tire Store routes under /llantas */}
          <Route path="/llantas" element={<LandingTiendaPreviewPage />} />
          <Route path="/llantas-negro" element={<LandingTiendaPreviewPage darkTheme="obsidian" />} />
          <Route path="/llantas-negro-suave" element={<LandingTiendaPreviewPage darkTheme="charcoal" />} />
          <Route path="/llantas/catalogo" element={<CatalogoPreviewPage />} />
          <Route path="/llantas/catalogo/:slug" element={<CatalogoPreviewPage />} />
          <Route path="/llantas/producto/:id" element={<ProductoPreviewPage />} />
          <Route path="/llantas/cuenta" element={<CuentaPreviewPage />} />
          <Route path="/llantas/thank-you" element={<ThankYouPage />} />
          <Route path="/thank-you" element={<ThankYouPage />} />
          <Route path="/gracias" element={<ThankYouPage />} />
          <Route path="/llantas/:slug" element={<LandingAlineacionPage />} />

          {/* Promotional campaign routes */}
          <Route path="/alineacion-y-balanceo" element={<LandingAlineacionPage key="all" />} />
          <Route path="/alineación-y-balanceo" element={<LandingAlineacionPage key="all" />} />
          <Route
            path="/alineacion-y-balanceo-promo"
            element={<LandingAlineacionPage key="ads" promoVariant="ads" />}
          />
          <Route
            path="/alineacion-y-balanceo-ads"
            element={<LandingAlineacionPage key="ads" promoVariant="ads" />}
          />
          <Route
            path="/promocion-alineacion-y-balanceo"
            element={<LandingAlineacionPage key="ads" promoVariant="ads" />}
          />
          <Route
            path="/alineacion-y-balanceo-promocion-cdmx-octubre"
            element={<LandingAlineacionPage />}
          />
          <Route path="/promociones/:slug" element={<LandingAlineacionPage key={pathname} />} />
          <Route path="/promocion/:slug" element={<LandingAlineacionPage key={pathname} />} />
          <Route path="/promociones" element={<LandingAlineacionPage key={pathname} />} />
          <Route
            path="/promociones/alineacion-y-balanceo"
            element={<LandingAlineacionPage key={pathname} />}
          />

          {/* Main corporate site routes */}
          <Route path="/nosotros" element={<NosotrosPage />} />
          <Route path="/servicios" element={<ServiciosPage />} />
          <Route path="/servicios/:slug" element={<ServiciosSlugRouter />} />
          <Route path="/servicios/:landingSlug/:slug" element={<ServicioDetailPage />} />
          <Route path="/ciudad/:slug" element={<CiudadSlugRouter />} />
          <Route path="/ciudad/:landingSlug/:slug" element={<ServicioDetailPage />} />
          <Route path="/sucursales" element={<SucursalesPage />} />
          <Route path="/sucursales/:slug" element={<SucursalDetailPage />} />
          <Route path="/sucursales/:branchSlug/:slug" element={<ServicioDetailPage />} />
          <Route path="/flotillas" element={<FlotillasPage />} />
          <Route path="/flotillas/:slug" element={<FlotillasPage />} />
          <Route path="/bolsa-de-trabajo" element={<BolsaTrabajoPage />} />
          <Route path="/bolsa-de-trabajo/:id" element={<VacanteDetailPage />} />
          <Route path="/proveedores" element={<ProveedoresPage />} />
          <Route path="/contacto" element={<ContactoPage />} />

          {/* Store preview & OAuth callback aliases (kept active for backwards compatibility) */}
          <Route path="/landing-tienda-preview" element={<LandingTiendaPreviewPage />} />
          <Route path="/landing-tienda-wix" element={<LandingTiendaPreviewPage />} />
          <Route
            path="/landing-tienda-preview-copia"
            element={<LandingTiendaPreviewCopyPage />}
          />
          <Route
            path="/landing-tienda-preview/copia"
            element={<LandingTiendaPreviewCopyPage />}
          />
          <Route
            path="/landing-tienda-copia"
            element={<LandingTiendaPreviewCopyPage />}
          />
          <Route
            path="/landing-tienda-preview/catalogo"
            element={<CatalogoPreviewPage />}
          />
          <Route
            path="/landing-tienda-preview/catalogo/:slug"
            element={<CatalogoPreviewPage />}
          />
          <Route
            path="/landing-tienda-preview/producto/:id"
            element={<ProductoPreviewPage />}
          />
          <Route path="/landing-tienda-preview/cuenta" element={<CuentaPreviewPage />} />
          <Route path="/home-tienda-preview" element={<HomeTiendaPreviewPage />} />

          {/* Protected Meta Pixel & Global Code Admin Console (wixpartner@dilodigitalmx.com only) */}
          <Route path="/admin-meta" element={<MetaAdminPage />} />
          <Route path="/meta-pixel" element={<MetaAdminPage />} />
          <Route path="/configuracion-meta" element={<MetaAdminPage />} />

          {/* Official Legal & Policy routes connected to Wix CMS */}
          <Route path="/aviso-de-privacidad" element={<LegalPage policyKey="privacy" />} />
          <Route path="/politica-de-privacidad" element={<LegalPage policyKey="privacy" />} />
          <Route path="/privacidad" element={<LegalPage policyKey="privacy" />} />
          <Route path="/avisodeprivacidad" element={<LegalPage policyKey="privacy" />} />
          <Route path="/terminos-y-condiciones" element={<LegalPage policyKey="terms" />} />
          <Route path="/terminos" element={<LegalPage policyKey="terms" />} />
          <Route path="/terminosycondiciones" element={<LegalPage policyKey="terms" />} />
          <Route path="/terminosycondciones" element={<LegalPage policyKey="terms" />} />
          <Route path="/términosycondciones" element={<LegalPage policyKey="terms" />} />
          <Route path="/politica-de-reembolso" element={<LegalPage policyKey="refund" />} />
          <Route path="/politica-de-reembolsos" element={<LegalPage policyKey="refund" />} />
          <Route path="/politica-de-devoluciones" element={<LegalPage policyKey="refund" />} />
          <Route path="/reembolsos" element={<LegalPage policyKey="refund" />} />
          <Route path="/devoluciones" element={<LegalPage policyKey="refund" />} />
          <Route path="/devoluciones-y-garantias" element={<LegalPage policyKey="refund" />} />
          <Route path="/garantias" element={<LegalPage policyKey="refund" />} />
          <Route path="/politica-de-envios" element={<LegalPage policyKey="shipping" />} />
          <Route path="/politica-de-envio" element={<LegalPage policyKey="shipping" />} />
          <Route path="/politicadeenvios" element={<LegalPage policyKey="shipping" />} />
          <Route path="/envios" element={<LegalPage policyKey="shipping" />} />
          <Route path="/politicas" element={<LegalPage policyKey="privacy" />} />
          <Route path="/legal/:slug" element={<LegalPage />} />
          <Route path="/politicas/:slug" element={<LegalPage />} />

          {/* Bio / Linktree / Taplink routes connected to Wix CMS "LINKTREE" */}
          <Route path="/linktree" element={<LinktreePage />} />
          <Route path="/links" element={<LinktreePage />} />
          <Route path="/taplink" element={<LinktreePage />} />
          <Route path="/bio" element={<LinktreePage />} />

          {/* Dark Home Landing theme previews (separate URLs, "/" remains intact) */}
          <Route path="/landing-negro" element={<HomePage darkTheme="obsidian" />} />
          <Route path="/landing-negro-suave" element={<HomePage darkTheme="charcoal" />} />

          {/* Catch-all dynamic CMS promotional slug route (matches any slug created in Wix CMS Landingdepromociones) */}
          <Route path="/:slug" element={<LandingAlineacionPage key={pathname} />} />
        </Routes>
      </main>
      {!isLinktreeRoute && <Footer />}
      {/* Main corporate site floating controls: Coupon on bottom-left, Live Chat stacked above WhatsApp on bottom-right */}
      {!isPromoSubdomain &&
        !isDedicatedStoreLanding &&
        !isPromoSlugUnderLlantas &&
        !isMetaAdminRoute &&
        !isLinktreeRoute &&
        !pathname.startsWith('/alineacion') &&
        !pathname.startsWith('/alineación') &&
        !pathname.startsWith('/promocion') && (
          <>
            <TiendaLiveChatWidget
              stackedAboveWhatsApp
              buttonLabel="Chat en Vivo"
              headerTitle="Chat en Vivo · Jasman"
            />
            <FloatingWhatsAppButton />
          </>
        )}
    </>
  );
}
