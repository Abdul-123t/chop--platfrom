import React, { useState } from 'react';
import { Check, Clock, Heart, MapPin, PauseCircle, Share2, X } from 'lucide-react';
import { SERVICE_LOCATIONS } from '../../lib/constants';
import { getVendorShareUrl } from '../../lib/taxonomy';
import type { Vendor } from '../../types';
import { DishImage } from '../common/DishImage';
import { VerifiedVendorBadge } from '../common/VerifiedVendorBadge';
import { RatingBadge } from './RatingBadge';

interface Props {
  vendor: Vendor;
  canOrder: boolean;
  isFavourite: boolean;
  onToggleFavourite: () => void;
  onClose: () => void;
}

export const StoreHeader: React.FC<Props> = ({ vendor, canOrder, isFavourite, onToggleFavourite, onClose }) => {
  const [copied, setCopied] = useState(false);

  const share = async () => {
    const url = getVendorShareUrl(vendor);
    try {
      if (navigator.share) {
        await navigator.share({ title: vendor.businessName, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  return (
    <>
      {vendor.coverUrl && (
        <div className="h-28 sm:h-40 w-full bg-[#141414] overflow-hidden shrink-0">
          <DishImage src={vendor.coverUrl} alt={`${vendor.businessName} storefront`} variant="card" />
        </div>
      )}
      <div className="relative bg-[#141414] text-white p-5 sm:p-6 shrink-0">
        <div className="absolute top-3 right-3 flex items-center gap-2">
          <button
            type="button"
            onClick={share}
            aria-label="Share this store"
            className="inline-flex items-center gap-1 px-2.5 py-2 rounded-full bg-black/40 text-white/85 hover:text-white hover:bg-black/60 text-[11px] font-semibold"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Share2 className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">{copied ? 'Copied' : 'Share'}</span>
          </button>
          <button
            type="button"
            onClick={onToggleFavourite}
            aria-pressed={isFavourite}
            aria-label={isFavourite ? 'Remove from saved kitchens' : 'Save kitchen'}
            className={`p-2 rounded-full ${isFavourite ? 'bg-[#C45B3A] text-white' : 'bg-black/40 text-white/80 hover:text-white hover:bg-black/60'}`}
          >
            <Heart className={`w-4 h-4 ${isFavourite ? 'fill-white' : ''}`} />
          </button>
          <button type="button" onClick={onClose} aria-label="Close storefront" className="p-2 rounded-full bg-black/40 text-white/80 hover:text-white hover:bg-black/60">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pr-0 sm:pr-28">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-2.5 pr-28 sm:pr-0">
              <span className="text-[10px] uppercase font-bold tracking-wider px-2.5 py-0.5 rounded-full bg-[#C45B3A] text-white">
                {SERVICE_LOCATIONS[vendor.locationArea].name}
              </span>
              {vendor.vendorType && (
                <span className="text-[10px] uppercase font-bold tracking-wider px-2.5 py-0.5 rounded-full bg-white/10 text-white/90">{vendor.vendorType}</span>
              )}
            </div>
            <div className="flex items-center gap-3.5">
              {vendor.logoUrl ? (
                <img src={vendor.logoUrl} alt="" className="w-12 h-12 rounded-2xl object-cover border border-white/20 shrink-0" />
              ) : (
                <div
                  aria-hidden="true"
                  className="w-12 h-12 rounded-2xl bg-[#C45B3A]/20 border border-[#C45B3A]/40 text-[#F7F6F2] font-display font-black text-base flex items-center justify-center shrink-0"
                >
                  {vendor.businessName.trim().slice(0, 2).toUpperCase()}
                </div>
              )}
              <h2 className="font-display text-xl sm:text-2xl font-black text-white leading-tight inline-flex items-center gap-2 min-w-0">
                <span className="break-words">{vendor.businessName}</span>
                <VerifiedVendorBadge vendor={vendor} size="md" />
              </h2>
            </div>
            {vendor.description && <p className="text-xs text-white/80 mt-1.5 max-w-md line-clamp-2">{vendor.description}</p>}
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-2 text-xs text-white/70">
              <RatingBadge rating={vendor.rating} count={vendor.reviewsCount} className="text-white" />
              {vendor.address && (
                <span className="flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-[#C45B3A]" />
                  {vendor.address}
                </span>
              )}
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                {vendor.openingHours}
              </span>
            </div>
          </div>
          {!canOrder && (
            <div className="p-2.5 rounded-2xl bg-amber-500/20 border border-amber-400/40 text-amber-200 text-xs flex items-center gap-2 shrink-0">
              <PauseCircle className="w-4 h-4 shrink-0 text-amber-300" />
              <span>{!vendor.isOpen ? 'Closed now. Browse the menu.' : 'Not taking orders right now.'}</span>
            </div>
          )}
        </div>
      </div>
    </>
  );
};
