import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { C, F } from '../hooks/useAnimations';
import {
  MEXICO_STATES_SVG,
  MEXICO_CITY_POINTS,
  MEXICO_STATE_ALIASES,
  MEXICO_NATIONAL_HUBS,
} from '../data/mexicoStatesGeo';
import {
  buildAutomotrizDynamicContent,
  buildFlotillasDynamicContent,
  buildTiresDynamicContent,
} from '../services/dynamicSeoService';
import {
  buildDynamicFlotillasWhatsAppUrl,
  buildDynamicLandingWhatsAppUrl,
} from '../utils/whatsappLinks';
import {
  ChevronDown,
  MessageCircle,
  ArrowRight,
  MapPin,
  ShieldCheck,
  Scan,
  Truck,
  Sparkles,
  Building2,
} from 'lucide-react';

function normalizeGeoKey(str = '') {
  return String(str || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function findActiveMexicanState(estadoName, ciudadName) {
  const candidates = [normalizeGeoKey(estadoName), normalizeGeoKey(ciudadName)];
  for (const raw of candidates) {
    if (!raw) continue;
    const compact = raw.replace(/\s+/g, '');
    const mapped =
      MEXICO_STATE_ALIASES[raw] || MEXICO_STATE_ALIASES[compact] || raw;
    const found = MEXICO_STATES_SVG.find((s) => s.key === mapped);
    if (found) return found;
  }
  return null;
}

function formatStateHeader(stateObj) {
  if (!stateObj) return 'REPÚBLICA MEXICANA';
  if (
    stateObj.key === 'ciudad de mexico' ||
    stateObj.key === 'estado de mexico'
  ) {
    return stateObj.name.toUpperCase();
  }
  return `ESTADO DE ${stateObj.name.toUpperCase()}`;
}

export function MexicoDynamicStateMap({
  ciudad = '',
  estado = '',
  zona = 'México',
  isTires = false,
  isFlotillas = false,
}) {
  const mapGeometry = useMemo(() => {
    const activeState = findActiveMexicanState(estado, ciudad);
    let viewBox = '0 0 1000 630';
    let pinScale = 1.0;
    let pinPoint = null;

    if (activeState) {
      const b = activeState.bbox;
      const bw = Math.max(b[2] - b[0], 1);
      const bh = Math.max(b[3] - b[1], 1);
      const cx = (b[0] + b[2]) / 2;
      const cy = (b[1] + b[3]) / 2;
      const aspect = 1000 / 680;
      const targetH = Math.max(bh * 1.9, (bw * 1.9) / aspect, 48);
      const targetW = targetH * aspect;
      let vx = cx - targetW / 2;
      let vy = cy - targetH / 2;

      const cityKey = normalizeGeoKey(ciudad);
      pinPoint = MEXICO_CITY_POINTS[cityKey] || activeState.center;

      const marginX = targetW * 0.12;
      const marginY = targetH * 0.14;
      if (pinPoint[0] < vx + marginX) vx = pinPoint[0] - marginX;
      if (pinPoint[0] > vx + targetW - marginX) vx = pinPoint[0] + marginX - targetW;
      if (pinPoint[1] < vy + marginY) vy = pinPoint[1] - marginY;
      if (pinPoint[1] > vy + targetH - marginY) vy = pinPoint[1] + marginY - targetH;

      viewBox = `${vx.toFixed(1)} ${vy.toFixed(1)} ${targetW.toFixed(1)} ${targetH.toFixed(1)}`;
      pinScale = targetH / 230;
    }

    return {
      activeState,
      viewBox,
      pinPoint,
      pinScale,
      stateHeader: formatStateHeader(activeState),
    };
  }, [ciudad, estado]);

  const { activeState, viewBox, pinPoint, pinScale, stateHeader } = mapGeometry;
  const gradId = isTires
    ? 'jasmanTiresStateGrad'
    : isFlotillas
      ? 'jasmanFlotillasStateGrad'
      : 'jasmanAutoStateGrad';
  const glowId = isTires
    ? 'jasmanTiresStateGlow'
    : isFlotillas
      ? 'jasmanFlotillasStateGlow'
      : 'jasmanAutoStateGlow';

  return (
    <div
      className="jasman-seo-map-card"
      style={{
        position: 'relative',
        borderRadius: 24,
        background: 'linear-gradient(155deg, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0.02) 100%)',
        border: '1px solid rgba(255,255,255,0.12)',
        boxShadow: '0 24px 60px rgba(0, 0, 0, 0.35)',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Header */}
      <div
        style={{
          padding: '16px 22px',
          borderBottom: '1px solid rgba(255,255,255,0.08)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
          flexWrap: 'wrap',
        }}
      >
        <span
          style={{
            fontFamily: F.heading,
            fontSize: 11,
            fontWeight: 800,
            letterSpacing: '0.14em',
            textTransform: 'uppercase',
            color: 'rgba(255,255,255,0.72)',
          }}
        >
          {stateHeader}
        </span>
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 7,
            padding: '4px 12px',
            borderRadius: 9999,
            background: 'rgba(34, 197, 94, 0.14)',
            border: '1px solid rgba(34, 197, 94, 0.28)',
            color: '#4ADE80',
            fontFamily: F.heading,
            fontSize: 11,
            fontWeight: 700,
          }}
        >
          <span
            style={{
              width: 7,
              height: 7,
              borderRadius: '50%',
              background: '#22C55E',
              boxShadow: '0 0 10px #22C55E',
            }}
          />
          {isTires
            ? 'Envío Gratis Activo'
            : isFlotillas
              ? 'Cobertura Flotillas'
              : 'Cobertura JASMAN'}
        </span>
      </div>

      {/* Interactive SVG Viewport */}
      <div
        style={{
          position: 'relative',
          width: '100%',
          aspectRatio: '1000 / 650',
          minHeight: 270,
          background:
            'radial-gradient(circle at 50% 48%, rgba(196, 30, 36, 0.16) 0%, rgba(13, 17, 33, 0.4) 72%)',
        }}
      >
        <svg
          viewBox={viewBox}
          preserveAspectRatio="xMidYMid meet"
          role="img"
          aria-label={`Mapa de cobertura JASMAN en ${zona}`}
          data-active-state={activeState ? activeState.name : 'México'}
          style={{ width: '100%', height: '100%', display: 'block' }}
        >
          <defs>
            <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="rgba(230, 57, 70, 0.72)" />
              <stop offset="100%" stopColor="rgba(196, 30, 36, 0.36)" />
            </linearGradient>
            <filter id={glowId} x="-25%" y="-25%" width="150%" height="150%">
              <feDropShadow
                dx="0"
                dy="0"
                stdDeviation="4.5"
                floodColor="#E63946"
                floodOpacity="0.6"
              />
            </filter>
          </defs>

          {/* Neighbor / background states */}
          {MEXICO_STATES_SVG.map((st) => {
            const isActive = activeState && st.key === activeState.key;
            if (isActive) return null;
            return (
              <path
                key={st.key}
                d={st.d}
                fill={activeState ? 'rgba(255,255,255,0.05)' : 'rgba(196,30,36,0.18)'}
                stroke={activeState ? 'rgba(255,255,255,0.18)' : 'rgba(230,57,70,0.42)'}
                strokeWidth="1"
                vectorEffect="non-scaling-stroke"
                strokeLinejoin="round"
              />
            );
          })}

          {/* Active highlighted state */}
          {activeState && (
            <path
              d={activeState.d}
              fill={`url(#${gradId})`}
              stroke="#FF6B6B"
              strokeWidth="2.3"
              vectorEffect="non-scaling-stroke"
              strokeLinejoin="round"
              filter={`url(#${glowId})`}
            />
          )}

          {/* Pin marker */}
          {activeState && pinPoint ? (
            <g transform={`translate(${pinPoint[0]},${pinPoint[1]}) scale(${pinScale.toFixed(3)})`}>
              <circle
                className="jasman-map-pin-pulse"
                cx="0"
                cy="0"
                r="8"
                fill="rgba(230, 57, 70, 0.32)"
                stroke="#FF6B6B"
                strokeWidth="1.2"
              />
              <circle cx="0" cy="0" r="5.5" fill="rgba(196, 30, 36, 0.48)" />
              <circle cx="0" cy="0" r="3.2" fill="#FFFFFF" stroke="#C41E24" strokeWidth="1.6" />
            </g>
          ) : (
            MEXICO_NATIONAL_HUBS.map((hub) =>
              hub.pt ? (
                <g key={hub.label} transform={`translate(${hub.pt[0]},${hub.pt[1]}) scale(2.5)`}>
                  <circle
                    className="jasman-map-pin-pulse"
                    cx="0"
                    cy="0"
                    r="6"
                    fill="rgba(230, 57, 70, 0.3)"
                  />
                  <circle cx="0" cy="0" r="2.8" fill="#FFFFFF" stroke="#C41E24" strokeWidth="1.2" />
                </g>
              ) : null
            )
          )}
        </svg>

        {/* Full-Mexico Inset Minimap when zoomed into a state (like Hagash) */}
        {activeState && (
          <div
            aria-hidden="true"
            title="Ubicación en la República Mexicana"
            style={{
              position: 'absolute',
              right: 14,
              bottom: 14,
              width: 112,
              height: 74,
              padding: 6,
              borderRadius: 12,
              background: 'rgba(13, 17, 33, 0.82)',
              backdropFilter: 'blur(8px)',
              border: '1px solid rgba(255, 255, 255, 0.16)',
              boxShadow: '0 8px 20px rgba(0,0,0,0.35)',
            }}
          >
            <svg
              viewBox="0 0 1000 630"
              preserveAspectRatio="xMidYMid meet"
              style={{ width: '100%', height: '100%', display: 'block' }}
            >
              {MEXICO_STATES_SVG.map((st) => {
                const isActive = st.key === activeState.key;
                return (
                  <path
                    key={st.key}
                    d={st.d}
                    fill={isActive ? '#E63946' : 'rgba(255,255,255,0.16)'}
                    stroke="rgba(255,255,255,0.24)"
                    strokeWidth="1.2"
                    vectorEffect="non-scaling-stroke"
                  />
                );
              })}
            </svg>
          </div>
        )}
      </div>

      {/* Footer */}
      <div
        style={{
          padding: '13px 22px',
          borderTop: '1px solid rgba(255,255,255,0.08)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 10,
          fontSize: 12,
          color: 'rgba(255,255,255,0.68)',
          fontFamily: F.body,
        }}
      >
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 600 }}>
          <MapPin size={13} color={C.redLight} />
          {zona} ·{' '}
          {isTires
            ? 'JASMAN Tires'
            : isFlotillas
              ? 'Flotillas JASMAN'
              : 'JASMAN Automotriz'}
        </span>
        <span style={{ color: 'rgba(255,255,255,0.48)', fontSize: 11.5 }}>
          +70 sucursales en México
        </span>
      </div>
    </div>
  );
}

/**
 * Renders the 3 Hagash-inspired dynamic blocks below Services or Tires Catalog:
 *  1. Dark Editorial SEO Paragraph + 32-State Dynamic Mexico Vector Map
 *  2. 8 Dynamic FAQs Accordion (Hook H2 + Excerpt + 8 Q&As)
 *  3. Dynamic Commercial CTA Banner
 */
export default function DynamicLocationSeoSections({
  landing,
  kind = 'servicios',
  onPrimaryAction = null,
}) {
  const [openFaqIndex, setOpenFaqIndex] = useState(0);

  if (!landing) return null;

  const isTires = kind === 'tires';
  const isFlotillas = kind === 'flotillas';
  const content = isTires
    ? buildTiresDynamicContent(landing)
    : isFlotillas
      ? buildFlotillasDynamicContent(landing)
      : buildAutomotrizDynamicContent(landing);

  const landingTitle = landing.tituloPagina || landing.titulo;
  const whatsappUrl = isFlotillas
    ? buildDynamicFlotillasWhatsAppUrl(landing.titulo || landing.tituloPagina)
    : buildDynamicLandingWhatsAppUrl(landingTitle);
  const paragraphs = String(landing.parrafoSeo || landing.excerpt || '')
    .split(/\n{2,}|\r\n\r\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  const chips = isTires
    ? [
        { icon: Truck, text: 'Envío gratis a todo México' },
        { icon: Sparkles, text: '−2% en pares · −5% en juegos de 4' },
        { icon: MapPin, text: '+70 sucursales de instalación' },
      ]
    : isFlotillas
      ? [
          { icon: Building2, text: 'Bajo una única administración' },
          { icon: Truck, text: 'Flotillas multimarca' },
          { icon: MapPin, text: '+70 sucursales en México' },
        ]
      : [
          { icon: Scan, text: 'Escaneo de 72 puntos' },
          { icon: ShieldCheck, text: 'Garantía por escrito' },
          { icon: MapPin, text: '+70 sucursales en México' },
        ];

  return (
    <>
      {/* 1. EDITORIAL DARK BAND: SEO PARAGRAPH + 32-STATE VECTOR MAP */}
      <section
        id="cobertura-ubicacion"
        style={{
          background: 'linear-gradient(135deg, #101426 0%, #1A1F36 60%, #231624 100%)',
          color: '#FFFFFF',
          padding: 'clamp(3.5rem, 6.5vw, 5.5rem) 1.5rem',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <div
          className="jasman-seo-editorial-grid"
          style={{
            maxWidth: 1240,
            margin: '0 auto',
            display: 'grid',
            gridTemplateColumns: '1.08fr 0.92fr',
            gap: 'clamp(28px, 4vw, 52px)',
            alignItems: 'center',
          }}
        >
          {/* Left: Dynamic SEO Paragraph & Trust Chips */}
          <div>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                padding: '7px 16px',
                borderRadius: 9999,
                background: 'rgba(196, 30, 36, 0.18)',
                border: '1px solid rgba(230, 57, 70, 0.34)',
                color: '#FF8A8A',
                fontFamily: F.heading,
                fontSize: 11.5,
                fontWeight: 800,
                letterSpacing: '0.1em',
                textTransform: 'uppercase',
                marginBottom: 18,
              }}
            >
              <span
                style={{
                  width: 7,
                  height: 7,
                  borderRadius: '50%',
                  background: C.redLight,
                }}
              />
              Cobertura en {landing.zona}
            </div>

            <h2
              style={{
                fontFamily: F.heading,
                fontWeight: 900,
                fontSize: 'clamp(1.75rem, 3.2vw, 2.6rem)',
                lineHeight: 1.12,
                letterSpacing: '-0.025em',
                color: '#FFFFFF',
                margin: '0 0 18px',
              }}
            >
              {isTires
                ? 'Tienda de llantas y cobertura en '
                : isFlotillas
                  ? 'Soluciones para flotillas empresariales en '
                  : 'Especialistas automotrices en '}
              <span style={{ color: C.redLight }}>{landing.zona}</span>
            </h2>

            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 14,
                fontSize: 15.5,
                lineHeight: 1.75,
                color: 'rgba(255, 255, 255, 0.8)',
                fontFamily: F.body,
              }}
            >
              {paragraphs.map((p, idx) => (
                <p key={idx} style={{ margin: 0 }}>
                  {p}
                </p>
              ))}
            </div>

            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: 10,
                marginTop: 24,
              }}
            >
              {chips.map((chip) => {
                const ChipIcon = chip.icon;
                return (
                  <span
                    key={chip.text}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 7,
                      padding: '8px 14px',
                      borderRadius: 12,
                      background: 'rgba(255, 255, 255, 0.06)',
                      border: '1px solid rgba(255, 255, 255, 0.12)',
                      color: 'rgba(255, 255, 255, 0.9)',
                      fontFamily: F.heading,
                      fontSize: 12,
                      fontWeight: 700,
                    }}
                  >
                    <ChipIcon size={14} color={C.redLight} />
                    {chip.text}
                  </span>
                );
              })}
            </div>
          </div>

          {/* Right: Dynamic 32-State Mexico Vector Map */}
          <MexicoDynamicStateMap
            ciudad={landing.ciudad}
            estado={landing.estado}
            zona={landing.zona}
            isTires={isTires}
            isFlotillas={isFlotillas}
          />
        </div>
      </section>

      {/* 2. 8 DYNAMIC FAQS SECTION */}
      <section
        id="preguntas-frecuentes"
        style={{
          background: isTires ? '#FFFFFF' : C.light,
          padding: 'clamp(3.5rem, 6.5vw, 5.5rem) 1.5rem',
          borderTop: '1px solid rgba(26, 31, 54, 0.07)',
        }}
      >
        <div style={{ maxWidth: 980, margin: '0 auto' }}>
          <div style={{ maxWidth: 780, marginBottom: 36 }}>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 7,
                padding: '6px 14px',
                borderRadius: 9999,
                background: 'rgba(196, 30, 36, 0.08)',
                border: '1px solid rgba(196, 30, 36, 0.16)',
                color: C.red,
                fontFamily: F.heading,
                fontSize: 11,
                fontWeight: 800,
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                marginBottom: 14,
              }}
            >
              Preguntas Frecuentes · {landing.zona}
            </span>

            <h2
              style={{
                fontFamily: F.heading,
                fontWeight: 900,
                fontSize: 'clamp(1.7rem, 3.3vw, 2.5rem)',
                lineHeight: 1.14,
                letterSpacing: '-0.025em',
                color: C.navy,
                margin: '0 0 14px',
              }}
            >
              {content.faqHook}
            </h2>

            <p
              style={{
                fontSize: 15.5,
                lineHeight: 1.7,
                color: '#475569',
                fontFamily: F.body,
                margin: 0,
              }}
            >
              {content.faqExcerpt}
            </p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {content.faqs.map((faq, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div
                  key={idx}
                  style={{
                    borderRadius: 18,
                    background: isTires ? (isOpen ? '#F8FAFC' : '#FFFFFF') : '#FFFFFF',
                    border: isOpen
                      ? '1px solid rgba(196, 30, 36, 0.28)'
                      : '1px solid rgba(26, 31, 54, 0.09)',
                    boxShadow: isOpen
                      ? '0 12px 30px rgba(26, 31, 54, 0.06)'
                      : '0 2px 8px rgba(26, 31, 54, 0.02)',
                    transition: 'all 0.22s ease',
                    overflow: 'hidden',
                  }}
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqIndex(isOpen ? -1 : idx)}
                    style={{
                      width: '100%',
                      padding: '18px 22px',
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 16,
                      textAlign: 'left',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 14, minWidth: 0 }}>
                      <span
                        style={{
                          width: 30,
                          height: 30,
                          borderRadius: 9,
                          flexShrink: 0,
                          background: isOpen ? C.red : 'rgba(26, 31, 54, 0.06)',
                          color: isOpen ? '#FFFFFF' : C.navy,
                          fontFamily: F.heading,
                          fontSize: 12,
                          fontWeight: 800,
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          transition: 'all 0.2s ease',
                        }}
                      >
                        0{idx + 1}
                      </span>
                      <span
                        style={{
                          fontFamily: F.heading,
                          fontWeight: 700,
                          fontSize: 15.5,
                          lineHeight: 1.35,
                          color: C.navy,
                        }}
                      >
                        {faq.question}
                      </span>
                    </div>
                    <ChevronDown
                      size={19}
                      color={isOpen ? C.red : '#64748B'}
                      style={{
                        flexShrink: 0,
                        transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                        transition: 'transform 0.22s ease',
                      }}
                    />
                  </button>

                  {isOpen && (
                    <div
                      className="jasman-faq-answer"
                      style={{
                        padding: '0 22px 20px 66px',
                        fontSize: 14.5,
                        lineHeight: 1.72,
                        color: '#475569',
                        fontFamily: F.body,
                      }}
                    >
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. DYNAMIC COMMERCIAL CTA SECTION */}
      <section
        style={{
          padding: 'clamp(3rem, 5.5vw, 4.5rem) 1.5rem',
          background: isTires ? '#F5F5F7' : '#FFFFFF',
          borderTop: '1px solid rgba(26, 31, 54, 0.06)',
        }}
      >
        <div
          style={{
            maxWidth: 1180,
            margin: '0 auto',
            borderRadius: 28,
            padding: 'clamp(32px, 5vw, 52px)',
            background: `linear-gradient(135deg, ${C.navy} 0%, #1F2542 65%, #3B1522 100%)`,
            color: '#FFFFFF',
            boxShadow: '0 24px 60px rgba(26, 31, 54, 0.18)',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 28,
          }}
        >
          <div style={{ flex: '1 1 520px', minWidth: 0 }}>
            <span
              style={{
                display: 'inline-block',
                fontFamily: F.heading,
                fontSize: 11,
                fontWeight: 800,
                letterSpacing: '0.16em',
                textTransform: 'uppercase',
                color: C.redLight,
                marginBottom: 10,
              }}
            >
              {isTires
                ? 'JASMAN TIRES · TIENDA EN LÍNEA'
                : isFlotillas
                  ? 'JASMAN AUTOMOTRIZ · SOLUCIONES EMPRESARIALES'
                  : 'JASMAN AUTOMOTRIZ · ATENCIÓN ESPECIALIZADA'}
            </span>
            <h2
              style={{
                fontFamily: F.heading,
                fontWeight: 900,
                fontSize: 'clamp(1.6rem, 3vw, 2.35rem)',
                lineHeight: 1.15,
                letterSpacing: '-0.02em',
                color: '#FFFFFF',
                margin: '0 0 12px',
              }}
            >
              {content.ctaHook}
            </h2>
            <p
              style={{
                fontSize: 15.5,
                lineHeight: 1.65,
                color: 'rgba(255, 255, 255, 0.78)',
                fontFamily: F.body,
                margin: 0,
                maxWidth: 660,
              }}
            >
              {content.ctaExcerpt}
            </p>
          </div>

          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              gap: 12,
              flex: '0 1 auto',
            }}
          >
            {isTires || isFlotillas ? (
              <button
                type="button"
                onClick={() => {
                  if (typeof onPrimaryAction === 'function') {
                    onPrimaryAction();
                  } else {
                    const targetId = isFlotillas ? 'contacto-flotillas' : 'catalogo-tienda';
                    const el = document.getElementById(targetId);
                    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  }
                }}
                style={{
                  padding: '14px 26px',
                  borderRadius: 14,
                  border: 'none',
                  background: C.red,
                  color: '#FFFFFF',
                  fontFamily: F.heading,
                  fontWeight: 800,
                  fontSize: 14,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  boxShadow: '0 10px 26px rgba(196, 30, 36, 0.36)',
                }}
              >
                <span>{content.ctaPrimaryLabel}</span>
                <ArrowRight size={16} />
              </button>
            ) : (
              <Link
                to="/contacto"
                style={{
                  padding: '14px 26px',
                  borderRadius: 14,
                  background: C.red,
                  color: '#FFFFFF',
                  fontFamily: F.heading,
                  fontWeight: 800,
                  fontSize: 14,
                  textDecoration: 'none',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  boxShadow: '0 10px 26px rgba(196, 30, 36, 0.36)',
                }}
              >
                <span>{content.ctaPrimaryLabel}</span>
                <ArrowRight size={16} />
              </Link>
            )}

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                padding: '14px 24px',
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
                boxShadow: '0 10px 26px rgba(37, 211, 102, 0.28)',
              }}
            >
              <MessageCircle size={16} />
              <span>{content.ctaSecondaryLabel}</span>
            </a>
          </div>
        </div>
      </section>

      <style>{`
        @keyframes jasmanPinPulse {
          0%, 100% { transform: scale(1); opacity: 0.9; }
          50% { transform: scale(1.55); opacity: 0.25; }
        }
        .jasman-map-pin-pulse {
          transform-box: fill-box;
          transform-origin: center;
          animation: jasmanPinPulse 2.2s ease-in-out infinite;
        }
        @media (max-width: 920px) {
          .jasman-seo-editorial-grid {
            grid-template-columns: minmax(0, 1fr) !important;
          }
        }
        @media (max-width: 640px) {
          .jasman-faq-answer {
            padding: 0 18px 18px 18px !important;
          }
        }
      `}</style>
    </>
  );
}
