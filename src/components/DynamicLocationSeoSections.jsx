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

/**
 * Splits a dense single-block SEO paragraph into 2 balanced, airy paragraphs
 * (matching Hagash's two-paragraph editorial layout) while preserving explicit \n\n breaks.
 */
function splitIntoBalancedParagraphs(rawText = '') {
  const explicit = String(rawText || '')
    .split(/\n{2,}|\r\n\r\n/)
    .map((p) => p.trim())
    .filter(Boolean);
  if (explicit.length !== 1) return explicit;

  const single = explicit[0];
  const sentences = single
    .split(/(?<=[.!?])\s+(?=[A-ZÁÉÍÓÚÑ¿¡])/)
    .map((s) => s.trim())
    .filter(Boolean);

  if (sentences.length < 3) return [single];

  const totalLen = single.length;
  let acc = 0;
  let splitIdx = Math.ceil(sentences.length / 2);
  let bestDiff = Infinity;

  for (let i = 1; i < sentences.length; i++) {
    acc += sentences[i - 1].length;
    const diff = Math.abs(acc - totalLen / 2);
    if (diff < bestDiff) {
      bestDiff = diff;
      splitIdx = i;
    }
  }

  const firstHalf = sentences.slice(0, splitIdx).join(' ').trim();
  const secondHalf = sentences.slice(splitIdx).join(' ').trim();
  return firstHalf && secondHalf ? [firstHalf, secondHalf] : [single];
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
      const targetH = Math.max(bh * 1.9, (bw * 1.9) / aspect, 46);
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
        background:
          'linear-gradient(160deg, rgba(255, 255, 255, 0.045) 0%, rgba(255, 255, 255, 0.015) 100%)',
        border: '1px solid rgba(255, 255, 255, 0.11)',
        borderRadius: 24,
        padding: '1.25rem',
        boxShadow:
          '0 24px 60px rgba(0, 0, 0, 0.48), inset 0 1px 0 rgba(255, 255, 255, 0.08)',
        backdropFilter: 'blur(12px)',
      }}
    >
      {/* Top Minimal Header (Hagash style) */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
          marginBottom: '0.85rem',
        }}
      >
        <span
          style={{
            fontFamily: F.body,
            fontSize: 11.5,
            fontWeight: 600,
            letterSpacing: '0.12em',
            textTransform: 'uppercase',
            color: 'rgba(255, 255, 255, 0.62)',
          }}
        >
          {stateHeader}
        </span>
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            fontFamily: F.body,
            fontSize: 11.5,
            fontWeight: 500,
            color: '#34D399',
          }}
        >
          <span
            style={{
              width: 6,
              height: 6,
              borderRadius: '50%',
              background: '#34D399',
              boxShadow: '0 0 8px #34D399',
            }}
          />
          {isTires
            ? 'Envío gratis activo'
            : isFlotillas
              ? 'Red empresarial activa'
              : 'Cobertura activa'}
        </span>
      </div>

      {/* Inner Rounded Radar-Grid SVG Viewport */}
      <div
        className="jasman-seo-map-viewport"
        style={{
          position: 'relative',
          width: '100%',
          aspectRatio: '1000 / 680',
          borderRadius: 16,
          overflow: 'hidden',
          background:
            'linear-gradient(rgba(255, 255, 255, 0.028) 1px, transparent 1px), linear-gradient(90deg, rgba(255, 255, 255, 0.028) 1px, transparent 1px), radial-gradient(circle at 50% 50%, rgba(229, 57, 53, 0.14), rgba(5, 10, 20, 0.9) 76%)',
          backgroundSize: '28px 28px, 28px 28px, 100% 100%',
          border: '1px solid rgba(255, 255, 255, 0.06)',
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
              <stop offset="0%" stopColor="rgba(229, 57, 53, 0.56)" />
              <stop offset="100%" stopColor="rgba(255, 90, 101, 0.25)" />
            </linearGradient>
            <filter id={glowId} x="-25%" y="-25%" width="150%" height="150%">
              <feDropShadow
                dx="0"
                dy="0"
                stdDeviation="4"
                floodColor="#E53935"
                floodOpacity="0.55"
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
                fill={
                  activeState
                    ? 'rgba(255, 255, 255, 0.04)'
                    : 'rgba(229, 57, 53, 0.16)'
                }
                stroke={
                  activeState
                    ? 'rgba(255, 255, 255, 0.16)'
                    : 'rgba(255, 90, 101, 0.36)'
                }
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
              stroke="#FF5A65"
              strokeWidth="2.2"
              vectorEffect="non-scaling-stroke"
              strokeLinejoin="round"
              filter={`url(#${glowId})`}
            />
          )}

          {/* Radar Pin marker */}
          {activeState && pinPoint ? (
            <g
              transform={`translate(${pinPoint[0]},${pinPoint[1]}) scale(${pinScale.toFixed(3)})`}
            >
              <circle
                className="jasman-map-pin-pulse"
                cx="0"
                cy="0"
                r="7.5"
                fill="rgba(255, 90, 101, 0.3)"
                stroke="#FF5A65"
                strokeWidth="1.2"
              />
              <circle cx="0" cy="0" r="5.5" fill="rgba(229, 57, 53, 0.38)" />
              <circle
                cx="0"
                cy="0"
                r="3.2"
                fill="#FFFFFF"
                stroke="#E53935"
                strokeWidth="1.6"
              />
            </g>
          ) : (
            MEXICO_NATIONAL_HUBS.map((hub) =>
              hub.pt ? (
                <g
                  key={hub.label}
                  transform={`translate(${hub.pt[0]},${hub.pt[1]}) scale(2.6)`}
                >
                  <circle
                    className="jasman-map-pin-pulse"
                    cx="0"
                    cy="0"
                    r="6"
                    fill="rgba(255, 90, 101, 0.28)"
                  />
                  <circle
                    cx="0"
                    cy="0"
                    r="2.8"
                    fill="#FFFFFF"
                    stroke="#E53935"
                    strokeWidth="1.2"
                  />
                </g>
              ) : null
            )
          )}
        </svg>

        {/* Bottom-Left Full-Mexico Inset Minimap (matching Hagash img1) */}
        {activeState && (
          <div
            aria-hidden="true"
            title="Ubicación en México"
            style={{
              position: 'absolute',
              left: 10,
              bottom: 10,
              width: 108,
              height: 70,
              padding: 5,
              borderRadius: 10,
              background: 'rgba(5, 10, 20, 0.84)',
              backdropFilter: 'blur(6px)',
              border: '1px solid rgba(255, 255, 255, 0.14)',
              pointerEvents: 'none',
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
                    fill={isActive ? '#FF4D5A' : 'rgba(255, 255, 255, 0.14)'}
                    stroke="rgba(255, 255, 255, 0.22)"
                    strokeWidth="1.2"
                    vectorEffect="non-scaling-stroke"
                  />
                );
              })}
            </svg>
          </div>
        )}
      </div>

      {/* Bottom Minimal Footer (Hagash style) */}
      <div
        style={{
          marginTop: '0.85rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 10,
          fontSize: 12.5,
          color: 'rgba(255, 255, 255, 0.68)',
          fontFamily: F.body,
        }}
      >
        <span>
          {zona} ·{' '}
          {isTires
            ? 'Cobertura JASMAN Tires'
            : isFlotillas
              ? 'Cobertura Flotillas JASMAN'
              : 'Cobertura JASMAN Automotriz'}
        </span>
        <span style={{ color: 'rgba(255, 255, 255, 0.56)' }}>
          {isTires ? 'Envío a todo México' : '+70 Sucursales'}
        </span>
      </div>
    </div>
  );
}

/**
 * Renders the 3 Hagash-inspired dynamic blocks below Services, Tires Catalog, or Flotillas:
 *  1. Dark Editorial SEO Paragraph + 32-State Radar Vector Map (Hagash img1 aesthetic adapted to Jasman)
 *  2. 8 Dynamic FAQs Accordion (Hook H2 + Excerpt + 8 Q&As)
 *  3. Dynamic Commercial CTA Banner + SEO-titled visual card image
 */
export default function DynamicLocationSeoSections({
  landing,
  kind = 'servicios',
  content: serviceContent = null,
  onPrimaryAction = null,
}) {
  const [openFaqIndex, setOpenFaqIndex] = useState(0);

  if (!landing) return null;

  const isTires = kind === 'tires';
  const isFlotillas = kind === 'flotillas';
  const content = serviceContent ?? (isTires
    ? buildTiresDynamicContent(landing)
    : isFlotillas
      ? buildFlotillasDynamicContent(landing)
      : buildAutomotrizDynamicContent(landing));

  const whatsappTitle = landing.titulo || landing.tituloPagina;
  const seoImageTitle = landing.titulo || landing.tituloPagina;
  const seoImageSrc = isTires
    ? '/images/service-tires.png'
    : isFlotillas
      ? '/images/timeline-2015-presencia-nacional.jpg'
      : '/images/home-about-jasman.jpg';

  const whatsappUrl = isFlotillas
    ? buildDynamicFlotillasWhatsAppUrl(whatsappTitle)
    : buildDynamicLandingWhatsAppUrl(whatsappTitle);

  const paragraphs = splitIntoBalancedParagraphs(
    landing.parrafoSeo || landing.excerpt || ''
  );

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
      {/* 1. HAGASH-INSPIRED EDITORIAL DARK BAND: SEO PARAGRAPH + 32-STATE RADAR MAP */}
      <section
        id="cobertura-ubicacion"
        className="jasman-seo-band-section"
        style={{
          position: 'relative',
          overflow: 'hidden',
          background:
            'linear-gradient(135deg, #050913 0%, #0A1328 52%, #060A15 100%)',
          color: '#FFFFFF',
          padding: 'clamp(4.25rem, 6.5vw, 6.25rem) clamp(1.25rem, 3vw, 2.5rem)',
          borderTop: '1px solid rgba(255, 255, 255, 0.08)',
          borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
        }}
      >
        {/* Ambient Dual Glow Backdrop */}
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'radial-gradient(ellipse 55% 70% at 82% 45%, rgba(229, 57, 53, 0.16), transparent 70%), radial-gradient(ellipse 45% 60% at 15% 80%, rgba(255, 90, 101, 0.07), transparent 70%)',
            pointerEvents: 'none',
          }}
        />

        <div
          className="jasman-seo-editorial-grid"
          style={{
            position: 'relative',
            zIndex: 2,
            maxWidth: 1160,
            margin: '0 auto',
            display: 'grid',
            gridTemplateColumns: '1.12fr 0.88fr',
            gap: 'clamp(2.25rem, 4.2vw, 3.85rem)',
            alignItems: 'center',
          }}
        >
          {/* Left: Pill Badge + Editorial Serif-Accent H2 + Left-Bordered 2-Paragraph Copy + Pill Chips */}
          <div>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                padding: '6px 15px',
                borderRadius: 999,
                background: 'rgba(229, 57, 53, 0.13)',
                border: '1px solid rgba(255, 90, 101, 0.3)',
                color: '#FF9AA2',
                fontFamily: F.body,
                fontSize: 13,
                fontWeight: 500,
                marginBottom: '1.25rem',
              }}
            >
              <span
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  background: '#FF5A65',
                  boxShadow: '0 0 10px #FF5A65',
                  flexShrink: 0,
                }}
              />
              <span>Cobertura en {landing.zona}</span>
            </div>

            <h2
              style={{
                fontFamily: F.body,
                fontWeight: 400,
                fontSize: 'clamp(1.9rem, 2.75vw, 2.7rem)',
                lineHeight: 1.15,
                letterSpacing: '-0.02em',
                color: '#FFFFFF',
                margin: '0 0 1.35rem',
              }}
            >
              {isTires
                ? 'Tienda de llantas inteligente en '
                : isFlotillas
                  ? 'Gestión de flotillas empresariales en '
                  : 'Atención automotriz especializada en '}
              <span
                style={{
                  fontFamily: "'Instrument Serif', Georgia, serif",
                  fontStyle: 'italic',
                  fontWeight: 400,
                  fontSize: '1.1em',
                  color: '#FF5A65',
                }}
              >
                {landing.zona}
              </span>
            </h2>

            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 18,
                paddingLeft: '1.2rem',
                borderLeft: '2px solid rgba(255, 90, 101, 0.5)',
                fontSize: 'clamp(0.98rem, 1.06vw, 1.06rem)',
                lineHeight: 1.82,
                fontWeight: 300,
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
                gap: '0.65rem',
                marginTop: '1.85rem',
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
                      padding: '6px 14px',
                      borderRadius: 999,
                      background: 'rgba(255, 255, 255, 0.04)',
                      border: '1px solid rgba(255, 255, 255, 0.11)',
                      color: 'rgba(255, 255, 255, 0.78)',
                      fontFamily: F.body,
                      fontSize: 12.5,
                      fontWeight: 400,
                    }}
                  >
                    <ChipIcon size={13.5} color="#FF5A65" />
                    {chip.text}
                  </span>
                );
              })}
            </div>
          </div>

          {/* Right: Dynamic 32-State Mexico Radar Vector Map */}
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

      {/* 3. DYNAMIC COMMERCIAL CTA SECTION (+ SEO-TITLED FEATURED IMAGE) */}
      <section
        style={{
          padding: 'clamp(3rem, 5.5vw, 4.5rem) 1.5rem',
          background: isTires ? '#F5F5F7' : '#FFFFFF',
          borderTop: '1px solid rgba(26, 31, 54, 0.06)',
        }}
      >
        <div
          style={{
            position: 'relative',
            overflow: 'hidden',
            maxWidth: 1180,
            margin: '0 auto',
            borderRadius: 28,
            padding: 'clamp(32px, 5vw, 52px)',
            background: `linear-gradient(135deg, ${C.navy} 0%, #171D36 62%, #351320 100%)`,
            color: '#FFFFFF',
            boxShadow: '0 24px 60px rgba(26, 31, 54, 0.18)',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 28,
          }}
        >
          {/* Subtle SEO-Titled Ambient Image for every dynamic landing page */}
          <img
            src={seoImageSrc}
            alt={seoImageTitle}
            title={seoImageTitle}
            data-seo-landing-img="true"
            loading="lazy"
            style={{
              position: 'absolute',
              right: 0,
              top: 0,
              width: '46%',
              height: '100%',
              objectFit: 'cover',
              opacity: 0.11,
              maskImage: 'linear-gradient(to left, rgba(0,0,0,0.85), transparent)',
              WebkitMaskImage:
                'linear-gradient(to left, rgba(0,0,0,0.85), transparent)',
              pointerEvents: 'none',
            }}
          />

          <div style={{ position: 'relative', zIndex: 1, flex: '1 1 520px', minWidth: 0 }}>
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
              position: 'relative',
              zIndex: 1,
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
        @keyframes jasmanRadarPulse {
          0% { transform: scale(0.7); opacity: 0.92; }
          75% { transform: scale(2.15); opacity: 0; }
          100% { transform: scale(2.15); opacity: 0; }
        }
        .jasman-map-pin-pulse {
          transform-box: fill-box;
          transform-origin: center;
          animation: jasmanRadarPulse 2.2s ease-out infinite;
        }
        @media (max-width: 920px) {
          .jasman-seo-editorial-grid {
            grid-template-columns: minmax(0, 1fr) !important;
            gap: 2.5rem !important;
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
