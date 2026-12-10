import { createClient, OAuthStrategy, EMPTY_TOKENS } from '@wix/sdk';
import { currentCart, orders } from '@wix/ecom';
import { redirects } from '@wix/redirects';
import { items } from '@wix/data';
import {
  WIX_STORES_APP_ID,
  WIX_CLIENT_ID,
  JASMAN_WIX_BASE_HOST,
  JASMAN_WIX_BASE_PATH,
  JASMAN_WIX_BASE_URL,
  TOKEN_KEY,
  MEMBER_TOKENS_KEY,
  LAST_CHECKOUT_STORAGE_KEY,
} from '../lib/wixClient';
import {
  loadWixCatalogProducts,
  findCatalogProductById,
  formatMXN,
} from '../data/productosMasterData';
import { formatWixImageUrl } from './wixService';

function hasValidTokenPair(parsed) {
  return Boolean(parsed?.accessToken?.value && parsed?.refreshToken?.value);
}

const TIENDA_USER_STORAGE_KEY = 'jasman_tienda_user_v1';

function readStoredMemberTokens() {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(MEMBER_TOKENS_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return hasValidTokenPair(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

function readStoredTiendaUser() {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(TIENDA_USER_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && (parsed.correo || parsed.email || parsed.nombre)) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Token storage modeled on Kamibi's WixContext:
 * - Prefers active Wix Member tokens if the customer logged into Mi Cuenta
 * - Otherwise persists visitor session tokens in localStorage so currentCart
 *   and orders.getOrder remain bound to the same buyer session across redirects
 */
function createTokenStorage() {
  return {
    getTokens() {
      if (typeof window === 'undefined') return EMPTY_TOKENS;
      try {
        const memberRaw = window.localStorage.getItem(MEMBER_TOKENS_KEY);
        if (memberRaw) {
          const parsedMember = JSON.parse(memberRaw);
          if (hasValidTokenPair(parsedMember)) {
            return parsedMember;
          }
        }
      } catch {
        // ignore malformed member tokens
      }

      try {
        const raw = window.localStorage.getItem(TOKEN_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (hasValidTokenPair(parsed)) {
            return parsed;
          }
        }
      } catch {
        window.localStorage.removeItem(TOKEN_KEY);
      }
      return EMPTY_TOKENS;
    },
    setTokens(tokens) {
      if (typeof window === 'undefined') return;
      // Protect active member tokens from accidental visitor overwrite
      try {
        const memberRaw = window.localStorage.getItem(MEMBER_TOKENS_KEY);
        if (memberRaw) {
          const currentMember = JSON.parse(memberRaw);
          const incomingRefresh = tokens?.refreshToken?.value;
          const memberRefresh = currentMember?.refreshToken?.value;
          if (memberRefresh && incomingRefresh && memberRefresh === incomingRefresh) {
            window.localStorage.setItem(MEMBER_TOKENS_KEY, JSON.stringify(tokens));
            return;
          }
          if (hasValidTokenPair(currentMember)) {
            return;
          }
        }
      } catch {
        // continue storing visitor session tokens
      }

      try {
        window.localStorage.setItem(TOKEN_KEY, JSON.stringify(tokens));
      } catch {
        // ignore quota errors
      }
    },
  };
}

export const wixCheckoutClient = createClient({
  modules: { currentCart, orders, redirects, items },
  auth: OAuthStrategy({
    clientId: WIX_CLIENT_ID,
    tokenStorage: createTokenStorage(),
  }),
});

let sessionInitPromise = null;
let lastSyncedItemsSignature = '';
let lastSyncedCartCache = null;
let cartMutex = Promise.resolve();

function runExclusiveCartOp(fn) {
  const next = cartMutex.then(fn, fn);
  cartMutex = next.catch(() => { });
  return next;
}

function computeItemsSignature(resolvedEntries) {
  return resolvedEntries
    .map(
      (e) =>
        `${e.lineItem.catalogReference.catalogItemId}:${e.lineItem.quantity}`
    )
    .join('|');
}

export async function ensureWixCheckoutSession() {
  if (typeof window === 'undefined') return wixCheckoutClient;

  const existingMember = readStoredMemberTokens();
  if (existingMember) {
    wixCheckoutClient.auth.setTokens(existingMember);
    return wixCheckoutClient;
  }

  const existingVisitor = window.localStorage.getItem(TOKEN_KEY);
  if (existingVisitor) {
    try {
      const parsedVisitor = JSON.parse(existingVisitor);
      if (hasValidTokenPair(parsedVisitor)) {
        wixCheckoutClient.auth.setTokens(parsedVisitor);
        return wixCheckoutClient;
      }
    } catch {
      // regenerate below
    }
  }

  if (!sessionInitPromise) {
    sessionInitPromise = (async () => {
      try {
        const tokens = await wixCheckoutClient.auth.generateVisitorTokens();
        wixCheckoutClient.auth.setTokens(tokens);
      } catch (err) {
        console.error('[Jasman Checkout] Failed to generate Wix visitor tokens:', err);
      } finally {
        sessionInitPromise = null;
      }
      return wixCheckoutClient;
    })();
  }

  return sessionInitPromise;
}

function stripLegacyWixBasePath(pathname = '/') {
  const cleaned = String(pathname || '/').replace(/^\/website-4(?=\/|$)/i, '');
  return cleaned.startsWith('/') ? cleaned : `/${cleaned}`;
}

function isStorefrontReturnUrl(urlObj) {
  const p = String(urlObj?.pathname || '').toLowerCase();
  return (
    p.startsWith('/thank-you') ||
    p.startsWith('/gracias') ||
    p.startsWith('/llantas')
  );
}

/**
 * Ensures the Wix redirect URL always targets Jasman's Wix checkout domain:
 * https://checkout.jasman.com.mx/...
 */
export function normalizeJasmanWixCheckoutUrl(rawFullUrl) {
  if (!rawFullUrl || typeof rawFullUrl !== 'string') return rawFullUrl;

  try {
    const outerUrl = new URL(rawFullUrl);
    const innerRedirectRaw = outerUrl.searchParams.get('redirectUrl');

    outerUrl.protocol = 'https:';
    outerUrl.host = JASMAN_WIX_BASE_HOST;
    const outerCleanPath = stripLegacyWixBasePath(outerUrl.pathname);
    outerUrl.pathname = JASMAN_WIX_BASE_PATH
      ? `${JASMAN_WIX_BASE_PATH}${outerCleanPath === '/' ? '' : outerCleanPath}`
      : outerCleanPath;

    if (innerRedirectRaw) {
      try {
        const innerUrl = new URL(innerRedirectRaw);
        if (!isStorefrontReturnUrl(innerUrl)) {
          innerUrl.protocol = 'https:';
          innerUrl.host = JASMAN_WIX_BASE_HOST;
          const innerCleanPath = stripLegacyWixBasePath(innerUrl.pathname);
          innerUrl.pathname = JASMAN_WIX_BASE_PATH
            ? `${JASMAN_WIX_BASE_PATH}${innerCleanPath === '/' ? '' : innerCleanPath}`
            : innerCleanPath;
          outerUrl.searchParams.set('redirectUrl', innerUrl.toString());
        }
      } catch {
        // leave inner redirectUrl untouched if not a standard URL
      }
    }

    return outerUrl.toString();
  } catch (err) {
    console.warn('[Jasman Checkout] Fallback string normalization on checkout URL:', err);
    let fallbackUrl = rawFullUrl;
    for (const brokenDomain of [
      'https://sistemas5160.wixsite.com/website-4',
      'https://www.jasman.com.mx',
      'https://jasman.com.mx',
    ]) {
      if (fallbackUrl.startsWith(brokenDomain)) {
        fallbackUrl = JASMAN_WIX_BASE_URL + fallbackUrl.slice(brokenDomain.length);
      }
    }
    return fallbackUrl;
  }
}

async function resolveWixLineItems(cartItems) {
  const needsCatalogLoad = cartItems.some((item) => !item?.product?.wixId);
  if (needsCatalogLoad) {
    await loadWixCatalogProducts();
  }

  const resolved = [];
  for (const item of cartItems) {
    const prod = item.product || {};
    const liveMatch =
      (prod.wixId && prod) ||
      findCatalogProductById(prod.id) ||
      findCatalogProductById(prod.reference) ||
      null;

    const catalogItemId = liveMatch?.wixId || prod.wixId || null;
    if (!catalogItemId) continue;

    const catalogReference = {
      appId: WIX_STORES_APP_ID,
      catalogItemId,
    };

    if (prod.explicitVariantId || liveMatch?.explicitVariantId) {
      catalogReference.options = {
        variantId: prod.explicitVariantId || liveMatch.explicitVariantId,
      };
    }

    resolved.push({
      lineItem: {
        catalogReference,
        quantity: Math.max(1, Number(item.quantity) || 1),
      },
      localItem: item,
      resolvedProduct: liveMatch || prod,
    });
  }

  return resolved;
}

function parseWixCartEstimate(estimate, couponError = '') {
  if (!estimate) return null;

  const payNow = estimate.payNow || {};
  const cartObj = estimate.cart || {};

  const itemsPreDiscountSubtotal = (cartObj.lineItems || []).reduce((acc, li) => {
    const qty = Math.max(1, Number(li?.quantity) || 1);
    const unitBefore = Number(
      li?.priceBeforeDiscounts?.amount ?? li?.price?.amount ?? 0
    );
    return acc + unitBefore * qty;
  }, 0);

  const subtotalAmount = Number(
    payNow.subtotal?.amount ?? cartObj.subtotal?.amount ?? 0
  );
  const discountAmount = Number(
    payNow.discount?.amount ?? cartObj.discount?.amount ?? 0
  );
  const shippingAmount = Number(payNow.shipping?.amount ?? 0);
  const taxAmount = Number(payNow.tax?.amount ?? 0);
  const totalAmount = Number(
    payNow.total?.amount ??
    cartObj.subtotalAfterDiscounts?.amount ??
    Math.max(0, subtotalAmount - discountAmount + shippingAmount + taxAmount)
  );

  const shippingTitle =
    estimate.shippingInfo?.selectedCarrierServiceOption?.title ||
    'Entrega a Domicilio Nacional';

  const rawDiscounts =
    estimate.appliedDiscounts || cartObj.appliedDiscounts || [];

  let appliedCoupon = null;
  const automaticDiscounts = [];

  for (const d of rawDiscounts) {
    if (d.coupon?.code) {
      appliedCoupon = {
        code: d.coupon.code,
        name: d.coupon.name || d.coupon.code,
        amount: Number(d.coupon.amount?.amount ?? discountAmount) || 0,
      };
    } else {
      const ruleName =
        d.discountRule?.name?.translated ||
        d.discountRule?.name?.original ||
        d.merchantDiscount?.description ||
        d.discountRuleName ||
        'Descuento Automático';
      const ruleAmt =
        Number(
          d.discountRule?.amount?.amount ??
          d.merchantDiscount?.amount?.amount ??
          d.discount?.amount?.amount ??
          0
        ) || 0;
      if (ruleAmt > 0) {
        automaticDiscounts.push({ label: ruleName, amount: ruleAmt });
      }
    }
  }

  return {
    subtotalAmount,
    itemsPreDiscountSubtotal,
    discountAmount,
    shippingAmount,
    isFreeShipping: shippingAmount === 0,
    shippingTitle,
    taxAmount,
    totalAmount,
    appliedCoupon,
    automaticDiscounts,
    couponError,
    cart: cartObj,
  };
}

function isMissingCartOrAuthError(err) {
  const code = String(err?.details?.applicationError?.code || '').toUpperCase();
  const msg = String(err?.message || err?.details?.applicationError?.description || '').toUpperCase();
  return (
    code.includes('OWNED_CART_NOT_FOUND') ||
    code.includes('CART_NOT_FOUND') ||
    msg.includes('OWNED_CART_NOT_FOUND') ||
    msg.includes('CART_NOT_FOUND') ||
    msg.includes('404') ||
    msg.includes('401') ||
    msg.includes('403') ||
    msg.includes('UNAUTHENTICATED')
  );
}

function isAuthError(err) {
  const msg = String(err?.message || err?.details?.applicationError?.description || '').toUpperCase();
  return msg.includes('401') || msg.includes('403') || msg.includes('UNAUTHENTICATED');
}

function formatWixCouponError(err) {
  const rawCode = String(
    err?.details?.applicationError?.code ||
    err?.details?.validationError?.fieldViolations?.[0]?.violatedRule ||
    ''
  ).toUpperCase();
  const rawDesc = String(err?.details?.applicationError?.description || '').trim();
  const rawMsg = String(rawDesc || err?.message || '').toUpperCase();

  if (
    rawCode.includes('OWNED_CART_NOT_FOUND') ||
    rawCode.includes('CART_NOT_FOUND') ||
    rawMsg.includes('OWNED_CART_NOT_FOUND') ||
    rawMsg.includes('CART_NOT_FOUND')
  ) {
    return 'Tu sesión de carrito se renovó. Intenta aplicar el cupón nuevamente.';
  }
  if (
    rawCode.includes('NOT_FOUND') ||
    rawCode.includes('COUPON_NOT_FOUND') ||
    rawCode.includes('INVALID_COUPON') ||
    rawMsg.includes('COUPON_NOT_FOUND') ||
    rawMsg.includes('INVALID_COUPON')
  ) {
    return 'Este código de cupón no existe o no está activo en Wix.';
  }
  if (
    rawCode.includes('SUBTOTAL') ||
    rawMsg.includes('MINIMUM') ||
    rawMsg.includes('SUBTOTAL')
  ) {
    return rawDesc && /\d/.test(rawDesc)
      ? `Este cupón requiere un monto mínimo de compra de ${rawDesc} MXN para aplicarse.`
      : 'Este cupón requiere un monto mínimo de compra mayor para aplicarse.';
  }
  if (rawCode.includes('EXPIRED') || rawMsg.includes('EXPIRED')) {
    return 'Este cupón ha expirado.';
  }
  if (rawCode.includes('LIMIT') || rawMsg.includes('LIMIT')) {
    return 'Este cupón ya alcanzó su límite de uso.';
  }
  return 'Este código no está activo actualmente. Si te registraste al 10%, recibirás tu cupón oficial por correo.';
}

async function rebuildWixCart(resolvedEntries, signature) {
  await wixCheckoutClient.currentCart.deleteCurrentCart().catch(() => { });
  const addRes = await wixCheckoutClient.currentCart.addToCurrentCart({
    lineItems: resolvedEntries.map((e) => e.lineItem),
  });
  lastSyncedItemsSignature = signature;
  lastSyncedCartCache = addRes?.cart || null;
  return lastSyncedCartCache;
}

/**
 * Syncs local cart items to Wix eCommerce Current Cart and returns 100% live
 * totals, shipping, automatic discounts, and validated Wix coupons.
 */
export async function syncAndEstimateWixCart({
  cartItems = [],
  couponCode = null,
} = {}) {
  return runExclusiveCartOp(async () => {
    if (!Array.isArray(cartItems) || cartItems.length === 0) {
      lastSyncedItemsSignature = '';
      lastSyncedCartCache = null;
      return null;
    }

    await ensureWixCheckoutSession();

    const resolvedEntries = await resolveWixLineItems(cartItems);
    if (resolvedEntries.length === 0) return null;

    const signature = computeItemsSignature(resolvedEntries);
    const cleanCoupon = couponCode ? String(couponCode).trim() : '';

    // Recreate Wix currentCart if items changed OR if cart cache was lost/cleared
    if (signature !== lastSyncedItemsSignature || !lastSyncedCartCache) {
      await rebuildWixCart(resolvedEntries, signature);
    }

    let couponError = '';
    if (cleanCoupon) {
      try {
        const updated = await wixCheckoutClient.currentCart.updateCurrentCart({
          couponCode: cleanCoupon,
        });
        if (updated?.cart) {
          lastSyncedCartCache = updated.cart;
        }
      } catch (err) {
        if (isMissingCartOrAuthError(err)) {
          try {
            if (isAuthError(err) && !readStoredMemberTokens()) {
              const vt = await wixCheckoutClient.auth.generateVisitorTokens();
              wixCheckoutClient.auth.setTokens(vt);
            }
            await rebuildWixCart(resolvedEntries, signature);
            const retried = await wixCheckoutClient.currentCart.updateCurrentCart({
              couponCode: cleanCoupon,
            });
            if (retried?.cart) {
              lastSyncedCartCache = retried.cart;
            }
          } catch (retryErr) {
            couponError = formatWixCouponError(retryErr);
          }
        } else {
          couponError = formatWixCouponError(err);
        }
      }
    }

    let estimate;
    try {
      estimate = await wixCheckoutClient.currentCart.estimateCurrentCartTotals();
    } catch (estErr) {
      if (isMissingCartOrAuthError(estErr)) {
        await rebuildWixCart(resolvedEntries, signature);
        if (cleanCoupon && !couponError) {
          await wixCheckoutClient.currentCart
            .updateCurrentCart({ couponCode: cleanCoupon })
            .catch((cErr) => {
              couponError = formatWixCouponError(cErr);
            });
        }
        estimate = await wixCheckoutClient.currentCart.estimateCurrentCartTotals();
      } else {
        throw estErr;
      }
    }

    if (estimate?.cart) {
      lastSyncedCartCache = estimate.cart;
    }

    return parseWixCartEstimate(estimate, couponError);
  });
}

/**
 * Removes an applied coupon from Wix Current Cart and returns updated live totals.
 */
export async function removeCouponFromWixCart() {
  return runExclusiveCartOp(async () => {
    await ensureWixCheckoutSession();
    await wixCheckoutClient.currentCart.removeCouponFromCurrentCart().catch(() => { });
    const estimate =
      await wixCheckoutClient.currentCart.estimateCurrentCartTotals();
    if (estimate?.cart) {
      lastSyncedCartCache = estimate.cart;
    }
    return parseWixCartEstimate(estimate, '');
  });
}

/**
 * Clears the current Wix eCommerce cart (used after purchase completion on /thank-you).
 */
export async function clearWixCurrentCart() {
  return runExclusiveCartOp(async () => {
    lastSyncedItemsSignature = '';
    lastSyncedCartCache = null;
    try {
      await ensureWixCheckoutSession();
      await wixCheckoutClient.currentCart.deleteCurrentCart();
    } catch {
      // OWNED_CART_NOT_FOUND is expected when cart is already empty
    }
  });
}

/**
 * Opens a placeholder browser tab synchronously during a user click gesture so
 * strict popup blockers (Safari iOS/macOS, Chrome, Firefox, Edge) allow the
 * subsequent asynchronous redirect once the Wix Checkout URL resolves.
 */
export function openPendingCheckoutTab() {
  if (typeof window === 'undefined') return null;

  // Omit 'noopener' in windowFeatures so browsers return the Window handle
  // instead of null, allowing navigation after /api/checkout resolves.
  const tab = window.open('about:blank', '_blank');
  if (!tab) return null;

  try {
    tab.document.open();
    tab.document.write(`<!doctype html>
<html lang="es">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Conectando con Checkout Seguro | Jasman TIRES</title>
    <style>
      * { box-sizing: border-box; margin: 0; padding: 0; }
      body {
        min-height: 100vh;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 24px;
        background: #0D101C;
        color: #FFFFFF;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      }
      .card {
        width: 100%;
        max-width: 420px;
        padding: 36px 28px;
        border-radius: 20px;
        background: rgba(255, 255, 255, 0.05);
        border: 1px solid rgba(255, 255, 255, 0.12);
        text-align: center;
        box-shadow: 0 24px 60px rgba(0, 0, 0, 0.45);
      }
      .spinner {
        width: 42px;
        height: 42px;
        margin: 0 auto 20px;
        border-radius: 50%;
        border: 3px solid rgba(255, 255, 255, 0.18);
        border-top-color: #C41E24;
        animation: spin 0.85s linear infinite;
      }
      h1 {
        font-size: 18px;
        font-weight: 800;
        letter-spacing: 0.01em;
        margin-bottom: 10px;
      }
      p {
        font-size: 13.5px;
        line-height: 1.5;
        color: rgba(255, 255, 255, 0.72);
      }
      strong { color: #FFFFFF; }
      @keyframes spin { to { transform: rotate(360deg); } }
    </style>
  </head>
  <body>
    <main class="card">
      <div class="spinner" aria-hidden="true"></div>
      <h1>Conectando con Checkout Seguro...</h1>
      <p>Validando tu carrito y precios oficiales en <strong>checkout.jasman.com.mx</strong></p>
    </main>
  </body>
</html>`);
    tab.document.close();
  } catch {
    // ignore cross-origin or document write restrictions
  }

  return tab;
}

/**
 * Syncs Jasman's cart items into Wix eCommerce Current Cart (reusing existing
 * synced cart when already up-to-date), creates a Wix Checkout, generates a
 * Wix Redirect Session targeting https://checkout.jasman.com.mx,
 * caches the snapshot for /thank-you, and opens checkout in a new tab.
 */
export async function redirectToJasmanWixCheckout({
  cartItems = [],
  couponCode = null,
  subtotal = 0,
  totalAfterDiscount = 0,
  totalTireUnits = 0,
  liveEstimate = null,
  customer = null,
  checkoutWindow = null,
} = {}) {
  if (!Array.isArray(cartItems) || cartItems.length === 0) {
    throw new Error('Tu carrito está vacío.');
  }

  // Open target tab synchronously during the click gesture before awaiting async ops.
  const pendingTab =
    typeof window !== 'undefined' ? checkoutWindow || openPendingCheckoutTab() : null;

  return runExclusiveCartOp(async () => {
    try {
      await ensureWixCheckoutSession();

    const resolvedEntries = await resolveWixLineItems(cartItems);
    if (resolvedEntries.length === 0) {
      throw new Error(
        'No se pudieron sincronizar los productos con el catálogo oficial de Wix. Intenta de nuevo en unos segundos.'
      );
    }

    const origin =
      typeof window !== 'undefined' ? window.location.origin : 'https://www.jasman.com.mx';
    const activeCustomer = customer || readStoredTiendaUser();
    const storedMemberTokens = readStoredMemberTokens();

    let checkoutId = '';
    let serverCheckoutUrl = '';
    let serverLineItems = null;

    // Preferred server-validated checkout creation: enforces strict per-identical-SKU
    // volume pricing directly against Wix Stores Products and prevents automatic
    // cross-SKU rule leakage in Wix Checkout.
    if (typeof window !== 'undefined') {
      try {
        const apiRes = await fetch('/api/checkout', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            items: resolvedEntries.map(({ lineItem, localItem, resolvedProduct }) => ({
              catalogItemId: lineItem.catalogReference.catalogItemId,
              variantId: lineItem.catalogReference.options?.variantId || null,
              quantity: lineItem.quantity,
              unitsPerItem:
                resolvedProduct?.unitsPerItem || localItem?.product?.unitsPerItem || 1,
            })),
            couponCode: couponCode ? String(couponCode).trim() : null,
            origin,
            customer: activeCustomer ? { ...activeCustomer, isRegistered: true } : null,
            memberTokens: storedMemberTokens,
          }),
        });
        if (apiRes.ok) {
          const apiData = await apiRes.json();
          if (apiData?.ok && apiData?.checkoutId) {
            checkoutId = apiData.checkoutId;
            serverCheckoutUrl = apiData.checkoutUrl || '';
            serverLineItems = Array.isArray(apiData.lineItems) ? apiData.lineItems : null;
            if (hasValidTokenPair(apiData.memberTokens)) {
              try {
                window.localStorage.setItem(
                  MEMBER_TOKENS_KEY,
                  JSON.stringify(apiData.memberTokens)
                );
              } catch {
                // ignore storage errors
              }
              wixCheckoutClient.auth.setTokens(apiData.memberTokens);
            }
          }
        }
      } catch (serverCheckoutErr) {
        console.warn('[Jasman Checkout] Server /api/checkout fallback:', serverCheckoutErr?.message || serverCheckoutErr);
      }
    }

    let syncedCart = lastSyncedCartCache;

    if (!checkoutId) {
      const signature = computeItemsSignature(resolvedEntries);

      if (signature !== lastSyncedItemsSignature || !syncedCart) {
        await wixCheckoutClient.currentCart.deleteCurrentCart().catch(() => { });
        const addResponse = await wixCheckoutClient.currentCart.addToCurrentCart({
          lineItems: resolvedEntries.map((entry) => entry.lineItem),
        });
        syncedCart = addResponse?.cart || null;
        lastSyncedItemsSignature = signature;
        lastSyncedCartCache = syncedCart;

        if (couponCode) {
          try {
            const updated = await wixCheckoutClient.currentCart.updateCurrentCart({
              couponCode: String(couponCode).trim(),
            });
            if (updated?.cart) {
              syncedCart = updated.cart;
              lastSyncedCartCache = syncedCart;
            }
          } catch {
            // ignore invalid/inactive coupon during checkout redirect
          }
        }
      } else if (couponCode && !liveEstimate?.appliedCoupon) {
        try {
          const updated = await wixCheckoutClient.currentCart.updateCurrentCart({
            couponCode: String(couponCode).trim(),
          });
          if (updated?.cart) {
            syncedCart = updated.cart;
            lastSyncedCartCache = syncedCart;
          }
        } catch {
          // ignore invalid/inactive coupon during checkout redirect
        }
      }

      const checkout = await wixCheckoutClient.currentCart.createCheckoutFromCurrentCart({
        channelType: 'WEB',
      });
      checkoutId = checkout?.checkoutId || '';
    }

    if (!checkoutId) {
      throw new Error('No se pudo inicializar la sesión de pago en Wix.');
    }

    let rawRedirectUrl = serverCheckoutUrl || '';
    if (!rawRedirectUrl) {
      const fallbackCallbacks = {
        postFlowUrl: `${origin}/llantas`,
        cartPageUrl: `${origin}/llantas`,
        thankYouPageUrl: `${origin}/thank-you`,
      };
      try {
        const { redirectSession } = await wixCheckoutClient.redirects.createRedirectSession({
          ecomCheckout: { checkoutId },
          callbacks: fallbackCallbacks,
        });
        rawRedirectUrl = redirectSession?.fullUrl || '';
      } catch {
        try {
          const fallbackVisitorClient = createClient({
            modules: { redirects },
            auth: OAuthStrategy({ clientId: WIX_CLIENT_ID }),
          });
          const vt = await fallbackVisitorClient.auth.generateVisitorTokens();
          fallbackVisitorClient.auth.setTokens(vt);
          const { redirectSession } = await fallbackVisitorClient.redirects.createRedirectSession({
            ecomCheckout: { checkoutId },
            callbacks: fallbackCallbacks,
          });
          rawRedirectUrl = redirectSession?.fullUrl || '';
        } catch {
          rawRedirectUrl = '';
        }
      }
    }

    if (!rawRedirectUrl) {
      throw new Error('No se pudo obtener la URL de redirección al checkout de Wix.');
    }

    const checkoutUrl = normalizeJasmanWixCheckoutUrl(rawRedirectUrl);

    // Cache checkout snapshot in sessionStorage for instant display on /thank-you
    if (typeof window !== 'undefined') {
      try {
        const wixLineItems = serverLineItems || syncedCart?.lineItems || [];
        const snapshotItems = resolvedEntries.map(({ localItem, resolvedProduct }, idx) => {
          const wixItem =
            wixLineItems.find(
              (li) => li?.catalogReference?.catalogItemId === resolvedProduct.wixId
            ) ||
            wixLineItems[idx] ||
            {};
          const qty = Math.max(1, Number(localItem.quantity) || 1);
          const unitNum = Number(
            wixItem.price?.amount ??
            localItem.effectiveUnitPrice ??
            localItem.unitPrice ??
            resolvedProduct.finalPriceTaxExcluded ??
            0
          );
          const rawWixImg = wixItem.image?.url || wixItem.image || '';
          const localCutout = resolvedProduct.cutoutImage || resolvedProduct.primaryImage || '';
          const imageUrl =
            localCutout ||
            formatWixImageUrl(rawWixImg, '/images/service-tires.png');

          return {
            id: resolvedProduct.id,
            wixId: resolvedProduct.wixId || null,
            catalogItemId: resolvedProduct.wixId || null,
            brand: resolvedProduct.brand || '',
            sku: resolvedProduct.reference || '',
            name:
              resolvedProduct.cleanTitle ||
              wixItem.productName?.translated ||
              wixItem.productName?.original ||
              resolvedProduct.name ||
              'Llanta Oficial Jasman',
            quantity: qty,
            price: formatMXN(unitNum),
            totalPrice: formatMXN(unitNum * qty),
            unitPriceNum: unitNum,
            image: imageUrl,
            options: [
              resolvedProduct.measure ? `Medida: ${resolvedProduct.measure}` : null,
              resolvedProduct.reference ? `SKU: ${resolvedProduct.reference}` : null,
            ].filter(Boolean),
          };
        });

        const computedSubtotalNum =
          Number(subtotal) ||
          liveEstimate?.itemsPreDiscountSubtotal ||
          liveEstimate?.subtotalAmount ||
          Number(syncedCart?.subtotal?.amount) ||
          0;
        const computedDiscountNum = Math.max(
          0,
          computedSubtotalNum -
          (Number(totalAfterDiscount) || computedSubtotalNum)
        );
        const computedTotalNum =
          Number(totalAfterDiscount) ||
          liveEstimate?.totalAmount ||
          Number(syncedCart?.subtotalAfterDiscounts?.amount) ||
          Number(syncedCart?.subtotal?.amount) ||
          computedSubtotalNum;

        const serializedSnapshot = JSON.stringify({
          checkoutId,
          items: snapshotItems,
          totalQuantity:
            totalTireUnits ||
            snapshotItems.reduce((acc, curr) => acc + (curr.quantity || 1), 0),
          subtotal: formatMXN(computedSubtotalNum),
          subtotalAmount: computedSubtotalNum,
          total: formatMXN(computedTotalNum),
          totalAmount: computedTotalNum,
          isFreeShipping: liveEstimate ? liveEstimate.isFreeShipping : true,
          shipping:
            liveEstimate && !liveEstimate.isFreeShipping
              ? formatMXN(liveEstimate.shippingAmount)
              : 'GRATIS',
          discount:
            computedDiscountNum > 0 ? `-${formatMXN(computedDiscountNum)}` : null,
          couponCode: liveEstimate?.appliedCoupon?.code || couponCode || '',
          currency: 'MXN',
          timestamp: Date.now(),
        });

        try {
          window.sessionStorage.setItem(LAST_CHECKOUT_STORAGE_KEY, serializedSnapshot);
        } catch {
          // ignore sessionStorage quota errors
        }
        try {
          window.localStorage.setItem(LAST_CHECKOUT_STORAGE_KEY, serializedSnapshot);
        } catch {
          // ignore localStorage quota errors
        }
      } catch (storageErr) {
        console.warn('[Jasman Checkout] Failed to cache checkout snapshot:', storageErr);
      }

      if (pendingTab) {
        if (pendingTab.closed) {
          return {
            checkoutId,
            checkoutUrl,
            cancelledByTabClose: true,
          };
        }
        try {
          pendingTab.opener = null;
        } catch {
          // ignore opener assignment restrictions
        }
        pendingTab.location.replace(checkoutUrl);
        try {
          pendingTab.focus?.();
        } catch {
          // ignore focus restrictions
        }
      } else {
        const retryTab = window.open(checkoutUrl, '_blank');
        if (retryTab) {
          try {
            retryTab.opener = null;
            retryTab.focus?.();
          } catch {
            // ignore opener/focus restrictions
          }
        } else {
          // Locked single-window WebView fallback so customer is never blocked
          window.location.href = checkoutUrl;
        }
      }
    }

      return {
        checkoutId,
        checkoutUrl,
      };
    } catch (err) {
      if (pendingTab && !pendingTab.closed) {
        try {
          pendingTab.close();
        } catch {
          // ignore close restrictions
        }
      }
      throw err;
    }
  });
}
