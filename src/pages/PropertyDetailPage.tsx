import {
  ArrowLeft,
  Bath,
  BedDouble,
  Car,
  Check,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Layers,
  MapPin,
  Maximize2,
  MessageCircle,
  Phone,
} from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';
import { PropertyCard } from '../components/PropertyCard.tsx';
import { ResilientImage } from '../components/ResilientImage.tsx';
import { useSeo } from '../hooks/useSeo.ts';
import { Property, SiteContent } from '../types.ts';
import {
  buildPropertyWhatsAppUrl,
  buildTelHref,
  formatArea,
  formatPKR,
} from '../utils/format.ts';

interface PropertyDetailPageProps {
  propertyId: number;
  siteContent: SiteContent;
  onNavigate: (path: string) => void;
}

export function PropertyDetailPage({
  propertyId,
  siteContent,
  onNavigate,
}: PropertyDetailPageProps) {
  const [property, setProperty] = useState<Property | null>(null);
  const [similarProperties, setSimilarProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeImageIdx, setActiveImageIdx] = useState(0);

  // Enquiry Form
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState(''); // honeypot
  const [submitting, setSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  useSeo({
    title: property
      ? `${property.title} | MOHSIN ESTATE Karachi`
      : 'Property Details | MOHSIN ESTATE',
    description: property
      ? `${property.propertyType} ${property.purpose} in ${property.location}, Karachi — ${formatPKR(property.price, property.purpose)}. Contact MOHSIN ESTATE.`
      : 'View property details, floor specifications, amenities, and direct enquiry options with MOHSIN ESTATE.',
    path: `/properties/${propertyId}`,
    image: property?.images[0],
  });

  useEffect(() => {
    setLoading(true);
    setError('');
    setActiveImageIdx(0);
    setSubmitStatus(null);

    fetch(`/api/properties/${propertyId}`)
      .then(async (res) => {
        if (!res.ok) throw new Error('Property not found');
        return res.json();
      })
      .then((data) => {
        setProperty(data.property);
        setSimilarProperties(data.similarProperties || []);
        setMessage(
          `Hello MOHSIN ESTATE, I am interested in "${data.property.title}" (Ref: ${data.property.refCode}). Please share viewing availability and details.`
        );
      })
      .catch(() => {
        setError('This property listing could not be found or is no longer published.');
      })
      .finally(() => setLoading(false));
  }, [propertyId]);

  const handleEnquirySubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!property) return;
    setSubmitting(true);
    setSubmitStatus(null);

    try {
      const res = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          enquiryType: 'property',
          customerName,
          phone,
          email,
          message,
          website,
          propertyId: property.id,
          propertyRef: property.refCode,
          propertyTitle: property.title,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not submit enquiry.');
      setSubmitStatus({
        type: 'success',
        text: data.message || 'Your enquiry has been sent to MOHSIN ESTATE.',
      });
      setCustomerName('');
      setPhone('');
      setEmail('');
    } catch (err: unknown) {
      setSubmitStatus({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to send enquiry.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 animate-pulse space-y-6">
        <div className="h-6 w-48 bg-[#292929]/10" />
        <div className="aspect-[16/9] max-h-[480px] w-full bg-[#292929]/10" />
      </div>
    );
  }

  if (error || !property) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-20 text-center space-y-5">
        <h1 className="font-serif text-3xl font-bold text-[#641E2B]">Property Not Available</h1>
        <p className="text-sm text-[#77716D]">{error}</p>
        <button
          type="button"
          onClick={() => onNavigate('/properties')}
          className="px-6 py-3 bg-[#641E2B] text-white text-sm font-semibold rounded-sm"
        >
          Back to All Properties
        </button>
      </div>
    );
  }

  const images = property.images.length > 0 ? property.images : [''];
  const mapQuery = encodeURIComponent(`${property.location}, Karachi, Pakistan`);
  const whatsappHref = buildPropertyWhatsAppUrl(
    siteContent.whatsappNumber,
    property.title,
    property.refCode
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
      {/* Breadcrumb */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <button
          type="button"
          onClick={() => onNavigate('/properties')}
          className="inline-flex items-center gap-2 text-xs font-semibold text-[#641E2B] hover:text-[#8B2635]"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Properties
        </button>
        <p className="text-xs text-[#77716D] tabular-nums">Reference ID: {property.refCode}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        {/* Left Main Content */}
        <div className="lg:col-span-8 space-y-8">
          {/* Gallery */}
          <div className="bg-white border border-[#292929]/10 rounded-sm overflow-hidden">
            <div className="relative aspect-[16/10] bg-[#292929]/5">
              <ResilientImage
                src={images[activeImageIdx]}
                alt={`${property.title} photo ${activeImageIdx + 1}`}
                fallbackTitle={property.title}
                priority
                className="w-full h-full object-cover"
              />
              {images.length > 1 && (
                <>
                  <button
                    type="button"
                    aria-label="Previous photograph"
                    onClick={() =>
                      setActiveImageIdx((i) => (i - 1 + images.length) % images.length)
                    }
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 bg-[#292929]/70 hover:bg-[#641E2B] text-white flex items-center justify-center rounded-sm transition-colors"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next photograph"
                    onClick={() => setActiveImageIdx((i) => (i + 1) % images.length)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 bg-[#292929]/70 hover:bg-[#641E2B] text-white flex items-center justify-center rounded-sm transition-colors"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}
            </div>

            {images.length > 1 && (
              <div className="p-3 border-t border-[#292929]/10 flex gap-2.5 overflow-x-auto">
                {images.map((imgUrl, idx) => (
                  <button
                    key={`${imgUrl}-${idx}`}
                    type="button"
                    onClick={() => setActiveImageIdx(idx)}
                    className={`w-24 aspect-[4/3] shrink-0 overflow-hidden rounded-sm border-2 transition-colors ${
                      idx === activeImageIdx ? 'border-[#641E2B]' : 'border-transparent opacity-70'
                    }`}
                  >
                    <ResilientImage
                      src={imgUrl}
                      alt={`${property.title} thumbnail ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Primary Header & Price Block */}
          <div className="bg-white border border-[#292929]/10 rounded-sm p-6 sm:p-8 space-y-5">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#77716D]">
              <span className="font-semibold text-[#641E2B]">{property.purpose}</span>
              <span aria-hidden="true">·</span>
              <span>{property.categoryGroup}</span>
              <span aria-hidden="true">·</span>
              <span>{property.propertyType}</span>
              <span aria-hidden="true">·</span>
              <span>{property.availabilityStatus}</span>
              {property.isDemo && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#8B2635] font-semibold">Demonstration Listing</span>
                </>
              )}
            </div>

            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div className="space-y-2">
                <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#292929]">
                  {property.title}
                </h1>
                <p className="text-sm text-[#77716D] inline-flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-[#C6A15B]" />
                  {property.location}, Karachi
                </p>
              </div>
              <div className="sm:text-right shrink-0">
                <p className="text-xs uppercase tracking-wider text-[#77716D]">Asking Price</p>
                <p className="font-serif text-2xl sm:text-3xl font-bold text-[#641E2B] tabular-nums">
                  {formatPKR(property.price, property.purpose)}
                </p>
              </div>
            </div>

            {/* Key Specifications Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-5 border-t border-[#292929]/10">
              <div className="space-y-1">
                <p className="text-xs text-[#77716D] flex items-center gap-1.5">
                  <BedDouble className="w-3.5 h-3.5 text-[#C6A15B]" /> Bedrooms
                </p>
                <p className="text-sm font-semibold tabular-nums">
                  {property.bedrooms > 0 ? property.bedrooms : 'N/A'}
                </p>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-[#77716D] flex items-center gap-1.5">
                  <Bath className="w-3.5 h-3.5 text-[#C6A15B]" /> Bathrooms
                </p>
                <p className="text-sm font-semibold tabular-nums">
                  {property.bathrooms > 0 ? property.bathrooms : 'N/A'}
                </p>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-[#77716D] flex items-center gap-1.5">
                  <Maximize2 className="w-3.5 h-3.5 text-[#C6A15B]" /> Covered Area
                </p>
                <p className="text-sm font-semibold tabular-nums">
                  {formatArea(property.areaValue, property.areaUnit)}
                </p>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-[#77716D] flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 text-[#C6A15B]" /> Furnishing
                </p>
                <p className="text-sm font-semibold">{property.furnishedStatus}</p>
              </div>
            </div>

            {/* Additional Specs */}
            {(property.plotSize || property.floorInfo || property.parkingInfo) && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-[#292929]/10 text-sm">
                {property.plotSize && (
                  <div>
                    <p className="text-xs text-[#77716D]">Plot Size</p>
                    <p className="font-medium mt-0.5">{property.plotSize}</p>
                  </div>
                )}
                {property.floorInfo && (
                  <div>
                    <p className="text-xs text-[#77716D]">Floor Information</p>
                    <p className="font-medium mt-0.5">{property.floorInfo}</p>
                  </div>
                )}
                {property.parkingInfo && (
                  <div>
                    <p className="text-xs text-[#77716D] flex items-center gap-1">
                      <Car className="w-3.5 h-3.5 text-[#C6A15B]" /> Parking
                    </p>
                    <p className="font-medium mt-0.5">{property.parkingInfo}</p>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Description & Amenities */}
          <div className="bg-white border border-[#292929]/10 rounded-sm p-6 sm:p-8 space-y-6">
            <div>
              <h2 className="font-serif text-xl font-bold text-[#641E2B] mb-3">
                Property Overview
              </h2>
              <p className="text-sm sm:text-base text-[#292929]/85 leading-relaxed whitespace-pre-line">
                {property.description}
              </p>
            </div>

            {property.amenities.length > 0 && (
              <div className="pt-6 border-t border-[#292929]/10">
                <h2 className="font-serif text-xl font-bold text-[#641E2B] mb-4">
                  Available Amenities
                </h2>
                <ul className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                  {property.amenities.map((amenity) => (
                    <li key={amenity} className="flex items-center gap-2 text-sm text-[#292929]">
                      <Check className="w-4 h-4 text-[#C6A15B] shrink-0" />
                      <span>{amenity}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Location Map */}
          <div className="bg-white border border-[#292929]/10 rounded-sm p-6 sm:p-8 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 className="font-serif text-xl font-bold text-[#641E2B]">Location Map</h2>
                <p className="text-xs text-[#77716D] mt-0.5">{property.location}, Karachi</p>
              </div>
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${mapQuery}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-semibold text-[#641E2B] hover:underline inline-flex items-center gap-1"
              >
                Open in Google Maps
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
            <div className="aspect-[16/9] w-full border border-[#292929]/15 rounded-sm overflow-hidden bg-[#F5EFE7]">
              <iframe
                title={`Map of ${property.location}, Karachi`}
                src={`https://maps.google.com/maps?q=${mapQuery}&t=&z=14&ie=UTF8&iwloc=&output=embed`}
                className="w-full h-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>
        </div>

        {/* Right Sticky Enquiry Panel */}
        <aside className="lg:col-span-4 bg-white border border-[#C6A15B]/55 rounded-sm p-6 sm:p-7 sticky top-24 space-y-6">
          <div className="pb-4 border-b border-[#292929]/10">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#8B2635]">
              Direct Advisory
            </p>
            <h2 className="font-serif text-xl font-bold text-[#292929] mt-1">
              Enquire About This Property
            </h2>
            <p className="text-xs text-[#77716D] mt-1 tabular-nums">Ref: {property.refCode}</p>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="py-3 px-3 bg-[#C6A15B] hover:bg-[#D9B66F] text-[#292929] text-xs font-semibold rounded-sm inline-flex items-center justify-center gap-1.5 transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              WhatsApp
            </a>
            <a
              href={buildTelHref(siteContent.businessPhone)}
              className="py-3 px-3 bg-[#641E2B] hover:bg-[#8B2635] text-white text-xs font-semibold rounded-sm inline-flex items-center justify-center gap-1.5 transition-colors"
            >
              <Phone className="w-4 h-4 text-[#D9B66F]" />
              Call Now
            </a>
          </div>

          <form onSubmit={handleEnquirySubmit} className="space-y-4">
            {/* Honeypot */}
            <input
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              className="hidden"
              aria-hidden="true"
            />
            <div>
              <label className="block text-xs font-medium text-[#77716D] mb-1">
                Full Name *
              </label>
              <input
                type="text"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Your full name"
                className="w-full h-10 px-3 text-sm bg-[#F5EFE7]/45 border border-[#292929]/15 rounded-sm focus:outline-none focus:border-[#641E2B]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#77716D] mb-1">
                Phone / WhatsApp Number *
              </label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+92 3XX XXXXXXX"
                className="w-full h-10 px-3 text-sm bg-[#F5EFE7]/45 border border-[#292929]/15 rounded-sm focus:outline-none focus:border-[#641E2B] tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#77716D] mb-1">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full h-10 px-3 text-sm bg-[#F5EFE7]/45 border border-[#292929]/15 rounded-sm focus:outline-none focus:border-[#641E2B]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#77716D] mb-1">Message *</label>
              <textarea
                rows={4}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full p-3 text-sm bg-[#F5EFE7]/45 border border-[#292929]/15 rounded-sm focus:outline-none focus:border-[#641E2B]"
              />
            </div>

            {submitStatus && (
              <div
                className={`p-3 rounded-sm text-xs ${
                  submitStatus.type === 'success'
                    ? 'bg-emerald-50 border border-emerald-200 text-emerald-900'
                    : 'bg-red-50 border border-red-200 text-red-900'
                }`}
              >
                {submitStatus.text}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 bg-[#641E2B] hover:bg-[#8B2635] disabled:opacity-60 text-white text-sm font-semibold rounded-sm transition-colors"
            >
              {submitting ? 'Sending Enquiry...' : 'Submit Enquiry'}
            </button>
          </form>
        </aside>
      </div>

      {/* Similar Properties */}
      {similarProperties.length > 0 && (
        <section className="mt-16 pt-12 border-t border-[#C6A15B]/35">
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#292929] mb-8">
            Similar Properties
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
            {similarProperties.map((sim) => (
              <PropertyCard
                key={sim.id}
                property={sim}
                whatsappNumber={siteContent.whatsappNumber}
                onSelect={(id) => onNavigate(`/properties/${id}`)}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
