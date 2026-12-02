import { MessageCircle, RotateCcw, Search, SlidersHorizontal, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { PropertyCard } from '../components/PropertyCard.tsx';
import { useSeo } from '../hooks/useSeo.ts';
import {
  CategoryGroup,
  FurnishedStatus,
  ListingPurpose,
  Property,
  PropertyFilterState,
  PropertyType,
  SiteContent,
} from '../types.ts';
import {
  ALL_PROPERTY_TYPES,
  buildWhatsAppUrl,
  KARACHI_LOCATIONS,
} from '../utils/format.ts';

interface PropertiesPageProps {
  siteContent: SiteContent;
  initialPurpose?: '' | ListingPurpose;
  queryString: string;
  onNavigate: (path: string) => void;
}

const DEFAULT_FILTERS: PropertyFilterState = {
  purpose: '',
  categoryGroup: '',
  propertyType: '',
  location: '',
  minPrice: '',
  maxPrice: '',
  bedrooms: '',
  bathrooms: '',
  minAreaSqft: '',
  maxAreaSqft: '',
  furnishedStatus: '',
  search: '',
  sort: 'latest',
};

export function PropertiesPage({
  siteContent,
  initialPurpose = '',
  queryString,
  onNavigate,
}: PropertiesPageProps) {
  const [filters, setFilters] = useState<PropertyFilterState>(() => {
    const params = new URLSearchParams(queryString);
    return {
      ...DEFAULT_FILTERS,
      purpose: (params.get('purpose') as '' | ListingPurpose) || initialPurpose,
      categoryGroup: (params.get('categoryGroup') as '' | CategoryGroup) || '',
      propertyType: (params.get('propertyType') as '' | PropertyType) || '',
      location: params.get('location') || '',
      minPrice: params.get('minPrice') || '',
      maxPrice: params.get('maxPrice') || '',
      bedrooms: params.get('bedrooms') || '',
      bathrooms: params.get('bathrooms') || '',
      minAreaSqft: params.get('minAreaSqft') || '',
      maxAreaSqft: params.get('maxAreaSqft') || '',
      furnishedStatus: (params.get('furnishedStatus') as '' | FurnishedStatus) || '',
      search: params.get('search') || '',
      sort: (params.get('sort') as PropertyFilterState['sort']) || 'latest',
    };
  });

  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const pageTitle =
    initialPurpose === 'For Sale'
      ? 'Properties for Sale in Karachi | MOHSIN ESTATE'
      : initialPurpose === 'For Rent'
        ? 'Properties for Rent in Karachi | MOHSIN ESTATE'
        : 'Properties in Karachi | MOHSIN ESTATE';

  useSeo({
    title: pageTitle,
    description:
      'Search and filter houses, apartments, residential plots, offices, shops, and commercial properties in Karachi with MOHSIN ESTATE.',
    path:
      initialPurpose === 'For Sale'
        ? '/buy'
        : initialPurpose === 'For Rent'
          ? '/rent'
          : '/properties',
  });

  // Sync if initialPurpose changes via route navigation (e.g. /buy -> /rent)
  useEffect(() => {
    const params = new URLSearchParams(queryString);
    setFilters((prev) => ({
      ...prev,
      purpose: (params.get('purpose') as '' | ListingPurpose) || initialPurpose,
      categoryGroup: (params.get('categoryGroup') as '' | CategoryGroup) || '',
      propertyType: (params.get('propertyType') as '' | PropertyType) || '',
      location: params.get('location') || '',
      minPrice: params.get('minPrice') || '',
      maxPrice: params.get('maxPrice') || '',
      bedrooms: params.get('bedrooms') || '',
    }));
  }, [initialPurpose, queryString]);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError('');

    const params = new URLSearchParams();
    if (filters.purpose) params.set('purpose', filters.purpose);
    if (filters.categoryGroup) params.set('categoryGroup', filters.categoryGroup);
    if (filters.propertyType) params.set('propertyType', filters.propertyType);
    if (filters.location) params.set('location', filters.location);
    if (filters.minPrice) params.set('minPrice', filters.minPrice);
    if (filters.maxPrice) params.set('maxPrice', filters.maxPrice);
    if (filters.bedrooms) params.set('bedrooms', filters.bedrooms);
    if (filters.bathrooms) params.set('bathrooms', filters.bathrooms);
    if (filters.minAreaSqft) params.set('minAreaSqft', filters.minAreaSqft);
    if (filters.maxAreaSqft) params.set('maxAreaSqft', filters.maxAreaSqft);
    if (filters.furnishedStatus) params.set('furnishedStatus', filters.furnishedStatus);
    if (filters.search) params.set('search', filters.search);
    if (filters.sort) params.set('sort', filters.sort);

    fetch(`/api/properties?${params.toString()}`, { signal: controller.signal })
      .then(async (r) => {
        if (!r.ok) throw new Error('Unable to load properties.');
        return r.json();
      })
      .then((data) => {
        setProperties(data.properties || []);
      })
      .catch((err) => {
        if (err.name !== 'AbortError') {
          setError('Unable to fetch property listings right now.');
        }
      })
      .finally(() => setLoading(false));

    return () => controller.abort();
  }, [filters]);

  const clearFilters = () => {
    setFilters({ ...DEFAULT_FILTERS, purpose: initialPurpose });
  };

  const updateFilter = <K extends keyof PropertyFilterState>(
    key: K,
    value: PropertyFilterState[K]
  ) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const filterForm = (
    <div className="space-y-5">
      <div className="flex items-center justify-between pb-3 border-b border-[#292929]/10">
        <h2 className="font-serif text-lg font-semibold text-[#641E2B]">Refine Search</h2>
        <button
          type="button"
          onClick={clearFilters}
          className="text-xs font-medium text-[#8B2635] hover:underline inline-flex items-center gap-1"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Clear Filters
        </button>
      </div>

      <div>
        <label className="block text-xs font-medium text-[#77716D] mb-1.5">Keyword / Ref ID</label>
        <div className="relative">
          <Search className="w-4 h-4 text-[#77716D] absolute left-3 top-3" />
          <input
            type="text"
            placeholder="Title, area, or ME-..."
            value={filters.search}
            onChange={(e) => updateFilter('search', e.target.value)}
            className="w-full h-10 pl-9 pr-3 text-sm bg-[#F5EFE7]/45 border border-[#292929]/15 rounded-sm focus:outline-none focus:border-[#641E2B]"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-medium text-[#77716D] mb-1.5">Buy or Rent</label>
        <div className="grid grid-cols-3 gap-1.5">
          {[
            { label: 'All', value: '' },
            { label: 'Buy', value: 'For Sale' },
            { label: 'Rent', value: 'For Rent' },
          ].map((opt) => (
            <button
              key={opt.label}
              type="button"
              onClick={() => updateFilter('purpose', opt.value as '' | ListingPurpose)}
              className={`py-2 text-xs font-semibold rounded-sm border transition-colors ${
                filters.purpose === opt.value
                  ? 'bg-[#641E2B] text-white border-[#641E2B]'
                  : 'bg-white text-[#292929] border-[#292929]/15 hover:border-[#641E2B]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-xs font-medium text-[#77716D] mb-1.5">Sector</label>
        <select
          value={filters.categoryGroup}
          onChange={(e) => updateFilter('categoryGroup', e.target.value as '' | CategoryGroup)}
          className="w-full h-10 px-3 text-sm bg-[#F5EFE7]/45 border border-[#292929]/15 rounded-sm focus:outline-none focus:border-[#641E2B]"
        >
          <option value="">Residential & Commercial</option>
          <option value="Residential">Residential</option>
          <option value="Commercial">Commercial</option>
        </select>
      </div>

      <div>
        <label className="block text-xs font-medium text-[#77716D] mb-1.5">
          Karachi Location
        </label>
        <select
          value={filters.location}
          onChange={(e) => updateFilter('location', e.target.value)}
          className="w-full h-10 px-3 text-sm bg-[#F5EFE7]/45 border border-[#292929]/15 rounded-sm focus:outline-none focus:border-[#641E2B]"
        >
          <option value="">All Neighbourhoods</option>
          {KARACHI_LOCATIONS.map((loc) => (
            <option key={loc} value={loc}>
              {loc}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-xs font-medium text-[#77716D] mb-1.5">Property Type</label>
        <select
          value={filters.propertyType}
          onChange={(e) => updateFilter('propertyType', e.target.value as '' | PropertyType)}
          className="w-full h-10 px-3 text-sm bg-[#F5EFE7]/45 border border-[#292929]/15 rounded-sm focus:outline-none focus:border-[#641E2B]"
        >
          <option value="">All Property Types</option>
          {ALL_PROPERTY_TYPES.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        <div>
          <label className="block text-xs font-medium text-[#77716D] mb-1.5">Min Budget</label>
          <input
            type="number"
            min="0"
            placeholder="PKR"
            value={filters.minPrice}
            onChange={(e) => updateFilter('minPrice', e.target.value)}
            className="w-full h-10 px-2.5 text-xs bg-[#F5EFE7]/45 border border-[#292929]/15 rounded-sm tabular-nums"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[#77716D] mb-1.5">Max Budget</label>
          <input
            type="number"
            min="0"
            placeholder="PKR"
            value={filters.maxPrice}
            onChange={(e) => updateFilter('maxPrice', e.target.value)}
            className="w-full h-10 px-2.5 text-xs bg-[#F5EFE7]/45 border border-[#292929]/15 rounded-sm tabular-nums"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        <div>
          <label className="block text-xs font-medium text-[#77716D] mb-1.5">Bedrooms</label>
          <select
            value={filters.bedrooms}
            onChange={(e) => updateFilter('bedrooms', e.target.value)}
            className="w-full h-10 px-2.5 text-xs bg-[#F5EFE7]/45 border border-[#292929]/15 rounded-sm"
          >
            <option value="">Any</option>
            <option value="1">1+</option>
            <option value="2">2+</option>
            <option value="3">3+</option>
            <option value="4">4+</option>
            <option value="5">5+</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-[#77716D] mb-1.5">Bathrooms</label>
          <select
            value={filters.bathrooms}
            onChange={(e) => updateFilter('bathrooms', e.target.value)}
            className="w-full h-10 px-2.5 text-xs bg-[#F5EFE7]/45 border border-[#292929]/15 rounded-sm"
          >
            <option value="">Any</option>
            <option value="1">1+</option>
            <option value="2">2+</option>
            <option value="3">3+</option>
            <option value="4">4+</option>
            <option value="5">5+</option>
          </select>
        </div>
      </div>

      <div>
        <label className="block text-xs font-medium text-[#77716D] mb-1.5">
          Minimum Property Size
        </label>
        <select
          value={filters.minAreaSqft}
          onChange={(e) => updateFilter('minAreaSqft', e.target.value)}
          className="w-full h-10 px-3 text-sm bg-[#F5EFE7]/45 border border-[#292929]/15 rounded-sm"
        >
          <option value="">Any Size</option>
          <option value="1080">120+ Sq. Yards (1,080+ Sq. Ft.)</option>
          <option value="2250">250+ Sq. Yards (2,250+ Sq. Ft.)</option>
          <option value="3600">400+ Sq. Yards (3,600+ Sq. Ft.)</option>
          <option value="4500">500+ Sq. Yards (4,500+ Sq. Ft.)</option>
          <option value="9000">1,000+ Sq. Yards (9,000+ Sq. Ft.)</option>
        </select>
      </div>

      <div>
        <label className="block text-xs font-medium text-[#77716D] mb-1.5">Furnishing</label>
        <select
          value={filters.furnishedStatus}
          onChange={(e) => updateFilter('furnishedStatus', e.target.value as '' | FurnishedStatus)}
          className="w-full h-10 px-3 text-sm bg-[#F5EFE7]/45 border border-[#292929]/15 rounded-sm"
        >
          <option value="">Any</option>
          <option value="Furnished">Furnished</option>
          <option value="Semi-Furnished">Semi-Furnished</option>
          <option value="Unfurnished">Unfurnished</option>
        </select>
      </div>
    </div>
  );

  return (
    <div>
      {/* Page Banner */}
      <section className="bg-[#641E2B] text-white py-12 lg:py-16 border-b border-[#C6A15B]/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold tracking-[0.16em] uppercase text-[#D9B66F]">
            MOHSIN ESTATE Portfolio
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold mt-2">
            {initialPurpose === 'For Sale'
              ? 'Properties for Sale in Karachi'
              : initialPurpose === 'For Rent'
                ? 'Properties for Rent in Karachi'
                : 'Explore Karachi Properties'}
          </h1>
          <p className="text-sm sm:text-base text-[#F5EFE7]/85 mt-3 max-w-2xl">
            Filter residential homes, apartments, plots, and commercial spaces by location,
            budget, specifications, and size.
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
        {/* Top Result Summary & Sort Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 mb-8 border-b border-[#292929]/10">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(true)}
              className="lg:hidden inline-flex items-center gap-2 px-4 py-2.5 bg-white border border-[#292929]/20 rounded-sm text-xs font-semibold"
            >
              <SlidersHorizontal className="w-4 h-4 text-[#641E2B]" />
              Filters
            </button>
            <p className="text-sm text-[#77716D] tabular-nums">
              {loading
                ? 'Updating listings...'
                : `${properties.length} ${properties.length === 1 ? 'property' : 'properties'} found`}
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <label htmlFor="sort-select" className="text-xs font-medium text-[#77716D]">
              Sort by:
            </label>
            <select
              id="sort-select"
              value={filters.sort}
              onChange={(e) =>
                updateFilter('sort', e.target.value as PropertyFilterState['sort'])
              }
              className="h-10 px-3 text-sm bg-white border border-[#292929]/15 rounded-sm focus:outline-none focus:border-[#641E2B]"
            >
              <option value="latest">Latest Listings</option>
              <option value="price_asc">Lowest Price</option>
              <option value="price_desc">Highest Price</option>
              <option value="area_desc">Largest Area</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Desktop Sidebar Filters */}
          <aside className="hidden lg:block lg:col-span-3 bg-white border border-[#292929]/10 rounded-sm p-6 sticky top-24">
            {filterForm}
          </aside>

          {/* Property Grid */}
          <div className="lg:col-span-9">
            {error && (
              <div className="bg-white border border-[#8B2635]/40 text-[#8B2635] p-6 rounded-sm text-sm mb-6">
                {error}
              </div>
            )}

            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {[1, 2, 3, 4].map((n) => (
                  <div
                    key={n}
                    className="bg-white border border-[#292929]/10 rounded-sm overflow-hidden animate-pulse"
                  >
                    <div className="aspect-[4/3] bg-[#292929]/10" />
                    <div className="p-5 space-y-3">
                      <div className="h-3 w-1/2 bg-[#292929]/10" />
                      <div className="h-5 w-4/5 bg-[#292929]/10" />
                      <div className="h-9 w-full bg-[#292929]/10 mt-4" />
                    </div>
                  </div>
                ))}
              </div>
            ) : properties.length === 0 ? (
              <div className="bg-white border border-[#C6A15B]/45 rounded-sm p-10 sm:p-14 text-center space-y-4">
                <h3 className="font-serif text-2xl font-bold text-[#292929]">
                  No Matching Properties Found
                </h3>
                <p className="text-sm text-[#77716D] max-w-md mx-auto leading-relaxed">
                  No current listings match all of your selected filters. Try widening your budget
                  or clearing filters, or message our team directly on WhatsApp with your
                  requirements.
                </p>
                <div className="pt-2 flex flex-wrap justify-center gap-3">
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="px-5 py-2.5 bg-[#641E2B] text-white hover:bg-[#8B2635] text-xs font-semibold rounded-sm transition-colors"
                  >
                    Clear All Filters
                  </button>
                  <a
                    href={buildWhatsAppUrl(
                      siteContent.whatsappNumber,
                      'Hello MOHSIN ESTATE, I am looking for a specific property in Karachi. Please assist me.'
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-5 py-2.5 border border-[#C6A15B] text-[#292929] hover:bg-[#F5EFE7] text-xs font-semibold rounded-sm inline-flex items-center gap-1.5"
                  >
                    <MessageCircle className="w-4 h-4 text-[#641E2B]" />
                    Request via WhatsApp
                  </a>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {properties.map((p) => (
                  <PropertyCard
                    key={p.id}
                    property={p}
                    whatsappNumber={siteContent.whatsappNumber}
                    onSelect={(id) => onNavigate(`/properties/${id}`)}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <div className="relative bg-white w-full max-w-sm h-full overflow-y-auto p-6 z-10 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <span className="font-serif text-lg font-bold text-[#641E2B]">Filters</span>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="Close filters"
                className="p-2 text-[#292929]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {filterForm}
            <div className="pt-6">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="w-full py-3 bg-[#641E2B] text-white text-sm font-semibold rounded-sm"
              >
                Apply Filters ({properties.length})
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
