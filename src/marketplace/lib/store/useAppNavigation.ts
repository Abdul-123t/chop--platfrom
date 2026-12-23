import { useCallback, useEffect, useState } from 'react';
import { type AccountTab, type AppView, type ParsedRoute, parseAppRoute, pathForView, VENDOR_PORTAL_PATH } from '../routes';

function currentRoute(): ParsedRoute {
  return parseAppRoute(window.location.pathname, window.location.search);
}

export function useAppNavigation() {
  const [route, setRoute] = useState<ParsedRoute>(currentRoute);

  useEffect(() => {
    if (route.redirect) window.location.replace(route.redirect);
  }, [route.redirect]);

  useEffect(() => {
    if (route.storeSlug && window.location.pathname.toLowerCase().startsWith('/store/')) {
      window.history.replaceState(null, '', `${route.canonicalPath}${window.location.search}`);
    }
  }, [route.storeSlug, route.canonicalPath]);

  useEffect(() => {
    const sync = () => setRoute(currentRoute());
    window.addEventListener('popstate', sync);
    return () => window.removeEventListener('popstate', sync);
  }, []);

  const navigateTo = useCallback((path: string, options: { replace?: boolean; keepScroll?: boolean } = {}) => {
    const target = path;
    if (`${window.location.pathname}${window.location.search}` !== target) {
      if (options.replace) window.history.replaceState(null, '', target);
      else window.history.pushState(null, '', target);
    }
    setRoute(currentRoute());
    if (!options.keepScroll) window.scrollTo({ top: 0 });
  }, []);

  const setActiveView = useCallback(
    (view: AppView, options: { accountTab?: AccountTab; orderId?: string } = {}) => {
      navigateTo(pathForView(view, options));
    },
    [navigateTo]
  );

  const goToVendorPortal = useCallback(() => {
    window.location.assign(VENDOR_PORTAL_PATH);
  }, []);

  return {
    route,
    activeView: route.view,
    accountTab: route.accountTab ?? 'orders',
    navigateTo,
    setActiveView,
    goToVendorPortal,
  };
}
