import { useState, useEffect } from 'react';
import { C, F } from '../../hooks/useAnimations';
import { useTiendaState } from '../../hooks/useTiendaState';
import {
  X,
  Tag,
  Check,
  ArrowRight,
  AlertCircle,
  Sparkles,
  Mail,
  Copy,
  Loader2,
} from 'lucide-react';

const EMAIL_REG_STORAGE_KEY = 'jasman_tienda_first_purchase_email_v1';

function readRegisteredEmail() {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(EMAIL_REG_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export default function FirstPurchasePopup({ autoOpen = true }) {
  const { coupon, removeCoupon, applyFirstPurchaseCoupon, user, saveUser } = useTiendaState();
  const [open, setOpen] = useState(false);
  const [registeredRecord, setRegisteredRecord] = useState(() => readRegisteredEmail());

  const [nombre, setNombre] = useState(user?.nombre || '');
  const [telefono, setTelefono] = useState(user?.telefono || '');
  const [cp, setCp] = useState(user?.cp || user?.codigoPostal || '');
  const [correo, setCorreo] = useState(user?.correo || '');
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [copied, setCopied] = useState(false);

  // Clear any legacy auto-generated JASMAN10-* code from older preview sessions
  useEffect(() => {
    if (coupon?.code && String(coupon.code).toUpperCase().startsWith('JASMAN10')) {
      removeCoupon();
    }
  }, [coupon, removeCoupon]);

  useEffect(() => {
    if (!autoOpen) return undefined;
    const dismissed = sessionStorage.getItem('jasman_tienda_popup_dismissed');
    if (!dismissed && !registeredRecord) {
      const timer = setTimeout(() => setOpen(true), 2600);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [registeredRecord, autoOpen]);

  useEffect(() => {
    const handleUI = (e) => {
      if (e.detail?.type === 'OPEN_COUPON') {
        setOpen(true);
      }
    };
    window.addEventListener('jasman-tienda-ui', handleUI);
    return () => window.removeEventListener('jasman-tienda-ui', handleUI);
  }, []);

  const handleClose = () => {
    setOpen(false);
    sessionStorage.setItem('jasman_tienda_popup_dismissed', '1');
  };

  const validate = () => {
    const nextErrs = {};
    const cleanName = nombre.trim();
    if (!cleanName || cleanName.length < 3) {
      nextErrs.nombre = 'Ingresa tu nombre y apellido.';
    } else if (/\d/.test(cleanName)) {
      nextErrs.nombre = 'El nombre no debe incluir números.';
    }

    const cleanPhone = telefono.replace(/\D/g, '');
    if (cleanPhone.length !== 10) {
      nextErrs.telefono = 'Ingresa un número de 10 dígitos.';
    }

    const cleanCp = cp.replace(/\D/g, '');
    if (cleanCp.length !== 5) {
      nextErrs.cp = 'Ingresa un C.P. de 5 dígitos.';
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    if (!emailRegex.test(correo.trim())) {
      nextErrs.correo = 'Ingresa un correo válido.';
    }

    setErrors(nextErrs);
    return Object.keys(nextErrs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting || !validate()) return;

    const cleanPhone = telefono.replace(/\D/g, '');
    const cleanCp = cp.replace(/\D/g, '').slice(0, 5);
    const cleanName = nombre.trim();
    const cleanEmail = correo.trim().toLowerCase();

    setSubmitting(true);
    setSubmitError('');

    let generatedCouponCode = '';
    try {
      const apiRes = await fetch('/api/coupon-lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nombre: cleanName,
          telefono: cleanPhone,
          cp: cleanCp,
          correo: cleanEmail,
          origen: 'Popup 10% Primera Compra — Tienda de Llantas',
        }),
      });
      const apiData = await apiRes.json().catch(() => null);
      if (apiRes.ok && apiData?.ok && apiData?.couponCode) {
        generatedCouponCode = String(apiData.couponCode).trim();
      } else {
        setSubmitError(
          'No se pudo generar tu cupón en este momento. Intenta de nuevo en unos segundos.'
        );
        setSubmitting(false);
        return;
      }
    } catch {
      setSubmitError(
        'Error de conexión al registrar tu cupón. Verifica tu internet e intenta nuevamente.'
      );
      setSubmitting(false);
      return;
    }

    const record = {
      nombre: cleanName,
      telefono: cleanPhone,
      cp: cleanCp,
      correo: cleanEmail,
      couponCode: generatedCouponCode,
      createdAt: new Date().toISOString(),
    };

    setRegisteredRecord(record);
    try {
      window.localStorage.setItem(EMAIL_REG_STORAGE_KEY, JSON.stringify(record));
    } catch {
      // ignore storage errors
    }

    if (generatedCouponCode) {
      applyFirstPurchaseCoupon({
        code: generatedCouponCode,
        percent: 10,
        source: 'wix-dynamic',
        createdAt: record.createdAt,
      });
    }

    if (!user) {
      saveUser({
        nombre: cleanName,
        telefono: cleanPhone,
        cp: cleanCp,
        codigoPostal: cleanCp,
        correo: cleanEmail,
        createdAt: record.createdAt,
      });
    } else if (!user.telefono || !user.nombre || !user.cp) {
      saveUser({
        ...user,
        nombre: user.nombre || cleanName,
        telefono: user.telefono || cleanPhone,
        cp: user.cp || cleanCp,
        codigoPostal: user.codigoPostal || cleanCp,
      });
    }

    setSubmitting(false);
  };

  const handleCopyCoupon = async () => {
    if (!registeredRecord?.couponCode) return;
    try {
      await navigator.clipboard.writeText(registeredRecord.couponCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  if (!open) {
    return (
      <>
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="10% de descuento en tu primera compra"
          className="jasman-coupon-float-btn"
          style={{
            position: 'fixed',
            bottom: 84,
            right: 24,
            zIndex: 990,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 10,
            padding: '11px 18px',
            borderRadius: 9999,
            background: C.navy,
            color: C.white,
            border: '1px solid rgba(255,255,255,0.14)',
            boxShadow: '0 16px 40px rgba(26,31,54,0.28)',
            cursor: 'pointer',
            fontFamily: F.heading,
            fontSize: 11.5,
            fontWeight: 700,
            letterSpacing: '0.09em',
            textTransform: 'uppercase',
            transition: 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'translateY(-3px)';
            e.currentTarget.style.background = C.red;
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.background = C.navy;
          }}
        >
          <span
            style={{
              width: 8,
              height: 8,
              borderRadius: '50%',
              background: registeredRecord ? '#22C55E' : C.red,
              boxShadow: registeredRecord ? '0 0 10px #22C55E' : `0 0 10px ${C.red}`,
              flexShrink: 0,
            }}
          />
          <span className="jasman-coupon-full-txt">
            {registeredRecord?.couponCode
              ? `✓ Cupón: ${registeredRecord.couponCode}`
              : registeredRecord
                ? '✓ Cupón 10% por correo'
                : '−10% Primera Compra'}
          </span>
          <span className="jasman-coupon-short-txt" style={{ display: 'none' }}>
            {registeredRecord?.couponCode
              ? '✓ 10% Activo'
              : registeredRecord
                ? '✓ 10% Correo'
                : '−10% Cupón'}
          </span>
        </button>
        <style>{`
          @media (max-width: 640px) {
            .jasman-coupon-float-btn {
              bottom: 66px !important;
              right: 12px !important;
              left: auto !important;
              height: 42px !important;
              padding: 0 14px !important;
              gap: 7px !important;
              font-size: 10.5px !important;
              letter-spacing: 0.06em !important;
            }
            .jasman-coupon-full-txt {
              display: none !important;
            }
            .jasman-coupon-short-txt {
              display: inline !important;
            }
          }
        `}</style>
      </>
    );
  }

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        background: 'rgba(13, 16, 28, 0.68)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 20,
        animation: 'heroFadeIn 0.25s ease-out',
      }}
    >
      <div
        className="jasman-coupon-modal-card"
        style={{
          position: 'relative',
          width: '100%',
          maxWidth: 820,
          maxHeight: '90vh',
          overflowY: 'auto',
          borderRadius: 24,
          background: C.white,
          boxShadow: '0 40px 100px rgba(0,0,0,0.45)',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          border: '1px solid rgba(26,31,54,0.08)',
        }}
      >
        {/* Left editorial visual column */}
        <div
          className="jasman-coupon-modal-left"
          style={{
            background: `linear-gradient(155deg, ${C.navy} 0%, #0E1220 100%)`,
            color: C.white,
            padding: '44px 36px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              position: 'absolute',
              right: -70,
              bottom: -70,
              width: 260,
              height: 260,
              borderRadius: '50%',
              border: '1px solid rgba(255,255,255,0.07)',
              pointerEvents: 'none',
            }}
          />
          <div
            style={{
              position: 'absolute',
              right: -30,
              bottom: -30,
              width: 180,
              height: 180,
              borderRadius: '50%',
              border: '1px dashed rgba(196,30,36,0.35)',
              pointerEvents: 'none',
            }}
          />

          <div>
            <img
              src="/images/logo/logo-03.png"
              alt="Jasman Automotriz"
              style={{ height: 30, width: 'auto', marginBottom: 28, opacity: 0.95 }}
            />

            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '5px 12px',
                borderRadius: 9999,
                background: 'rgba(196,30,36,0.2)',
                border: '1px solid rgba(196,30,36,0.45)',
                color: '#FF6B70',
                fontFamily: F.heading,
                fontSize: 10,
                fontWeight: 700,
                letterSpacing: '0.18em',
                textTransform: 'uppercase',
                marginBottom: 16,
              }}
            >
              <Sparkles size={12} /> Beneficio Tienda Online
            </div>

            <div
              style={{
                fontFamily: F.heading,
                fontSize: 'clamp(2.75rem, 5vw, 3.75rem)',
                fontWeight: 900,
                lineHeight: 0.95,
                letterSpacing: '-0.03em',
                color: C.white,
                marginBottom: 12,
              }}
            >
              10% OFF
            </div>

            <h3
              style={{
                fontFamily: F.heading,
                fontSize: 20,
                fontWeight: 700,
                color: 'rgba(255,255,255,0.94)',
                margin: '0 0 12px',
                lineHeight: 1.3,
              }}
            >
              En tu primera compra de llantas
            </h3>

            <p
              style={{
                fontFamily: F.body,
                fontSize: 13.5,
                color: 'rgba(255,255,255,0.68)',
                lineHeight: 1.6,
                margin: 0,
              }}
            >
              Regístrate y recibe directamente en tu correo electrónico tu cupón personal para llantas de automóvil, camioneta o paquetes.
            </p>
          </div>

          <div
            style={{
              marginTop: 32,
              paddingTop: 20,
              borderTop: '1px solid rgba(255,255,255,0.1)',
              display: 'flex',
              alignItems: 'center',
              gap: 16,
              fontSize: 11,
              color: 'rgba(255,255,255,0.55)',
              fontFamily: F.body,
            }}
          >
            <span>Catálogo oficial Jasman</span>
            <span>•</span>
            <span>Envío directo a tu correo</span>
          </div>
        </div>

        {/* Right form / email confirmation column */}
        <div
          className="jasman-coupon-modal-right"
          style={{ padding: '40px 36px', position: 'relative', background: C.white }}
        >
          <button
            type="button"
            onClick={handleClose}
            aria-label="Cerrar"
            className="jasman-coupon-close-btn"
            style={{
              position: 'absolute',
              top: 18,
              right: 18,
              width: 36,
              height: 36,
              borderRadius: '50%',
              border: `1px solid ${C.border}`,
              background: C.white,
              color: C.navy,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              transition: 'all 0.2s',
            }}
          >
            <X size={16} />
          </button>

          {!registeredRecord ? (
            <form
              onSubmit={handleSubmit}
              style={{ display: 'flex', flexDirection: 'column', gap: 16 }}
            >
              <div>
                <span
                  style={{
                    fontFamily: F.heading,
                    fontSize: 10,
                    fontWeight: 700,
                    letterSpacing: '0.2em',
                    textTransform: 'uppercase',
                    color: C.red,
                    display: 'block',
                    marginBottom: 6,
                  }}
                >
                  Registro rápido
                </span>
                <h4
                  style={{
                    fontFamily: F.heading,
                    fontSize: 22,
                    fontWeight: 800,
                    color: C.navy,
                    margin: 0,
                    letterSpacing: '-0.02em',
                  }}
                >
                  Recibe tu cupón del 10%
                </h4>
              </div>

              <div>
                <label
                  style={{
                    display: 'block',
                    fontFamily: F.heading,
                    fontSize: 11,
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    letterSpacing: '0.08em',
                    color: C.gray,
                    marginBottom: 6,
                  }}
                >
                  Nombre completo
                </label>
                <input
                  type="text"
                  placeholder="Ej. Alejandro Morales"
                  value={nombre}
                  onChange={(e) => {
                    setNombre(e.target.value);
                    if (errors.nombre) setErrors((p) => ({ ...p, nombre: null }));
                  }}
                  style={{
                    width: '100%',
                    padding: '13px 14px',
                    borderRadius: 10,
                    border: `1px solid ${errors.nombre ? C.red : C.border}`,
                    fontFamily: F.body,
                    fontSize: 14,
                    color: C.navy,
                    outline: 'none',
                    background: '#FAFAFC',
                  }}
                />
                {errors.nombre && (
                  <span
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 4,
                      fontSize: 11,
                      color: C.red,
                      marginTop: 4,
                    }}
                  >
                    <AlertCircle size={12} /> {errors.nombre}
                  </span>
                )}
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'minmax(0, 1.35fr) minmax(0, 0.85fr)',
                  gap: 12,
                  alignItems: 'start',
                }}
              >
                <div>
                  <label
                    style={{
                      display: 'block',
                      fontFamily: F.heading,
                      fontSize: 11,
                      fontWeight: 700,
                      textTransform: 'uppercase',
                      letterSpacing: '0.08em',
                      color: C.gray,
                      marginBottom: 6,
                    }}
                  >
                    Teléfono (10 dígitos)
                  </label>
                  <input
                    type="tel"
                    maxLength={10}
                    placeholder="55 1234 5678"
                    value={telefono}
                    onChange={(e) => {
                      setTelefono(e.target.value.replace(/\D/g, ''));
                      if (errors.telefono) setErrors((p) => ({ ...p, telefono: null }));
                    }}
                    style={{
                      width: '100%',
                      padding: '13px 14px',
                      borderRadius: 10,
                      border: `1px solid ${errors.telefono ? C.red : C.border}`,
                      fontFamily: F.body,
                      fontSize: 14,
                      color: C.navy,
                      outline: 'none',
                      background: '#FAFAFC',
                      boxSizing: 'border-box',
                    }}
                  />
                  {errors.telefono && (
                    <span
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 4,
                        fontSize: 11,
                        color: C.red,
                        marginTop: 4,
                      }}
                    >
                      <AlertCircle size={12} /> {errors.telefono}
                    </span>
                  )}
                </div>

                <div>
                  <label
                    style={{
                      display: 'block',
                      fontFamily: F.heading,
                      fontSize: 11,
                      fontWeight: 700,
                      textTransform: 'uppercase',
                      letterSpacing: '0.08em',
                      color: C.gray,
                      marginBottom: 6,
                    }}
                  >
                    C.P. (5 dígitos)
                  </label>
                  <input
                    type="tel"
                    inputMode="numeric"
                    maxLength={5}
                    placeholder="Ej. 11320"
                    value={cp}
                    onChange={(e) => {
                      setCp(e.target.value.replace(/\D/g, '').slice(0, 5));
                      if (errors.cp) setErrors((p) => ({ ...p, cp: null }));
                    }}
                    style={{
                      width: '100%',
                      padding: '13px 14px',
                      borderRadius: 10,
                      border: `1px solid ${errors.cp ? C.red : C.border}`,
                      fontFamily: F.body,
                      fontSize: 14,
                      color: C.navy,
                      outline: 'none',
                      background: '#FAFAFC',
                      boxSizing: 'border-box',
                    }}
                  />
                  {errors.cp && (
                    <span
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 4,
                        fontSize: 11,
                        color: C.red,
                        marginTop: 4,
                      }}
                    >
                      <AlertCircle size={12} /> {errors.cp}
                    </span>
                  )}
                </div>
              </div>

              <div>
                <label
                  style={{
                    display: 'block',
                    fontFamily: F.heading,
                    fontSize: 11,
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    letterSpacing: '0.08em',
                    color: C.gray,
                    marginBottom: 6,
                  }}
                >
                  Correo electrónico
                </label>
                <input
                  type="email"
                  placeholder="correo@ejemplo.com"
                  value={correo}
                  onChange={(e) => {
                    setCorreo(e.target.value);
                    if (errors.correo) setErrors((p) => ({ ...p, correo: null }));
                  }}
                  style={{
                    width: '100%',
                    padding: '13px 14px',
                    borderRadius: 10,
                    border: `1px solid ${errors.correo ? C.red : C.border}`,
                    fontFamily: F.body,
                    fontSize: 14,
                    color: C.navy,
                    outline: 'none',
                    background: '#FAFAFC',
                  }}
                />
                {errors.correo && (
                  <span
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 4,
                      fontSize: 11,
                      color: C.red,
                      marginTop: 4,
                    }}
                  >
                    <AlertCircle size={12} /> {errors.correo}
                  </span>
                )}
              </div>

              {submitError && (
                <div
                  style={{
                    padding: '10px 12px',
                    borderRadius: 10,
                    background: '#FEF2F2',
                    border: '1px solid rgba(196, 30, 36, 0.25)',
                    color: C.red,
                    fontSize: 12,
                    lineHeight: 1.45,
                    fontWeight: 600,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                  }}
                >
                  <AlertCircle size={14} style={{ flexShrink: 0 }} />
                  <span>{submitError}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                style={{
                  marginTop: 6,
                  width: '100%',
                  padding: '15px 20px',
                  borderRadius: 12,
                  border: 'none',
                  background: submitting ? '#991B1B' : C.red,
                  color: C.white,
                  fontFamily: F.heading,
                  fontSize: 13,
                  fontWeight: 800,
                  letterSpacing: '0.08em',
                  textTransform: 'uppercase',
                  cursor: submitting ? 'wait' : 'pointer',
                  opacity: submitting ? 0.88 : 1,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 10,
                  boxShadow: '0 12px 28px rgba(196,30,36,0.28)',
                  transition: 'all 0.25s',
                }}
              >
                {submitting ? (
                  <>
                    <Loader2 size={15} className="animate-spin" /> Generando tu cupón...
                  </>
                ) : (
                  <>
                    <Tag size={15} /> Recibir cupón en mi correo <ArrowRight size={15} />
                  </>
                )}
              </button>

              <p
                style={{
                  fontSize: 11,
                  color: C.gray,
                  margin: 0,
                  lineHeight: 1.45,
                  textAlign: 'center',
                }}
              >
                Tu cupón personal del 10% te llegará directamente por correo electrónico. Válido en tu primera compra en línea.
              </p>
            </form>
          ) : (
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                height: '100%',
                gap: 18,
              }}
            >
              <div
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: '50%',
                  background: 'rgba(22,163,74,0.1)',
                  color: '#16A34A',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Check size={24} strokeWidth={2.5} />
              </div>

              <div>
                <span
                  style={{
                    fontFamily: F.heading,
                    fontSize: 10,
                    fontWeight: 700,
                    letterSpacing: '0.2em',
                    textTransform: 'uppercase',
                    color: '#16A34A',
                    display: 'block',
                    marginBottom: 6,
                  }}
                >
                  Solicitud confirmada
                </span>
                <h4
                  style={{
                    fontFamily: F.heading,
                    fontSize: 24,
                    fontWeight: 800,
                    color: C.navy,
                    margin: '0 0 8px',
                  }}
                >
                  {registeredRecord.couponCode
                    ? '¡Tu cupón del 10% está listo!'
                    : '¡Te llegará por correo!'}
                </h4>
                <p style={{ fontSize: 13.5, color: C.gray, margin: 0, lineHeight: 1.55 }}>
                  {registeredRecord.couponCode ? (
                    <>
                      Hemos registrado tu beneficio del{' '}
                      <strong>10% de descuento en tu primera compra</strong>. Ya quedó activo para tu carrito y también te lo enviaremos a tu correo.
                    </>
                  ) : (
                    <>
                      Hemos registrado tu beneficio del{' '}
                      <strong>10% de descuento en tu primera compra</strong>. Recibirás tu cupón directamente en tu correo electrónico.
                    </>
                  )}
                </p>
              </div>

              {registeredRecord.couponCode && (
                <div
                  style={{
                    padding: '12px 14px',
                    borderRadius: 14,
                    background: '#FFF5F5',
                    border: '1.5px dashed rgba(196, 30, 36, 0.42)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 10,
                  }}
                >
                  <div style={{ minWidth: 0 }}>
                    <div
                      style={{
                        fontSize: 9.5,
                        fontFamily: F.heading,
                        fontWeight: 800,
                        color: C.red,
                        letterSpacing: '0.1em',
                        textTransform: 'uppercase',
                      }}
                    >
                      Tu cupón personal (10% OFF)
                    </div>
                    <div
                      style={{
                        fontSize: 15.5,
                        fontFamily: F.heading,
                        fontWeight: 900,
                        color: C.navy,
                        letterSpacing: '0.04em',
                        whiteSpace: 'nowrap',
                        marginTop: 3,
                      }}
                    >
                      {registeredRecord.couponCode}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyCoupon}
                    style={{
                      padding: '8px 11px',
                      borderRadius: 9,
                      border: `1px solid ${copied ? 'rgba(22, 163, 74, 0.35)' : 'rgba(196, 30, 36, 0.28)'}`,
                      background: copied ? 'rgba(22, 163, 74, 0.1)' : C.white,
                      color: copied ? '#15803D' : C.navy,
                      fontFamily: F.heading,
                      fontSize: 11,
                      fontWeight: 800,
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 5,
                      cursor: 'pointer',
                      flexShrink: 0,
                    }}
                  >
                    {copied ? <Check size={13} color="#16A34A" /> : <Copy size={13} color={C.red} />}
                    <span>{copied ? 'Copiado' : 'Copiar'}</span>
                  </button>
                </div>
              )}

              <div
                style={{
                  padding: '15px 18px',
                  borderRadius: 14,
                  background: '#F8FAFC',
                  border: `1.5px solid ${C.border}`,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                }}
              >
                <div
                  style={{
                    width: 38,
                    height: 38,
                    borderRadius: 10,
                    background: 'rgba(196,30,36,0.08)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <Mail size={18} color={C.red} />
                </div>
                <div style={{ minWidth: 0 }}>
                  <div
                    style={{
                      fontSize: 10,
                      fontFamily: F.heading,
                      fontWeight: 700,
                      color: C.gray,
                      letterSpacing: '0.12em',
                      textTransform: 'uppercase',
                    }}
                  >
                    Lo enviaremos a tu correo
                  </div>
                  <div
                    style={{
                      fontSize: 14,
                      fontFamily: F.heading,
                      fontWeight: 800,
                      color: C.navy,
                      marginTop: 2,
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {registeredRecord.correo}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={handleClose}
                style={{
                  width: '100%',
                  padding: '14px 20px',
                  borderRadius: 12,
                  border: 'none',
                  background: C.navy,
                  color: C.white,
                  fontFamily: F.heading,
                  fontSize: 12,
                  fontWeight: 700,
                  letterSpacing: '0.1em',
                  textTransform: 'uppercase',
                  cursor: 'pointer',
                }}
              >
                Explorar Catálogo de Llantas
              </button>
            </div>
          )}
        </div>
      </div>
      <style>{`
        @media (max-width: 640px) {
          .jasman-coupon-modal-card {
            max-height: 92dvh !important;
            border-radius: 20px !important;
            grid-template-columns: 1fr !important;
          }
          .jasman-coupon-modal-left {
            padding: 20px 20px 16px !important;
          }
          .jasman-coupon-modal-left img {
            height: 22px !important;
            margin-bottom: 12px !important;
          }
          .jasman-coupon-modal-left h3 {
            font-size: 16px !important;
            margin-bottom: 6px !important;
          }
          .jasman-coupon-modal-left p {
            font-size: 12px !important;
            line-height: 1.45 !important;
          }
          .jasman-coupon-modal-left > div:last-child {
            display: none !important;
          }
          .jasman-coupon-modal-right {
            padding: 20px 20px 22px !important;
            position: static !important;
          }
          .jasman-coupon-close-btn {
            top: 14px !important;
            right: 14px !important;
            z-index: 20 !important;
            background: rgba(255, 255, 255, 0.14) !important;
            border-color: rgba(255, 255, 255, 0.25) !important;
            color: #FFFFFF !important;
          }
        }
      `}</style>
    </div>
  );
}
