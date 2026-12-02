import {
  ArrowRight,
  BadgeDollarSign,
  Building2,
  ChevronLeft,
  ChevronRight,
  Compass,
  Home,
  KeyRound,
  Landmark,
  Megaphone,
  MessageCircle,
  Search,
  TrendingUp,
} from 'lucide-react';
import { FormEvent, useState } from 'react';
import { PropertyCard } from '../components/PropertyCard.tsx';
import { ResilientImage } from '../components/ResilientImage.tsx';
import { useSeo } from '../hooks/useSeo.ts';
import { Property, ServiceItem, SiteContent, TestimonialItem } from '../types.ts';
import {
  ALL_PROPERTY_TYPES,
  buildWhatsAppUrl,
  COMMERCIAL_TYPES,
  KARACHI_LOCATIONS,
  RESIDENTIAL_TYPES,
} from '../utils/format.ts';

interface HomePageProps {
  siteContent: SiteContent;
  featuredProperties: Property[];
  latestProperties: Property[];
  residentialProperties: Property[];
  commercialProperties: Property[];
  services: ServiceItem[];
  testimonials: TestimonialItem[];
  onNavigate: (path: string) => void;
}

const SERVICE_ICONS: Record<string, typeof Home> = {
  Home,
  BadgeDollarSign,
  KeyRound,
  Building2,
  Landmark,
  TrendingUp,
  Megaphone,
  Compass,
};

export function HomePage({
  siteContent,
  featuredProperties,
  latestProperties,
  residentialProperties,
  commercialProperties,
  services,
  testimonials,
  onNavigate,
}: HomePageProps) {
  useSeo({
    title: 'MOHSIN ESTATE — A Legacy of Luxury | Real Estate Agency in Karachi',
    description:
      'Discover exceptional residential and commercial properties in Karachi with MOHSIN ESTATE. Buy, sell, rent, and invest with trusted real estate advisory.',
    path: '/',
  });

  // Hero search state
  const [purpose, setPurpose] = useState('');
  const [propertyType, setPropertyType] = useState('');
  const [location, setLocation] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [bedrooms, setBedrooms] = useState('');

  // Showcase tab state
  const [activeShowcase, setActiveShowcase] = useState<
    'featured' | 'latest' | 'residential' | 'commercial'
  >('featured');

  // Category tab state
  const [categoryTab, setCategoryTab] = useState<'Residential' | 'Commercial'>('Residential');

  // Testimonial carousel index
  const [testimonialIndex, setTestimonialIndex] = useState(0);

  const handleHeroSearch = (e: FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (purpose) params.set('purpose', purpose);
    if (propertyType) params.set('propertyType', propertyType);
    if (location) params.set('location', location);
    if (minPrice) params.set('minPrice', minPrice);
    if (maxPrice) params.set('maxPrice', maxPrice);
    if (bedrooms) params.set('bedrooms', bedrooms);
    const qs = params.toString();
    onNavigate(qs ? `/properties?${qs}` : '/properties');
  };

  const displayedProperties =
    activeShowcase === 'featured'
      ? featuredProperties
      : activeShowcase === 'latest'
        ? latestProperties
        : activeShowcase === 'residential'
          ? residentialProperties
          : commercialProperties;

  const activeTestimonial = testimonials[testimonialIndex] || testimonials[0];

  return (
    <div>
      {/* 1. HERO SECTION */}
      <section className="relative bg-[#292929] text-white overflow-hidden">
        <div className="relative min-h-[560px] lg:min-h-[640px] flex items-center">
          <img
            src="/src/assets/images/hero_luxury_villa_karachi_1796204486849.jpg"
            alt="Luxury modern Pakistani residence represented by MOHSIN ESTATE in Karachi"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#290B11]/90 via-[#290B11]/70 to-[#290B11]/35" />

          <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28 w-full">
            <div className="max-w-2xl space-y-6">
              <p className="text-xs sm:text-sm font-medium tracking-[0.18em] uppercase text-[#D9B66F]">
                MOHSIN ESTATE · Karachi, Pakistan
              </p>

              <h1 className="font-serif text-4xl sm:text-5xl lg:text-[56px] font-bold leading-[1.12] text-white">
                {siteContent.heroHeadline}
              </h1>

              <p className="text-base sm:text-lg text-[#F5EFE7]/90 leading-relaxed max-w-xl">
                {siteContent.heroSubtext}
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-3.5">
                <button
                  type="button"
                  onClick={() => onNavigate('/properties')}
                  className="px-6 py-3.5 text-sm font-semibold bg-[#C6A15B] text-[#292929] hover:bg-[#D9B66F] transition-colors rounded-sm inline-flex items-center gap-2 whitespace-nowrap"
                >
                  Explore Properties
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('/contact')}
                  className="px-6 py-3.5 text-sm font-semibold border border-[#F5EFE7]/70 text-white hover:bg-white/10 transition-colors rounded-sm whitespace-nowrap"
                >
                  Contact Our Team
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('/sell')}
                  className="px-6 py-3.5 text-sm font-semibold border border-[#C6A15B] text-[#D9B66F] hover:bg-[#C6A15B]/15 transition-colors rounded-sm whitespace-nowrap"
                >
                  List Your Property
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. OVERLAPPING PROPERTY SEARCH PANEL */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-12 lg:-mt-16 relative z-20">
        <form
          onSubmit={handleHeroSearch}
          aria-label="Property Search"
          className="bg-white border border-[#C6A15B]/45 shadow-lg rounded-sm p-5 sm:p-6 lg:p-8"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 mb-5 border-b border-[#292929]/10">
            <h2 className="font-serif text-xl font-semibold text-[#641E2B]">
              Find Your Property in Karachi
            </h2>
            <p className="text-xs text-[#77716D]">
              Search residential and commercial listings across premier Karachi locations
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#77716D] mb-1.5">Purpose</label>
              <select
                value={purpose}
                onChange={(e) => setPurpose(e.target.value)}
                className="w-full h-11 px-3 text-sm bg-[#F5EFE7]/50 border border-[#292929]/15 rounded-sm focus:outline-none focus:border-[#641E2B]"
              >
                <option value="">Buy or Rent</option>
                <option value="For Sale">Buy (For Sale)</option>
                <option value="For Rent">Rent (For Rent)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#77716D] mb-1.5">
                Property Type
              </label>
              <select
                value={propertyType}
                onChange={(e) => setPropertyType(e.target.value)}
                className="w-full h-11 px-3 text-sm bg-[#F5EFE7]/50 border border-[#292929]/15 rounded-sm focus:outline-none focus:border-[#641E2B]"
              >
                <option value="">All Property Types</option>
                {ALL_PROPERTY_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#77716D] mb-1.5">Location</label>
              <select
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full h-11 px-3 text-sm bg-[#F5EFE7]/50 border border-[#292929]/15 rounded-sm focus:outline-none focus:border-[#641E2B]"
              >
                <option value="">All Karachi Locations</option>
                {KARACHI_LOCATIONS.map((loc) => (
                  <option key={loc} value={loc}>
                    {loc}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#77716D] mb-1.5">Bedrooms</label>
              <select
                value={bedrooms}
                onChange={(e) => setBedrooms(e.target.value)}
                className="w-full h-11 px-3 text-sm bg-[#F5EFE7]/50 border border-[#292929]/15 rounded-sm focus:outline-none focus:border-[#641E2B]"
              >
                <option value="">Any Bedrooms</option>
                <option value="1">1+ Bedrooms</option>
                <option value="2">2+ Bedrooms</option>
                <option value="3">3+ Bedrooms</option>
                <option value="4">4+ Bedrooms</option>
                <option value="5">5+ Bedrooms</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#77716D] mb-1.5">
                Minimum Price (PKR)
              </label>
              <input
                type="number"
                min="0"
                step="50000"
                placeholder="e.g. 10000000"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
                className="w-full h-11 px-3 text-sm bg-[#F5EFE7]/50 border border-[#292929]/15 rounded-sm focus:outline-none focus:border-[#641E2B] tabular-nums"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#77716D] mb-1.5">
                Maximum Price (PKR)
              </label>
              <input
                type="number"
                min="0"
                step="50000"
                placeholder="e.g. 150000000"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                className="w-full h-11 px-3 text-sm bg-[#F5EFE7]/50 border border-[#292929]/15 rounded-sm focus:outline-none focus:border-[#641E2B] tabular-nums"
              />
            </div>

            <div className="sm:col-span-2 flex items-end">
              <button
                type="submit"
                className="w-full h-11 px-6 bg-[#641E2B] hover:bg-[#8B2635] text-white text-sm font-semibold rounded-sm transition-colors inline-flex items-center justify-center gap-2"
              >
                <Search className="w-4 h-4 text-[#D9B66F]" />
                Search Properties
              </button>
            </div>
          </div>
        </form>
      </section>

      {/* 3. FEATURED & CURATED PROPERTY SHOWCASE */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#C6A15B]/40">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-semibold tracking-[0.15em] uppercase text-[#8B2635]">
              Curated Portfolio
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#292929]">
              Properties in Karachi
            </h2>
            <p className="text-sm text-[#77716D]">
              Listings labeled &ldquo;Demonstration Listing&rdquo; serve as sample showcase entries
              until MOHSIN ESTATE publishes verified client inventory through the administrator portal.
            </p>
          </div>

          {/* Interactive Showcase Filter Tabs */}
          <div className="flex flex-wrap items-center gap-1.5 bg-white p-1 border border-[#292929]/10 rounded-sm">
            {[
              { id: 'featured', label: 'Featured' },
              { id: 'latest', label: 'Latest Listings' },
              { id: 'residential', label: 'Residential' },
              { id: 'commercial', label: 'Commercial' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() =>
                  setActiveShowcase(
                    tab.id as 'featured' | 'latest' | 'residential' | 'commercial'
                  )
                }
                className={`px-3.5 py-2 text-xs font-semibold rounded-sm transition-colors whitespace-nowrap ${
                  activeShowcase === tab.id
                    ? 'bg-[#641E2B] text-white'
                    : 'text-[#292929] hover:bg-[#F5EFE7]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7 mt-10">
          {displayedProperties.map((property) => (
            <PropertyCard
              key={property.id}
              property={property}
              whatsappNumber={siteContent.whatsappNumber}
              onSelect={(id) => onNavigate(`/properties/${id}`)}
            />
          ))}
        </div>

        <div className="mt-10 text-center">
          <button
            type="button"
            onClick={() => onNavigate('/properties')}
            className="px-7 py-3.5 text-sm font-semibold bg-[#641E2B] text-white hover:bg-[#8B2635] transition-colors rounded-sm inline-flex items-center gap-2"
          >
            View All Properties
            <ArrowRight className="w-4 h-4 text-[#D9B66F]" />
          </button>
        </div>
      </section>

      {/* 4. PROPERTY CATEGORIES (RESIDENTIAL & COMMERCIAL + BUY / RENT) */}
      <section className="bg-white border-y border-[#C6A15B]/30 py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div className="space-y-2 max-w-xl">
              <p className="text-xs font-semibold tracking-[0.15em] uppercase text-[#8B2635]">
                Explore by Sector
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#292929]">
                Property Categories
              </h2>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setCategoryTab('Residential')}
                className={`px-4 py-2 text-xs font-semibold rounded-sm border transition-colors ${
                  categoryTab === 'Residential'
                    ? 'bg-[#641E2B] text-white border-[#641E2B]'
                    : 'bg-white text-[#292929] border-[#292929]/20 hover:border-[#641E2B]'
                }`}
              >
                Residential
              </button>
              <button
                type="button"
                onClick={() => setCategoryTab('Commercial')}
                className={`px-4 py-2 text-xs font-semibold rounded-sm border transition-colors ${
                  categoryTab === 'Commercial'
                    ? 'bg-[#641E2B] text-white border-[#641E2B]'
                    : 'bg-white text-[#292929] border-[#292929]/20 hover:border-[#641E2B]'
                }`}
              >
                Commercial
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {(categoryTab === 'Residential' ? RESIDENTIAL_TYPES : COMMERCIAL_TYPES).map(
              (typeName, idx) => {
                const imgSrc =
                  categoryTab === 'Residential'
                    ? idx % 3 === 0
                      ? '/src/assets/images/property_modern_bungalow_1796204487616.jpg'
                      : idx % 3 === 1
                        ? '/src/assets/images/property_luxury_apartment_1796204488521.jpg'
                        : '/src/assets/images/property_residential_plot_1796204487453.jpg'
                    : '/src/assets/images/property_commercial_tower_1796204487777.jpg';

                return (
                  <button
                    key={typeName}
                    type="button"
                    onClick={() =>
                      onNavigate(`/properties?propertyType=${encodeURIComponent(typeName)}`)
                    }
                    className="group relative aspect-[4/3] sm:aspect-[3/4] overflow-hidden rounded-sm border border-[#292929]/15 text-left"
                  >
                    <ResilientImage
                      src={imgSrc}
                      alt={`${typeName} properties in Karachi`}
                      fallbackTitle={typeName}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#290B11]/90 via-[#290B11]/30 to-transparent" />
                    <div className="absolute bottom-4 left-4 right-4 text-white">
                      <p className="text-[11px] uppercase tracking-wider text-[#D9B66F] font-medium">
                        {categoryTab}
                      </p>
                      <h3 className="font-serif text-lg font-semibold mt-0.5">{typeName}</h3>
                    </div>
                  </button>
                );
              }
            )}
          </div>

          {/* Dedicated Buy & Rent Quick Access Split */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-10">
            <div className="bg-[#F5EFE7] border border-[#C6A15B]/40 p-7 rounded-sm flex flex-col justify-between gap-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#8B2635]">
                  Acquisition
                </p>
                <h3 className="font-serif text-2xl font-bold text-[#292929] mt-1">
                  Buy Property in Karachi
                </h3>
                <p className="text-sm text-[#77716D] mt-2 leading-relaxed">
                  Explore residential homes, villas, apartments, plots, and commercial assets
                  available for purchase.
                </p>
              </div>
              <div>
                <button
                  type="button"
                  onClick={() => onNavigate('/buy')}
                  className="px-5 py-2.5 bg-[#641E2B] text-white hover:bg-[#8B2635] text-xs font-semibold rounded-sm transition-colors inline-flex items-center gap-2"
                >
                  Browse Properties for Sale
                  <ArrowRight className="w-3.5 h-3.5 text-[#D9B66F]" />
                </button>
              </div>
            </div>

            <div className="bg-[#F5EFE7] border border-[#C6A15B]/40 p-7 rounded-sm flex flex-col justify-between gap-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#8B2635]">
                  Leasing
                </p>
                <h3 className="font-serif text-2xl font-bold text-[#292929] mt-1">
                  Rent Property in Karachi
                </h3>
                <p className="text-sm text-[#77716D] mt-2 leading-relaxed">
                  Discover family residences, furnished flats, corporate offices, and retail units
                  available for lease.
                </p>
              </div>
              <div>
                <button
                  type="button"
                  onClick={() => onNavigate('/rent')}
                  className="px-5 py-2.5 bg-[#641E2B] text-white hover:bg-[#8B2635] text-xs font-semibold rounded-sm transition-colors inline-flex items-center gap-2"
                >
                  Browse Properties for Rent
                  <ArrowRight className="w-3.5 h-3.5 text-[#D9B66F]" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. ABOUT PREVIEW */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 relative min-h-[340px] rounded-sm overflow-hidden border border-[#C6A15B]/40">
            <ResilientImage
              src="/src/assets/images/about_architectural_studio_1796204488599.jpg"
              alt="MOHSIN ESTATE Private Real Estate Consultation Lounge in Karachi"
              fallbackTitle="MOHSIN ESTATE"
              className="w-full h-full object-cover"
            />
          </div>

          <div className="lg:col-span-6 flex flex-col justify-center space-y-5">
            <p className="text-xs font-semibold tracking-[0.15em] uppercase text-[#8B2635]">
              About MOHSIN ESTATE
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#292929]">
              {siteContent.aboutHeadline}
            </h2>
            <div className="w-16 h-0.5 bg-[#C6A15B]" />
            <p className="text-sm sm:text-base text-[#292929]/85 leading-relaxed">
              {siteContent.aboutIntro}
            </p>
            <p className="text-sm text-[#77716D] leading-relaxed">{siteContent.aboutMission}</p>
            <div className="pt-2 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onNavigate('/about')}
                className="px-6 py-3 bg-[#641E2B] text-white hover:bg-[#8B2635] text-sm font-semibold rounded-sm transition-colors"
              >
                About Us
              </button>
              <a
                href={buildWhatsAppUrl(siteContent.whatsappNumber)}
                target="_blank"
                rel="noopener noreferrer"
                className="px-6 py-3 border border-[#C6A15B] text-[#292929] hover:bg-white text-sm font-semibold rounded-sm transition-colors inline-flex items-center gap-2"
              >
                <MessageCircle className="w-4 h-4 text-[#641E2B]" />
                WhatsApp Consultation
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 6. OUR SERVICES */}
      <section className="bg-white border-y border-[#C6A15B]/30 py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-semibold tracking-[0.15em] uppercase text-[#8B2635]">
                Advisory & Representation
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#292929] mt-1">
                Our Services
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/services')}
              className="text-sm font-semibold text-[#641E2B] hover:text-[#8B2635] inline-flex items-center gap-1.5"
            >
              View All Services
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {services.map((service) => {
              const IconComponent = SERVICE_ICONS[service.iconName] || Compass;
              const waLink = buildWhatsAppUrl(
                siteContent.whatsappNumber,
                `Hello MOHSIN ESTATE, I would like information regarding ${service.title}.`
              );
              return (
                <div
                  key={service.id}
                  className="bg-[#F5EFE7]/60 border border-[#292929]/10 hover:border-[#C6A15B] transition-colors p-6 rounded-sm flex flex-col justify-between gap-5"
                >
                  <div className="space-y-3">
                    <div className="w-10 h-10 bg-[#641E2B] text-[#D9B66F] flex items-center justify-center rounded-sm">
                      <IconComponent className="w-5 h-5" />
                    </div>
                    <h3 className="font-serif text-lg font-semibold text-[#292929]">
                      {service.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#77716D] leading-relaxed">
                      {service.description}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-[#292929]/10 flex items-center justify-between gap-2 text-xs font-semibold">
                    <button
                      type="button"
                      onClick={() => onNavigate('/services')}
                      className="text-[#641E2B] hover:text-[#8B2635]"
                    >
                      Learn More
                    </button>
                    <a
                      href={waLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#292929] hover:text-[#641E2B] inline-flex items-center gap-1"
                    >
                      <MessageCircle className="w-3.5 h-3.5 text-[#C6A15B]" />
                      WhatsApp
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 7. TESTIMONIALS (STRICTLY MARKED PLACEHOLDER UNTIL GENUINE FEEDBACK SUPPLIED) */}
      {testimonials.length > 0 && activeTestimonial && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
          <div className="bg-[#641E2B] text-[#F5EFE7] border border-[#C6A15B]/50 rounded-sm p-8 sm:p-12">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-[#C6A15B]/30">
              <div>
                <p className="text-xs font-semibold tracking-[0.15em] uppercase text-[#D9B66F]">
                  Client Perspectives
                </p>
                <h2 className="font-serif text-2xl sm:text-3xl font-bold text-white mt-1">
                  Client Testimonials
                </h2>
              </div>
              {testimonials.length > 1 && (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    aria-label="Previous testimonial"
                    onClick={() =>
                      setTestimonialIndex((i) => (i - 1 + testimonials.length) % testimonials.length)
                    }
                    className="w-10 h-10 border border-[#C6A15B]/50 hover:bg-[#8B2635] flex items-center justify-center rounded-sm transition-colors"
                  >
                    <ChevronLeft className="w-4 h-4 text-[#D9B66F]" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next testimonial"
                    onClick={() => setTestimonialIndex((i) => (i + 1) % testimonials.length)}
                    className="w-10 h-10 border border-[#C6A15B]/50 hover:bg-[#8B2635] flex items-center justify-center rounded-sm transition-colors"
                  >
                    <ChevronRight className="w-4 h-4 text-[#D9B66F]" />
                  </button>
                </div>
              )}
            </div>

            <div className="pt-8 space-y-5 max-w-3xl">
              {activeTestimonial.isPlaceholder && (
                <p className="text-xs font-medium text-[#D9B66F] tracking-wide">
                  Placeholder Content — Awaiting Verified Client Feedback
                </p>
              )}
              <blockquote className="font-serif text-xl sm:text-2xl leading-relaxed text-white">
                &ldquo;{activeTestimonial.quote}&rdquo;
              </blockquote>
              <div className="text-sm text-[#F5EFE7]/85">
                <span className="font-semibold text-[#D9B66F]">
                  {activeTestimonial.authorLabel}
                </span>
                <span aria-hidden="true" className="mx-2">
                  ·
                </span>
                <span>{activeTestimonial.contextLabel}</span>
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
