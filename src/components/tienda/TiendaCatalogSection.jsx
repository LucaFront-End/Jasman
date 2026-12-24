import { useState, useMemo, useEffect, useCallback, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { C, F } from '../../hooks/useAnimations';
import {
  MOST_REQUESTED_MEASURES,
  ALL_OFFICIAL_MENU_BRANDS,
  BRAND_META,
  FEATURED_BRAND_KEYS,
  VEHICLE_TYPE_OPTIONS,
  POPULAR_CAR_MODELS,
  getProductSearchRank,
  useWixCatalogProducts,
} from '../../data/productosMasterData';
import TiendaProductCard from './TiendaProductCard';
import TiendaVehicleSvg from './TiendaVehicleTypeIcons';
import { buildDynamicLandingWhatsAppUrl } from '../../utils/whatsappLinks';
import {
  Search,
  RotateCcw,
  ArrowRight,
  ChevronUp,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  SlidersHorizontal,
  X,
  MessageCircle,
} from 'lucide-react';

function RealisticVehicleSvg({ type, active }) {
  const strokeColor = active ? C.red : C.navy;
  const bodyFill = active ? 'rgba(196, 30, 36, 0.09)' : 'rgba(26, 31, 54, 0.05)';
  const glassFill = active ? 'rgba(196, 30, 36, 0.16)' : 'rgba(26, 31, 54, 0.10)';
  const rimAccent = active ? C.red : '#64748B';

  if (type === 'Auto') {
    return (
      <svg width="118" height="42" viewBox="0 0 148 54" fill="none">
        <ellipse cx="74" cy="48" rx="60" ry="3" fill="rgba(26,31,54,0.10)" />
        <path
          d="M14 36C14 32 18 28 28 26L46 15C52 12 62 11 78 11C93 11 103 13 112 22L131 25C136 26 138 30 138 35V38C138 40 136 41 133 41H121C121 33 115 28 108 28C101 28 95 33 95 41H55C55 33 49 28 42 28C35 28 29 33 29 41H18C15 41 14 39 14 36Z"
          fill={bodyFill}
          stroke={strokeColor}
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <path
          d="M49 24L60 15H76V24H49ZM80 24V15H95L106 24H80Z"
          fill={glassFill}
          stroke={strokeColor}
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        <path d="M132 29L137 31" stroke={C.red} strokeWidth="2.2" strokeLinecap="round" />
        <path d="M15 30L20 30" stroke={C.red} strokeWidth="2.2" strokeLinecap="round" />
        <circle cx="42" cy="40" r="9.5" fill="#FFFFFF" stroke={strokeColor} strokeWidth="2.4" />
        <circle cx="42" cy="40" r="4.5" fill={rimAccent} />
        <circle cx="108" cy="40" r="9.5" fill="#FFFFFF" stroke={strokeColor} strokeWidth="2.4" />
        <circle cx="108" cy="40" r="4.5" fill={rimAccent} />
      </svg>
    );
  }

  if (type === 'Camioneta') {
    return (
      <svg width="118" height="42" viewBox="0 0 148 54" fill="none">
        <ellipse cx="74" cy="48" rx="62" ry="3.2" fill="rgba(26,31,54,0.10)" />
        <path d="M32 9H96" stroke={strokeColor} strokeWidth="1.6" strokeLinecap="round" />
        <path
          d="M14 37V22C14 19 16 17 19 16L27 11C30 10 36 10 44 10H94C100 10 104 12 109 20L130 23C135 24 137 28 137 33V38C137 40 135 41 132 41H122C122 32 115 26 107 26C99 26 92 32 92 41H56C56 32 49 26 41 26C33 26 26 32 26 41H18C15 41 14 39 14 37Z"
          fill={bodyFill}
          stroke={strokeColor}
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <path
          d="M28 21L33 13H56V21H28ZM60 21V13H81V21H60ZM85 21V13H96L103 21H85Z"
          fill={glassFill}
          stroke={strokeColor}
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        <path d="M131 27L136 29" stroke={C.red} strokeWidth="2.2" strokeLinecap="round" />
        <circle cx="41" cy="40" r="10.5" fill="#FFFFFF" stroke={strokeColor} strokeWidth="2.6" />
        <circle cx="41" cy="40" r="5" fill={rimAccent} />
        <circle cx="107" cy="40" r="10.5" fill="#FFFFFF" stroke={strokeColor} strokeWidth="2.6" />
        <circle cx="107" cy="40" r="5" fill={rimAccent} />
      </svg>
    );
  }

  return (
    <svg width="118" height="42" viewBox="0 0 148 54" fill="none">
      <ellipse cx="74" cy="48" rx="64" ry="3.2" fill="rgba(26,31,54,0.10)" />
      <rect
        x="12"
        y="8"
        width="78"
        height="29"
        rx="4"
        fill={bodyFill}
        stroke={strokeColor}
        strokeWidth="2.2"
      />
      <line x1="38" y1="12" x2="38" y2="33" stroke={strokeColor} strokeWidth="1.2" strokeOpacity="0.35" />
      <line x1="64" y1="12" x2="64" y2="33" stroke={strokeColor} strokeWidth="1.2" strokeOpacity="0.35" />
      <path
        d="M90 14H112C117 14 121 16 124 22L134 26C136 27 137 30 137 33V39H90V14Z"
        fill={bodyFill}
        stroke={strokeColor}
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path
        d="M96 18H113L120 25H96V18Z"
        fill={glassFill}
        stroke={strokeColor}
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path d="M14 39H135" stroke={strokeColor} strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="34" cy="41" r="9.5" fill="#FFFFFF" stroke={strokeColor} strokeWidth="2.6" />
      <circle cx="34" cy="41" r="4.5" fill={rimAccent} />
      <circle cx="56" cy="41" r="9.5" fill="#FFFFFF" stroke={strokeColor} strokeWidth="2.6" />
      <circle cx="56" cy="41" r="4.5" fill={rimAccent} />
      <circle cx="114" cy="41" r="9.5" fill="#FFFFFF" stroke={strokeColor} strokeWidth="2.6" />
      <circle cx="114" cy="41" r="4.5" fill={rimAccent} />
    </svg>
  );
}

const VEHICLE_TYPES = ['Auto', 'Camioneta', 'Camión'];

export default function TiendaCatalogSection({
  id = 'catalogo-tienda',
  isHomePreview = false,
  isFullCatalogPage = false,
  forceStaticCatalog = false,
  initialCategory = 'Todos',
  initialBrand = 'Todas',
  initialRim = 'Todos',
  externalMeasure = '',
  externalBrand = '',
  dynamicLanding = null,
}) {
  const navigate = useNavigate();
  const location = useLocation();
  const {
    products: catalogProducts,
    brands: availableBrands,
    rims: availableRims,
    widths: availableWidths,
    profiles: availableProfiles,
  } = useWixCatalogProducts({ forceStatic: forceStaticCatalog });

  // Read initial filters from URL query parameters (?brand=..., ?measure=..., ?vehicle=..., ?carModel=...)
  const initialUrlParams = useMemo(() => {
    const params = new URLSearchParams(location.search);
    return {
      brand: params.get('brand') || initialBrand,
      measure: params.get('measure') || params.get('q') || externalMeasure || '',
      vehicle: params.get('vehicle') || 'Todos',
      carModel: params.get('carModel') || '',
      rim: params.get('rim') || initialRim,
      width: params.get('width') || 'Todos',
      profile: params.get('profile') || 'Todos',
    };
  }, [location.search, initialBrand, initialRim, externalMeasure]);

  const [category, setCategory] = useState(initialCategory);
  const [vehicleType, setVehicleType] = useState(initialUrlParams.vehicle);
  const [carModel, setCarModel] = useState(initialUrlParams.carModel);
  const [brand, setBrand] = useState(initialUrlParams.brand);
  const [rim, setRim] = useState(initialUrlParams.rim);
  const [width, setWidth] = useState(initialUrlParams.width);
  const [profile, setProfile] = useState(initialUrlParams.profile);
  const [searchQuery, setSearchQuery] = useState(initialUrlParams.measure);
  const [sortBy, setSortBy] = useState('featured');
  const [onlyInStock, setOnlyInStock] = useState(false);
  const [visibleCount, setVisibleCount] = useState(
    isFullCatalogPage ? 48 : isHomePreview ? 7 : 12
  );
  const [filtersExpanded, setFiltersExpanded] = useState(
    forceStaticCatalog ? true : false
  );
  const sectionRef = useRef(null);
  const medidasCardRef = useRef(null);
  const vehicleCarouselRef = useRef(null);
  const measuresCarouselRef = useRef(null);
  const brandsCarouselRef = useRef(null);
  const floatingMeasuresCarouselRef = useRef(null);
  const floatingBrandsCarouselRef = useRef(null);
  const [showMobileCompressedBar, setShowMobileCompressedBar] = useState(false);
  const [mobileCompressedExpanded, setMobileCompressedExpanded] = useState(false);

  // Sync when URL query params change (e.g. navigating from Home or Navbar Mega-Menu)
  const [prevSearchStr, setPrevSearchStr] = useState(location.search);
  if (location.search !== prevSearchStr) {
    setPrevSearchStr(location.search);
    const params = new URLSearchParams(location.search);
    const qBrand = params.get('brand');
    const qMeasure = params.get('measure') || params.get('q');
    const qVehicle = params.get('vehicle');
    const qCarModel = params.get('carModel');
    const qRim = params.get('rim');
    const qWidth = params.get('width');
    const qProfile = params.get('profile');

    setBrand(qBrand || 'Todas');
    setSearchQuery(qMeasure || '');
    setVehicleType(qVehicle || 'Todos');
    setCarModel(qCarModel || '');
    setRim(qRim || 'Todos');
    setWidth(qWidth || 'Todos');
    setProfile(qProfile || 'Todos');
  }

  // Sync if parent passes a quick measure or brand selection
  const [prevExtMeasure, setPrevExtMeasure] = useState(externalMeasure);
  if (externalMeasure !== prevExtMeasure) {
    setPrevExtMeasure(externalMeasure);
    if (externalMeasure) setSearchQuery(externalMeasure);
  }

  const [prevExtBrand, setPrevExtBrand] = useState(externalBrand);
  if (externalBrand !== prevExtBrand) {
    setPrevExtBrand(externalBrand);
    if (externalBrand) setBrand(externalBrand);
  }

  // Scroll smoothly to catalog when arriving at /llantas/catalogo with filter query params or hash (skip in-page filter updates)
  useEffect(() => {
    if (isHomePreview || location.state?.inPageFilter) return;
    const hasFilterQuery =
      location.search.includes('brand=') ||
      location.search.includes('measure=') ||
      location.search.includes('vehicle=') ||
      location.search.includes('carModel=') ||
      location.search.includes('rim=') ||
      location.search.includes('width=') ||
      location.search.includes('profile=') ||
      location.hash === `#${id}`;

    if (hasFilterQuery) {
      const timer = setTimeout(() => {
        const el = document.getElementById(id);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 120);
      return () => clearTimeout(timer);
    }
  }, [isHomePreview, location.search, location.hash, location.state, id]);

  // Helper to navigate to the dedicated Catalog page (/landing-tienda-preview/catalogo) with active filters
  const navigateToStoreCatalog = useCallback(
    (overrides = {}, { replace = false } = {}) => {
      const nextBrand = overrides.brand !== undefined ? overrides.brand : brand;
      const nextMeasure = overrides.measure !== undefined ? overrides.measure : searchQuery;
      const nextVehicle = overrides.vehicle !== undefined ? overrides.vehicle : vehicleType;
      const nextCarModel = overrides.carModel !== undefined ? overrides.carModel : carModel;
      const nextRim = overrides.rim !== undefined ? overrides.rim : rim;
      const nextWidth = overrides.width !== undefined ? overrides.width : width;
      const nextProfile = overrides.profile !== undefined ? overrides.profile : profile;

      const params = new URLSearchParams();
      if (nextBrand && nextBrand !== 'Todas') params.set('brand', nextBrand);
      if (nextMeasure && nextMeasure.trim()) params.set('measure', nextMeasure.trim());
      if (nextVehicle && nextVehicle !== 'Todos') params.set('vehicle', nextVehicle);
      if (nextCarModel && nextCarModel.trim()) params.set('carModel', nextCarModel.trim());
      if (nextRim && nextRim !== 'Todos') params.set('rim', nextRim);
      if (nextWidth && nextWidth !== 'Todos') params.set('width', nextWidth);
      if (nextProfile && nextProfile !== 'Todos') params.set('profile', nextProfile);

      const queryString = params.toString();
      const baseCatalogPath = dynamicLanding?.slug
        ? `/llantas/catalogo/${encodeURIComponent(dynamicLanding.slug)}`
        : '/llantas/catalogo';
      const targetUrl = `${baseCatalogPath}${queryString ? `?${queryString}` : ''}`;
      navigate(targetUrl, {
        replace,
        state: replace ? { inPageFilter: true } : undefined,
      });
    },
    [brand, searchQuery, vehicleType, carModel, rim, width, profile, navigate, dynamicLanding]
  );

  useEffect(() => {
    const onUiEvent = (e) => {
      const detail = e?.detail;
      if (!detail || detail.type !== 'FILTER_CATALOG') return;
      if (typeof detail.measure === 'string') {
        setSearchQuery(detail.measure);
        setBrand('Todas');
        setVehicleType('Todos');
        setCarModel('');
      }
      if (typeof detail.brand === 'string') {
        setBrand(detail.brand);
        setSearchQuery('');
        setVehicleType('Todos');
        setCarModel('');
      }
      if (typeof detail.vehicle === 'string') {
        setVehicleType(detail.vehicle);
        setBrand('Todas');
        setSearchQuery('');
        setCarModel(typeof detail.carModel === 'string' ? detail.carModel : '');
      }
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    };
    window.addEventListener('jasman-tienda-ui', onUiEvent);
    return () => window.removeEventListener('jasman-tienda-ui', onUiEvent);
  }, [id]);

  const effectiveSearch = searchQuery;

  const activeCarModelObj = useMemo(() => {
    if (!carModel) return null;
    return (
      POPULAR_CAR_MODELS.find(
        (cm) => cm.id.toLowerCase() === carModel.toLowerCase()
      ) || null
    );
  }, [carModel]);

  const filteredProducts = useMemo(() => {
    const carModelMeasureSet = activeCarModelObj
      ? new Set(
        activeCarModelObj.measures.map((m) =>
          m.replace(/\s+/g, '').toUpperCase()
        )
      )
      : null;

    // Check if catalog has at least 1 exact OEM measure match for the chosen car model
    const hasExactCarModelMeasureMatch =
      carModelMeasureSet &&
      catalogProducts.some((p) =>
        carModelMeasureSet.has(String(p.measure || '').replace(/\s+/g, '').toUpperCase())
      );

    const hasSearch = Boolean(effectiveSearch.trim());
    const ranked = [];

    for (const p of catalogProducts) {
      if (onlyInStock && !p.inStock) continue;

      if (activeCarModelObj && hasExactCarModelMeasureMatch) {
        const normMeasure = String(p.measure || '').replace(/\s+/g, '').toUpperCase();
        if (!carModelMeasureSet.has(normMeasure)) continue;
      } else if (vehicleType !== 'Todos') {
        const matchesVehicle =
          !forceStaticCatalog && Array.isArray(p.vehicleTypes)
            ? p.vehicleTypes.includes(vehicleType) || p.vehicleType === vehicleType
            : p.vehicleType === vehicleType;
        if (!matchesVehicle) continue;
      }

      if (category !== 'Todos' && p.category !== category) continue;
      if (brand !== 'Todas' && p.brand !== brand) continue;
      if (rim !== 'Todos' && p.rim !== rim) continue;
      if (width !== 'Todos' && p.width !== width) continue;
      if (profile !== 'Todos' && p.profile !== profile) continue;

      let searchRank = 0;
      if (hasSearch) {
        const rank = getProductSearchRank(p, effectiveSearch);
        if (rank === null) continue;
        searchRank = rank;
      }

      ranked.push({ p, searchRank });
    }

    return ranked
      .sort((itemA, itemB) => {
        if (hasSearch && itemA.searchRank !== itemB.searchRank) {
          return itemA.searchRank - itemB.searchRank;
        }
        const a = itemA.p;
        const b = itemB.p;
        if (a.inStock !== b.inStock) return a.inStock ? -1 : 1;
        if (sortBy === 'price-asc') {
          return (a.finalPriceTaxExcluded || 999999) - (b.finalPriceTaxExcluded || 999999);
        }
        if (sortBy === 'price-desc') {
          return (b.finalPriceTaxExcluded || 0) - (a.finalPriceTaxExcluded || 0);
        }
        if (sortBy === 'stock-desc') {
          return (b.quantity || 0) - (a.quantity || 0);
        }
        return 0;
      })
      .map((item) => item.p);
  }, [
    catalogProducts,
    activeCarModelObj,
    vehicleType,
    forceStaticCatalog,
    category,
    brand,
    rim,
    width,
    profile,
    effectiveSearch,
    sortBy,
    onlyInStock,
  ]);

  const activeFilterCount =
    (vehicleType !== 'Todos' ? 1 : 0) +
    (carModel ? 1 : 0) +
    (category !== 'Todos' ? 1 : 0) +
    (brand !== 'Todas' ? 1 : 0) +
    (rim !== 'Todos' ? 1 : 0) +
    (width !== 'Todos' ? 1 : 0) +
    (profile !== 'Todos' ? 1 : 0) +
    (onlyInStock ? 1 : 0) +
    (effectiveSearch.trim() ? 1 : 0);

  const resetFilters = () => {
    setVehicleType('Todos');
    setCarModel('');
    setCategory('Todos');
    setBrand('Todas');
    setRim('Todos');
    setWidth('Todos');
    setProfile('Todos');
    setSearchQuery('');
    setOnlyInStock(false);
    setSortBy('featured');
  };

  useEffect(() => {
    if (forceStaticCatalog || isHomePreview || typeof window === 'undefined') {
      return undefined;
    }
    let rafId = 0;
    const evaluateSticky = () => {
      rafId = 0;
      const cardEl = medidasCardRef.current;
      const secEl = sectionRef.current;
      if (!cardEl || !secEl) return;
      const stickyTop =
        window.innerWidth <= 640 ? 64 : window.innerWidth <= 780 ? 68 : 74;
      const cardRect = cardEl.getBoundingClientRect();
      const secRect = secEl.getBoundingClientRect();
      const shouldShow = cardRect.bottom <= stickyTop && secRect.bottom > 180;
      setShowMobileCompressedBar((prev) => (prev === shouldShow ? prev : shouldShow));
      if (!shouldShow) {
        setMobileCompressedExpanded((prev) => (prev ? false : prev));
      }
    };
    const onScrollOrResize = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(evaluateSticky);
    };
    evaluateSticky();
    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScrollOrResize);
      window.removeEventListener('resize', onScrollOrResize);
    };
  }, [forceStaticCatalog, isHomePreview]);

  const displayedProducts = filteredProducts.slice(0, visibleCount);
  const topMeasures = MOST_REQUESTED_MEASURES.slice(0, 8);
  const sliderMeasures = forceStaticCatalog ? topMeasures : MOST_REQUESTED_MEASURES;
  const sliderBrands = useMemo(() => {
    if (forceStaticCatalog) return FEATURED_BRAND_KEYS;
    return [
      ...FEATURED_BRAND_KEYS,
      ...ALL_OFFICIAL_MENU_BRANDS.filter(
        (b) => !FEATURED_BRAND_KEYS.includes(b) && BRAND_META[b]
      ),
    ];
  }, [forceStaticCatalog]);

  return (
    <section
      ref={sectionRef}
      id={id}
      className="jasman-catalog-main-section"
      style={{
        background: '#F5F5F7',
        padding: isHomePreview
          ? '88px 24px'
          : forceStaticCatalog
            ? '104px 24px 128px'
            : '18px 24px 120px',
        position: 'relative',
      }}
    >
      <div style={{ maxWidth: 1260, margin: '0 auto' }}>
        {/* 1. HEADER + REALISTIC VEHICLE SVG SELECTORS IN ONE CLEAN ROW */}
        <div
          className="jasman-catalog-header-row"
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'flex-end',
            justifyContent: 'space-between',
            gap: 24,
            marginBottom: 28,
          }}
        >
          <div style={{ maxWidth: dynamicLanding ? 820 : undefined }}>
            <span
              style={{
                fontFamily: F.heading,
                fontSize: 11,
                fontWeight: 800,
                letterSpacing: '0.22em',
                textTransform: 'uppercase',
                color: C.red,
                display: 'block',
                marginBottom: 8,
              }}
            >
              {dynamicLanding
                ? `JASMAN TIRES · ${dynamicLanding.zona} · ${catalogProducts.length} Referencias`
                : `Catálogo Oficial · ${catalogProducts.length} Referencias`}
            </span>
            {dynamicLanding ? (
              <>
                <h1
                  style={{
                    fontFamily: F.heading,
                    fontSize: 'clamp(1.95rem, 3.8vw, 3.1rem)',
                    fontWeight: 900,
                    color: C.navy,
                    letterSpacing: '-0.035em',
                    lineHeight: 1.06,
                    margin: 0,
                  }}
                >
                  {dynamicLanding.tituloPagina || dynamicLanding.titulo}
                </h1>
                {dynamicLanding.excerpt && (
                  <p
                    style={{
                      fontFamily: F.body,
                      fontSize: 'clamp(0.95rem, 1.35vw, 1.08rem)',
                      color: '#475569',
                      lineHeight: 1.65,
                      margin: '12px 0 0',
                      maxWidth: 740,
                    }}
                  >
                    {dynamicLanding.excerpt}
                  </p>
                )}
                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    gap: 10,
                    marginTop: 14,
                  }}
                >
                  <a
                    href={buildDynamicLandingWhatsAppUrl(
                      dynamicLanding.tituloPagina || dynamicLanding.titulo
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 7,
                      padding: '9px 16px',
                      borderRadius: 9999,
                      background: '#25D366',
                      color: '#FFFFFF',
                      fontFamily: F.heading,
                      fontSize: 12,
                      fontWeight: 800,
                      textDecoration: 'none',
                      boxShadow: '0 6px 18px rgba(37, 211, 102, 0.25)',
                    }}
                  >
                    <MessageCircle size={14} />
                    <span>Cotizar por WhatsApp</span>
                  </a>
                </div>
              </>
            ) : (
              <h2
                style={{
                  fontFamily: F.heading,
                  fontSize: 'clamp(2.1rem, 4.2vw, 3.4rem)',
                  fontWeight: 900,
                  color: C.navy,
                  letterSpacing: '-0.04em',
                  lineHeight: 1.02,
                  margin: 0,
                }}
              >
                Tu medida exacta.
              </h2>
            )}
          </div>

          {/* Legacy 3-vehicle selector on frozen copy vs 8-vehicle minimalist SVG selector on live store */}
          {forceStaticCatalog ? (
            <div
              className="catalog-vehicle-svg-row"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                flexWrap: 'wrap',
              }}
            >
              {VEHICLE_TYPES.map((vtId) => {
                const isSelected = vehicleType === vtId;
                const count = catalogProducts.filter((p) => p.vehicleType === vtId).length;
                return (
                  <button
                    key={vtId}
                    type="button"
                    onClick={() => {
                      const nextVehicle = isSelected ? 'Todos' : vtId;
                      setVehicleType(nextVehicle);
                      if (isFullCatalogPage) {
                        navigateToStoreCatalog({ vehicle: nextVehicle }, { replace: true });
                      }
                    }}
                    aria-label={vtId}
                    title={`${vtId} (${count} modelos)`}
                    style={{
                      position: 'relative',
                      padding: '12px 18px 10px',
                      borderRadius: 20,
                      background: isSelected ? '#FFF5F5' : '#FFFFFF',
                      border: isSelected
                        ? `2px solid ${C.red}`
                        : '1px solid rgba(26, 31, 54, 0.08)',
                      boxShadow: isSelected
                        ? '0 14px 32px rgba(196, 30, 36, 0.12)'
                        : '0 6px 18px rgba(26, 31, 54, 0.03)',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      transform: isSelected ? 'translateY(-2px)' : 'translateY(0)',
                      transition: 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
                    }}
                  >
                    <RealisticVehicleSvg type={vtId} active={isSelected} />
                    <span
                      style={{
                        position: 'absolute',
                        top: 6,
                        right: 8,
                        padding: '2px 7px',
                        borderRadius: 9999,
                        background: isSelected ? C.red : '#F1F5F9',
                        color: isSelected ? '#FFFFFF' : C.navy,
                        fontFamily: F.heading,
                        fontSize: 9.5,
                        fontWeight: 800,
                      }}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}

              {!isFullCatalogPage && (
                <button
                  type="button"
                  onClick={() => navigateToStoreCatalog()}
                  style={{
                    padding: '14px 22px',
                    borderRadius: 9999,
                    border: 'none',
                    background: C.navy,
                    color: C.white,
                    fontFamily: F.heading,
                    fontSize: 11.5,
                    fontWeight: 800,
                    letterSpacing: '0.08em',
                    textTransform: 'uppercase',
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 8,
                  }}
                >
                  Catálogo Completo <ArrowRight size={14} />
                </button>
              )}
            </div>
          ) : (
            !isFullCatalogPage && (
              <button
                type="button"
                onClick={() => navigateToStoreCatalog()}
                style={{
                  padding: '14px 24px',
                  borderRadius: 9999,
                  border: 'none',
                  background: C.navy,
                  color: C.white,
                  fontFamily: F.heading,
                  fontSize: 11.5,
                  fontWeight: 800,
                  letterSpacing: '0.08em',
                  textTransform: 'uppercase',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                }}
              >
                Catálogo Completo <ArrowRight size={14} />
              </button>
            )
          )}
        </div>

        {/* 1B. 8 MINIMALIST VEHICLE TYPE SVG SELECTORS + CAR MODELS BAR (Live Store) */}
        {!forceStaticCatalog && (
          <div className="jasman-catalog-vehicles-block" style={{ marginBottom: 24 }}>
            <div
              className="catalog-mobile-vehicle-carousel-bar"
              style={{ display: 'none' }}
            >
              <span
                style={{
                  fontFamily: F.heading,
                  fontSize: 10,
                  fontWeight: 800,
                  letterSpacing: '0.14em',
                  textTransform: 'uppercase',
                  color: '#64748B',
                }}
              >
                Tipo de vehículo · Desliza
              </span>
              <div style={{ display: 'inline-flex', gap: 6 }}>
                <button
                  type="button"
                  aria-label="Anterior tipo de vehículo"
                  onClick={() => {
                    if (vehicleCarouselRef.current) {
                      vehicleCarouselRef.current.scrollBy({
                        left: -220,
                        behavior: 'smooth',
                      });
                    }
                  }}
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: '50%',
                    border: '1px solid rgba(26, 31, 54, 0.12)',
                    background: '#FFFFFF',
                    color: C.navy,
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                  }}
                >
                  <ChevronLeft size={14} />
                </button>
                <button
                  type="button"
                  aria-label="Siguiente tipo de vehículo"
                  onClick={() => {
                    if (vehicleCarouselRef.current) {
                      vehicleCarouselRef.current.scrollBy({
                        left: 220,
                        behavior: 'smooth',
                      });
                    }
                  }}
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: '50%',
                    border: '1px solid rgba(26, 31, 54, 0.12)',
                    background: '#FFFFFF',
                    color: C.navy,
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                  }}
                >
                  <ChevronRight size={14} />
                </button>
              </div>
            </div>

            <div
              ref={vehicleCarouselRef}
              className="catalog-8vehicles-grid"
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(8, minmax(0, 1fr))',
                gap: 10,
              }}
            >
              {VEHICLE_TYPE_OPTIONS.map((vt) => {
                const isSelected = vehicleType === vt.id;
                const count = catalogProducts.filter((p) =>
                  Array.isArray(p.vehicleTypes)
                    ? p.vehicleTypes.includes(vt.id)
                    : p.vehicleType === vt.id
                ).length;

                return (
                  <button
                    key={vt.id}
                    type="button"
                    className={`jasman-selectable-filter catalog-8vehicle-card${isSelected ? ' is-selected' : ''
                      }`}
                    onClick={() => {
                      const nextVehicle = isSelected ? 'Todos' : vt.id;
                      setVehicleType(nextVehicle);
                      setCarModel('');
                      if (isFullCatalogPage) {
                        navigateToStoreCatalog(
                          { vehicle: nextVehicle, carModel: '' },
                          { replace: true }
                        );
                      }
                    }}
                    title={`${vt.label}: ${vt.modelsText} (${count} llantas)`}
                    style={{
                      position: 'relative',
                      padding: '12px 10px 10px',
                      borderRadius: 18,
                      background: isSelected ? '#FFF5F5' : '#FFFFFF',
                      border: isSelected
                        ? `2px solid ${C.red}`
                        : '1px solid rgba(26, 31, 54, 0.08)',
                      boxShadow: isSelected
                        ? '0 14px 28px rgba(196, 30, 36, 0.13)'
                        : '0 6px 16px rgba(26, 31, 54, 0.03)',
                      cursor: 'pointer',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 6,
                      transform: isSelected ? 'translateY(-2px)' : 'translateY(0)',
                      transition: 'all 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
                    }}
                  >
                    <span
                      style={{
                        position: 'absolute',
                        top: 6,
                        right: 6,
                        padding: '1.5px 6px',
                        borderRadius: 9999,
                        background: isSelected ? C.red : '#F1F5F9',
                        color: isSelected ? '#FFFFFF' : '#64748B',
                        fontFamily: F.heading,
                        fontSize: 8.5,
                        fontWeight: 800,
                      }}
                    >
                      {count}
                    </span>

                    <div style={{ marginTop: 4 }}>
                      <TiendaVehicleSvg
                        type={vt.id}
                        active={isSelected}
                        width={76}
                        height={28}
                      />
                    </div>

                    <div style={{ width: '100%', textAlign: 'center' }}>
                      <div
                        style={{
                          fontFamily: F.heading,
                          fontSize: 11,
                          fontWeight: 900,
                          color: isSelected ? C.red : C.navy,
                          letterSpacing: '-0.01em',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }}
                      >
                        {vt.label}
                      </div>
                      <div
                        style={{
                          fontFamily: F.body,
                          fontSize: 9.5,
                          color: '#64748B',
                          marginTop: 1,
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }}
                      >
                        {vt.modelsText}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Active Vehicle / Compatible Car Models Strip */}
            {(vehicleType !== 'Todos' || activeCarModelObj) && (
              <div
                style={{
                  marginTop: 12,
                  padding: '11px 16px',
                  borderRadius: 18,
                  background: '#FFFFFF',
                  border: '1px solid rgba(196, 30, 36, 0.18)',
                  boxShadow: '0 8px 22px rgba(196, 30, 36, 0.06)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: 10,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                  <span
                    style={{
                      fontFamily: F.heading,
                      fontSize: 10,
                      fontWeight: 800,
                      letterSpacing: '0.14em',
                      textTransform: 'uppercase',
                      color: C.red,
                    }}
                  >
                    {activeCarModelObj
                      ? `Modelo: ${activeCarModelObj.label} (${activeCarModelObj.measures.join(' · ')})`
                      : `Modelos ${vehicleType}:`}
                  </span>

                  {POPULAR_CAR_MODELS.filter((cm) =>
                    vehicleType === 'Todos' ? true : cm.vehicle === vehicleType
                  ).map((cm) => {
                    const isModelActive =
                      activeCarModelObj && activeCarModelObj.id === cm.id;
                    return (
                      <button
                        key={cm.id}
                        type="button"
                        onClick={() => {
                          const nextModel = isModelActive ? '' : cm.id;
                          setCarModel(nextModel);
                          if (isFullCatalogPage) {
                            navigateToStoreCatalog({ carModel: nextModel }, { replace: true });
                          }
                        }}
                        style={{
                          padding: '4px 11px',
                          borderRadius: 9999,
                          border: isModelActive
                            ? `1.5px solid ${C.red}`
                            : '1px solid rgba(26, 31, 54, 0.12)',
                          background: isModelActive ? C.red : '#F8FAFC',
                          color: isModelActive ? '#FFFFFF' : C.navy,
                          fontFamily: F.heading,
                          fontSize: 10.5,
                          fontWeight: 800,
                          cursor: 'pointer',
                          transition: 'all 0.2s ease',
                        }}
                      >
                        {cm.label}
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setVehicleType('Todos');
                    setCarModel('');
                    if (isFullCatalogPage) {
                      navigateToStoreCatalog(
                        { vehicle: 'Todos', carModel: '' },
                        { replace: true }
                      );
                    }
                  }}
                  style={{
                    padding: '5px 11px',
                    borderRadius: 9999,
                    border: 'none',
                    background: 'rgba(26, 31, 54, 0.06)',
                    color: C.navy,
                    fontFamily: F.heading,
                    fontSize: 10.5,
                    fontWeight: 800,
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4,
                  }}
                >
                  <X size={12} /> Quitar filtro
                </button>
              </div>
            )}
          </div>
        )}

        {/* 2. UNIFIED MINIMALIST CONSOLE: MEDIDAS MÁS PEDIDAS + MARCAS MÁS PEDIDAS + BUSCADOR (Collapsible / Expandable) */}
        <div
          id="medidas-pedidas"
          ref={medidasCardRef}
          style={{
            position: 'relative',
            top: 'auto',
            zIndex: 35,
            background: 'rgba(255, 255, 255, 0.96)',
            backdropFilter: 'blur(16px)',
            WebkitBackdropFilter: 'blur(16px)',
            borderRadius: 32,
            border: '1px solid rgba(26, 31, 54, 0.07)',
            padding: filtersExpanded ? '26px 28px' : '16px 24px',
            marginBottom: 32,
            boxShadow: '0 20px 54px rgba(15, 23, 42, 0.05)',
            display: 'flex',
            flexDirection: 'column',
            gap: filtersExpanded ? 24 : 0,
            transition: 'all 0.35s cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        >
          {/* Top Split Bento: Medidas más pedidas (Left) + Marcas más pedidas (Right) */}
          <div
            className="catalog-unified-discovery-grid"
            style={{
              display: 'grid',
              gridTemplateColumns: 'minmax(0, 1.15fr) minmax(0, 0.85fr)',
              gap: 28,
              alignItems: 'stretch',
              maxHeight: filtersExpanded ? 780 : 0,
              opacity: filtersExpanded ? 1 : 0,
              overflow: 'hidden',
              pointerEvents: filtersExpanded ? 'auto' : 'none',
              transition: 'max-height 0.4s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.25s ease',
            }}
          >
            {/* LEFT: Medidas más pedidas */}
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: 12,
                minWidth: 0,
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 8,
                }}
              >
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                  <span
                    style={{
                      width: 18,
                      height: 2.5,
                      borderRadius: 999,
                      background: C.red,
                    }}
                  />
                  <span
                    style={{
                      fontFamily: F.heading,
                      fontSize: 10.5,
                      fontWeight: 800,
                      letterSpacing: '0.18em',
                      textTransform: 'uppercase',
                      color: C.navy,
                    }}
                  >
                    Medidas más <strong style={{ color: C.red }}>pedidas</strong>
                  </span>
                </div>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery('');
                        if (isFullCatalogPage) {
                          navigateToStoreCatalog({ measure: '' }, { replace: true });
                        }
                      }}
                      style={{
                        border: 'none',
                        background: 'transparent',
                        fontFamily: F.heading,
                        fontSize: 10,
                        fontWeight: 700,
                        color: C.red,
                        cursor: 'pointer',
                      }}
                    >
                      Ver todas
                    </button>
                  )}
                  {!forceStaticCatalog && (
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                      <button
                        type="button"
                        aria-label="Medidas anteriores"
                        onClick={() => {
                          measuresCarouselRef.current?.scrollBy({
                            left: -240,
                            behavior: 'smooth',
                          });
                        }}
                        style={{
                          width: 26,
                          height: 26,
                          borderRadius: '50%',
                          border: '1px solid rgba(26, 31, 54, 0.12)',
                          background: '#FFFFFF',
                          color: C.navy,
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          cursor: 'pointer',
                        }}
                      >
                        <ChevronLeft size={13} />
                      </button>
                      <button
                        type="button"
                        aria-label="Siguientes medidas"
                        onClick={() => {
                          measuresCarouselRef.current?.scrollBy({
                            left: 240,
                            behavior: 'smooth',
                          });
                        }}
                        style={{
                          width: 26,
                          height: 26,
                          borderRadius: '50%',
                          border: '1px solid rgba(26, 31, 54, 0.12)',
                          background: '#FFFFFF',
                          color: C.navy,
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          cursor: 'pointer',
                        }}
                      >
                        <ChevronRight size={13} />
                      </button>
                    </div>
                  )}
                </div>
              </div>

              <div
                ref={measuresCarouselRef}
                className={
                  forceStaticCatalog
                    ? 'catalog-measures-pill-grid'
                    : 'catalog-measures-carousel-row'
                }
                style={
                  forceStaticCatalog
                    ? {
                      display: 'grid',
                      gridTemplateColumns: 'repeat(4, 1fr)',
                      gap: 8,
                    }
                    : {
                      display: 'flex',
                      flexWrap: 'nowrap',
                      alignItems: 'center',
                      gap: 8,
                      overflowX: 'auto',
                      scrollSnapType: 'x mandatory',
                      padding: '2px 2px 4px',
                      scrollbarWidth: 'none',
                      msOverflowStyle: 'none',
                      WebkitOverflowScrolling: 'touch',
                    }
                }
              >
                {sliderMeasures.map((m) => {
                  const isSelected =
                    searchQuery.replace(/\s+/g, '').toUpperCase() === m.raw.toUpperCase();
                  return (
                    <button
                      key={m.raw}
                      type="button"
                      className={`jasman-selectable-filter${isSelected ? ' is-selected' : ''
                        }`}
                      onClick={() => {
                        if (!isFullCatalogPage) {
                          navigateToStoreCatalog({ measure: m.raw });
                          return;
                        }
                        const nextMeasure = isSelected ? '' : m.raw;
                        setSearchQuery(nextMeasure);
                        navigateToStoreCatalog({ measure: nextMeasure }, { replace: true });
                      }}
                      style={{
                        ...(forceStaticCatalog
                          ? {}
                          : {
                            flex: '0 0 auto',
                            scrollSnapAlign: 'start',
                            whiteSpace: 'nowrap',
                          }),
                        padding: forceStaticCatalog ? '10px 8px' : '9px 14px',
                        borderRadius: 9999,
                        border: isSelected
                          ? `1.5px solid ${C.red}`
                          : '1px solid rgba(26, 31, 54, 0.14)',
                        background: isSelected ? '#FFF5F5' : '#FAFAFC',
                        cursor: 'pointer',
                        fontFamily: F.heading,
                        fontSize: 12,
                        fontWeight: 800,
                        letterSpacing: '0.01em',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 4,
                        boxShadow: isSelected
                          ? '0 8px 20px rgba(196, 30, 36, 0.10)'
                          : 'none',
                        transition: 'all 0.22s ease',
                      }}
                    >
                      <span style={{ color: C.navy }}>{m.prefix}</span>
                      <span style={{ color: C.red, fontWeight: 900 }}>{m.rim}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* RIGHT: Marcas más pedidas */}
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: 12,
                paddingLeft: 24,
                borderLeft: '1px solid rgba(26, 31, 54, 0.06)',
                minWidth: 0,
              }}
              className="catalog-brands-column"
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 8,
                }}
              >
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                  <span
                    style={{
                      width: 18,
                      height: 2.5,
                      borderRadius: 999,
                      background: C.red,
                    }}
                  />
                  <span
                    style={{
                      fontFamily: F.heading,
                      fontSize: 10.5,
                      fontWeight: 800,
                      letterSpacing: '0.18em',
                      textTransform: 'uppercase',
                      color: C.navy,
                    }}
                  >
                    Marcas más <strong style={{ color: C.red }}>pedidas</strong>
                  </span>
                </div>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  {brand !== 'Todas' && (
                    <button
                      type="button"
                      onClick={() => {
                        setBrand('Todas');
                        if (isFullCatalogPage) {
                          navigateToStoreCatalog({ brand: 'Todas' }, { replace: true });
                        }
                      }}
                      style={{
                        border: 'none',
                        background: 'transparent',
                        fontFamily: F.heading,
                        fontSize: 10,
                        fontWeight: 700,
                        color: C.red,
                        cursor: 'pointer',
                      }}
                    >
                      Todas
                    </button>
                  )}
                  {!forceStaticCatalog && (
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                      <button
                        type="button"
                        aria-label="Marcas anteriores"
                        onClick={() => {
                          brandsCarouselRef.current?.scrollBy({
                            left: -240,
                            behavior: 'smooth',
                          });
                        }}
                        style={{
                          width: 26,
                          height: 26,
                          borderRadius: '50%',
                          border: '1px solid rgba(26, 31, 54, 0.12)',
                          background: '#FFFFFF',
                          color: C.navy,
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          cursor: 'pointer',
                        }}
                      >
                        <ChevronLeft size={13} />
                      </button>
                      <button
                        type="button"
                        aria-label="Siguientes marcas"
                        onClick={() => {
                          brandsCarouselRef.current?.scrollBy({
                            left: 240,
                            behavior: 'smooth',
                          });
                        }}
                        style={{
                          width: 26,
                          height: 26,
                          borderRadius: '50%',
                          border: '1px solid rgba(26, 31, 54, 0.12)',
                          background: '#FFFFFF',
                          color: C.navy,
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          cursor: 'pointer',
                        }}
                      >
                        <ChevronRight size={13} />
                      </button>
                    </div>
                  )}
                </div>
              </div>

              <div
                ref={brandsCarouselRef}
                style={
                  forceStaticCatalog
                    ? {
                      display: 'grid',
                      gridTemplateColumns: 'repeat(5, 1fr)',
                      gap: 8,
                      height: '100%',
                    }
                    : {
                      display: 'flex',
                      flexWrap: 'nowrap',
                      alignItems: 'center',
                      gap: 8,
                      overflowX: 'auto',
                      scrollSnapType: 'x mandatory',
                      padding: '2px 2px 4px',
                      scrollbarWidth: 'none',
                      msOverflowStyle: 'none',
                      WebkitOverflowScrolling: 'touch',
                    }
                }
                className={
                  forceStaticCatalog
                    ? 'catalog-brands-tile-grid'
                    : 'catalog-brands-carousel-row'
                }
              >
                {sliderBrands.map((brandName) => {
                  const meta = BRAND_META[brandName];
                  const active = brand === brandName;
                  return (
                    <button
                      key={brandName}
                      type="button"
                      className={`jasman-selectable-filter${active ? ' is-selected' : ''
                        }`}
                      onClick={() => {
                        if (!isFullCatalogPage) {
                          navigateToStoreCatalog({ brand: brandName });
                          return;
                        }
                        const nextBrand = active ? 'Todas' : brandName;
                        setBrand(nextBrand);
                        navigateToStoreCatalog({ brand: nextBrand }, { replace: true });
                      }}
                      title={brandName}
                      style={{
                        ...(forceStaticCatalog
                          ? { minHeight: 68, padding: '10px 8px' }
                          : {
                            flex: '0 0 112px',
                            minWidth: 112,
                            height: 52,
                            padding: '8px 10px',
                            scrollSnapAlign: 'start',
                          }),
                        borderRadius: 16,
                        border: active
                          ? `1.5px solid ${C.red}`
                          : '1px solid rgba(26, 31, 54, 0.10)',
                        background: active ? '#FFF5F5' : '#FFFFFF',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        boxShadow: active
                          ? '0 10px 22px rgba(196, 30, 36, 0.10)'
                          : '0 2px 8px rgba(26, 31, 54, 0.03)',
                        transition: 'all 0.22s ease',
                      }}
                    >
                      <img
                        src={meta.logo}
                        alt={brandName}
                        style={{
                          height: forceStaticCatalog ? 21 : 20,
                          maxWidth: '92%',
                          width: 'auto',
                          objectFit: 'contain',
                          borderRadius: 3,
                          opacity: active ? 1 : 0.9,
                        }}
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Bottom Slim Precision Search, Parameter Bar & Subir/Bajar Filtros Toggle */}
          <div
            className="catalog-bottom-filter-row"
            style={{
              paddingTop: filtersExpanded ? 18 : 0,
              borderTop: filtersExpanded ? '1px solid rgba(26, 31, 54, 0.06)' : 'none',
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 10,
            }}
          >
            {/* Search + Ancho / Perfil / Rin */}
            <div
              className="catalog-bottom-filter-left"
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                gap: 8,
                flex: 1,
                minWidth: 0,
              }}
            >
              <div
                className="catalog-search-input-wrap"
                style={{ position: 'relative', flex: '1 1 200px', maxWidth: 300 }}
              >
                <Search
                  size={15}
                  style={{
                    position: 'absolute',
                    left: 14,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: '#94A3B8',
                  }}
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Buscar medida, modelo o SKU..."
                  style={{
                    width: '100%',
                    padding: '10px 14px 10px 38px',
                    borderRadius: 9999,
                    border: 'none',
                    background: '#F5F5F7',
                    fontFamily: F.body,
                    fontSize: 12.5,
                    color: C.navy,
                    outline: 'none',
                  }}
                />
              </div>

              {/* Marca select preserved ONLY on frozen legacy copy */}
              {forceStaticCatalog && (
                <select
                  value={brand}
                  onChange={(e) => setBrand(e.target.value)}
                  style={{
                    padding: '10px 14px',
                    borderRadius: 9999,
                    border: 'none',
                    background: brand !== 'Todas' ? C.navy : '#F5F5F7',
                    color: brand !== 'Todas' ? C.white : C.navy,
                    fontFamily: F.heading,
                    fontSize: 11,
                    fontWeight: 700,
                    outline: 'none',
                    cursor: 'pointer',
                  }}
                >
                  {availableBrands.map((b) => (
                    <option key={b} value={b} style={{ background: C.white, color: C.navy }}>
                      {b === 'Todas' ? 'Marca (Todas)' : b}
                    </option>
                  ))}
                </select>
              )}

              {/* Ancho */}
              <select
                value={width}
                onChange={(e) => setWidth(e.target.value)}
                style={{
                  padding: '10px 14px',
                  borderRadius: 9999,
                  border: 'none',
                  background: width !== 'Todos' ? C.navy : '#F5F5F7',
                  color: width !== 'Todos' ? C.white : C.navy,
                  fontFamily: F.heading,
                  fontSize: 11,
                  fontWeight: 700,
                  outline: 'none',
                  cursor: 'pointer',
                }}
              >
                {availableWidths.map((w) => (
                  <option key={w} value={w} style={{ background: C.white, color: C.navy }}>
                    {w === 'Todos' ? 'Ancho' : `Ancho ${w}`}
                  </option>
                ))}
              </select>

              {/* Perfil */}
              <select
                value={profile}
                onChange={(e) => setProfile(e.target.value)}
                style={{
                  padding: '10px 14px',
                  borderRadius: 9999,
                  border: 'none',
                  background: profile !== 'Todos' ? C.navy : '#F5F5F7',
                  color: profile !== 'Todos' ? C.white : C.navy,
                  fontFamily: F.heading,
                  fontSize: 11,
                  fontWeight: 700,
                  outline: 'none',
                  cursor: 'pointer',
                }}
              >
                {availableProfiles.map((pr) => (
                  <option key={pr} value={pr} style={{ background: C.white, color: C.navy }}>
                    {pr === 'Todos' ? 'Perfil' : `Perfil ${pr}`}
                  </option>
                ))}
              </select>

              {/* Rin */}
              <select
                value={rim}
                onChange={(e) => setRim(e.target.value)}
                style={{
                  padding: '10px 14px',
                  borderRadius: 9999,
                  border: 'none',
                  background: rim !== 'Todos' ? C.navy : '#F5F5F7',
                  color: rim !== 'Todos' ? C.white : C.navy,
                  fontFamily: F.heading,
                  fontSize: 11,
                  fontWeight: 700,
                  outline: 'none',
                  cursor: 'pointer',
                }}
              >
                {availableRims.map((r) => (
                  <option key={r} value={r} style={{ background: C.white, color: C.navy }}>
                    {r === 'Todos' ? 'Rin' : `Rin ${r}`}
                  </option>
                ))}
              </select>
            </div>

            {/* Right: Count + Sort + Reset + Subir/Bajar Filtros */}
            <div
              className="catalog-bottom-filter-right"
              style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}
            >
              {activeFilterCount > 0 && (
                <button
                  type="button"
                  onClick={resetFilters}
                  style={{
                    padding: '8px 13px',
                    borderRadius: 9999,
                    border: 'none',
                    background: 'rgba(196,30,36,0.08)',
                    color: C.red,
                    fontFamily: F.heading,
                    fontSize: 11,
                    fontWeight: 800,
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 5,
                  }}
                >
                  <RotateCcw size={12} /> Limpiar ({activeFilterCount})
                </button>
              )}

              <span style={{ fontSize: 12, color: '#64748B', fontFamily: F.body }}>
                <strong style={{ color: C.navy }}>{filteredProducts.length}</strong> modelos
              </span>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                style={{
                  padding: '9px 14px',
                  borderRadius: 9999,
                  border: '1px solid rgba(15, 23, 42, 0.08)',
                  background: '#FFFFFF',
                  fontFamily: F.heading,
                  fontSize: 11,
                  fontWeight: 700,
                  color: C.navy,
                  outline: 'none',
                  cursor: 'pointer',
                }}
              >
                <option value="featured">Destacados</option>
                <option value="price-asc">Menor precio</option>
                <option value="price-desc">Mayor precio</option>
                <option value="stock-desc">Mayor stock</option>
              </select>

              <button
                type="button"
                onClick={() => setFiltersExpanded((prev) => !prev)}
                style={{
                  padding: '9px 14px',
                  borderRadius: 9999,
                  border: '1px solid rgba(26, 31, 54, 0.10)',
                  background: filtersExpanded ? '#F5F5F7' : C.navy,
                  color: filtersExpanded ? C.navy : C.white,
                  fontFamily: F.heading,
                  fontSize: 11,
                  fontWeight: 800,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  transition: 'all 0.22s ease',
                }}
              >
                <SlidersHorizontal size={12} />
                {filtersExpanded ? (
                  <>
                    Subir filtros <ChevronUp size={13} />
                  </>
                ) : (
                  <>
                    Bajar filtros <ChevronDown size={13} />
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* 3. ASYMMETRIC BENTO PRODUCT SHELF GRID */}
        {displayedProducts.length > 0 ? (
          <>
            <div
              className="tienda-bento-product-grid"
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(275px, 1fr))',
                gap: 24,
                gridAutoFlow: 'dense',
              }}
            >
              {displayedProducts.map((product, idx) => {
                const isSpotlight =
                  idx === 0 || (!isHomePreview && (idx === 5 || idx === 10));
                return (
                  <TiendaProductCard
                    key={product.id}
                    product={product}
                    featured={isSpotlight}
                  />
                );
              })}
            </div>

            {filteredProducts.length > visibleCount && (
              <div
                style={{
                  marginTop: 52,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 14,
                  flexWrap: 'wrap',
                }}
              >
                <button
                  type="button"
                  onClick={() => {
                    if (!isFullCatalogPage) {
                      navigateToStoreCatalog();
                      return;
                    }
                    setVisibleCount((prev) => prev + 12);
                  }}
                  style={{
                    padding: '15px 32px',
                    borderRadius: 9999,
                    border: 'none',
                    background: '#FFFFFF',
                    color: C.navy,
                    fontFamily: F.heading,
                    fontSize: 12,
                    fontWeight: 800,
                    letterSpacing: '0.08em',
                    textTransform: 'uppercase',
                    cursor: 'pointer',
                    boxShadow: '0 10px 30px rgba(15, 23, 42, 0.06)',
                  }}
                >
                  Mostrar más ({filteredProducts.length - visibleCount})
                </button>

                {filteredProducts.length - visibleCount > 12 && (
                  <button
                    type="button"
                    onClick={() => {
                      if (!isFullCatalogPage) {
                        navigateToStoreCatalog();
                        return;
                      }
                      setVisibleCount(filteredProducts.length);
                    }}
                    style={{
                      padding: '15px 28px',
                      borderRadius: 9999,
                      border: 'none',
                      background: C.navy,
                      color: C.white,
                      fontFamily: F.heading,
                      fontSize: 12,
                      fontWeight: 700,
                      letterSpacing: '0.08em',
                      textTransform: 'uppercase',
                      cursor: 'pointer',
                    }}
                  >
                    Ver todos ({filteredProducts.length})
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setFiltersExpanded(true);
                    const el = document.getElementById('medidas-pedidas');
                    if (el) {
                      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    }
                  }}
                  style={{
                    padding: '15px 22px',
                    borderRadius: 9999,
                    border: '1px solid rgba(26, 31, 54, 0.12)',
                    background: 'rgba(255, 255, 255, 0.85)',
                    color: C.navy,
                    fontFamily: F.heading,
                    fontSize: 11.5,
                    fontWeight: 800,
                    letterSpacing: '0.06em',
                    textTransform: 'uppercase',
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                  }}
                >
                  <ChevronUp size={14} color={C.red} /> Subir a filtros
                </button>
              </div>
            )}
          </>
        ) : (
          <div
            style={{
              background: '#FFFFFF',
              borderRadius: 28,
              padding: '64px 24px',
              textAlign: 'center',
            }}
          >
            <h3
              style={{
                fontFamily: F.heading,
                fontSize: 22,
                fontWeight: 800,
                color: C.navy,
                margin: '0 0 8px',
              }}
            >
              Sin resultados para esta combinación
            </h3>
            <p style={{ fontSize: 14, color: C.gray, margin: '0 0 22px' }}>
              Restablece los filtros para explorar las {catalogProducts.length} referencias disponibles.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              style={{
                padding: '13px 26px',
                borderRadius: 9999,
                border: 'none',
                background: C.red,
                color: C.white,
                fontFamily: F.heading,
                fontSize: 12,
                fontWeight: 700,
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                cursor: 'pointer',
              }}
            >
              Ver catálogo completo
            </button>
          </div>
        )}
      </div>

      {/* RESPONSIVE FLOATING COMPRESSED STICKY FILTER BAR BELOW NAVBAR WHEN SCROLLING (DESKTOP & MOBILE) */}
      {!forceStaticCatalog && !isHomePreview && showMobileCompressedBar && (
        <>
          {mobileCompressedExpanded && (
            <div
              aria-hidden="true"
              onClick={() => setMobileCompressedExpanded(false)}
              style={{
                position: 'fixed',
                inset: 0,
                background: 'rgba(15, 20, 36, 0.20)',
                zIndex: 935,
              }}
              className="catalog-floating-sticky-backdrop"
            />
          )}
          <div className="catalog-floating-sticky-bar catalog-mobile-sticky-bar">
            <div
              style={{
                background: 'rgba(255, 255, 255, 0.97)',
                backdropFilter: 'saturate(180%) blur(20px)',
                WebkitBackdropFilter: 'saturate(180%) blur(20px)',
                borderRadius: 22,
                border: '1px solid rgba(26, 31, 54, 0.10)',
                boxShadow: '0 16px 42px rgba(15, 23, 42, 0.15)',
                padding: '9px 12px',
              }}
            >
              {/* 1-Row Compressed Bar: Search + Desktop Inline Selects + Filtros / Bajar filtros Pill */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{ position: 'relative', flex: 1, minWidth: 0 }}>
                  <Search
                    size={14}
                    style={{
                      position: 'absolute',
                      left: 11,
                      top: '50%',
                      transform: 'translateY(-50%)',
                      color: '#94A3B8',
                      pointerEvents: 'none',
                    }}
                  />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Buscar medida, marca o SKU..."
                    style={{
                      width: '100%',
                      boxSizing: 'border-box',
                      padding: searchQuery ? '8px 28px 8px 32px' : '8px 12px 8px 32px',
                      borderRadius: 9999,
                      border: '1px solid rgba(26, 31, 54, 0.08)',
                      background: '#F5F5F7',
                      fontFamily: F.body,
                      fontSize: 12,
                      color: C.navy,
                      outline: 'none',
                    }}
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      aria-label="Limpiar búsqueda"
                      onClick={() => {
                        setSearchQuery('');
                        if (isFullCatalogPage) {
                          navigateToStoreCatalog({ measure: '' }, { replace: true });
                        }
                      }}
                      style={{
                        position: 'absolute',
                        right: 6,
                        top: '50%',
                        transform: 'translateY(-50%)',
                        width: 20,
                        height: 20,
                        borderRadius: '50%',
                        border: 'none',
                        background: 'rgba(26, 31, 54, 0.12)',
                        color: C.navy,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                      }}
                    >
                      <X size={11} />
                    </button>
                  )}
                </div>

                {/* Desktop Inline Selects + Counter + Sort */}
                <div
                  className="catalog-floating-desktop-only"
                  style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}
                >
                  <select
                    aria-label="Filtrar por ancho"
                    value={width}
                    onChange={(e) => {
                      const val = e.target.value;
                      setWidth(val);
                      if (isFullCatalogPage) {
                        navigateToStoreCatalog({ width: val }, { replace: true });
                      }
                    }}
                    style={{
                      padding: '8px 12px',
                      borderRadius: 9999,
                      border: '1px solid rgba(26, 31, 54, 0.08)',
                      background: width !== 'Todos' ? C.navy : '#F5F5F7',
                      color: width !== 'Todos' ? C.white : C.navy,
                      fontFamily: F.heading,
                      fontSize: 11.5,
                      fontWeight: 700,
                      outline: 'none',
                      cursor: 'pointer',
                    }}
                  >
                    {availableWidths.map((w) => (
                      <option key={w} value={w} style={{ background: C.white, color: C.navy }}>
                        {w === 'Todos' ? 'Ancho' : `Ancho ${w}`}
                      </option>
                    ))}
                  </select>

                  <select
                    aria-label="Filtrar por perfil"
                    value={profile}
                    onChange={(e) => {
                      const val = e.target.value;
                      setProfile(val);
                      if (isFullCatalogPage) {
                        navigateToStoreCatalog({ profile: val }, { replace: true });
                      }
                    }}
                    style={{
                      padding: '8px 12px',
                      borderRadius: 9999,
                      border: '1px solid rgba(26, 31, 54, 0.08)',
                      background: profile !== 'Todos' ? C.navy : '#F5F5F7',
                      color: profile !== 'Todos' ? C.white : C.navy,
                      fontFamily: F.heading,
                      fontSize: 11.5,
                      fontWeight: 700,
                      outline: 'none',
                      cursor: 'pointer',
                    }}
                  >
                    {availableProfiles.map((pr) => (
                      <option key={pr} value={pr} style={{ background: C.white, color: C.navy }}>
                        {pr === 'Todos' ? 'Perfil' : `Perfil ${pr}`}
                      </option>
                    ))}
                  </select>

                  <select
                    aria-label="Filtrar por rin"
                    value={rim}
                    onChange={(e) => {
                      const val = e.target.value;
                      setRim(val);
                      if (isFullCatalogPage) {
                        navigateToStoreCatalog({ rim: val }, { replace: true });
                      }
                    }}
                    style={{
                      padding: '8px 12px',
                      borderRadius: 9999,
                      border: '1px solid rgba(26, 31, 54, 0.08)',
                      background: rim !== 'Todos' ? C.navy : '#F5F5F7',
                      color: rim !== 'Todos' ? C.white : C.navy,
                      fontFamily: F.heading,
                      fontSize: 11.5,
                      fontWeight: 700,
                      outline: 'none',
                      cursor: 'pointer',
                    }}
                  >
                    {availableRims.map((r) => (
                      <option key={r} value={r} style={{ background: C.white, color: C.navy }}>
                        {r === 'Todos' ? 'Rin' : `Rin ${r}`}
                      </option>
                    ))}
                  </select>

                  {activeFilterCount > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        resetFilters();
                        if (isFullCatalogPage) {
                          navigate('/llantas/catalogo', { replace: true });
                        }
                      }}
                      style={{
                        padding: '8px 11px',
                        borderRadius: 9999,
                        border: 'none',
                        background: 'rgba(196,30,36,0.08)',
                        color: C.red,
                        fontFamily: F.heading,
                        fontSize: 11,
                        fontWeight: 800,
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 4,
                      }}
                    >
                      <RotateCcw size={11} /> Limpiar
                    </button>
                  )}

                  <span
                    style={{
                      fontFamily: F.body,
                      fontSize: 12,
                      color: '#64748B',
                      whiteSpace: 'nowrap',
                      padding: '0 4px',
                    }}
                  >
                    <strong style={{ color: C.navy }}>{filteredProducts.length}</strong> modelos
                  </span>

                  <select
                    aria-label="Ordenar resultados"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    style={{
                      padding: '8px 12px',
                      borderRadius: 9999,
                      border: '1px solid rgba(26, 31, 54, 0.08)',
                      background: '#F5F5F7',
                      color: C.navy,
                      fontFamily: F.heading,
                      fontSize: 11.5,
                      fontWeight: 700,
                      outline: 'none',
                      cursor: 'pointer',
                    }}
                  >
                    <option value="featured">Destacados</option>
                    <option value="price-asc">Menor precio</option>
                    <option value="price-desc">Mayor precio</option>
                    <option value="stock-desc">Mayor stock</option>
                  </select>
                </div>

                <button
                  type="button"
                  onClick={() => setMobileCompressedExpanded((prev) => !prev)}
                  style={{
                    flexShrink: 0,
                    padding: '8px 13px',
                    borderRadius: 9999,
                    border: 'none',
                    background: mobileCompressedExpanded ? C.red : C.navy,
                    color: '#FFFFFF',
                    fontFamily: F.heading,
                    fontSize: 11.5,
                    fontWeight: 800,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 5,
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                  }}
                >
                  <SlidersHorizontal size={12} />
                  <span className="catalog-floating-desktop-label">
                    {mobileCompressedExpanded ? 'Subir filtros' : 'Bajar filtros'}
                  </span>
                  <span className="catalog-floating-mobile-label">Filtros</span>
                  {activeFilterCount > 0 && (
                    <span
                      style={{
                        minWidth: 16,
                        height: 16,
                        padding: '0 4px',
                        borderRadius: 9999,
                        background: mobileCompressedExpanded ? '#FFFFFF' : C.red,
                        color: mobileCompressedExpanded ? C.red : '#FFFFFF',
                        fontSize: 9.5,
                        fontWeight: 900,
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      {activeFilterCount}
                    </span>
                  )}
                  {mobileCompressedExpanded ? (
                    <ChevronUp size={13} />
                  ) : (
                    <ChevronDown size={13} />
                  )}
                </button>
              </div>

              {/* Expandable In-Place Floating Discovery Tray */}
              {mobileCompressedExpanded && (
                <div
                  style={{
                    marginTop: 12,
                    paddingTop: 12,
                    borderTop: '1px solid rgba(26, 31, 54, 0.08)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 12,
                    maxHeight: 'calc(100vh - 132px)',
                    overflowY: 'auto',
                  }}
                >
                  {/* Compact 2x2 Ancho / Perfil / Rin / Ordenar (Mobile & Tablet <= 960px) */}
                  <div
                    className="catalog-floating-mobile-only"
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                      gap: 7,
                    }}
                  >
                    <select
                      value={width}
                      onChange={(e) => {
                        const val = e.target.value;
                        setWidth(val);
                        if (isFullCatalogPage) {
                          navigateToStoreCatalog({ width: val }, { replace: true });
                        }
                      }}
                      style={{
                        padding: '8px 10px',
                        borderRadius: 12,
                        border: '1px solid rgba(26, 31, 54, 0.09)',
                        background: width !== 'Todos' ? C.navy : '#F5F5F7',
                        color: width !== 'Todos' ? C.white : C.navy,
                        fontFamily: F.heading,
                        fontSize: 11,
                        fontWeight: 700,
                        outline: 'none',
                      }}
                    >
                      {availableWidths.map((w) => (
                        <option key={w} value={w} style={{ background: C.white, color: C.navy }}>
                          {w === 'Todos' ? 'Ancho' : `Ancho ${w}`}
                        </option>
                      ))}
                    </select>

                    <select
                      value={profile}
                      onChange={(e) => {
                        const val = e.target.value;
                        setProfile(val);
                        if (isFullCatalogPage) {
                          navigateToStoreCatalog({ profile: val }, { replace: true });
                        }
                      }}
                      style={{
                        padding: '8px 10px',
                        borderRadius: 12,
                        border: '1px solid rgba(26, 31, 54, 0.09)',
                        background: profile !== 'Todos' ? C.navy : '#F5F5F7',
                        color: profile !== 'Todos' ? C.white : C.navy,
                        fontFamily: F.heading,
                        fontSize: 11,
                        fontWeight: 700,
                        outline: 'none',
                      }}
                    >
                      {availableProfiles.map((pr) => (
                        <option key={pr} value={pr} style={{ background: C.white, color: C.navy }}>
                          {pr === 'Todos' ? 'Perfil' : `Perfil ${pr}`}
                        </option>
                      ))}
                    </select>

                    <select
                      value={rim}
                      onChange={(e) => {
                        const val = e.target.value;
                        setRim(val);
                        if (isFullCatalogPage) {
                          navigateToStoreCatalog({ rim: val }, { replace: true });
                        }
                      }}
                      style={{
                        padding: '8px 10px',
                        borderRadius: 12,
                        border: '1px solid rgba(26, 31, 54, 0.09)',
                        background: rim !== 'Todos' ? C.navy : '#F5F5F7',
                        color: rim !== 'Todos' ? C.white : C.navy,
                        fontFamily: F.heading,
                        fontSize: 11,
                        fontWeight: 700,
                        outline: 'none',
                      }}
                    >
                      {availableRims.map((r) => (
                        <option key={r} value={r} style={{ background: C.white, color: C.navy }}>
                          {r === 'Todos' ? 'Rin' : `Rin ${r}`}
                        </option>
                      ))}
                    </select>

                    <select
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value)}
                      style={{
                        padding: '8px 10px',
                        borderRadius: 12,
                        border: '1px solid rgba(26, 31, 54, 0.09)',
                        background: '#F5F5F7',
                        color: C.navy,
                        fontFamily: F.heading,
                        fontSize: 11,
                        fontWeight: 700,
                        outline: 'none',
                      }}
                    >
                      <option value="featured">Destacados</option>
                      <option value="price-asc">Menor precio</option>
                      <option value="price-desc">Mayor precio</option>
                      <option value="stock-desc">Mayor stock</option>
                    </select>
                  </div>

                  {/* Single-Row Discovery Carousels: Medidas + Marcas */}
                  <div
                    className="catalog-unified-discovery-grid"
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '1.15fr 1fr',
                      gap: 20,
                      alignItems: 'start',
                    }}
                  >
                    {/* Column 1: Single-Row Quick Measures Carousel */}
                    <div style={{ minWidth: 0 }}>
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 8,
                          marginBottom: 8,
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <span style={{ width: 12, height: 2, background: C.red, borderRadius: 2 }} />
                          <span
                            style={{
                              fontFamily: F.heading,
                              fontSize: 10,
                              fontWeight: 800,
                              letterSpacing: '0.14em',
                              textTransform: 'uppercase',
                              color: '#64748B',
                            }}
                          >
                            Medidas más pedidas
                          </span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                          <button
                            type="button"
                            aria-label="Medidas anteriores"
                            onClick={() =>
                              floatingMeasuresCarouselRef.current?.scrollBy({
                                left: -240,
                                behavior: 'smooth',
                              })
                            }
                            style={{
                              width: 24,
                              height: 24,
                              borderRadius: '50%',
                              border: '1px solid rgba(26, 31, 54, 0.10)',
                              background: '#FFFFFF',
                              color: C.navy,
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              cursor: 'pointer',
                            }}
                          >
                            <ChevronLeft size={13} />
                          </button>
                          <button
                            type="button"
                            aria-label="Siguientes medidas"
                            onClick={() =>
                              floatingMeasuresCarouselRef.current?.scrollBy({
                                left: 240,
                                behavior: 'smooth',
                              })
                            }
                            style={{
                              width: 24,
                              height: 24,
                              borderRadius: '50%',
                              border: '1px solid rgba(26, 31, 54, 0.10)',
                              background: '#FFFFFF',
                              color: C.navy,
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              cursor: 'pointer',
                            }}
                          >
                            <ChevronRight size={13} />
                          </button>
                        </div>
                      </div>
                      <div
                        ref={floatingMeasuresCarouselRef}
                        className="catalog-measures-carousel-row"
                        style={{
                          display: 'flex',
                          flexWrap: 'nowrap',
                          gap: 8,
                          overflowX: 'auto',
                          scrollSnapType: 'x mandatory',
                          scrollbarWidth: 'none',
                          msOverflowStyle: 'none',
                          paddingBottom: 2,
                        }}
                      >
                        {sliderMeasures.map((m) => {
                          const isSelected =
                            searchQuery.replace(/\s+/g, '').toUpperCase() === m.raw.toUpperCase();
                          return (
                            <button
                              key={m.raw}
                              type="button"
                              onClick={() => {
                                const nextMeasure = isSelected ? '' : m.raw;
                                setSearchQuery(nextMeasure);
                                if (isFullCatalogPage) {
                                  navigateToStoreCatalog({ measure: nextMeasure }, { replace: true });
                                }
                              }}
                              style={{
                                flex: '0 0 auto',
                                whiteSpace: 'nowrap',
                                scrollSnapAlign: 'start',
                                padding: '8px 14px',
                                borderRadius: 9999,
                                border: isSelected
                                  ? `1.5px solid ${C.red}`
                                  : '1px solid rgba(26, 31, 54, 0.12)',
                                background: isSelected ? '#FFF5F5' : '#FFFFFF',
                                fontFamily: F.heading,
                                fontSize: 12,
                                fontWeight: 800,
                                cursor: 'pointer',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 4,
                              }}
                            >
                              <span style={{ color: C.navy }}>{m.prefix}</span>
                              <span style={{ color: C.red, fontWeight: 900 }}>{m.rim}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Column 2: Single-Row Quick Brands Carousel */}
                    <div
                      className="catalog-brands-column"
                      style={{
                        minWidth: 0,
                        paddingLeft: 20,
                        borderLeft: '1px solid rgba(26, 31, 54, 0.06)',
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 8,
                          marginBottom: 8,
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <span style={{ width: 12, height: 2, background: C.red, borderRadius: 2 }} />
                          <span
                            style={{
                              fontFamily: F.heading,
                              fontSize: 10,
                              fontWeight: 800,
                              letterSpacing: '0.14em',
                              textTransform: 'uppercase',
                              color: '#64748B',
                            }}
                          >
                            Marcas más pedidas
                          </span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                          <button
                            type="button"
                            aria-label="Marcas anteriores"
                            onClick={() =>
                              floatingBrandsCarouselRef.current?.scrollBy({
                                left: -240,
                                behavior: 'smooth',
                              })
                            }
                            style={{
                              width: 24,
                              height: 24,
                              borderRadius: '50%',
                              border: '1px solid rgba(26, 31, 54, 0.10)',
                              background: '#FFFFFF',
                              color: C.navy,
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              cursor: 'pointer',
                            }}
                          >
                            <ChevronLeft size={13} />
                          </button>
                          <button
                            type="button"
                            aria-label="Siguientes marcas"
                            onClick={() =>
                              floatingBrandsCarouselRef.current?.scrollBy({
                                left: 240,
                                behavior: 'smooth',
                              })
                            }
                            style={{
                              width: 24,
                              height: 24,
                              borderRadius: '50%',
                              border: '1px solid rgba(26, 31, 54, 0.10)',
                              background: '#FFFFFF',
                              color: C.navy,
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              cursor: 'pointer',
                            }}
                          >
                            <ChevronRight size={13} />
                          </button>
                        </div>
                      </div>
                      <div
                        ref={floatingBrandsCarouselRef}
                        className="catalog-brands-carousel-row"
                        style={{
                          display: 'flex',
                          flexWrap: 'nowrap',
                          gap: 8,
                          overflowX: 'auto',
                          scrollSnapType: 'x mandatory',
                          scrollbarWidth: 'none',
                          msOverflowStyle: 'none',
                          paddingBottom: 2,
                        }}
                      >
                        {sliderBrands.map((brandName) => {
                          const meta = BRAND_META[brandName];
                          const active = brand === brandName;
                          return (
                            <button
                              key={brandName}
                              type="button"
                              onClick={() => {
                                const nextBrand = active ? 'Todas' : brandName;
                                setBrand(nextBrand);
                                if (isFullCatalogPage) {
                                  navigateToStoreCatalog({ brand: nextBrand }, { replace: true });
                                }
                              }}
                              title={brandName}
                              style={{
                                flex: '0 0 98px',
                                minWidth: 98,
                                scrollSnapAlign: 'start',
                                height: 42,
                                padding: '6px 8px',
                                borderRadius: 12,
                                border: active
                                  ? `1.5px solid ${C.red}`
                                  : '1px solid rgba(26, 31, 54, 0.10)',
                                background: active ? '#FFF5F5' : '#FFFFFF',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                cursor: 'pointer',
                              }}
                            >
                              <img
                                src={meta.logo}
                                alt={brandName}
                                style={{
                                  height: 17,
                                  maxWidth: '90%',
                                  width: 'auto',
                                  objectFit: 'contain',
                                }}
                              />
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Bottom Drawer Actions */}
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 8,
                      paddingTop: 8,
                      borderTop: '1px solid rgba(26, 31, 54, 0.06)',
                    }}
                  >
                    {activeFilterCount > 0 ? (
                      <button
                        type="button"
                        onClick={() => {
                          resetFilters();
                          if (isFullCatalogPage) {
                            navigate('/llantas/catalogo', { replace: true });
                          }
                        }}
                        style={{
                          padding: '7px 12px',
                          borderRadius: 9999,
                          border: 'none',
                          background: 'rgba(196,30,36,0.08)',
                          color: C.red,
                          fontFamily: F.heading,
                          fontSize: 10.5,
                          fontWeight: 800,
                          cursor: 'pointer',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 4,
                        }}
                      >
                        <RotateCcw size={11} /> Limpiar ({activeFilterCount})
                      </button>
                    ) : (
                      <span style={{ fontSize: 11.5, color: '#64748B', fontFamily: F.body }}>
                        <strong style={{ color: C.navy }}>{filteredProducts.length}</strong> modelos
                      </span>
                    )}

                    <button
                      type="button"
                      onClick={() => setMobileCompressedExpanded(false)}
                      style={{
                        padding: '8px 16px',
                        borderRadius: 9999,
                        border: 'none',
                        background: C.navy,
                        color: '#FFFFFF',
                        fontFamily: F.heading,
                        fontSize: 11,
                        fontWeight: 800,
                        cursor: 'pointer',
                      }}
                    >
                      Ver {filteredProducts.length} modelos
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </>
      )}

      <style>{`
        .catalog-measures-carousel-row::-webkit-scrollbar,
        .catalog-brands-carousel-row::-webkit-scrollbar {
          display: none;
        }
        .catalog-floating-sticky-bar {
          display: block;
          position: fixed;
          top: 74px;
          left: 24px;
          right: 24px;
          max-width: 1212px;
          margin: 0 auto;
          z-index: 940;
        }
        .catalog-floating-sticky-backdrop {
          display: block;
        }
        .catalog-floating-desktop-only {
          display: flex !important;
        }
        .catalog-floating-mobile-only {
          display: none !important;
        }
        .catalog-floating-desktop-label {
          display: inline;
        }
        .catalog-floating-mobile-label {
          display: none;
        }
        @media (max-width: 960px) {
          .catalog-floating-desktop-only,
          .catalog-floating-desktop-label {
            display: none !important;
          }
          .catalog-floating-mobile-only {
            display: grid !important;
          }
          .catalog-floating-mobile-label {
            display: inline !important;
          }
        }
        @media (min-width: 981px) {
          .catalog-bottom-filter-row,
          .catalog-bottom-filter-left {
            flex-wrap: nowrap !important;
          }
        }
        @media (max-width: 1180px) and (min-width: 781px) {
          .catalog-8vehicles-grid {
            grid-template-columns: repeat(4, minmax(0, 1fr)) !important;
          }
        }
        @media (max-width: 960px) {
          .catalog-unified-discovery-grid {
            grid-template-columns: 1fr !important;
            gap: 20px !important;
          }
          .catalog-brands-column {
            padding-left: 0 !important;
            border-left: none !important;
            padding-top: 16px !important;
            border-top: 1px solid rgba(26, 31, 54, 0.06) !important;
          }
        }
        @media (max-width: 780px) {
          .jasman-catalog-main-section {
            padding: 12px 14px 96px !important;
          }
          .jasman-catalog-header-row {
            margin-bottom: 14px !important;
            gap: 10px !important;
          }
          .jasman-catalog-vehicles-block {
            margin-bottom: 14px !important;
          }
          .catalog-mobile-vehicle-carousel-bar {
            display: flex !important;
            align-items: center;
            justify-content: space-between;
            margin-bottom: 8px;
            padding: 0 2px;
          }
          .catalog-8vehicles-grid {
            display: flex !important;
            flex-wrap: nowrap !important;
            overflow-x: auto !important;
            scroll-snap-type: x mandatory;
            gap: 10px !important;
            padding: 4px 2px 8px !important;
            scrollbar-width: none;
            -ms-overflow-style: none;
            -webkit-overflow-scrolling: touch;
          }
          .catalog-8vehicles-grid::-webkit-scrollbar {
            display: none;
          }
          .catalog-8vehicle-card {
            flex: 0 0 132px !important;
            min-width: 132px !important;
            scroll-snap-align: start;
            padding: 10px 8px 9px !important;
          }
          #medidas-pedidas {
            position: relative !important;
            top: auto !important;
            padding: 14px !important;
            border-radius: 22px !important;
            margin-bottom: 20px !important;
          }
          .catalog-bottom-filter-row {
            flex-direction: column !important;
            align-items: stretch !important;
            gap: 10px !important;
          }
          .catalog-bottom-filter-left {
            flex: 1 1 100% !important;
            width: 100% !important;
          }
          .catalog-search-input-wrap {
            flex: 1 1 100% !important;
            width: 100% !important;
            max-width: 100% !important;
          }
          .catalog-bottom-filter-left select {
            flex: 1 1 calc(33.33% - 6px) !important;
            min-width: 0 !important;
            padding: 9px 10px !important;
            font-size: 11px !important;
          }
          .catalog-bottom-filter-right {
            width: 100% !important;
            justify-content: space-between !important;
          }
          .tienda-spotlight-card {
            grid-column: span 1 !important;
            grid-template-columns: 1fr !important;
          }
          .catalog-measures-pill-grid {
            grid-template-columns: repeat(2, 1fr) !important;
          }
          .catalog-brands-tile-grid {
            grid-template-columns: repeat(3, 1fr) !important;
          }
          .catalog-floating-sticky-bar {
            top: 68px;
            left: 12px;
            right: 12px;
            max-width: none;
          }
          .tienda-bento-product-grid {
            grid-template-columns: 1fr !important;
            gap: 16px !important;
          }
        }
        @media (max-width: 640px) {
          .catalog-floating-sticky-bar {
            top: 64px !important;
          }
        }
      `}</style>
    </section>
  );
}
