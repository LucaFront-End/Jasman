import { useEffect, useState } from 'react';
import {
  cleanDynamicSlug,
  fetchDynamicLandingBySlug,
  readInitialDynamicLanding,
} from '../services/dynamicSeoService';

/**
 * Fetches & hydrates a dynamic SEO landing row (from SSR window.__INITIAL_DYNAMIC_LANDING__
 * or Supabase PostgREST) without synchronous setState inside useEffect.
 */
export function useDynamicSeoLanding(rawSlug, kind = 'servicios') {
  const normalizedSlug = cleanDynamicSlug(rawSlug || '');
  const ssrHit = normalizedSlug
    ? readInitialDynamicLanding(normalizedSlug, kind)
    : null;

  const [asyncResult, setAsyncResult] = useState({
    slug: '',
    kind: '',
    entry: null,
    notFound: false,
  });

  useEffect(() => {
    if (!normalizedSlug) return undefined;

    let cancelled = false;
    fetchDynamicLandingBySlug(normalizedSlug, kind).then((fetched) => {
      if (cancelled) return;
      setAsyncResult({
        slug: normalizedSlug,
        kind,
        entry: fetched || null,
        notFound: !fetched,
      });
    });

    return () => {
      cancelled = true;
    };
  }, [normalizedSlug, kind]);

  if (!normalizedSlug) {
    return {
      normalizedSlug: '',
      isDynamicRoute: false,
      landing: null,
      loading: false,
      notFound: false,
    };
  }

  const matchesCurrent =
    asyncResult.slug === normalizedSlug && asyncResult.kind === kind;
  const landing = matchesCurrent ? asyncResult.entry : ssrHit;
  const notFound = matchesCurrent ? asyncResult.notFound && !landing : false;
  const loading = !landing && !notFound;

  return {
    normalizedSlug,
    isDynamicRoute: true,
    landing,
    loading,
    notFound,
  };
}
