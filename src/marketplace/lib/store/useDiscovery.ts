import { useCallback, useState } from 'react';
import type { FulfillmentFilter, LocationArea } from '../../types';
import { getCategoryBySlug, getCollectionBySlug } from '../taxonomy';

const LOCATION_KEY = 'chop_active_location_v1';

function readParam(name: string): string | null {
  try {
    return new URLSearchParams(window.location.search).get(name);
  } catch {
    return null;
  }
}

function syncParams(category: string | null, collection: string | null) {
  try {
    const url = new URL(window.location.href);
    if (category) url.searchParams.set('category', category);
    else url.searchParams.delete('category');
    if (collection) url.searchParams.set('collection', collection);
    else url.searchParams.delete('collection');
    window.history.replaceState(window.history.state, '', `${url.pathname}${url.search}${url.hash}`);
  } catch {
    return;
  }
}

function readLocation(): LocationArea {
  try {
    return window.localStorage.getItem(LOCATION_KEY) === 'ijagun' ? 'ijagun' : 'ijebu-ode';
  } catch {
    return 'ijebu-ode';
  }
}

export function useDiscovery() {
  const [selectedLocation, setLocationState] = useState<LocationArea>(readLocation);
  const [searchQuery, setSearchQuery] = useState(() => readParam('q') ?? '');
  const [fulfillmentFilter, setFulfillmentFilter] = useState<FulfillmentFilter>('all');
  const [openNowOnly, setOpenNowOnly] = useState(false);
  const [selectedCategory, setCategoryState] = useState<string | null>(() => {
    const param = readParam('category');
    return getCategoryBySlug(param) ? param : null;
  });
  const [selectedCollection, setCollectionState] = useState<string | null>(() => {
    const param = readParam('collection');
    return getCollectionBySlug(param) ? param : null;
  });

  const setSelectedLocation = useCallback((area: LocationArea) => {
    const normalized: LocationArea = area === 'ijagun' ? 'ijagun' : 'ijebu-ode';
    setLocationState(normalized);
    try {
      window.localStorage.setItem(LOCATION_KEY, normalized);
    } catch {
      return;
    }
  }, []);

  const setSelectedCategory = useCallback(
    (slug: string | null) => {
      const valid = slug && getCategoryBySlug(slug) ? slug : null;
      setCategoryState(valid);
      syncParams(valid, selectedCollection);
    },
    [selectedCollection]
  );

  const setSelectedCollection = useCallback(
    (slug: string | null) => {
      const valid = slug && getCollectionBySlug(slug) ? slug : null;
      setCollectionState(valid);
      syncParams(selectedCategory, valid);
    },
    [selectedCategory]
  );

  return {
    selectedLocation,
    setSelectedLocation,
    searchQuery,
    setSearchQuery,
    selectedCategory,
    setSelectedCategory,
    selectedCollection,
    setSelectedCollection,
    fulfillmentFilter,
    setFulfillmentFilter,
    openNowOnly,
    setOpenNowOnly,
  };
}
