import { Bath, BedDouble, Maximize2, MessageCircle } from 'lucide-react';
import { Property } from '../types.ts';
import { buildPropertyWhatsAppUrl, formatArea, formatPKR } from '../utils/format.ts';
import { ResilientImage } from './ResilientImage.tsx';

interface PropertyCardProps {
  property: Property;
  whatsappNumber: string;
  onSelect: (id: number) => void;
}

export function PropertyCard({ property, whatsappNumber, onSelect }: PropertyCardProps) {
  const coverImage = property.images[0];
  const whatsappUrl = buildPropertyWhatsAppUrl(whatsappNumber, property.title, property.refCode);

  return (
    <article className="bg-white border border-[#292929]/10 rounded-sm overflow-hidden flex flex-col transition-all duration-200 hover:border-[#C6A15B]/70 hover:shadow-md group">
      {/* Property Photograph */}
      <button
        type="button"
        onClick={() => onSelect(property.id)}
        className="relative aspect-[4/3] w-full overflow-hidden bg-[#292929]/5 text-left block focus-visible:outline-none"
      >
        <ResilientImage
          src={coverImage}
          alt={`${property.title} in ${property.location}, Karachi`}
          fallbackTitle={property.propertyType}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />
        <div className="absolute top-3 left-3 flex items-center gap-2">
          <span className="px-2.5 py-1 text-[11px] font-semibold tracking-wide bg-[#641E2B] text-[#F5EFE7]">
            {property.purpose}
          </span>
          {property.isFeatured && (
            <span className="px-2.5 py-1 text-[11px] font-semibold tracking-wide bg-[#C6A15B] text-[#292929]">
              Featured
            </span>
          )}
        </div>
        <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between text-white">
          <p className="text-lg font-serif font-bold tracking-tight tabular-nums">
            {formatPKR(property.price, property.purpose)}
          </p>
        </div>
      </button>

      {/* Card Content */}
      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div className="space-y-2">
          {/* Unboxed clean metadata with typographic separators */}
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#77716D]">
            <span className="font-medium text-[#641E2B]">{property.propertyType}</span>
            <span aria-hidden="true">·</span>
            <span>{property.location}</span>
            {property.isDemo && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-[#8B2635] font-medium">Demonstration Listing</span>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => onSelect(property.id)}
            className="text-left block w-full"
          >
            <h3 className="font-serif text-lg font-semibold text-[#292929] group-hover:text-[#641E2B] transition-colors line-clamp-2 leading-snug">
              {property.title}
            </h3>
          </button>

          <p className="text-xs text-[#77716D] tabular-nums">Ref: {property.refCode}</p>
        </div>

        {/* Specifications Bar */}
        <div className="pt-3 border-t border-[#292929]/10">
          <div className="grid grid-cols-3 gap-2 text-xs text-[#292929]/85 pb-4">
            <div className="flex items-center gap-1.5 tabular-nums">
              <BedDouble className="w-3.5 h-3.5 text-[#C6A15B] shrink-0" />
              <span>{property.bedrooms > 0 ? `${property.bedrooms} Beds` : '—'}</span>
            </div>
            <div className="flex items-center gap-1.5 tabular-nums">
              <Bath className="w-3.5 h-3.5 text-[#C6A15B] shrink-0" />
              <span>{property.bathrooms > 0 ? `${property.bathrooms} Baths` : '—'}</span>
            </div>
            <div className="flex items-center gap-1.5 tabular-nums truncate">
              <Maximize2 className="w-3.5 h-3.5 text-[#C6A15B] shrink-0" />
              <span className="truncate">{formatArea(property.areaValue, property.areaUnit)}</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => onSelect(property.id)}
              className="px-3 py-2.5 text-xs font-semibold bg-[#641E2B] text-white hover:bg-[#8B2635] transition-colors rounded-sm text-center whitespace-nowrap"
            >
              View Details
            </button>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-2.5 text-xs font-semibold border border-[#C6A15B] text-[#292929] hover:bg-[#F5EFE7] transition-colors rounded-sm inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
            >
              <MessageCircle className="w-3.5 h-3.5 text-[#641E2B]" />
              WhatsApp
            </a>
          </div>
        </div>
      </div>
    </article>
  );
}
