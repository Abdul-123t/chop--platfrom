import { useCallback, useEffect, useState } from 'react';
import { customerApi } from './customerApi';
import type { FavoritesDto } from './types';

const EMPTY: FavoritesDto = { vendorSlugs: [], menuItemIds: [] };

export function useFavorites(token: string | null) {
  const [favorites, setFavorites] = useState<FavoritesDto>(EMPTY);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!token) {
      setFavorites(EMPTY);
      return;
    }
    let cancelled = false;
    customerApi
      .favorites(token)
      .then((result) => {
        if (!cancelled) setFavorites({ vendorSlugs: result.vendorSlugs, menuItemIds: result.menuItemIds });
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [token]);

  const apply = useCallback(async (request: Promise<FavoritesDto>, optimistic: FavoritesDto, previous: FavoritesDto) => {
    setFavorites(optimistic);
    setError(null);
    try {
      const result = await request;
      setFavorites({ vendorSlugs: result.vendorSlugs, menuItemIds: result.menuItemIds });
    } catch (caught) {
      setFavorites(previous);
      setError(caught instanceof Error ? caught.message : 'Could not update your saved items.');
    }
  }, []);

  const toggleVendor = useCallback(
    (slug: string) => {
      if (!token) return;
      const on = !favorites.vendorSlugs.includes(slug);
      const vendorSlugs = on ? [...favorites.vendorSlugs, slug] : favorites.vendorSlugs.filter((value) => value !== slug);
      void apply(customerApi.setFavoriteVendor(token, slug, on), { ...favorites, vendorSlugs }, favorites);
    },
    [token, favorites, apply]
  );

  const toggleItem = useCallback(
    (itemId: string) => {
      if (!token) return;
      const on = !favorites.menuItemIds.includes(itemId);
      const menuItemIds = on ? [...favorites.menuItemIds, itemId] : favorites.menuItemIds.filter((value) => value !== itemId);
      void apply(customerApi.setFavoriteItem(token, itemId, on), { ...favorites, menuItemIds }, favorites);
    },
    [token, favorites, apply]
  );

  return { favoriteVendorIds: favorites.vendorSlugs, savedMenuItemIds: favorites.menuItemIds, toggleVendor, toggleItem, error };
}
