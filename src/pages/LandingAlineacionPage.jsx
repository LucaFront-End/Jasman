import { useState, useEffect, useRef } from 'react';
import { Link, useParams, useLocation, useNavigate } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { C, F } from '../hooks/useAnimations';
import {
  sucursalesWithCoords,
  resolvePostalCodeCoords,
  getClosestBranches,
  calculateDistanceKm,
  formatDistance,
} from '../data/postalCodesData';
import {
  searchBranchesSmart,
  geocodeMexicoPlaceAsync,
  normalizeSearchText,
  getBranchCoords,
} from '../utils/branchSearch';
import { getAdsPromoBranches } from '../data/adsPromoBranches';
import {
  extractBranchWhatsAppPhone,
  buildBranchGeneralWhatsAppUrl,
} from '../utils/whatsappLinks';
import {
  getLandingPromotion,
  getWixPostalCode,
  getWixBranches,
  saveBookingLead,
  normalizePromoSlug,
  mergeSucursalesWithWix,
  ALIGNMENT_ROUTE_SLUGS,
} from '../services/wixService';
import { BRAND_META } from '../data/productosMasterData';

const LANDING_BRAND_LOGOS = [
  'Hankook',
  'Laufenn',
  'Michelin',
  'Bridgestone',
  'Continental',
  'Goodyear',
  'Pirelli',
  'Firestone',
  'BFGoodrich',
  'Euzkadi',
  'General Tire',
  'Barum',
  'Kelly',
]
  .map((name) => BRAND_META[name])
  .filter(Boolean);

function normalizeBranchMatchKey(str = '') {
  return String(str)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/jasman\s*automotriz\s*[-–—]?\s*/gi, '')
    .replace(/\b(sucursal|suc\.?)\b/gi, '')
    .replace(/[^a-z0-9]/g, '');
}

function computeBranchesForLocation(loc, branchesList) {
  if (!Array.isArray(branchesList) || branchesList.length === 0) return [];
  if (loc?.searchQuery) {
    const smart = searchBranchesSmart(branchesList, loc.searchQuery, {
      resolvedPlace: loc.resolvedPlace || null,
      maxRadiusKm: 120,
      minResults: 4,
    });
    if (smart.results.length > 0) {
      return smart.results.slice(0, 6).map((b) => {
        const [bLat, bLng] = getBranchCoords(b);
        const dist = calculateDistanceKm(loc.lat, loc.lng, bLat, bLng);
        return {
          ...b,
          lat: bLat,
          lng: bLng,
          distanceKm: dist,
          distanceFormatted: formatDistance(dist),
        };
      });
    }
  }
  return getClosestBranches(loc.lat, loc.lng, 4, branchesList);
}

function upsertHeadMetaTag(selector, createEl, attrName, value) {
  if (typeof document === 'undefined' || !value) return;
  let el = document.head.querySelector(selector);
  if (!el) {
    el = createEl();
    document.head.appendChild(el);
  }
  el.setAttribute(attrName, value);
}

const ES_MONTHS = [
  'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
  'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre',
];

function formatCmsDateEs(isoDate) {
  if (!isoDate || !/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return '';
  const [year, month, day] = isoDate.split('-').map(Number);
  return `${day} de ${ES_MONTHS[(month || 1) - 1] || ''} de ${year}`;
}
import {
  MapPin, Phone, MessageCircle, Navigation, Search, CheckCircle,
  ShieldCheck, Wrench, Trophy, Clock, ArrowRight, Sparkles, AlertCircle,
  Copy, Check, Share2, Compass, Car, ChevronDown, Calendar, Building2,
  Database
} from 'lucide-react';

delete L.Icon.Default.prototype._getIconUrl;

// Custom Leaflet Icons
const branchIcon = new L.DivIcon({
  className: 'jasman-branch-pin',
  html: `<div style="
    width:36px;height:36px;background:#C41E24;border-radius:50%;
    border:3px solid #FFFFFF;box-shadow:0 4px 16px rgba(196,30,36,0.5), 0 0 0 4px rgba(196,30,36,0.25);
    display:flex;align-items:center;justify-content:center;color:#FFFFFF;font-family:'Montserrat',sans-serif;
    font-weight:900;font-size:16px;cursor:pointer;animation:pulseGlow 2s infinite;
  ">J</div>`,
  iconSize: [36, 36],
  iconAnchor: [18, 18],
  popupAnchor: [0, -22],
});

const userPinIcon = new L.DivIcon({
  className: 'user-location-pin',
  html: `<div style="
    width:28px;height:28px;background:#2563EB;border-radius:50%;
    border:3px solid #FFFFFF;box-shadow:0 4px 12px rgba(37,99,235,0.5), 0 0 0 4px rgba(37,99,235,0.25);
    display:flex;align-items:center;justify-content:center;color:#FFFFFF;cursor:pointer;
  ">
    <div style="width:10px;height:10px;background:#FFFFFF;border-radius:50%;"></div>
  </div>`,
  iconSize: [28, 28],
  iconAnchor: [14, 14],
  popupAnchor: [0, -18],
});

const secondaryBranchIcon = new L.DivIcon({
  className: 'jasman-secondary-pin',
  html: `<div style="
    width:24px;height:24px;background:#1A1F36;border-radius:50%;
    border:2px solid #FFFFFF;box-shadow:0 2px 8px rgba(0,0,0,0.3);
    display:flex;align-items:center;justify-content:center;color:#FFFFFF;font-family:'Montserrat',sans-serif;
    font-weight:800;font-size:11px;cursor:pointer;
  ">J</div>`,
  iconSize: [24, 24],
  iconAnchor: [12, 12],
  popupAnchor: [0, -14],
});

const otherBranchIcon = new L.DivIcon({
  className: 'jasman-other-pin',
  html: `<div style="
    width:22px;height:22px;background:#C41E24;border-radius:50%;
    border:2px solid #FFFFFF;box-shadow:0 2px 6px rgba(196,30,36,0.35);
    display:flex;align-items:center;justify-content:center;color:#FFFFFF;font-family:'Montserrat',sans-serif;
    font-weight:800;font-size:10px;cursor:pointer;opacity:0.88;transition:all 0.2s;
  ">J</div>`,
  iconSize: [22, 22],
  iconAnchor: [11, 11],
  popupAnchor: [0, -14],
});

// Map Controller for Dynamic View/Fit Bounds
function MapController({ center, zoom, bounds }) {
  const map = useMap();
  const boundsKey = bounds && bounds.length === 2
    ? `${bounds[0]?.[0]},${bounds[0]?.[1]}|${bounds[1]?.[0]},${bounds[1]?.[1]}`
    : '';
  const centerKey = center ? `${center[0]},${center[1]},${zoom || 13}` : '';

  useEffect(() => {
    if (!map || !map._mapPane) return;
    map.invalidateSize();
    const t1 = setTimeout(() => { if (map._mapPane) map.invalidateSize(); }, 150);
    const t2 = setTimeout(() => { if (map._mapPane) map.invalidateSize(); }, 500);

    try {
      if (bounds && bounds.length === 2) {
        const [[lat1, lng1], [lat2, lng2]] = bounds;
        const isSameSpot = Math.abs(lat1 - lat2) < 0.001 && Math.abs(lng1 - lng2) < 0.001;
        if (isSameSpot) {
          map.setView([lat1, lng1], 14, { animate: false });
        } else {
          map.fitBounds(bounds, { padding: [50, 50], maxZoom: 15, animate: false });
        }
      } else if (center) {
        map.setView(center, zoom || 13, { animate: false });
      }
    } catch {
      // ignore Leaflet mid-unmount transitions
    }

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [boundsKey, centerKey, map]);
  return null;
}

// Popular sample postal codes across Jasman territories for quick selection
const popularPostalCodes = [
  { cp: '02710', label: 'Azcapotzalco (02710)' },
  { cp: '03100', label: 'Del Valle / Benito Juárez (03100)' },
  { cp: '01330', label: 'Santa Fe (01330)' },
  { cp: '06720', label: 'Roma / Cuauhtémoc (06720)' },
  { cp: '53120', label: 'Naucalpan (53120)' },
  { cp: '54060', label: 'Tlalnepantla (54060)' },
  { cp: '50010', label: 'Toluca (50010)' },
  { cp: '76000', label: 'Querétaro (76000)' },
  { cp: '44160', label: 'Guadalajara (44160)' },
  { cp: '37220', label: 'León (37220)' },
  { cp: '36500', label: 'Irapuato (36500)' },
  { cp: '64800', label: 'Monterrey (64800)' },
  { cp: '58270', label: 'Morelia (58270)' },
  { cp: '62740', label: 'Cuautla (62740)' },
  { cp: '42080', label: 'Pachuca (42080)' },
  { cp: '88000', label: 'Nuevo Laredo (88000)' },
];

const adsPopularPostalCodes = [
  { cp: '02710', label: 'Azcapotzalco (02710)' },
  { cp: '03100', label: 'Portales / Vértiz (03100)' },
  { cp: '01330', label: 'Santa Fe / Interlomas (01330)' },
  { cp: '06720', label: 'Polanco / Roma (06720)' },
  { cp: '53120', label: 'Lomas Verdes (53120)' },
  { cp: '54060', label: 'Tlalnepantla (54060)' },
  { cp: '50010', label: 'Toluca (50010)' },
  { cp: '76000', label: 'Querétaro (76000)' },
  { cp: '44160', label: 'Guadalajara (44160)' },
  { cp: '37220', label: 'León / Gto (37220)' },
  { cp: '64800', label: 'Monterrey (64800)' },
  { cp: '58270', label: 'Morelia (58270)' },
  { cp: '62740', label: 'Cuautla (62740)' },
];

export default function LandingAlineacionPage({ promoVariant = 'all' }) {
  const { slug } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const isAdsPromo = promoVariant === 'ads';
  const quickCpList = isAdsPromo ? adsPopularPostalCodes : popularPostalCodes;

  const requestedSlug = isAdsPromo
    ? 'alineacion-y-balanceo-promo'
    : normalizePromoSlug(slug || location.pathname || '');
  const isAlignmentRoute = isAdsPromo || ALIGNMENT_ROUTE_SLUGS.has(requestedSlug);
  const ssrInitialPromo =
    typeof window !== 'undefined' &&
    window.__INITIAL_PROMO__ &&
    normalizePromoSlug(window.__INITIAL_PROMO__.slug) === requestedSlug
      ? window.__INITIAL_PROMO__
      : null;

  // Dynamic promotion state loaded from Wix CMS "Landingdepromociones"
  const [promotion, setPromotion] = useState(() => {
    if (ssrInitialPromo) return ssrInitialPromo;
    if (isAlignmentRoute) {
      return {
        id: 'default-alineacion',
        title: 'Alineación y Balanceo',
        slug: requestedSlug || 'alineacion-y-balanceo',
        headline: 'Alineación y Balanceo en las 4 Llantas',
        subheadline: 'Desde $750.00 MXN (IVA Incluido) · Rin 13" al 17"',
        seoTitle: 'Promoción Alineación y Balanceo desde $750 | JASMAN Automotriz',
        seoDescription:
          'Aprovecha nuestra promoción de Alineación Computarizada 3D y Balanceo en las 4 llantas desde $750 MXN en sucursales participantes JASMAN.',
        seoContent: '',
        bannerImage: '/images/promo-landing-banner.jpg',
        validBranches: [],
        startDate: '',
        endDate: '',
        isAvailable: true,
        availabilityStatus: 'active',
        source: 'wix-connecting',
      };
    }
    return {
      id: 'loading-promo',
      title: 'Promoción Jasman Automotriz',
      slug: requestedSlug || '',
      headline: '',
      subheadline: '',
      seoTitle: '',
      seoDescription: '',
      seoContent: '',
      bannerImage: '',
      validBranches: [],
      startDate: '',
      endDate: '',
      isAvailable: true,
      availabilityStatus: 'active',
      source: 'wix-connecting',
    };
  });
  const [isLoadingPromo, setIsLoadingPromo] = useState(
    () => !ssrInitialPromo && !isAlignmentRoute
  );
  const [allBranches, setAllBranches] = useState([]);
  const [isPromoBranchFiltered, setIsPromoBranchFiltered] = useState(isAdsPromo);
  const [isSyncingCms, setIsSyncingCms] = useState(true);
  const [, setIsWixConnected] = useState(false);

  // Input state
  const [postalCode, setPostalCode] = useState(() => {
    if (typeof window === 'undefined') return '02710';
    const cpParam = new URLSearchParams(window.location.search).get('cp');
    return cpParam && cpParam.toLowerCase() !== 'gps' ? cpParam : '02710';
  });
  const [loading, setLoading] = useState(false);
  const [geoLoading, setGeoLoading] = useState(false);
  const [geoError, setGeoError] = useState(null);

  // Search result state
  const [currentLocation, setCurrentLocation] = useState({
    cp: '02710',
    name: 'Col. San Pedro Xalpa, Azcapotzalco, CDMX',
    lat: 19.4913,
    lng: -99.1985,
    isGps: false,
  });

  const [nearbyBranches, setNearbyBranches] = useState([]);
  const [selectedBranch, setSelectedBranch] = useState(null);
  const [copiedAddress, setCopiedAddress] = useState(false);

  // Appointment Booking State ("Agenda tu servicio desde $750")
  const [bookingName, setBookingName] = useState('');
  const [bookingPhone, setBookingPhone] = useState('');
  const [bookingEmail, setBookingEmail] = useState('');
  const [bookingCar, setBookingCar] = useState('');
  const [bookingDate, setBookingDate] = useState('');
  const [bookingBranchId, setBookingBranchId] = useState('');
  const [confirmedBooking, setConfirmedBooking] = useState(null);
  const [copiedFolio, setCopiedFolio] = useState(false);

  // FAQ Accordion & Mobile controls
  const [openFaq, setOpenFaq] = useState(0);
  const [showOtherBranches, setShowOtherBranches] = useState(false);

  // References
  const searchSectionRef = useRef(null);
  const bookingSectionRef = useRef(null);
  const allBranchesRef = useRef([]);
  const currentLocationRef = useRef(currentLocation);

  // Push / replace browser URL query params (?cp=...&sucursal=...) preserving UTM/ad tracking params
  const updateUrlBranchHistory = ({ branchId, cp } = {}, { replace = false } = {}) => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    if (cp !== undefined) {
      const cleanCp = String(cp || '').trim();
      if (cleanCp) {
        params.set('cp', cleanCp);
      } else {
        params.delete('cp');
      }
    }
    if (branchId !== undefined) {
      const cleanId = String(branchId || '').trim();
      if (cleanId) {
        params.set('sucursal', cleanId);
      } else {
        params.delete('sucursal');
      }
    }
    const qs = params.toString();
    const nextSearch = qs ? `?${qs}` : '';
    if (nextSearch !== window.location.search) {
      navigate({ pathname: location.pathname, search: nextSearch }, { replace });
    }
  };

  const handleSelectBranch = (branch, { replace = false } = {}) => {
    if (!branch) return;
    setSelectedBranch(branch);
    setBookingBranchId(branch.id);
    updateUrlBranchHistory({ branchId: branch.id }, { replace });
  };

  // Helper to hydrate location coords from a URL ?cp=... parameter
  const resolveLocationForQuery = async (rawQuery, activeBranches) => {
    const query = String(rawQuery || '').trim();
    if (!query || query.toLowerCase() === 'gps') return null;
    const cpMatch = query.match(/^(?:c\.?\s*p\.?\s*)?(\d{5})$/i) || query.match(/\b(\d{5})\b/);
    if (cpMatch) {
      const cp = cpMatch[1];
      const wixCp = await getWixPostalCode(cp);
      const resolved = wixCp || (await resolvePostalCodeCoords(cp));
      return {
        cp: resolved.cp,
        name: resolved.name,
        lat: resolved.lat,
        lng: resolved.lng,
        isGps: false,
        searchQuery: null,
        resolvedPlace: null,
      };
    }

    let smart = searchBranchesSmart(activeBranches, query, { maxRadiusKm: 120, minResults: 4 });
    let resolvedPlaceObj = null;
    if (smart.mode === 'empty') {
      const geo = await geocodeMexicoPlaceAsync(query);
      if (geo) {
        resolvedPlaceObj = { query: normalizeSearchText(query), ...geo };
        smart = searchBranchesSmart(activeBranches, query, {
          resolvedPlace: resolvedPlaceObj,
          maxRadiusKm: 120,
          minResults: 4,
        });
      }
    }
    if (smart.results.length > 0) {
      const [lat, lng] =
        smart.mode === 'text'
          ? getBranchCoords(smart.results[0])
          : smart.centerCoords || getBranchCoords(smart.results[0]);
      return {
        cp: query,
        name: smart.contextLabel || `Búsqueda: "${query}"`,
        lat,
        lng,
        isGps: false,
        searchQuery: query,
        resolvedPlace: resolvedPlaceObj,
      };
    }
    return null;
  };

  // Sync with Wix CMS "Landingdepromociones" & "Sucursales"
  useEffect(() => {
    let isSubscribed = true;

    async function syncWixData() {
      try {
        await Promise.resolve();
        if (!isSubscribed) return;
        setIsSyncingCms(true);

        const cleanPathSlug = normalizePromoSlug(location.pathname);
        const currentSlug = isAdsPromo
          ? 'alineacion-y-balanceo-promo'
          : normalizePromoSlug(slug || cleanPathSlug || '');

        const hasMatchingSsr =
          typeof window !== 'undefined' &&
          window.__INITIAL_PROMO__ &&
          normalizePromoSlug(window.__INITIAL_PROMO__.slug) === currentSlug;

        if (!hasMatchingSsr && !isAdsPromo && !ALIGNMENT_ROUTE_SLUGS.has(currentSlug)) {
          setIsLoadingPromo(true);
        }

        const promoPromise = getLandingPromotion(currentSlug);
        const branchesPromise = getWixBranches();

        promoPromise.then((earlyPromo) => {
          if (!isSubscribed || !earlyPromo) return;
          setPromotion(earlyPromo);
          setIsWixConnected(earlyPromo.source === 'wix-cms');
          setIsLoadingPromo(false);
        }).catch(() => {
          if (isSubscribed) setIsLoadingPromo(false);
        });

        const [promoData, wixBranches] = await Promise.all([promoPromise, branchesPromise]);

        if (!isSubscribed) return;

        if (promoData) {
          setPromotion(promoData);
          setIsWixConnected(promoData.source === 'wix-cms');
        }
        setIsLoadingPromo(false);

        // 1. Build complete branch catalog prioritizing live Wix CMS "Sucursales"
        const fullCatalog =
          wixBranches && wixBranches.length > 0 ? wixBranches : sucursalesWithCoords;

        const catalogByWixId = new Map();
        const catalogByKey = new Map();
        for (const b of fullCatalog) {
          if (b.wixId) catalogByWixId.set(String(b.wixId), b);
          if (b.id) catalogByWixId.set(String(b.id), b);
          if (b.name) catalogByKey.set(normalizeBranchMatchKey(b.name), b);
          if (b.fullName) catalogByKey.set(normalizeBranchMatchKey(b.fullName), b);
        }

        // 2. Filter searcher strictly by referenced "sucursalesVlidas" from the active promotion when linked in Wix CMS
        const cmsValidBranches = Array.isArray(promoData?.validBranches)
          ? promoData.validBranches
          : [];

        const filtered = cmsValidBranches
          .map((vb) => {
            const fullMatch =
              catalogByWixId.get(String(vb.wixId || vb.id)) ||
              (!vb.wixId ? catalogByKey.get(normalizeBranchMatchKey(vb.name || vb.fullName || '')) : null);
            if (vb._isIdOnlyStub) return fullMatch || null;
            if (!fullMatch) return vb;
            const cmsPhone = vb.cmsDisplayPhone || fullMatch.cmsDisplayPhone || '';
            const cmsWaPhone = vb.cmsWhatsappPhone || fullMatch.cmsWhatsappPhone || '';
            const resolvedPhone = cmsPhone || vb.phone || fullMatch.phone;
            const resolvedWaPhone = cmsWaPhone || vb.whatsappPhone || fullMatch.whatsappPhone;
            const mergedRefBranch = {
              ...fullMatch,
              ...vb,
              id: fullMatch.id || vb.id,
              wixId: vb.wixId || fullMatch.wixId,
              lat: Number.isFinite(vb.lat) ? vb.lat : fullMatch.lat,
              lng: Number.isFinite(vb.lng) ? vb.lng : fullMatch.lng,
              phone: resolvedPhone,
              cmsDisplayPhone: cmsPhone,
              cmsWhatsappPhone: cmsWaPhone,
              whatsappPhone: resolvedWaPhone,
              cmsWhatsappUrl: cmsWaPhone ? '' : (vb.cmsWhatsappUrl || fullMatch.cmsWhatsappUrl || ''),
              cmsMapsUrl: vb.cmsMapsUrl || fullMatch.cmsMapsUrl || '',
              mapsUrl: vb.cmsMapsUrl || fullMatch.cmsMapsUrl || vb.mapsUrl || fullMatch.mapsUrl,
            };
            return {
              ...mergedRefBranch,
              whatsappUrl: buildBranchGeneralWhatsAppUrl(mergedRefBranch),
            };
          })
          .filter((b) => b && Number.isFinite(b.lat) && Number.isFinite(b.lng));

        let resolvedBranches;
        let isFiltered;
        if (filtered.length > 0) {
          resolvedBranches = filtered;
          isFiltered = true;
        } else if (isAdsPromo) {
          const mergedCatalog = mergeSucursalesWithWix(sucursalesWithCoords, fullCatalog);
          resolvedBranches = getAdsPromoBranches(mergedCatalog).map((adsBranch) => {
            const liveMatch = mergedCatalog.find((m) => m.id === adsBranch.id);
            if (!liveMatch?.cmsWhatsappPhone) return adsBranch;
            const nextAds = {
              ...adsBranch,
              phone: liveMatch.cmsDisplayPhone || liveMatch.phone || adsBranch.phone,
              cmsDisplayPhone: liveMatch.cmsDisplayPhone || '',
              cmsWhatsappPhone: liveMatch.cmsWhatsappPhone,
              whatsappPhone: liveMatch.cmsWhatsappPhone,
            };
            return {
              ...nextAds,
              whatsappUrl: buildBranchGeneralWhatsAppUrl(nextAds),
            };
          });
          isFiltered = true;
        } else {
          resolvedBranches = fullCatalog;
          isFiltered = false;
        }

        allBranchesRef.current = resolvedBranches;
        setAllBranches(resolvedBranches);
        setIsPromoBranchFiltered(isFiltered);

        // Restore URL ?cp= & ?sucursal= if present when landing/navigating
        const initParams =
          typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
        const initCp = initParams?.get('cp') || '';
        const initBranchParam = initParams?.get('sucursal') || '';

        let loc = currentLocationRef.current;
        if (initCp && initCp.toLowerCase() !== 'gps' && initCp !== loc?.cp) {
          const urlLoc = await resolveLocationForQuery(initCp, resolvedBranches).catch(() => null);
          if (urlLoc && isSubscribed) {
            loc = urlLoc;
            currentLocationRef.current = urlLoc;
            setCurrentLocation(urlLoc);
            setPostalCode(initCp);
          }
        }

        const closestNow = computeBranchesForLocation(loc, resolvedBranches);
        const urlMatchedBranch = initBranchParam
          ? closestNow.find((b) => b.id === initBranchParam || b.wixId === initBranchParam) ||
            resolvedBranches.find((b) => b.id === initBranchParam || b.wixId === initBranchParam)
          : null;

        if (urlMatchedBranch && !closestNow.some((b) => b.id === urlMatchedBranch.id)) {
          const [bLat, bLng] = getBranchCoords(urlMatchedBranch);
          const dist = calculateDistanceKm(loc.lat, loc.lng, bLat, bLng);
          closestNow.unshift({
            ...urlMatchedBranch,
            lat: bLat,
            lng: bLng,
            distanceKm: dist,
            distanceFormatted: formatDistance(dist),
          });
        }

        const pickedBranch = urlMatchedBranch
          ? closestNow.find((b) => b.id === urlMatchedBranch.id) || urlMatchedBranch
          : closestNow[0] || null;

        setNearbyBranches(closestNow);
        setSelectedBranch(pickedBranch);
        setBookingBranchId(pickedBranch?.id || '');
        setIsSyncingCms(false);
      } catch (err) {
        console.warn('Wix Headless sync error:', err);
        if (isSubscribed) {
          setIsLoadingPromo(false);
          if (allBranchesRef.current.length === 0) {
            const fallbackBranches = isAdsPromo
              ? getAdsPromoBranches(sucursalesWithCoords)
              : sucursalesWithCoords;
            allBranchesRef.current = fallbackBranches;
            setAllBranches(fallbackBranches);
            setIsPromoBranchFiltered(isAdsPromo);
            const loc = currentLocationRef.current;
            const closestFallback = computeBranchesForLocation(loc, fallbackBranches);
            setNearbyBranches(closestFallback);
            setSelectedBranch(closestFallback[0] || null);
            setBookingBranchId(closestFallback[0]?.id || '');
          }
          setIsSyncingCms(false);
        }
      }
    }

    syncWixData();
    return () => { isSubscribed = false; };
  }, [slug, location.pathname, isAdsPromo]);

  // Keep <title>, <meta name="description">, Open Graph, and canonical synced to active promotion SEO fields
  useEffect(() => {
    if (isLoadingPromo || !promotion || typeof document === 'undefined') return;
    const seoTitle =
      promotion.seoTitle ||
      `${promotion.headline || promotion.title || 'Promoción Vigente'} | JASMAN Automotriz`;
    const seoDesc =
      promotion.seoDescription ||
      promotion.subheadline ||
      'Cotiza y agenda en línea en sucursales participantes de JASMAN Automotriz.';
    const cleanPath = location.pathname === '/' ? '' : location.pathname;
    const canonicalUrl = `https://www.jasman.com.mx${cleanPath}`;
    const rawImg = promotion.bannerImage || '/images/promo-landing-banner.jpg';
    const ogImage = rawImg.startsWith('http')
      ? rawImg
      : `https://www.jasman.com.mx${rawImg.startsWith('/') ? '' : '/'}${rawImg}`;

    document.title = seoTitle;
    upsertHeadMetaTag(
      'meta[name="description"]',
      () => {
        const m = document.createElement('meta');
        m.setAttribute('name', 'description');
        return m;
      },
      'content',
      seoDesc
    );
    upsertHeadMetaTag(
      'meta[property="og:title"]',
      () => {
        const m = document.createElement('meta');
        m.setAttribute('property', 'og:title');
        return m;
      },
      'content',
      seoTitle
    );
    upsertHeadMetaTag(
      'meta[property="og:description"]',
      () => {
        const m = document.createElement('meta');
        m.setAttribute('property', 'og:description');
        return m;
      },
      'content',
      seoDesc
    );
    upsertHeadMetaTag(
      'meta[property="og:image"]',
      () => {
        const m = document.createElement('meta');
        m.setAttribute('property', 'og:image');
        return m;
      },
      'content',
      ogImage
    );
    upsertHeadMetaTag(
      'meta[property="og:url"]',
      () => {
        const m = document.createElement('meta');
        m.setAttribute('property', 'og:url');
        return m;
      },
      'content',
      canonicalUrl
    );
    upsertHeadMetaTag(
      'link[rel="canonical"]',
      () => {
        const l = document.createElement('link');
        l.setAttribute('rel', 'canonical');
        return l;
      },
      'href',
      canonicalUrl
    );

    const realPromoName = String(
      promotion.headline || promotion.title || seoTitle
    ).trim();
    const cleanPromoSlug = normalizePromoSlug(
      promotion.slug || requestedSlug || location.pathname
    );

    const syncDataLayerPage = () => {
      if (typeof window === 'undefined') return;
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({
        jasman_page: {
          business_unit: 'JASMAN Automotriz',
          page_path: location.pathname,
          page_title: seoTitle,
          page_type: 'promotion_detail',
          page_url: canonicalUrl,
          promotion_name: realPromoName,
          promotion_slug: cleanPromoSlug,
        },
      });
    };

    syncDataLayerPage();
    const dlTimer = window.setTimeout(syncDataLayerPage, 650);
    return () => window.clearTimeout(dlTimer);
  }, [promotion, location.pathname, isLoadingPromo, requestedSlug]);

  // Initial automatic geolocation request on mount (skipped if URL already specifies ?cp= or ?sucursal=)
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const initParams = new URLSearchParams(window.location.search);
      if (initParams.has('cp') || initParams.has('sucursal')) return;
    }
    if (typeof navigator !== 'undefined' && navigator.geolocation) {
      setGeoLoading(true);
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const { latitude, longitude } = pos.coords;
          const nextLoc = {
            cp: 'GPS',
            name: 'Tu ubicación actual detectada por GPS',
            lat: latitude,
            lng: longitude,
            isGps: true,
            searchQuery: null,
            resolvedPlace: null,
          };
          currentLocationRef.current = nextLoc;
          setCurrentLocation(nextLoc);
          const activeBranches = allBranchesRef.current;
          const closest = getClosestBranches(latitude, longitude, 4, activeBranches);
          setNearbyBranches(closest);
          setSelectedBranch(closest[0] || null);
          setBookingBranchId(closest[0]?.id || '');
          setGeoLoading(false);
          setGeoError(null);
        },
        (err) => {
          console.log('Ubicación inicial rechazada o no disponible:', err?.message);
          setGeoLoading(false);
        },
        { timeout: 8000, enableHighAccuracy: true }
      );
    }
  }, []);

  // Recompute closest branches & selection whenever branch catalog or user location updates
  useEffect(() => {
    allBranchesRef.current = allBranches;
    currentLocationRef.current = currentLocation;
    if (!allBranches || allBranches.length === 0) {
      setNearbyBranches([]);
      setSelectedBranch(null);
      return;
    }
    const closest = computeBranchesForLocation(currentLocation, allBranches);
    const urlBranchParam =
      typeof window !== 'undefined'
        ? new URLSearchParams(window.location.search).get('sucursal')
        : '';

    const activePreferredId = urlBranchParam || selectedBranch?.id || '';
    const extraSelected = activePreferredId
      ? allBranches.find((b) => b.id === activePreferredId || b.wixId === activePreferredId)
      : null;

    if (extraSelected && !closest.some((b) => b.id === extraSelected.id)) {
      const [bLat, bLng] = getBranchCoords(extraSelected);
      const dist = calculateDistanceKm(currentLocation.lat, currentLocation.lng, bLat, bLng);
      closest.unshift({
        ...extraSelected,
        lat: bLat,
        lng: bLng,
        distanceKm: dist,
        distanceFormatted: formatDistance(dist),
      });
    }

    setNearbyBranches(closest);
    setSelectedBranch((prev) => {
      if (urlBranchParam) {
        const urlMatch = closest.find(
          (b) => b.id === urlBranchParam || b.wixId === urlBranchParam
        );
        if (urlMatch) return urlMatch;
      }
      if (
        prev &&
        closest.some((b) => b.id === prev.id || (b.wixId && b.wixId === prev.wixId))
      ) {
        return closest.find((b) => b.id === prev.id || (b.wixId && b.wixId === prev.wixId)) || closest[0] || null;
      }
      return closest[0] || null;
    });
    setBookingBranchId((prevId) => {
      if (urlBranchParam && closest.some((b) => b.id === urlBranchParam || b.wixId === urlBranchParam)) {
        const m = closest.find((b) => b.id === urlBranchParam || b.wixId === urlBranchParam);
        return m?.id || prevId;
      }
      if (prevId && allBranches.some((b) => b.id === prevId)) return prevId;
      return closest[0]?.id || '';
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allBranches, currentLocation]);

  // Restore branch / CP state cleanly on Browser Back & Forward navigation
  useEffect(() => {
    if (!allBranches || allBranches.length === 0) return undefined;
    let active = true;
    const params = new URLSearchParams(location.search);
    const branchParam = params.get('sucursal') || '';
    const cpParam = params.get('cp') || '';

    async function syncFromHistoryUrl() {
      if (cpParam && cpParam.toLowerCase() !== 'gps' && cpParam !== currentLocationRef.current?.cp) {
        const nextLoc = await resolveLocationForQuery(cpParam, allBranches).catch(() => null);
        if (nextLoc && active) {
          setPostalCode(cpParam);
          currentLocationRef.current = nextLoc;
          setCurrentLocation(nextLoc);
        }
      }
      if (!active) return;

      if (branchParam) {
        const match = allBranches.find(
          (b) => b.id === branchParam || b.wixId === branchParam
        );
        if (match && selectedBranch?.id !== match.id) {
          setSelectedBranch(match);
          setBookingBranchId(match.id);
        }
      } else if (cpParam && cpParam.toLowerCase() !== 'gps') {
        const closest = computeBranchesForLocation(currentLocationRef.current, allBranches);
        if (closest[0]) {
          setSelectedBranch(closest[0]);
          setBookingBranchId(closest[0].id);
        }
      }
    }

    syncFromHistoryUrl();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.search, allBranches]);

  // Sync booking branch id when selected branch changes
  useEffect(() => {
    if (selectedBranch && !bookingBranchId) {
      setBookingBranchId(selectedBranch.id);
    }
  }, [selectedBranch, bookingBranchId]);

  const executeSearch = async (rawInput) => {
    const query = String(rawInput ?? postalCode).trim();
    if (!query) return;
    setLoading(true);
    setGeoError(null);

    try {
      const activeBranches = allBranchesRef.current;
      const cpMatch = query.match(/^(?:c\.?\s*p\.?\s*)?(\d{5})$/i) || query.match(/\b(\d{5})\b/);

      if (cpMatch) {
        const cp = cpMatch[1];
        // 1. Check Wix CMS "Codigospostales" first
        const wixCp = await getWixPostalCode(cp);
        let resolved;
        if (wixCp) {
          resolved = wixCp;
        } else {
          // 2. Fallback to comprehensive local database + Nominatim
          resolved = await resolvePostalCodeCoords(cp);
        }

        const nextLoc = {
          cp: resolved.cp,
          name: resolved.name,
          lat: resolved.lat,
          lng: resolved.lng,
          isGps: false,
          searchQuery: null,
          resolvedPlace: null,
        };
        currentLocationRef.current = nextLoc;
        setCurrentLocation(nextLoc);

        const closest = getClosestBranches(resolved.lat, resolved.lng, 4, activeBranches);
        setNearbyBranches(closest);
        setSelectedBranch(closest[0] || null);
        setBookingBranchId(closest[0]?.id || '');
        updateUrlBranchHistory({ cp, branchId: closest[0]?.id || '' });
        return;
      }

      // Text search (branch name, street/colonia address, city, state, or proximity fallback)
      let smart = searchBranchesSmart(activeBranches, query, { maxRadiusKm: 120, minResults: 4 });
      let resolvedPlaceObj = null;
      if (smart.mode === 'empty') {
        const geo = await geocodeMexicoPlaceAsync(query);
        if (geo) {
          resolvedPlaceObj = { query: normalizeSearchText(query), ...geo };
          smart = searchBranchesSmart(activeBranches, query, {
            resolvedPlace: resolvedPlaceObj,
            maxRadiusKm: 120,
            minResults: 4,
          });
        }
      }

      if (smart.results.length > 0) {
        const [lat, lng] =
          smart.mode === 'text'
            ? getBranchCoords(smart.results[0])
            : smart.centerCoords || getBranchCoords(smart.results[0]);
        const nextLoc = {
          cp: query,
          name: smart.contextLabel || `Búsqueda: "${query}"`,
          lat,
          lng,
          isGps: false,
          searchQuery: query,
          resolvedPlace: resolvedPlaceObj,
        };
        currentLocationRef.current = nextLoc;
        setCurrentLocation(nextLoc);

        const matches = computeBranchesForLocation(nextLoc, activeBranches);
        setNearbyBranches(matches);
        setSelectedBranch(matches[0] || null);
        setBookingBranchId(matches[0]?.id || '');
        updateUrlBranchHistory({ cp: query, branchId: matches[0]?.id || '' });
      } else {
        setGeoError('No pudimos localizar esa búsqueda. Intenta con un código postal de 5 dígitos, ciudad, dirección o usa tu GPS.');
      }
    } catch (err) {
      console.error('Error al resolver búsqueda de sucursal:', err);
      setGeoError('No pudimos localizar esa ubicación. Intenta con otro término o usa tu GPS actual.');
    } finally {
      setLoading(false);
    }
  };

  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      setGeoError('Tu navegador no soporta geolocalización. Ingresa tu código postal o ciudad manualmente.');
      return;
    }

    setGeoLoading(true);
    setGeoError(null);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        const nextLoc = {
          cp: 'GPS',
          name: 'Tu ubicación actual detectada por GPS',
          lat: latitude,
          lng: longitude,
          isGps: true,
          searchQuery: null,
          resolvedPlace: null,
        };
        currentLocationRef.current = nextLoc;
        setCurrentLocation(nextLoc);

        const activeBranches = allBranchesRef.current;
        const closest = getClosestBranches(latitude, longitude, 4, activeBranches);
        setNearbyBranches(closest);
        setSelectedBranch(closest[0] || null);
        setBookingBranchId(closest[0]?.id || '');
        updateUrlBranchHistory({ cp: 'gps', branchId: closest[0]?.id || '' });
        setGeoLoading(false);
        setGeoError(null);
      },
      (err) => {
        console.warn('Geolocation error:', err);
        setGeoLoading(false);
        if (err.code === 1 /* PERMISSION_DENIED */) {
          setGeoError('Permiso de ubicación denegado en tu navegador. Puedes ingresar tu código postal abajo o activar la ubicación en los ajustes de tu navegador.');
        } else if (err.code === 3 /* TIMEOUT */) {
          setGeoError('Se agotó el tiempo para obtener tu ubicación GPS. Por favor ingresa tu código postal.');
        } else {
          setGeoError('No se pudo acceder a tu ubicación actual. Ingresa tu código postal manualmente.');
        }
      },
      { timeout: 10000, enableHighAccuracy: true }
    );
  };

  const handleCopyAddress = (address) => {
    if (!address) return;
    navigator.clipboard.writeText(address);
    setCopiedAddress(true);
    setTimeout(() => setCopiedAddress(false), 2500);
  };

  const promoDisplayTitle = promotion.headline || promotion.title || 'Promoción Vigente Jasman';
  const promoTextLower = `${promotion.headline || ''} ${promotion.title || ''} ${promotion.subheadline || ''} ${promotion.slug || ''}`.toLowerCase();
  const isAlignmentPromo =
    !isLoadingPromo &&
    (isAdsPromo ||
      ALIGNMENT_ROUTE_SLUGS.has(requestedSlug) ||
      /alineaci[oó]n|balanceo|750/.test(promoTextLower));
  const primaryBranch = selectedBranch || nearbyBranches[0];
  const otherNearbyBranches = nearbyBranches.filter((b) => b.id !== primaryBranch?.id);
  const validityWindowLabel =
    promotion.startDate && promotion.endDate
      ? `Del ${formatCmsDateEs(promotion.startDate)} al ${formatCmsDateEs(promotion.endDate)}`
      : promotion.endDate
        ? `Hasta el ${formatCmsDateEs(promotion.endDate)}`
        : promotion.startDate
          ? `Desde el ${formatCmsDateEs(promotion.startDate)}`
          : '';

  // Build WhatsApp URL with "SW-" standard prefix and dynamic Wix promo Title sent directly to the branch phone
  const getWhatsAppPromoUrl = (branch, bookingDetails = null) => {
    const targetBranch = branch || selectedBranch || nearbyBranches[0];
    const phoneWithCountry = extractBranchWhatsAppPhone(targetBranch);
    const branchName = targetBranch ? targetBranch.fullName : 'Jasman Automotriz';
    const promoTitleForWa = promotion.title || promotion.headline || 'Promoción Vigente';

    let text = '';
    if (bookingDetails) {
      const bookingCorreo = bookingDetails.email || bookingDetails.correo || '';
      const correoPart = bookingCorreo ? `, Correo: ${bookingCorreo}` : '';
      text = `SW- Hola quisiera más información de su promoción de ${promoTitleForWa}. Sucursal: ${branchName}. Folio: ${bookingDetails.folio}. Nombre: ${bookingDetails.nombre}, Teléfono: ${bookingDetails.telefono}${correoPart}, Vehículo: ${bookingDetails.vehiculo}, Fecha tentativa: ${bookingDetails.fechaVisita}.`;
    } else {
      text = `SW- Hola quisiera más información de su promoción de ${promoTitleForWa}`;
    }

    return `https://api.whatsapp.com/send/?phone=${phoneWithCountry}&text=${encodeURIComponent(text)}`;
  };

  // Submit Appointment Form & save to Wix CMS collection
  const handleBookVisit = async (e) => {
    e.preventDefault();
    const cleanEmail = bookingEmail.trim().toLowerCase();
    if (!bookingName.trim() || !bookingPhone.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleanEmail)) return;

    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const folio = isAlignmentPromo ? `SW-ALIN-${randomSuffix}` : `SW-PROMO-${randomSuffix}`;
    const targetBranch = allBranches.find(s => s.id === bookingBranchId) || primaryBranch;

    const newBooking = {
      id: `CITA-${Date.now()}`,
      folio,
      nombre: bookingName.trim(),
      telefono: bookingPhone.trim(),
      email: cleanEmail,
      correo: cleanEmail,
      vehiculo: bookingCar.trim() || 'No especificado',
      fechaVisita: bookingDate || 'Lo antes posible',
      sucursalId: targetBranch?.id || '',
      sucursalNombre: targetBranch?.fullName || 'Jasman Automotriz',
      sucursalTelefono: targetBranch?.phone || '',
      sucursalDireccion: targetBranch?.address || '',
      servicio: promoDisplayTitle,
      promocion: promoDisplayTitle,
      precio: promotion.subheadline || 'Promoción vigente',
      promocionId: promotion.id,
      promocionSlug: promotion.slug,
      fechaRegistro: new Date().toISOString(),
      estatus: 'Pendiente de confirmación',
    };

    // Save to CMS collection via Wix Headless
    const saved = await saveBookingLead(newBooking);
    console.log('[Wix CMS Headless] Cita guardada en CMS junto con sucursal:', saved);

    setConfirmedBooking(saved);
  };

  // Map Bounds to encompass user and closest branch
  const mapBounds = primaryBranch && currentLocation ? [
    [currentLocation.lat, currentLocation.lng],
    [primaryBranch.lat, primaryBranch.lng]
  ] : null;

  const faqItems = isAlignmentPromo
    ? [
      {
        q: '¿Qué incluye el servicio de Alineación y Balanceo desde $750.00 MXN?',
        a: 'Incluye la alineación computarizada 3D de alta precisión en las 4 llantas, el balanceo dinámico y estático de las 4 ruedas para rines desde 13" hasta 17", inspección visual de seguridad en 72 puntos en suspensión y frenos, y calibración de presión de inflado.'
      },
      {
        q: '¿Cómo sé si mi auto necesita alineación y balanceo?',
        a: 'Las señales más comunes son: vibraciones en el volante o en el asiento a velocidades mayores a 70-80 km/h, si el vehículo tira o se desvía hacia un lado al soltar suavemente el volante, desgaste irregular en los bordes de las llantas, o después de caer en un bache pronunciado.'
      },
      {
        q: '¿En qué sucursales de Jasman es válida esta promoción?',
        a: isPromoBranchFiltered
          ? `Esta promoción aplica específicamente en las ${allBranches.length} sucursales participantes mostradas en el buscador y mapa de esta página. Ingresa tu C.P. para ubicar la más cercana.`
          : 'Es válida en sucursales participantes de Jasman Automotriz a nivel nacional (CDMX, Estado de México, Querétaro, Guanajuato, Jalisco, Nuevo León, Michoacán, Morelos e Hidalgo). Puedes consultar la disponibilidad directa en tu sucursal más cercana ingresando tu C.P.'
      },
      {
        q: '¿Es necesario agendar cita previa o puedo llegar directo?',
        a: 'Puedes llegar directamente a cualquiera de nuestras sucursales y serás atendido por orden de llegada, o bien agendar tu visita en línea o por WhatsApp para asegurar un lugar prioritario en rampa y reducir tu tiempo de espera.'
      },
      {
        q: '¿Cuáles son las formas de pago aceptadas?',
        a: 'Aceptamos pago en efectivo, tarjeta de débito, tarjeta de crédito en una sola exhibición y transferencia bancaria directa en mostrador. Todos nuestros precios ya incluyen IVA.'
      }
    ]
    : [
      {
        q: `¿En qué consiste "${promoDisplayTitle}"?`,
        a: `${promotion.subheadline ? `${promotion.subheadline}. ` : ''}Consulta los detalles y vigencia indicados en el banner de la campaña o cotiza directamente con tu asesor de sucursal por WhatsApp para validar medidas y aplicaciones en tu vehículo.`
      },
      {
        q: '¿En qué sucursales de Jasman es válida esta promoción?',
        a: isPromoBranchFiltered
          ? `Esta campaña es válida exclusivamente en las ${allBranches.length} sucursales participantes habilitadas en el buscador y mapa de esta página. Ingresa tu código postal para ver las más cercanas a ti.`
          : `Válida en nuestras ${allBranches.length} sucursales de Jasman Automotriz a nivel nacional. Ingresa tu código postal arriba para encontrar la sucursal más cercana y confirmar disponibilidad.`
      },
      {
        q: '¿La instalación incluye revisión de seguridad y garantía?',
        a: 'Sí. Todos los servicios de llantas y mantenimiento en Jasman Automotriz incluyen instalación profesional con equipo calibrado, inspección visual de seguridad en 72 puntos en suspensión y frenos y garantía directa en taller.'
      },
      {
        q: '¿Es necesario agendar cita previa o puedo llegar directo?',
        a: 'Puedes llegar directamente a cualquiera de nuestras sucursales y serás atendido por orden de llegada, o bien agendar tu visita en línea o por WhatsApp para asegurar atención prioritaria y apartar tu lugar.'
      },
      {
        q: '¿Cuáles son las formas de pago aceptadas?',
        a: 'Aceptamos pago en efectivo, tarjeta de débito, tarjeta de crédito y transferencia bancaria directa en mostrador (consulta opciones de MSI vigentes en tienda). Todos nuestros precios incluyen IVA.'
      }
    ];

  const cleanLandingUrl = `https://www.jasman.com.mx${location.pathname === '/' ? '' : location.pathname}`;
  const landingSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: promotion.seoTitle || promoDisplayTitle,
    description: promotion.seoDescription || promotion.subheadline || 'Promociones y servicios JASMAN Automotriz en México.',
    url: cleanLandingUrl,
    publisher: {
      '@type': 'Organization',
      name: 'Jasman Automotriz',
      url: 'https://www.jasman.com.mx',
    },
  };

  if (!isLoadingPromo && (promotion.isAvailable === false || promotion.notFound === true)) {
    const unavailableTitle = promotion.seoTitle || promotion.headline || promotion.title || 'Promoción no disponible';
    const unavailableDesc =
      promotion.seoDescription ||
      promotion.subheadline ||
      'La promoción ya no está disponible por el momento.';

    return (
      <div
        className="landing-root"
        style={{
          background: '#0B0D17',
          color: C.white,
          minHeight: '85vh',
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '130px 20px 80px',
          boxSizing: 'border-box',
        }}
      >
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(landingSchema) }}
        />

        {/* Hidden GTM Tag 5 & 7 selector compatibility node for unavailable promos */}
        <div className="landing-hero-bar" style={{ display: 'none' }} aria-hidden="true">
          <div>
            <div />
            <div>
              <div>{promotion.headline || promotion.title || unavailableTitle}</div>
            </div>
          </div>
        </div>

        <div
          style={{
            maxWidth: 700,
            width: '100%',
            background: 'rgba(26,31,54,0.92)',
            border: '1px solid rgba(255,255,255,0.12)',
            borderRadius: 24,
            padding: 'clamp(28px, 5vw, 48px)',
            textAlign: 'center',
            boxShadow: '0 24px 60px rgba(0,0,0,0.55)',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 18 }}>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                padding: '6px 18px',
                borderRadius: 9999,
                background: 'rgba(196,30,36,0.16)',
                border: '1px solid rgba(232,53,59,0.4)',
                color: '#FF7A7E',
                fontFamily: F.heading,
                fontWeight: 800,
                fontSize: 12,
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
              }}
            >
              <AlertCircle size={15} />
              {promotion.availabilityStatus === 'upcoming'
                ? 'PROMOCIÓN PRÓXIMA A INICIAR'
                : 'PROMOCIÓN FUERA DE VIGENCIA'}
            </span>
          </div>

          <h1
            style={{
              fontFamily: F.heading,
              fontWeight: 900,
              fontSize: 'clamp(1.6rem, 3.6vw, 2.35rem)',
              color: C.white,
              lineHeight: 1.2,
              margin: '0 0 14px',
            }}
          >
            {unavailableTitle}
          </h1>

          {unavailableDesc && (
            <p
              style={{
                fontSize: 15.5,
                color: 'rgba(255,255,255,0.78)',
                lineHeight: 1.65,
                maxWidth: 580,
                margin: '0 auto 24px',
              }}
            >
              {unavailableDesc}
            </p>
          )}

          <div
            style={{
              padding: '18px 22px',
              borderRadius: 16,
              background: 'rgba(255,255,255,0.06)',
              border: '1px solid rgba(255,255,255,0.14)',
              marginBottom: 26,
            }}
          >
            <p
              style={{
                fontFamily: F.heading,
                fontWeight: 800,
                fontSize: 17,
                color: '#FBBF24',
                margin: 0,
              }}
            >
              La promoción ya no está disponible por el momento.
            </p>
            {validityWindowLabel && (
              <p
                style={{
                  fontSize: 13,
                  color: 'rgba(255,255,255,0.68)',
                  margin: '8px 0 0',
                }}
              >
                Vigencia de campaña: {validityWindowLabel}
              </p>
            )}
          </div>

          <Link
            to="/"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 10,
              padding: '14px 30px',
              borderRadius: 9999,
              background: C.red,
              color: C.white,
              fontFamily: F.heading,
              fontWeight: 800,
              fontSize: 15,
              textDecoration: 'none',
              boxShadow: '0 8px 24px rgba(196,30,36,0.4)',
            }}
          >
            Ver la página de inicio <ArrowRight size={17} />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="landing-root" style={{ background: '#F8F9FA', color: C.charcoal, minHeight: '100vh', width: '100%', overflowX: 'hidden' }}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(landingSchema) }}
      />

      <section className="landing-hero-section" style={{
        background: '#0B0D17',
        padding: '100px 16px 36px',
        position: 'relative',
        overflow: 'hidden',
        width: '100%',
        boxSizing: 'border-box',
      }}>
        {/* Glow ambient background element contained */}
        <div style={{
          position: 'absolute', top: '-10%', left: '50%', transform: 'translateX(-50%)',
          width: '100%', maxWidth: '750px', height: '260px',
          background: 'radial-gradient(ellipse at center, rgba(196,30,36,0.22) 0%, rgba(11,13,23,0) 70%)',
          pointerEvents: 'none', zIndex: 0,
        }} />

        <div style={{ maxWidth: 1200, margin: '0 auto', position: 'relative', zIndex: 1, width: '100%' }}>

          {/* ═══════ DESKTOP HERO (100% UNTOUCHED) ═══════ */}
          <div className="landing-desktop-only">
            {/* Promotional Tag */}
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 18 }}>
              <span style={{
                display: 'inline-flex', alignItems: 'center', gap: 8,
                padding: '6px 18px', borderRadius: 9999,
                background: 'rgba(196,30,36,0.15)', border: '1px solid rgba(196,30,36,0.4)',
                color: '#FF6B6B', fontFamily: F.heading, fontWeight: 700, fontSize: 13,
                letterSpacing: '0.08em', textTransform: 'uppercase',
              }}>
                <Sparkles size={15} color="#FF6B6B" /> OFERTA ESPECIAL VIGENTE
              </span>
            </div>

            {/* Main Banner Image Container */}
            <div style={{
              borderRadius: 20,
              overflow: 'hidden',
              boxShadow: '0 16px 40px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.08)',
              position: 'relative',
              background: '#1A1F36',
              width: '100%',
            }}>
              {isLoadingPromo || !promotion.bannerImage ? (
                <div style={{
                  width: '100%',
                  aspectRatio: '3 / 1',
                  minHeight: 260,
                  background: 'linear-gradient(90deg, #161B30 0%, #232A48 50%, #161B30 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'rgba(255,255,255,0.65)',
                  fontFamily: F.heading,
                  fontWeight: 700,
                  fontSize: 14,
                }}>
                  Cargando promoción vigente...
                </div>
              ) : (
                <img
                  src={promotion.bannerImage}
                  alt={promotion.headline || 'Promoción Jasman Automotriz'}
                  title={promotion.headline || 'Promoción Jasman Automotriz'}
                  data-seo-hero-img="true"
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = '/images/promo-landing-banner.jpg';
                  }}
                  style={{
                    width: '100%',
                    height: 'auto',
                    display: 'block',
                    maxHeight: '500px',
                    objectFit: 'contain',
                    objectPosition: 'center',
                  }}
                />
              )}
            </div>

            {/* Quick CTA Action Bar Below Banner */}
            <div className="landing-hero-bar" style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 16,
              background: 'rgba(26,31,54,0.92)',
              backdropFilter: 'blur(16px)',
              borderRadius: 20,
              padding: '20px 24px',
              marginTop: 18,
              border: '1px solid rgba(255,255,255,0.1)',
              width: '100%',
              boxSizing: 'border-box',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <div style={{
                  width: 46, height: 46, borderRadius: 14,
                  background: C.red, display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: C.white, flexShrink: 0, boxShadow: '0 4px 16px rgba(196,30,36,0.4)',
                }}>
                  <Wrench size={22} />
                </div>
                <div>
                  <div
                    style={{
                      fontFamily: F.heading,
                      fontWeight: 800,
                      fontSize: 17,
                      color: C.white,
                      minWidth: isLoadingPromo ? 220 : undefined,
                      minHeight: isLoadingPromo ? 20 : undefined,
                      borderRadius: isLoadingPromo ? 6 : undefined,
                      background: isLoadingPromo ? 'rgba(255,255,255,0.12)' : undefined,
                    }}
                  >
                    {isLoadingPromo ? '' : promotion.headline}
                  </div>
                  <div
                    style={{
                      color: 'rgba(255,255,255,0.75)',
                      fontSize: 13,
                      marginTop: isLoadingPromo ? 6 : 2,
                      minWidth: isLoadingPromo ? 170 : undefined,
                      minHeight: isLoadingPromo ? 14 : undefined,
                      borderRadius: isLoadingPromo ? 6 : undefined,
                      background: isLoadingPromo ? 'rgba(255,255,255,0.08)' : undefined,
                    }}
                  >
                    {isLoadingPromo ? '' : promotion.subheadline}
                  </div>
                </div>
              </div>

              {/* Hero Action Buttons */}
              <div className="landing-hero-actions" style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  onClick={() => searchSectionRef.current?.scrollIntoView({ behavior: 'smooth' })}
                  style={{
                    padding: '12px 22px', borderRadius: 9999,
                    background: C.red, color: C.white, border: 'none',
                    fontFamily: F.heading, fontWeight: 700, fontSize: 14,
                    cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 8,
                    boxShadow: '0 4px 16px rgba(196,30,36,0.35)',
                    transition: 'all 0.3s ease',
                  }}
                  onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.background = C.redDark; }}
                  onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.background = C.red; }}
                >
                  <MapPin size={16} /> Buscar mi Sucursal
                </button>

                <button
                  type="button"
                  onClick={() => bookingSectionRef.current?.scrollIntoView({ behavior: 'smooth' })}
                  style={{
                    padding: '12px 22px', borderRadius: 9999,
                    background: 'rgba(255,255,255,0.08)', color: C.white,
                    border: '1px solid rgba(255,255,255,0.25)',
                    fontFamily: F.heading, fontWeight: 600, fontSize: 14,
                    cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 8,
                    transition: 'all 0.3s ease',
                  }}
                  onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.18)'; }}
                  onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.08)'; }}
                >
                  <Calendar size={16} color="#FFD700" /> Agendar Visita
                </button>
              </div>
            </div>
          </div>

          {/* ═══════ MOBILE HERO (REORGANIZED & ENLARGED IMAGERY) ═══════ */}
          <div className="landing-mobile-only">
            {/* Promotional Tag */}
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 12 }}>
              <span style={{
                display: 'inline-flex', alignItems: 'center', gap: 6,
                padding: '5px 14px', borderRadius: 9999,
                background: 'rgba(196,30,36,0.15)', border: '1px solid rgba(196,30,36,0.4)',
                color: '#FF6B6B', fontFamily: F.heading, fontWeight: 700, fontSize: 11,
                letterSpacing: '0.08em', textTransform: 'uppercase',
              }}>
                <Sparkles size={13} color="#FF6B6B" /> OFERTA ESPECIAL VIGENTE
              </span>
            </div>

            {/* Large Banner Image with Mobile Framing */}
            <div style={{
              width: '100%',
              aspectRatio: '3160 / 833',
              borderRadius: 18,
              overflow: 'hidden',
              boxShadow: '0 12px 30px rgba(0,0,0,0.6)',
              border: '1px solid rgba(255,255,255,0.12)',
              position: 'relative',
              background: '#1A1F36',
              marginBottom: 14,
            }}>
              {isLoadingPromo || !promotion.bannerImage ? (
                <div style={{
                  width: '100%',
                  height: '100%',
                  background: 'linear-gradient(90deg, #161B30 0%, #232A48 50%, #161B30 100%)',
                }} />
              ) : (
                <img
                  src={promotion.bannerImage}
                  alt={promotion.headline || 'Promoción Jasman Automotriz'}
                  title={promotion.headline || 'Promoción Jasman Automotriz'}
                  data-seo-hero-img="true"
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = '/images/promo-landing-banner.jpg';
                  }}
                  style={{
                    width: '100%',
                    height: '100%',
                    display: 'block',
                    objectFit: 'contain',
                    objectPosition: 'center',
                  }}
                />
              )}
            </div>

            {/* Mobile Value Card */}
            <div style={{
              background: 'rgba(26,31,54,0.96)',
              backdropFilter: 'blur(16px)',
              borderRadius: 20,
              padding: '20px 16px',
              border: '1px solid rgba(255,255,255,0.12)',
              boxShadow: '0 10px 30px rgba(0,0,0,0.4)',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                <div style={{
                  width: 32, height: 32, borderRadius: 10, background: C.red,
                  display: 'flex', alignItems: 'center', justifyContent: 'center', color: C.white, flexShrink: 0,
                }}>
                  <Wrench size={16} />
                </div>
                <span style={{ color: C.redLight, fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  Promoción Vigente Jasman
                </span>
              </div>

              <h2 style={{ fontFamily: F.heading, fontWeight: 900, fontSize: 20, color: C.white, lineHeight: 1.2, margin: '0 0 10px' }}>
                {promotion.headline}
              </h2>

              {promotion.subheadline && (
                <div style={{
                  padding: '12px 14px', borderRadius: 14,
                  background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)',
                  marginBottom: 16,
                }}>
                  <div style={{ fontFamily: F.heading, fontWeight: 900, fontSize: 16, color: '#FFD700' }}>
                    {promotion.subheadline}
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <button
                  type="button"
                  onClick={() => bookingSectionRef.current?.scrollIntoView({ behavior: 'smooth' })}
                  style={{
                    width: '100%', padding: '14px', borderRadius: 14,
                    background: C.red, color: C.white, border: 'none',
                    fontFamily: F.heading, fontWeight: 800, fontSize: 15,
                    cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                    boxShadow: '0 4px 18px rgba(196,30,36,0.45)',
                  }}
                >
                  <Calendar size={18} /> Agendar Visita Ahora
                </button>

                <button
                  type="button"
                  onClick={() => searchSectionRef.current?.scrollIntoView({ behavior: 'smooth' })}
                  style={{
                    width: '100%', padding: '13px', borderRadius: 14,
                    background: 'rgba(255,255,255,0.08)', color: C.white,
                    border: '1px solid rgba(255,255,255,0.2)',
                    fontFamily: F.heading, fontWeight: 700, fontSize: 14,
                    cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                  }}
                >
                  <MapPin size={16} /> Buscar mi Sucursal
                </button>

                <a
                  href={getWhatsAppPromoUrl(primaryBranch)}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    width: '100%', padding: '12px', borderRadius: 14,
                    background: '#25D366', color: C.white,
                    fontFamily: F.heading, fontWeight: 700, fontSize: 13,
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                    textDecoration: 'none', boxShadow: '0 4px 14px rgba(37,211,102,0.3)',
                    boxSizing: 'border-box',
                  }}
                >
                  <MessageCircle size={16} /> WhatsApp de la promoción
                </a>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* ═══════ 2. SEARCH & BRANCH FINDER (EL REPETIDOR) ═══════ */}
      <section ref={searchSectionRef} className="landing-section-padding" style={{ padding: '60px 16px', maxWidth: 1200, margin: '0 auto', width: '100%', boxSizing: 'border-box' }}>

        {/* Section Header */}
        <div style={{ textAlign: 'center', maxWidth: 760, margin: '0 auto 36px', width: '100%' }}>
          <span style={{
            display: 'inline-flex', alignItems: 'center', gap: 6,
            color: C.red, fontFamily: F.heading, fontWeight: 700, fontSize: 13,
            letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 12,
          }}>
            <Compass size={16} /> TU TALLER MÁS CERCA
          </span>
          <h1 style={{
            fontFamily: F.heading, fontWeight: 900,
            fontSize: 'clamp(1.9rem, 4vw, 2.7rem)', color: C.navy,
            lineHeight: 1.15, marginBottom: 14,
          }}>
            Encuentra tu sucursal Jasman
          </h1>
          <p style={{ fontSize: 15, color: C.gray, lineHeight: 1.6, maxWidth: 640, margin: '0 auto' }}>
            Ingresa tu código postal, sucursal, dirección, ciudad o estado y te mostramos la sucursal más cercana con su ubicación exacta,
            distancia en tiempo real y datos de contacto directo.
          </p>

          {/* 3 Trust Pills */}
          <div style={{ display: 'flex', justifyContent: 'center', gap: 10, flexWrap: 'wrap', marginTop: 20 }}>
            <span style={{
              display: 'inline-flex', alignItems: 'center', gap: 6,
              padding: '5px 14px', borderRadius: 9999,
              background: isPromoBranchFiltered ? '#FEF2F2' : C.white,
              border: `1px solid ${isPromoBranchFiltered ? 'rgba(196,30,36,0.35)' : C.border}`,
              fontSize: 12, fontWeight: 700, color: isPromoBranchFiltered ? C.red : C.navy,
            }}>
              <MapPin size={13} color={C.red} />{' '}
              {isSyncingCms
                ? 'Verificando sucursales participantes...'
                : isPromoBranchFiltered
                  ? `${allBranches.length} ${allBranches.length === 1 ? 'sucursal participante' : 'sucursales participantes'} en esta promoción`
                  : `${allBranches.length} sucursales disponibles`}
            </span>
            <span style={{
              display: 'inline-flex', alignItems: 'center', gap: 6,
              padding: '5px 14px', borderRadius: 9999, background: C.white,
              border: `1px solid ${C.border}`, fontSize: 12, fontWeight: 600, color: C.navy,
            }}>
              <Wrench size={13} color={C.red} /> Servicio especializado
            </span>
            <span style={{
              display: 'inline-flex', alignItems: 'center', gap: 6,
              padding: '5px 14px', borderRadius: 9999, background: C.white,
              border: `1px solid ${C.border}`, fontSize: 12, fontWeight: 600, color: C.navy,
            }}>
              <ShieldCheck size={13} color={C.red} /> Confianza en todo México
            </span>
          </div>
        </div>

        {/* Search Controls Card */}
        <div className="landing-card-padding" style={{
          background: C.white,
          borderRadius: 22,
          padding: '24px 28px',
          boxShadow: '0 10px 30px rgba(0,0,0,0.05)',
          border: `1px solid ${C.border}`,
          marginBottom: 36,
          width: '100%',
          boxSizing: 'border-box',
        }}>
          <form
            onSubmit={(e) => { e.preventDefault(); executeSearch(postalCode); }}
            className="landing-search-form"
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: 14,
              alignItems: 'center',
              width: '100%',
            }}
          >
            {/* Input with Label */}
            <div style={{ flex: '1 1 260px', position: 'relative', width: '100%' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8, flexWrap: 'wrap', gap: 4 }}>
                <label style={{
                  display: 'block', fontSize: 12, fontWeight: 700,
                  textTransform: 'uppercase', letterSpacing: '0.05em',
                  color: C.gray,
                }}>
                  Ingresa tu C.P., sucursal, dirección, ciudad o estado:
                </label>
                {currentLocation.isGps && (
                  <span style={{
                    display: 'inline-flex', alignItems: 'center', gap: 4,
                    padding: '2px 10px', borderRadius: 9999,
                    background: '#EFF6FF', color: '#1D4ED8', border: '1px solid #BFDBFE',
                    fontSize: 11, fontWeight: 700,
                  }}>
                    <Navigation size={11} /> Ubicación GPS activa
                  </span>
                )}
              </div>
              <div style={{ position: 'relative' }}>
                <MapPin size={18} color={C.red} style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)' }} />
                <input
                  type="text"
                  maxLength={80}
                  value={postalCode}
                  onChange={(e) => {
                    const val = e.target.value;
                    setPostalCode(val);
                    if (/^\d{5}$/.test(val.trim())) executeSearch(val.trim());
                  }}
                  placeholder="Ej. 11320, Polanco, Ciudad de México o Monterrey"
                  style={{
                    width: '100%',
                    padding: '13px 16px 13px 44px',
                    borderRadius: 14,
                    border: `2px solid ${C.border}`,
                    fontSize: 15,
                    fontFamily: F.heading,
                    fontWeight: 600,
                    outline: 'none',
                    transition: 'border-color 0.3s',
                    boxSizing: 'border-box',
                  }}
                  onFocus={e => e.currentTarget.style.borderColor = C.red}
                  onBlur={e => e.currentTarget.style.borderColor = C.border}
                />
              </div>
            </div>

            {/* Buttons */}
            <div className="landing-search-buttons" style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignSelf: 'flex-end' }}>
              <button
                type="submit"
                disabled={loading}
                style={{
                  padding: '13px 24px',
                  borderRadius: 14,
                  background: C.red,
                  color: C.white,
                  border: 'none',
                  fontFamily: F.heading,
                  fontWeight: 700,
                  fontSize: 14,
                  cursor: loading ? 'wait' : 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  boxShadow: '0 4px 14px rgba(196,30,36,0.3)',
                  transition: 'all 0.3s ease',
                }}
                onMouseEnter={e => !loading && (e.currentTarget.style.background = C.redDark)}
                onMouseLeave={e => !loading && (e.currentTarget.style.background = C.red)}
              >
                <Search size={16} /> {loading ? 'Buscando...' : 'Buscar sucursal'}
              </button>

              <button
                type="button"
                onClick={handleUseCurrentLocation}
                disabled={geoLoading}
                style={{
                  padding: '13px 20px',
                  borderRadius: 14,
                  background: currentLocation.isGps ? '#EFF6FF' : 'rgba(37,99,235,0.08)',
                  color: '#1D4ED8',
                  border: `1px solid ${currentLocation.isGps ? '#93C5FD' : 'rgba(37,99,235,0.2)'}`,
                  fontFamily: F.heading,
                  fontWeight: 600,
                  fontSize: 13,
                  cursor: geoLoading ? 'wait' : 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  transition: 'all 0.3s ease',
                }}
                onMouseEnter={e => !geoLoading && (e.currentTarget.style.background = 'rgba(37,99,235,0.15)')}
                onMouseLeave={e => !geoLoading && (e.currentTarget.style.background = currentLocation.isGps ? '#EFF6FF' : 'rgba(37,99,235,0.08)')}
              >
                <Navigation size={16} /> {geoLoading ? 'Detectando GPS...' : (currentLocation.isGps ? 'Actualizar mi GPS' : 'Usar mi ubicación actual')}
              </button>
            </div>
          </form>

          {/* Quick Postal Code Chips */}
          <div style={{ marginTop: 18, paddingTop: 16, borderTop: `1px solid ${C.border}` }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
              <span style={{ fontSize: 12, fontWeight: 700, color: C.gray }}>
                C.P. frecuentes y rápidos:
              </span>
              <span className="landing-mobile-only" style={{ fontSize: 11, color: C.red, fontWeight: 600 }}>
                Desliza para ver más →
              </span>
            </div>
            <div className="landing-cp-chips" style={{ marginTop: 4 }}>
              {quickCpList.map(item => (
                <button
                  key={item.cp}
                  type="button"
                  onClick={() => { setPostalCode(item.cp); executeSearch(item.cp); }}
                  style={{
                    padding: '5px 12px',
                    borderRadius: 9999,
                    fontSize: 12,
                    fontWeight: 600,
                    border: `1px solid ${postalCode === item.cp && !currentLocation.isGps ? C.red : C.border}`,
                    background: postalCode === item.cp && !currentLocation.isGps ? 'rgba(196,30,36,0.08)' : C.light,
                    color: postalCode === item.cp && !currentLocation.isGps ? C.red : C.charcoal,
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                    flexShrink: 0,
                    whiteSpace: 'nowrap',
                  }}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {/* Error notice if any */}
          {geoError && (
            <div style={{
              marginTop: 14, padding: '12px 16px', borderRadius: 12,
              background: '#FEF2F2', border: '1px solid #FCA5A5', color: '#991B1B',
              fontSize: 13, display: 'flex', alignItems: 'center', gap: 10,
            }}>
              <AlertCircle size={18} style={{ flexShrink: 0 }} />
              <span>{geoError}</span>
            </div>
          )}
        </div>

        {/* ═══════ RESULTS REPEATER: Closest Branch + Interactive Map ═══════ */}
        {isSyncingCms && !primaryBranch && (
          <div style={{
            background: C.white,
            borderRadius: 22,
            padding: '36px 24px',
            border: `1px solid ${C.border}`,
            textAlign: 'center',
            color: C.navy,
            fontFamily: F.heading,
            fontWeight: 700,
            fontSize: 15,
          }}>
            Cargando sucursales participantes de esta promoción...
          </div>
        )}
        {primaryBranch && (
          <div className="landing-repeater-grid">

            {/* 1. Main Closest Branch Hero Card */}
            <div className="landing-primary-card landing-card-padding" style={{
              background: C.white,
              borderRadius: 22,
              padding: '28px 24px',
              border: '2px solid #C41E24',
              boxShadow: '0 12px 35px rgba(196,30,36,0.1)',
              position: 'relative',
              width: '100%',
              boxSizing: 'border-box',
            }}>
              {/* Header Badges */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, flexWrap: 'wrap', gap: 8 }}>
                <span style={{
                  display: 'inline-flex', alignItems: 'center', gap: 6,
                  padding: '5px 12px', borderRadius: 9999,
                  background: '#C41E24', color: C.white,
                  fontFamily: F.heading, fontWeight: 800, fontSize: 11,
                  letterSpacing: '0.05em', textTransform: 'uppercase',
                }}>
                  <Sparkles size={12} /> TU SUCURSAL MÁS CERCANA
                </span>

                <span style={{
                  display: 'inline-flex', alignItems: 'center', gap: 5,
                  padding: '5px 12px', borderRadius: 9999,
                  background: 'rgba(196,30,36,0.08)', color: C.red,
                  fontFamily: F.heading, fontWeight: 800, fontSize: 13,
                }}>
                  <Car size={15} /> A solo {primaryBranch.distanceFormatted}
                </span>
              </div>

              {/* Branch Name */}
              <h2 style={{
                fontFamily: F.heading, fontWeight: 800, fontSize: 22, color: C.navy,
                lineHeight: 1.25, marginBottom: 14,
              }}>
                {primaryBranch.fullName}
              </h2>

              {/* Reference to searched location */}
              <div style={{
                fontSize: 13, color: C.gray, marginBottom: 18,
                display: 'flex', alignItems: 'center', gap: 6,
                padding: '8px 12px', background: C.light, borderRadius: 10,
              }}>
                <Navigation size={14} color="#2563EB" style={{ flexShrink: 0 }} />
                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  Calculado desde: <strong>{currentLocation.name}</strong>
                </span>
              </div>

              {/* Details List */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginBottom: 22 }}>
                {/* Address */}
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                  <div style={{
                    width: 36, height: 36, borderRadius: 12, background: 'rgba(196,30,36,0.06)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', color: C.red, flexShrink: 0,
                  }}>
                    <MapPin size={17} />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 11, fontWeight: 700, color: C.gray, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                      Dirección completa
                    </div>
                    <div style={{ fontSize: 14, color: C.navy, lineHeight: 1.45, marginTop: 2, wordBreak: 'break-word' }}>
                      {primaryBranch.address}
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopyAddress(primaryBranch.address)}
                      style={{
                        background: 'none', border: 'none', padding: 0, marginTop: 4,
                        fontSize: 12, color: copiedAddress ? '#059669' : C.red,
                        cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 4, fontWeight: 600,
                      }}
                    >
                      {copiedAddress ? <Check size={13} /> : <Copy size={13} />}
                      {copiedAddress ? '¡Copiado!' : 'Copiar dirección'}
                    </button>
                  </div>
                </div>

                {/* Hours */}
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                  <div style={{
                    width: 36, height: 36, borderRadius: 12, background: 'rgba(196,30,36,0.06)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', color: C.red, flexShrink: 0,
                  }}>
                    <Clock size={17} />
                  </div>
                  <div>
                    <div style={{ fontSize: 11, fontWeight: 700, color: C.gray, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                      Horario de atención
                    </div>
                    <div style={{ fontSize: 13, color: C.navy, lineHeight: 1.45, marginTop: 2 }}>
                      <strong>Lunes a Sábado:</strong> 8:00 a.m. - 7:00 p.m.<br />
                      <strong>Domingo:</strong> 9:00 a.m. - 3:00 p.m.
                    </div>
                  </div>
                </div>

                {/* Phone */}
                {primaryBranch.phone && (
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                    <div style={{
                      width: 36, height: 36, borderRadius: 12, background: 'rgba(196,30,36,0.06)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center', color: C.red, flexShrink: 0,
                    }}>
                      <Phone size={17} />
                    </div>
                    <div>
                      <div style={{ fontSize: 11, fontWeight: 700, color: C.gray, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                        Teléfono directo
                      </div>
                      <a
                        href={`tel:${primaryBranch.phone.replace(/\s/g, '')}`}
                        style={{
                          fontSize: 15, fontFamily: F.heading, fontWeight: 700, color: C.navy,
                          textDecoration: 'none', display: 'inline-block', marginTop: 2,
                        }}
                      >
                        {primaryBranch.phone}
                      </a>
                    </div>
                  </div>
                )}
              </div>

              {/* Primary Action Buttons */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {/* WhatsApp CTA (starts with SW - and pulls branch name) */}
                <a
                  href={getWhatsAppPromoUrl(primaryBranch)}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    padding: '13px 18px',
                    borderRadius: 14,
                    background: '#25D366',
                    color: C.white,
                    fontFamily: F.heading,
                    fontWeight: 700,
                    fontSize: 14,
                    textDecoration: 'none',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 8,
                    boxShadow: '0 4px 16px rgba(37,211,102,0.3)',
                    transition: 'all 0.3s ease',
                    textAlign: 'center',
                  }}
                  onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-2px)'}
                  onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
                >
                  <MessageCircle size={18} style={{ flexShrink: 0 }} /> Agendar Promoción por WhatsApp
                </a>

                {/* Google Maps Directions */}
                <a
                  href={primaryBranch.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    padding: '11px 18px',
                    borderRadius: 14,
                    background: C.white,
                    border: `1px solid ${C.border}`,
                    color: C.navy,
                    fontFamily: F.heading,
                    fontWeight: 600,
                    fontSize: 13,
                    textDecoration: 'none',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 8,
                    transition: 'all 0.2s',
                  }}
                  onMouseEnter={e => { e.currentTarget.style.background = C.light; e.currentTarget.style.borderColor = C.red; }}
                  onMouseLeave={e => { e.currentTarget.style.background = C.white; e.currentTarget.style.borderColor = C.border; }}
                >
                  <Navigation size={15} color={C.red} style={{ flexShrink: 0 }} /> Cómo llegar / Ver en Google Maps
                </a>
              </div>

            </div>

            {/* 2. Other nearby branches */}
            {otherNearbyBranches.length > 0 && (
              <div className="landing-other-branches" style={{
                background: C.white, borderRadius: 20, padding: '20px 18px',
                border: `1px solid ${C.border}`, boxShadow: '0 4px 20px rgba(0,0,0,0.03)',
                width: '100%', boxSizing: 'border-box',
              }}>
                {/* Mobile Accordion Header Button */}
                <div className="landing-mobile-only" style={{ width: '100%' }}>
                  <button
                    type="button"
                    onClick={() => setShowOtherBranches(!showOtherBranches)}
                    style={{
                      width: '100%',
                      background: 'none',
                      border: 'none',
                      padding: 0,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      cursor: 'pointer',
                      textAlign: 'left',
                    }}
                  >
                    <span style={{ fontFamily: F.heading, fontWeight: 700, fontSize: 14, color: C.navy, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                      <MapPin size={16} color={C.red} /> Ver {otherNearbyBranches.length} otras sucursales cercanas
                    </span>
                    <ChevronDown
                      size={18}
                      color={C.red}
                      style={{
                        transform: showOtherBranches ? 'rotate(180deg)' : 'rotate(0deg)',
                        transition: 'transform 0.25s ease',
                        flexShrink: 0,
                      }}
                    />
                  </button>
                </div>

                {/* Desktop Static Header */}
                <div className="landing-desktop-only">
                  <h3 style={{ fontFamily: F.heading, fontWeight: 700, fontSize: 15, color: C.navy, marginBottom: 12 }}>
                    Otras sucursales Jasman cercanas:
                  </h3>
                </div>

                {/* Branches List */}
                <div
                  className={`landing-other-branches-list ${showOtherBranches ? 'is-open' : ''}`}
                  style={{ flexDirection: 'column', gap: 10, marginTop: 12 }}
                >
                  {otherNearbyBranches.map((branch) => (
                    <div
                      key={branch.id}
                      onClick={() => handleSelectBranch(branch)}
                      style={{
                        padding: '12px 14px',
                        borderRadius: 12,
                        background: selectedBranch?.id === branch.id ? 'rgba(196,30,36,0.06)' : C.light,
                        border: `1px solid ${selectedBranch?.id === branch.id ? C.red : C.border}`,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 10,
                        transition: 'all 0.2s',
                      }}
                    >
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontFamily: F.heading, fontWeight: 700, fontSize: 13, color: C.navy, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          Suc. {branch.name}
                        </div>
                        <div style={{ fontSize: 12, color: C.gray, marginTop: 2 }}>
                          {branch.city}, {branch.state}
                        </div>
                      </div>
                      <div style={{ textAlign: 'right', flexShrink: 0 }}>
                        <span style={{
                          fontSize: 12, fontWeight: 800, color: C.red,
                          fontFamily: F.heading, background: C.white,
                          padding: '3px 8px', borderRadius: 9999, border: `1px solid ${C.border}`,
                        }}>
                          {branch.distanceFormatted}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 3. Right Column: Interactive Leaflet Map */}
            <div className="landing-map-wrapper" style={{
              background: C.white,
              borderRadius: 22,
              overflow: 'hidden',
              boxShadow: '0 10px 30px rgba(0,0,0,0.06)',
              border: `1px solid ${C.border}`,
              position: 'relative',
              display: 'flex',
              flexDirection: 'column',
              width: '100%',
              minWidth: 0,
              boxSizing: 'border-box',
            }}>
              {/* Map Top Bar */}
              <div style={{
                padding: '12px 16px',
                background: C.navy,
                color: C.white,
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                zIndex: 10,
                flexWrap: 'wrap',
                gap: 6,
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 600 }}>
                  <MapPin size={15} color={C.redLight} style={{ flexShrink: 0 }} /> Mapa de Ubicación y Ruta
                </div>
                <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.75)' }}>
                  {primaryBranch.name} ({primaryBranch.distanceFormatted})
                </div>
              </div>

              {/* Leaflet Map Container */}
              <div style={{ flex: 1, position: 'relative', width: '100%', minHeight: 480 }}>
                <MapContainer
                  key={`map-${primaryBranch.id}-${currentLocation.cp}`}
                  center={[primaryBranch.lat, primaryBranch.lng]}
                  zoom={13}
                  scrollWheelZoom={false}
                  style={{ width: '100%', height: '100%', minHeight: 480 }}
                >
                  <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  />

                  <MapController bounds={mapBounds} />

                  {/* Marker for User / Postal Code Position */}
                  {currentLocation && (
                    <Marker position={[currentLocation.lat, currentLocation.lng]} icon={userPinIcon}>
                      <Popup>
                        <div style={{ padding: 4, fontFamily: F.body, fontSize: 12 }}>
                          <strong>Tu ubicación de búsqueda</strong><br />
                          {currentLocation.name}
                        </div>
                      </Popup>
                    </Marker>
                  )}

                  {/* Line between user and selected branch */}
                  {currentLocation && primaryBranch && (
                    <Polyline
                      positions={[
                        [currentLocation.lat, currentLocation.lng],
                        [primaryBranch.lat, primaryBranch.lng],
                      ]}
                      color="#C41E24"
                      dashArray="6, 8"
                      weight={3}
                      opacity={0.8}
                    />
                  )}

                  {/* Marker for Selected Primary Branch */}
                  <Marker position={[primaryBranch.lat, primaryBranch.lng]} icon={branchIcon}>
                    <Popup>
                      <div style={{ padding: 6, fontFamily: F.body, maxWidth: 220 }}>
                        <strong style={{ fontFamily: F.heading, color: C.red, fontSize: 13 }}>
                          {primaryBranch.fullName}
                        </strong>
                        <div style={{ fontSize: 11, color: C.charcoal, marginTop: 4, lineHeight: 1.4 }}>
                          {primaryBranch.address}
                        </div>
                        <div style={{ marginTop: 6, fontWeight: 700, color: C.navy, fontSize: 11 }}>
                          Distancia: {primaryBranch.distanceFormatted}
                        </div>
                        <a
                          href={primaryBranch.mapsUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{
                            display: 'inline-block', marginTop: 6, padding: '4px 8px',
                            background: C.red, color: C.white, borderRadius: 6,
                            textDecoration: 'none', fontSize: 11, fontWeight: 700,
                          }}
                        >
                          Ver en Google Maps →
                        </a>
                      </div>
                    </Popup>
                  </Marker>

                  {/* Secondary Branch Markers */}
                  {otherNearbyBranches.map(branch => (
                    <Marker
                      key={branch.id}
                      position={[branch.lat, branch.lng]}
                      icon={secondaryBranchIcon}
                      eventHandlers={{
                        click: () => handleSelectBranch(branch),
                      }}
                    >
                      <Popup>
                        <div style={{ padding: 4, fontSize: 11 }}>
                          <strong>{branch.fullName}</strong><br />
                          {branch.distanceFormatted} de distancia<br />
                          <button
                            type="button"
                            onClick={() => handleSelectBranch(branch)}
                            style={{
                              marginTop: 6, padding: '3px 8px', background: C.navy,
                              color: C.white, border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 11,
                            }}
                          >
                            Seleccionar sucursal
                          </button>
                        </div>
                      </Popup>
                    </Marker>
                  ))}

                  {/* All Other Jasman Branch Pins Across Mexico */}
                  {(() => {
                    const renderedIds = new Set([
                      primaryBranch?.id,
                      ...nearbyBranches.map(b => b.id),
                    ]);
                    return (allBranches || [])
                      .filter(b => !renderedIds.has(b.id) && b.lat && b.lng)
                      .map(branch => (
                        <Marker
                          key={branch.id}
                          position={[branch.lat, branch.lng]}
                          icon={otherBranchIcon}
                          eventHandlers={{
                            click: () => handleSelectBranch(branch),
                          }}
                        >
                          <Popup>
                            <div style={{ padding: 6, fontFamily: F.body, maxWidth: 220 }}>
                              <strong style={{ fontFamily: F.heading, color: C.navy, fontSize: 12 }}>
                                {branch.fullName || `Sucursal ${branch.name}`}
                              </strong>
                              <div style={{ fontSize: 11, color: C.charcoal, marginTop: 3, lineHeight: 1.3 }}>
                                {branch.address}
                              </div>
                              <div style={{ fontSize: 10, color: C.gray, marginTop: 2 }}>
                                {branch.city}, {branch.state}
                              </div>
                              <button
                                type="button"
                                onClick={() => handleSelectBranch(branch)}
                                style={{
                                  marginTop: 6, width: '100%', padding: '5px 10px',
                                  background: C.red, color: C.white, border: 'none',
                                  borderRadius: 6, cursor: 'pointer', fontSize: 11, fontWeight: 700,
                                }}
                              >
                                Seleccionar esta sucursal
                              </button>
                            </div>
                          </Popup>
                        </Marker>
                      ));
                  })()}
                </MapContainer>
              </div>

              {/* Map Footer Helper */}
              <div style={{
                padding: '10px 16px', background: C.light, borderTop: `1px solid ${C.border}`,
                display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 11, color: C.gray,
                flexWrap: 'wrap', gap: 6,
              }}>
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
                  <span>🔵 Tu C.P.</span>
                  <span>🔴 Sucursal Elegida</span>
                  <span>⚫ Cercanas</span>
                </div>
                <span style={{ fontWeight: 700, color: C.navy, display: 'flex', alignItems: 'center', gap: 4 }}>
                  <MapPin size={12} color={C.red} />{' '}
                  {isPromoBranchFiltered
                    ? `${allBranches.length} ${allBranches.length === 1 ? 'sucursal participante' : 'sucursales participantes'} (click para elegir)`
                    : `${allBranches.length} sucursales en México (click para elegir)`}
                </span>
              </div>
            </div>

          </div>
        )}

      </section>

      {/* ═══════ 3. WHAT'S INCLUDED IN THE PROMOTION ═══════ */}
      <section className="landing-section-padding" style={{ padding: '60px 16px', background: C.white, borderTop: `1px solid ${C.border}`, width: '100%', boxSizing: 'border-box' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', width: '100%' }}>

          <div style={{ textAlign: 'center', maxWidth: 700, margin: '0 auto 40px' }}>
            <span style={{
              display: 'inline-flex', alignItems: 'center', gap: 6,
              color: C.red, fontFamily: F.heading, fontWeight: 700, fontSize: 12,
              letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 10,
            }}>
              <CheckCircle size={15} /> SERVICIO PROFESIONAL GARANTIZADO
            </span>
            <h2 style={{ fontFamily: F.heading, fontWeight: 900, fontSize: 'clamp(1.7rem, 3.5vw, 2.4rem)', color: C.navy }}>
              {isAlignmentPromo
                ? '¿Qué incluye la promoción de Alineación y Balanceo?'
                : `¿Por qué elegir ${promoDisplayTitle} en Jasman?`}
            </h2>
            <p style={{ fontSize: 15, color: C.gray, marginTop: 10, maxWidth: 620, margin: '10px auto 0' }}>
              {isAlignmentPromo
                ? 'Todo lo que tu automóvil necesita para un manejo suave, seguro y para alargar la vida útil de tus llantas.'
                : 'Instalación experta, equipo calibrado y garantía directa en nuestras sucursales participantes.'}
            </p>
          </div>

          <div className="landing-service-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 22 }}>
            {(isAlignmentPromo
              ? [
                {
                  title: 'Alineación Computarizada 3D',
                  desc: 'Ajuste milimétrico de los ángulos de las 4 ruedas (cámber, cáster y convergencia) según las especificaciones del fabricante.',
                  icon: <Compass size={20} color={C.red} />,
                  image: '/images/promo-alignment.png',
                  badge: 'Tecnología 3D',
                },
                {
                  title: 'Balanceo Dinámico en 4 Ruedas',
                  desc: 'Compensación precisa del peso de rines y llantas del Rin 13" al Rin 17" para eliminar vibraciones en el volante a cualquier velocidad.',
                  icon: <Wrench size={20} color={C.red} />,
                  image: '/images/service-alignment.png',
                  badge: '4 Ruedas',
                },
                {
                  title: 'Revisión de Suspensión y Dirección',
                  desc: 'Inspección de amortiguadores, rótulas, bieletas, bujes y terminales de dirección para garantizar estabilidad y seguridad.',
                  icon: <ShieldCheck size={20} color={C.red} />,
                  image: '/images/service-suspension.png',
                  badge: 'Seguridad Total',
                },
                {
                  title: 'Calibración e Inspección de Llantas',
                  desc: 'Revisión de profundidad de dibujo, desgaste simétrico y ajuste de presión con aire o nitrógeno para optimizar el consumo de combustible.',
                  icon: <CheckCircle size={20} color={C.red} />,
                  image: '/images/service-tires.png',
                  badge: 'Inspección Visual',
                },
              ]
              : [
                {
                  title: 'Llantas y Productos Originales',
                  desc: 'Garantía directa de fabricante en cada llanta y refacción disponible en las sucursales participantes de esta campaña.',
                  icon: <ShieldCheck size={20} color={C.red} />,
                  image: '/images/service-tires.png',
                  badge: 'Garantía Oficial',
                },
                {
                  title: 'Instalación y Balanceo Experto',
                  desc: 'Montaje profesional con maquinaria de precisión para cuidar tus rines y optimizar el desempeño desde el primer kilómetro.',
                  icon: <Wrench size={20} color={C.red} />,
                  image: '/images/service-alignment.png',
                  badge: 'Equipo Calibrado',
                },
                {
                  title: 'Inspección de Seguridad en 72 Puntos',
                  desc: 'Revisión integral en 72 puntos de suspensión, dirección, frenos y presión de inflado durante tu visita para que viajes con total tranquilidad.',
                  icon: <Compass size={20} color={C.red} />,
                  image: '/images/service-suspension.png',
                  badge: 'Seguridad Total',
                },
                {
                  title: 'Atención Prioritaria por Cita',
                  desc: 'Agenda en línea o por WhatsApp con tu sucursal Jasman más cercana y reduce tiempos de espera en mostrador y rampa.',
                  icon: <CheckCircle size={20} color={C.red} />,
                  image: '/images/promo-alignment.png',
                  badge: 'Cita Prioritaria',
                },
              ]
            ).map((card, idx) => (
              <div
                key={idx}
                style={{
                  background: C.white,
                  borderRadius: 20,
                  overflow: 'hidden',
                  border: `1px solid ${C.border}`,
                  boxShadow: '0 4px 18px rgba(0,0,0,0.04)',
                  display: 'flex',
                  flexDirection: 'column',
                  transition: 'all 0.3s ease',
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.transform = 'translateY(-4px)';
                  e.currentTarget.style.boxShadow = '0 14px 28px rgba(0,0,0,0.08)';
                  e.currentTarget.style.borderColor = 'rgba(196,30,36,0.3)';
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '0 4px 18px rgba(0,0,0,0.04)';
                  e.currentTarget.style.borderColor = C.border;
                }}
              >
                {/* Visual Image Header */}
                <div style={{ height: 165, overflow: 'hidden', position: 'relative', background: '#111827' }}>
                  <img
                    src={card.image}
                    alt={card.title}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                  <div style={{
                    position: 'absolute', top: 12, left: 12,
                    width: 36, height: 36, borderRadius: 10, background: 'rgba(255,255,255,0.95)',
                    backdropFilter: 'blur(6px)', display: 'flex', alignItems: 'center', justifyContent: 'center',
                    boxShadow: '0 4px 10px rgba(0,0,0,0.12)',
                  }}>
                    {card.icon}
                  </div>
                  <div style={{
                    position: 'absolute', bottom: 10, right: 12,
                    background: 'rgba(11,13,23,0.85)', backdropFilter: 'blur(4px)',
                    color: C.white, fontSize: 11, fontWeight: 700,
                    padding: '3px 10px', borderRadius: 9999, letterSpacing: '0.04em',
                  }}>
                    {card.badge}
                  </div>
                </div>

                <div style={{ padding: '22px 20px', flex: 1, display: 'flex', flexDirection: 'column' }}>
                  <h3 style={{ fontFamily: F.heading, fontWeight: 800, fontSize: 17, color: C.navy, marginBottom: 8, lineHeight: 1.3 }}>
                    {card.title}
                  </h3>
                  <p style={{ fontSize: 13, color: C.gray, lineHeight: 1.55, margin: 0 }}>
                    {card.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* ═══════ 4. APPOINTMENT FORM ═══════ */}
      <section ref={bookingSectionRef} className="landing-section-padding" style={{
        padding: '70px 16px',
        background: `linear-gradient(135deg, ${C.navy} 0%, #0D111E 100%)`,
        color: C.white,
        position: 'relative',
        overflow: 'hidden',
        width: '100%',
        boxSizing: 'border-box',
      }}>
        <div style={{ maxWidth: 960, margin: '0 auto', position: 'relative', zIndex: 1, width: '100%' }}>

          <div style={{ textAlign: 'center', maxWidth: 660, margin: '0 auto 36px', width: '100%' }}>
            <span style={{
              display: 'inline-flex', alignItems: 'center', gap: 6,
              padding: '5px 14px', borderRadius: 9999,
              background: 'rgba(255,215,0,0.15)', color: '#FFD700',
              fontFamily: F.heading, fontWeight: 700, fontSize: 12, letterSpacing: '0.08em',
              textTransform: 'uppercase', marginBottom: 14, border: '1px solid rgba(255,215,0,0.3)',
            }}>
              <Calendar size={14} /> AGENDAR VISITA EN LÍNEA
            </span>
            <h2 style={{ fontFamily: F.heading, fontWeight: 900, fontSize: 'clamp(1.8rem, 4vw, 2.5rem)', color: C.white, lineHeight: 1.15 }}>
              {isAlignmentPromo
                ? 'Agenda tu servicio (desde $750 MXN)'
                : `Agenda tu promoción: ${promoDisplayTitle}`}
            </h2>
            <p style={{ fontSize: 15, color: 'rgba(255,255,255,0.75)', marginTop: 10 }}>
              {isAlignmentPromo
                ? 'Aparta tu lugar para el servicio de Alineación y Balanceo en las 4 llantas. Guardaremos tus datos en el sistema junto con la sucursal seleccionada para recibirte con prioridad.'
                : `Aparta tu lugar para "${promoDisplayTitle}". Guardaremos tus datos en el sistema junto con la sucursal seleccionada para recibirte con prioridad.`}
            </p>
          </div>

          <div className="landing-card-padding" style={{
            background: 'rgba(255,255,255,0.04)',
            backdropFilter: 'blur(20px)',
            borderRadius: 22,
            border: '1px solid rgba(255,255,255,0.12)',
            padding: '32px 28px',
            boxShadow: '0 20px 50px rgba(0,0,0,0.5)',
            width: '100%',
            boxSizing: 'border-box',
          }}>
            {!confirmedBooking ? (
              <form onSubmit={handleBookVisit} style={{ width: '100%' }}>
                <div className="landing-form-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 18, marginBottom: 20 }}>

                  {/* Nombre */}
                  <div>
                    <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'rgba(255,255,255,0.85)', marginBottom: 8, textTransform: 'uppercase' }}>
                      Tu nombre completo *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Ej. Carlos Mendoza"
                      value={bookingName}
                      onChange={e => setBookingName(e.target.value)}
                      style={{
                        width: '100%', padding: '13px 14px', borderRadius: 12,
                        background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.2)',
                        color: C.white, fontSize: 14, outline: 'none', boxSizing: 'border-box',
                      }}
                    />
                  </div>

                  {/* Teléfono */}
                  <div>
                    <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'rgba(255,255,255,0.85)', marginBottom: 8, textTransform: 'uppercase' }}>
                      WhatsApp o Teléfono (10 dígitos) *
                    </label>
                    <input
                      type="tel"
                      required
                      placeholder="Ej. 55 1234 5678"
                      value={bookingPhone}
                      onChange={e => setBookingPhone(e.target.value)}
                      style={{
                        width: '100%', padding: '13px 14px', borderRadius: 12,
                        background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.2)',
                        color: C.white, fontSize: 14, outline: 'none', boxSizing: 'border-box',
                      }}
                    />
                  </div>

                  {/* Correo electrónico */}
                  <div>
                    <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'rgba(255,255,255,0.85)', marginBottom: 8, textTransform: 'uppercase' }}>
                      Correo electrónico *
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="Ej. carlos@correo.com"
                      value={bookingEmail}
                      onChange={e => setBookingEmail(e.target.value)}
                      style={{
                        width: '100%', padding: '13px 14px', borderRadius: 12,
                        background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.2)',
                        color: C.white, fontSize: 14, outline: 'none', boxSizing: 'border-box',
                      }}
                    />
                  </div>

                  {/* Vehículo */}
                  <div>
                    <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'rgba(255,255,255,0.85)', marginBottom: 8, textTransform: 'uppercase' }}>
                      Vehículo (Marca / Modelo / Año) *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Ej. Nissan Versa 2021"
                      value={bookingCar}
                      onChange={e => setBookingCar(e.target.value)}
                      style={{
                        width: '100%', padding: '13px 14px', borderRadius: 12,
                        background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.2)',
                        color: C.white, fontSize: 14, outline: 'none', boxSizing: 'border-box',
                      }}
                    />
                  </div>

                  {/* Sucursal vinculada al CMS */}
                  <div>
                    <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'rgba(255,255,255,0.85)', marginBottom: 8, textTransform: 'uppercase' }}>
                      Sucursal Jasman seleccionada *
                    </label>
                    <div style={{ position: 'relative' }}>
                      <select
                        value={bookingBranchId}
                        onChange={e => {
                          const nextId = e.target.value;
                          const picked = allBranches.find((b) => b.id === nextId);
                          if (picked) {
                            handleSelectBranch(picked);
                          } else {
                            setBookingBranchId(nextId);
                            updateUrlBranchHistory({ branchId: nextId });
                          }
                        }}
                        style={{
                          width: '100%', maxWidth: '100%', padding: '13px 36px 13px 14px', borderRadius: 12,
                          background: '#1F2438', border: '1px solid rgba(255,255,255,0.25)',
                          color: C.white, fontSize: 13, outline: 'none', cursor: 'pointer',
                          boxSizing: 'border-box', appearance: 'none', textOverflow: 'ellipsis',
                        }}
                      >
                        {allBranches.map(branch => (
                          <option key={branch.id} value={branch.id} style={{ background: '#1A1F36', color: C.white }}>
                            {branch.fullName} ({branch.city}, {branch.state})
                          </option>
                        ))}
                      </select>
                      <ChevronDown size={16} color="rgba(255,255,255,0.7)" style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
                    </div>
                  </div>

                  {/* Fecha tentativa */}
                  <div>
                    <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'rgba(255,255,255,0.85)', marginBottom: 8, textTransform: 'uppercase' }}>
                      Día o fecha tentativa de visita
                    </label>
                    <input
                      type="date"
                      value={bookingDate}
                      onChange={e => setBookingDate(e.target.value)}
                      style={{
                        width: '100%', padding: '12px 14px', borderRadius: 12,
                        background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.2)',
                        color: C.white, fontSize: 13, outline: 'none', boxSizing: 'border-box',
                      }}
                    />
                  </div>

                </div>

                {/* Submit button */}
                <div style={{ textAlign: 'center', marginTop: 16 }}>
                  <button
                    type="submit"
                    style={{
                      padding: '15px 36px', borderRadius: 9999,
                      background: C.red, color: C.white, border: 'none',
                      fontFamily: F.heading, fontWeight: 800, fontSize: 15,
                      cursor: 'pointer', boxShadow: '0 4px 18px rgba(196,30,36,0.4)',
                      transition: 'all 0.3s ease', display: 'inline-flex', alignItems: 'center', gap: 8,
                    }}
                    onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.background = C.redDark; }}
                    onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.background = C.red; }}
                  >
                    <Calendar size={18} /> Agendar mi visita
                  </button>
                  <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.5)', marginTop: 10 }}>
                    Tus datos se guardan en el sistema junto con la sucursal seleccionada para tu cita.
                  </p>
                </div>
              </form>
            ) : (
              /* Booking Confirmed State */
              <div style={{
                background: C.white,
                color: C.charcoal,
                borderRadius: 20,
                padding: '28px 24px',
                border: '2px solid #C41E24',
                position: 'relative',
                width: '100%',
                boxSizing: 'border-box',
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: `1px solid ${C.border}`, paddingBottom: 16, marginBottom: 18, flexWrap: 'wrap', gap: 10 }}>
                  <div>
                    <span style={{ fontSize: 11, fontWeight: 800, color: '#059669', letterSpacing: '0.08em', textTransform: 'uppercase', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                      <CheckCircle size={14} color="#059669" /> VISITA REGISTRADA EN EL SISTEMA
                    </span>
                    <h3 style={{ fontFamily: F.heading, fontWeight: 900, fontSize: 22, color: C.navy, marginTop: 4 }}>
                      {promotion.headline || promotion.title}
                    </h3>
                  </div>
                  <div style={{
                    padding: '8px 14px', borderRadius: 12, background: 'rgba(196,30,36,0.08)',
                    border: '1px solid rgba(196,30,36,0.2)', textAlign: 'right',
                  }}>
                    <div style={{ fontSize: 10, color: C.gray, fontWeight: 600 }}>FOLIO DE RESERVA</div>
                    <div style={{ fontFamily: F.heading, fontWeight: 900, fontSize: 17, color: C.red, letterSpacing: '0.05em' }}>
                      {confirmedBooking.folio}
                    </div>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 14, marginBottom: 22 }}>
                  <div>
                    <div style={{ fontSize: 11, color: C.gray, fontWeight: 600 }}>TITULAR:</div>
                    <div style={{ fontWeight: 700, color: C.navy, fontSize: 14 }}>{confirmedBooking.nombre}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: 11, color: C.gray, fontWeight: 600 }}>TELÉFONO:</div>
                    <div style={{ fontWeight: 700, color: C.navy, fontSize: 14 }}>{confirmedBooking.telefono}</div>
                  </div>
                  {(confirmedBooking.email || confirmedBooking.correo) && (
                    <div>
                      <div style={{ fontSize: 11, color: C.gray, fontWeight: 600 }}>CORREO ELECTRÓNICO:</div>
                      <div style={{ fontWeight: 700, color: C.navy, fontSize: 14, wordBreak: 'break-word' }}>
                        {confirmedBooking.email || confirmedBooking.correo}
                      </div>
                    </div>
                  )}
                  <div>
                    <div style={{ fontSize: 11, color: C.gray, fontWeight: 600 }}>VEHÍCULO:</div>
                    <div style={{ fontWeight: 700, color: C.navy, fontSize: 14 }}>{confirmedBooking.vehiculo}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: 11, color: C.gray, fontWeight: 600 }}>SUCURSAL:</div>
                    <div style={{ fontWeight: 700, color: C.navy, fontSize: 14 }}>{confirmedBooking.sucursalNombre}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: 11, color: C.gray, fontWeight: 600 }}>FECHA PREFERIDA:</div>
                    <div style={{ fontWeight: 700, color: C.navy, fontSize: 14 }}>{confirmedBooking.fechaVisita}</div>
                  </div>
                </div>

                {/* Actions for Confirmation */}
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
                  <a
                    href={getWhatsAppPromoUrl(
                      allBranches.find(s => s.id === confirmedBooking.sucursalId),
                      confirmedBooking
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      padding: '12px 20px', borderRadius: 12, background: '#25D366', color: C.white,
                      fontFamily: F.heading, fontWeight: 700, fontSize: 14, textDecoration: 'none',
                      display: 'inline-flex', alignItems: 'center', gap: 8,
                      boxShadow: '0 4px 14px rgba(37,211,102,0.3)',
                    }}
                  >
                    <MessageCircle size={18} /> Confirmar mi visita por WhatsApp
                  </a>

                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(confirmedBooking.folio);
                      setCopiedFolio(true);
                      setTimeout(() => setCopiedFolio(false), 2000);
                    }}
                    style={{
                      padding: '11px 18px', borderRadius: 12, background: C.light, color: C.navy,
                      border: `1px solid ${C.border}`, fontFamily: F.heading, fontWeight: 600, fontSize: 13,
                      cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 6,
                    }}
                  >
                    {copiedFolio ? <Check size={15} color="#059669" /> : <Copy size={15} />}
                    {copiedFolio ? '¡Folio Copiado!' : 'Copiar Folio'}
                  </button>

                  <button
                    type="button"
                    onClick={() => setConfirmedBooking(null)}
                    style={{
                      background: 'none', border: 'none', color: C.gray, fontSize: 13,
                      cursor: 'pointer', textDecoration: 'underline', marginLeft: 'auto',
                    }}
                  >
                    Modificar o agendar otra visita
                  </button>
                </div>
              </div>
            )}
          </div>

        </div>
      </section>

      {/* ═══════ 5. TRUST & VALUE PROPOSITIONS ═══════ */}
      <section className="landing-section-padding" style={{ padding: '60px 16px', background: C.white, width: '100%', boxSizing: 'border-box' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', width: '100%' }}>

          {/* Brand logos carousel */}
          <div style={{ textAlign: 'center', marginBottom: 46 }}>
            <style>{`
              .landing-brands-marquee-track {
                display: flex;
                align-items: center;
                width: max-content;
                animation: marquee 34s linear infinite;
              }
              .landing-brands-marquee-track:hover {
                animation-play-state: paused;
              }
            `}</style>
            <span style={{ fontSize: 11, fontWeight: 800, color: C.red, textTransform: 'uppercase', letterSpacing: '0.08em', display: 'block', marginBottom: 18 }}>
              DISTRIBUIDORES AUTORIZADOS DE LAS MEJORES MARCAS
            </span>
            <div style={{ position: 'relative', overflow: 'hidden', padding: '6px 0', maxWidth: 1140, margin: '0 auto' }}>
              <div
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  left: 0,
                  top: 0,
                  bottom: 0,
                  width: 'clamp(36px, 7vw, 96px)',
                  background: `linear-gradient(to right, ${C.white}, rgba(255,255,255,0))`,
                  pointerEvents: 'none',
                  zIndex: 2,
                }}
              />
              <div
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  right: 0,
                  top: 0,
                  bottom: 0,
                  width: 'clamp(36px, 7vw, 96px)',
                  background: `linear-gradient(to left, ${C.white}, rgba(255,255,255,0))`,
                  pointerEvents: 'none',
                  zIndex: 2,
                }}
              />
              <div className="landing-brands-marquee-track">
                {[...LANDING_BRAND_LOGOS, ...LANDING_BRAND_LOGOS].map((b, idx) => (
                  <div
                    key={`${b.name}-${idx}`}
                    style={{
                      height: 60,
                      minWidth: 148,
                      padding: '10px 22px',
                      marginRight: 18,
                      borderRadius: 14,
                      background: '#F8FAFC',
                      border: '1px solid rgba(26,31,54,0.08)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                      boxSizing: 'border-box',
                    }}
                  >
                    <img
                      src={b.logo}
                      alt={b.name}
                      style={{
                        maxHeight: 30,
                        maxWidth: 116,
                        width: 'auto',
                        height: 'auto',
                        objectFit: 'contain',
                        display: 'block',
                      }}
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 26, textAlign: 'center' }}>
            <div>
              <div style={{
                width: 58, height: 58, borderRadius: 18, background: 'rgba(196,30,36,0.08)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px',
                color: C.red,
              }}>
                <Trophy size={28} />
              </div>
              <h3 style={{ fontFamily: F.heading, fontWeight: 800, fontSize: 17, color: C.navy, marginBottom: 8 }}>
                Llantas de las mejores marcas
              </h3>
              <p style={{ fontSize: 13, color: C.gray, lineHeight: 1.55 }}>
                Distribuidores autorizados de Michelin, Bridgestone, Goodyear, Continental, Pirelli y más.
              </p>
            </div>

            <div>
              <div style={{
                width: 58, height: 58, borderRadius: 18, background: 'rgba(196,30,36,0.08)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px',
                color: C.red,
              }}>
                <MapPin size={28} />
              </div>
              <h3 style={{ fontFamily: F.heading, fontWeight: 800, fontSize: 17, color: C.navy, marginBottom: 8 }}>
                Más de 50 sucursales en México
              </h3>
              <p style={{ fontSize: 13, color: C.gray, lineHeight: 1.55 }}>
                Centros de servicio automotriz de primer nivel en CDMX, Edomex, Querétaro, Bajío y Norte del país.
              </p>
            </div>

            <div>
              <div style={{
                width: 58, height: 58, borderRadius: 18, background: 'rgba(196,30,36,0.08)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px',
                color: C.red,
              }}>
                <ShieldCheck size={28} />
              </div>
              <h3 style={{ fontFamily: F.heading, fontWeight: 800, fontSize: 17, color: C.navy, marginBottom: 8 }}>
                Servicio confiable y garantizado
              </h3>
              <p style={{ fontSize: 13, color: C.gray, lineHeight: 1.55 }}>
                Tecnología computarizada de alineación y balanceo con garantía por escrito en cada trabajo.
              </p>
            </div>

            <div>
              <div style={{
                width: 58, height: 58, borderRadius: 18, background: 'rgba(196,30,36,0.08)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px',
                color: C.red,
              }}>
                <Wrench size={28} />
              </div>
              <h3 style={{ fontFamily: F.heading, fontWeight: 800, fontSize: 17, color: C.navy, marginBottom: 8 }}>
                Expertos en el cuidado de tu auto
              </h3>
              <p style={{ fontSize: 13, color: C.gray, lineHeight: 1.55 }}>
                Más de 60 años de experiencia brindando soluciones automotrices honestas y profesionales.
              </p>
            </div>
          </div>

          {/* Institutional paragraph */}
          <div style={{
            marginTop: 40, padding: '20px 24px', borderRadius: 16,
            background: C.light, border: `1px solid ${C.border}`, textAlign: 'center',
            maxWidth: 880, margin: '40px auto 0',
          }}>
            <p style={{ fontSize: 13, color: C.gray, lineHeight: 1.7, margin: 0 }}>
              <strong>Jasman Automotriz en México</strong> ofrece mecánica en general, diagnóstico en fallas,
              cambio de aceite, amortiguadores, instalación y venta de llantas, frenos, clutch, afinación mayor,
              suspensión y baterías. Servicio automotriz profesional para mantener tu auto seguro y en óptimas condiciones.
            </p>
          </div>

        </div>
      </section>

      {/* ═══════ 6. FAQ ACCORDION ═══════ */}
      <section className="landing-section-padding" style={{ padding: '60px 16px', background: '#F8F9FA', borderTop: `1px solid ${C.border}`, width: '100%', boxSizing: 'border-box' }}>
        <div style={{ maxWidth: 840, margin: '0 auto', width: '100%' }}>

          <div style={{ textAlign: 'center', marginBottom: 36 }}>
            <span style={{ color: C.red, fontFamily: F.heading, fontWeight: 700, fontSize: 12, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
              RESOLVEMOS TUS DUDAS
            </span>
            <h2 style={{ fontFamily: F.heading, fontWeight: 900, fontSize: 'clamp(1.7rem, 3.5vw, 2.2rem)', color: C.navy, marginTop: 8 }}>
              Preguntas Frecuentes
            </h2>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {faqItems.map((item, idx) => (
              <div
                key={idx}
                style={{
                  background: C.white, borderRadius: 14,
                  border: `1px solid ${openFaq === idx ? C.red : C.border}`,
                  overflow: 'hidden', transition: 'all 0.3s',
                }}
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(openFaq === idx ? -1 : idx)}
                  style={{
                    width: '100%', padding: '16px 20px', background: 'none', border: 'none',
                    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                    fontFamily: F.heading, fontWeight: 700, fontSize: 15, color: C.navy,
                    textAlign: 'left', cursor: 'pointer',
                  }}
                >
                  <span style={{ paddingRight: 10 }}>{item.q}</span>
                  <ChevronDown
                    size={18}
                    color={openFaq === idx ? C.red : C.gray}
                    style={{
                      transform: openFaq === idx ? 'rotate(180deg)' : 'rotate(0deg)',
                      transition: 'transform 0.3s', flexShrink: 0,
                    }}
                  />
                </button>
                {openFaq === idx && (
                  <div style={{ padding: '0 20px 18px', fontSize: 13, color: C.gray, lineHeight: 1.65 }}>
                    {item.a}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* SEO Info, Campaign Dates & Content driven by Wix CMS */}
          {(promotion.seoTitle || promotion.seoDescription || promotion.seoContent || validityWindowLabel) && (
            <div style={{
              marginTop: 28,
              padding: '20px 24px',
              borderRadius: 14,
              background: C.white,
              border: `1px solid ${C.border}`,
            }}>
              <h3 style={{
                fontFamily: F.heading,
                fontWeight: 800,
                fontSize: 16,
                color: C.navy,
                margin: '0 0 8px',
              }}>
                {promotion.seoTitle || promoDisplayTitle}
              </h3>
              {promotion.seoDescription && (
                <p style={{ fontSize: 13.5, color: C.gray, lineHeight: 1.65, margin: 0 }}>
                  {promotion.seoDescription}
                </p>
              )}
              {promotion.seoContent && (
                <p style={{ fontSize: 13, color: C.charcoal, lineHeight: 1.65, margin: '10px 0 0' }}>
                  {promotion.seoContent}
                </p>
              )}
              {validityWindowLabel && (
                <div style={{
                  marginTop: 12,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '4px 12px',
                  borderRadius: 9999,
                  background: '#FEF2F2',
                  color: C.red,
                  fontSize: 12,
                  fontWeight: 700,
                }}>
                  <Calendar size={13} /> Vigencia: {validityWindowLabel}
                </div>
              )}
            </div>
          )}

          {/* Legal restrictions footer note driven dynamically by active CMS promotion */}
          <div style={{ marginTop: 18, padding: '16px 20px', borderRadius: 12, background: C.white, border: `1px solid ${C.border}`, fontSize: 11, color: C.gray, lineHeight: 1.6 }}>
            <strong>Términos y condiciones de la promoción:</strong>{' '}
            {isAlignmentPromo ? (
              <>
                {promotion.subheadline ? `${promotion.subheadline}. ` : 'Precio promocional desde $750.00 MXN en el paquete de alineación y balanceo (sobre precios de lista) '}
                únicamente aplicando en vehículos de Rin 13" al Rin 17". Válido pagando en una sola exhibición con transferencia bancaria,
                efectivo, tarjeta de débito y crédito en una sola exhibición.{' '}
                {isPromoBranchFiltered
                  ? `Promoción válida en las ${allBranches.length} sucursales participantes mostradas en el buscador.`
                  : 'Promoción válida en sucursales participantes de Jasman Automotriz.'}{' '}
                Aplican restricciones según condiciones mecánicas de la suspensión del vehículo.
              </>
            ) : (
              <>
                Campaña "{promoDisplayTitle}"{promotion.subheadline ? ` — ${promotion.subheadline}` : ''}. Consulta vigencia y modelos o medidas participantes directamente en el banner promocional y con tu asesor de sucursal.{' '}
                {isPromoBranchFiltered
                  ? `Válida exclusivamente en las ${allBranches.length} sucursales participantes mostradas en el buscador de esta página.`
                  : `Válida en sucursales participantes de Jasman Automotriz (${allBranches.length} disponibles).`}{' '}
                Sujeto a disponibilidad de inventario y condiciones mecánicas del vehículo. Aplican restricciones.
              </>
            )}
          </div>

        </div>
      </section>

      {/* ═══════ 7. MOBILE STICKY BOTTOM BAR ═══════ */}
      <div className="landing-mobile-sticky-bar">
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <span style={{ fontSize: 10, color: 'rgba(255,255,255,0.7)', textTransform: 'uppercase', fontWeight: 600 }}>
            {promotion.headline || promotion.title || 'Promoción Vigente'}
          </span>
          <span style={{ fontFamily: F.heading, fontWeight: 900, fontSize: 13.5, color: '#FBBF24', lineHeight: 1.15 }}>
            {promotion.subheadline && promotion.subheadline !== promotion.headline
              ? (promotion.subheadline.includes('·') ? promotion.subheadline.split('·')[0].trim() : promotion.subheadline)
              : 'Cotiza y agenda en línea'}
          </span>
        </div>

        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <button
            type="button"
            onClick={() => bookingSectionRef.current?.scrollIntoView({ behavior: 'smooth' })}
            style={{
              padding: '9px 14px',
              borderRadius: 10,
              background: C.red,
              color: C.white,
              border: 'none',
              fontFamily: F.heading,
              fontWeight: 800,
              fontSize: 12,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
              boxShadow: '0 2px 8px rgba(196,30,36,0.4)',
              whiteSpace: 'nowrap',
            }}
          >
            <Calendar size={13} /> Agendar Visita
          </button>

          <a
            href={getWhatsAppPromoUrl(primaryBranch)}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              padding: '9px 12px',
              borderRadius: 10,
              background: '#25D366',
              color: C.white,
              textDecoration: 'none',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 2px 8px rgba(37,211,102,0.4)',
              flexShrink: 0,
            }}
            aria-label="Contactar por WhatsApp"
          >
            <MessageCircle size={17} />
          </a>
        </div>
      </div>

    </div>
  );
}
