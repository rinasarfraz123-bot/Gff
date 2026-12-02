import {
  Building2,
  Edit3,
  Eye,
  EyeOff,
  FileText,
  ImagePlus,
  LayoutDashboard,
  Lock,
  LogOut,
  Mail,
  Plus,
  Shield,
  Star,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { ChangeEvent, FormEvent, useCallback, useEffect, useState } from 'react';
import { useSeo } from '../hooks/useSeo.ts';
import {
  AdminUser,
  AreaUnit,
  AvailabilityStatus,
  Enquiry,
  EnquiryStatus,
  FurnishedStatus,
  ListingPurpose,
  Property,
  PropertyType,
  ServiceItem,
  SiteContent,
  TestimonialItem,
} from '../types.ts';
import { ALL_PROPERTY_TYPES, formatArea, formatPKR, KARACHI_LOCATIONS } from '../utils/format.ts';

interface AdminPageProps {
  onRefreshPublicData: () => Promise<void>;
  onNavigate: (path: string) => void;
}

type AdminTab = 'overview' | 'properties' | 'enquiries' | 'content' | 'users';

interface OverviewData {
  metrics: {
    totalProperties: number;
    forSaleCount: number;
    forRentCount: number;
    featuredCount: number;
    publishedCount: number;
    totalEnquiries: number;
    newEnquiries: number;
  };
  recentListings: Property[];
  recentEnquiries: Enquiry[];
}

const EMPTY_PROPERTY_FORM = {
  id: 0,
  refCode: '',
  title: '',
  description: '',
  price: '',
  location: 'Korangi / Allahwala Town',
  propertyType: 'House' as PropertyType,
  purpose: 'For Sale' as ListingPurpose,
  bedrooms: '3',
  bathrooms: '3',
  areaValue: '240',
  areaUnit: 'Sq. Yards' as AreaUnit,
  plotSize: '',
  floorInfo: '',
  parkingInfo: '',
  furnishedStatus: 'Unfurnished' as FurnishedStatus,
  availabilityStatus: 'Available' as AvailabilityStatus,
  amenitiesText: '',
  images: [] as string[],
  isFeatured: false,
  isPublished: true,
  isDemo: false,
};

export function AdminPage({ onRefreshPublicData, onNavigate }: AdminPageProps) {
  useSeo({
    title: 'Administrator Portal | MOHSIN ESTATE',
    description: 'Protected administrator console for MOHSIN ESTATE property and enquiry management.',
    path: '/admin',
  });

  // Auth state stored strictly in React memory
  const [authToken, setAuthToken] = useState<string>('');
  const [adminUser, setAdminUser] = useState<AdminUser | null>(null);
  const [needsSetup, setNeedsSetup] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);

  // Login / Setup form
  const [authEmail, setAuthEmail] = useState('');
  const [authName, setAuthName] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [authSubmitting, setAuthSubmitting] = useState(false);

  // Dashboard navigation & data
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [overview, setOverview] = useState<OverviewData | null>(null);
  const [properties, setProperties] = useState<Property[]>([]);
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [siteContent, setSiteContent] = useState<SiteContent | null>(null);
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [testimonials, setTestimonials] = useState<TestimonialItem[]>([]);
  const [adminUsers, setAdminUsers] = useState<AdminUser[]>([]);
  const [toast, setToast] = useState<string>('');

  // Property Editor Modal
  const [propertyModalOpen, setPropertyModalOpen] = useState(false);
  const [propForm, setPropForm] = useState(EMPTY_PROPERTY_FORM);
  const [uploadingPhotos, setUploadingPhotos] = useState(false);
  const [savingProp, setSavingProp] = useState(false);

  // Enquiry filter & notes
  const [enquiryFilter, setEnquiryFilter] = useState<'All' | EnquiryStatus>('All');
  const [selectedEnquiry, setSelectedEnquiry] = useState<Enquiry | null>(null);
  const [noteDraft, setNoteDraft] = useState('');
  const [statusDraft, setStatusDraft] = useState<EnquiryStatus>('New');

  // CMS Service / Testimonial quick forms
  const [newServiceTitle, setNewServiceTitle] = useState('');
  const [newServiceDesc, setNewServiceDesc] = useState('');
  const [newTestQuote, setNewTestQuote] = useState('');
  const [newTestAuthor, setNewTestAuthor] = useState('');
  const [newTestContext, setNewTestContext] = useState('');
  const [newTestPlaceholder, setNewTestPlaceholder] = useState(false);

  // New Admin user form
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserName, setNewUserName] = useState('');
  const [newUserPass, setNewUserPass] = useState('');
  const [newUserRole, setNewUserRole] = useState<'editor' | 'super_admin'>('editor');

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 4000);
  };

  const authFetch = useCallback(
    async (url: string, options: RequestInit = {}) => {
      const headers = new Headers(options.headers);
      if (authToken) headers.set('Authorization', `Bearer ${authToken}`);
      if (options.body && !headers.has('Content-Type')) {
        headers.set('Content-Type', 'application/json');
      }
      const res = await fetch(url, { ...options, headers });
      if (res.status === 401) {
        setAuthToken('');
        setAdminUser(null);
      }
      return res;
    },
    [authToken]
  );

  useEffect(() => {
    fetch('/api/admin/auth/status')
      .then((r) => r.json())
      .then((data) => {
        setNeedsSetup(Boolean(data.needsSetup));
      })
      .finally(() => setCheckingAuth(false));
  }, []);

  const loadDashboardData = useCallback(async () => {
    if (!authToken) return;
    const [ovRes, propRes, enqRes, cmsRes] = await Promise.all([
      authFetch('/api/admin/overview'),
      authFetch('/api/admin/properties'),
      authFetch('/api/admin/enquiries'),
      authFetch('/api/admin/content'),
    ]);
    if (ovRes.ok) setOverview(await ovRes.json());
    if (propRes.ok) setProperties((await propRes.json()).properties || []);
    if (enqRes.ok) setEnquiries((await enqRes.json()).enquiries || []);
    if (cmsRes.ok) {
      const cms = await cmsRes.json();
      setSiteContent(cms.siteContent);
      setServices(cms.services || []);
      setTestimonials(cms.testimonials || []);
    }
    if (adminUser?.role === 'super_admin') {
      const usersRes = await authFetch('/api/admin/users');
      if (usersRes.ok) setAdminUsers((await usersRes.json()).users || []);
    }
  }, [authToken, authFetch, adminUser?.role]);

  useEffect(() => {
    if (authToken && adminUser) {
      loadDashboardData();
    }
  }, [authToken, adminUser, loadDashboardData]);

  const handleAuthSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthSubmitting(true);
    try {
      const endpoint = needsSetup ? '/api/admin/auth/setup' : '/api/admin/auth/login';
      const payload = needsSetup
        ? { email: authEmail, name: authName, password: authPassword }
        : { email: authEmail, password: authPassword };
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Authentication failed.');
      setAuthToken(data.token);
      setAdminUser(data.user);
      setNeedsSetup(false);
      setAuthPassword('');
    } catch (err: unknown) {
      setAuthError(err instanceof Error ? err.message : 'Unable to authenticate.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleLogout = async () => {
    await authFetch('/api/admin/auth/logout', { method: 'POST' });
    setAuthToken('');
    setAdminUser(null);
  };

  // Property handlers
  const openCreateProperty = () => {
    setPropForm({
      ...EMPTY_PROPERTY_FORM,
      refCode: `ME-${Math.floor(1000 + Math.random() * 9000)}`,
    });
    setPropertyModalOpen(true);
  };

  const openEditProperty = (p: Property) => {
    setPropForm({
      id: p.id,
      refCode: p.refCode,
      title: p.title,
      description: p.description,
      price: String(p.price),
      location: p.location,
      propertyType: p.propertyType,
      purpose: p.purpose,
      bedrooms: String(p.bedrooms),
      bathrooms: String(p.bathrooms),
      areaValue: String(p.areaValue),
      areaUnit: p.areaUnit,
      plotSize: p.plotSize,
      floorInfo: p.floorInfo,
      parkingInfo: p.parkingInfo,
      furnishedStatus: p.furnishedStatus,
      availabilityStatus: p.availabilityStatus,
      amenitiesText: p.amenities.join(', '),
      images: p.images,
      isFeatured: p.isFeatured,
      isPublished: p.isPublished,
      isDemo: p.isDemo,
    });
    setPropertyModalOpen(true);
  };

  const handleAdminPhotoUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const fileList = e.target.files;
    if (!fileList || fileList.length === 0) return;
    setUploadingPhotos(true);
    try {
      const files = Array.from(fileList).slice(0, 8);
      const dataUrls = await Promise.all(
        files.map(
          (file) =>
            new Promise<{ dataUrl: string }>((resolve, reject) => {
              const reader = new FileReader();
              reader.onload = () => resolve({ dataUrl: String(reader.result || '') });
              reader.onerror = () => reject(new Error('File read error'));
              reader.readAsDataURL(file);
            })
        )
      );
      const res = await authFetch('/api/admin/upload', {
        method: 'POST',
        body: JSON.stringify({ files: dataUrls }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Upload failed.');
      setPropForm((prev) => ({ ...prev, images: [...prev.images, ...(data.urls || [])] }));
      showToast('Photographs uploaded.');
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploadingPhotos(false);
      e.target.value = '';
    }
  };

  const saveProperty = async (e: FormEvent) => {
    e.preventDefault();
    setSavingProp(true);
    try {
      const payload = {
        refCode: propForm.refCode,
        title: propForm.title,
        description: propForm.description,
        price: Number(propForm.price),
        location: propForm.location,
        propertyType: propForm.propertyType,
        purpose: propForm.purpose,
        bedrooms: Number(propForm.bedrooms) || 0,
        bathrooms: Number(propForm.bathrooms) || 0,
        areaValue: Number(propForm.areaValue) || 0,
        areaUnit: propForm.areaUnit,
        plotSize: propForm.plotSize,
        floorInfo: propForm.floorInfo,
        parkingInfo: propForm.parkingInfo,
        furnishedStatus: propForm.furnishedStatus,
        availabilityStatus: propForm.availabilityStatus,
        amenities: propForm.amenitiesText
          .split(',')
          .map((a) => a.trim())
          .filter(Boolean),
        images: propForm.images,
        isFeatured: propForm.isFeatured,
        isPublished: propForm.isPublished,
        isDemo: propForm.isDemo,
      };
      const isEdit = propForm.id > 0;
      const res = await authFetch(
        isEdit ? `/api/admin/properties/${propForm.id}` : '/api/admin/properties',
        {
          method: isEdit ? 'PUT' : 'POST',
          body: JSON.stringify(payload),
        }
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save property.');
      setPropertyModalOpen(false);
      await Promise.all([loadDashboardData(), onRefreshPublicData()]);
      showToast(isEdit ? 'Property updated.' : 'New property published.');
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Save error.');
    } finally {
      setSavingProp(false);
    }
  };

  const togglePropertyFlag = async (p: Property, field: 'isFeatured' | 'isPublished') => {
    const res = await authFetch(`/api/admin/properties/${p.id}`, {
      method: 'PUT',
      body: JSON.stringify({ [field]: !p[field] }),
    });
    if (res.ok) {
      await Promise.all([loadDashboardData(), onRefreshPublicData()]);
      showToast('Property status updated.');
    }
  };

  const deleteProperty = async (id: number) => {
    const res = await authFetch(`/api/admin/properties/${id}`, { method: 'DELETE' });
    if (res.ok) {
      await Promise.all([loadDashboardData(), onRefreshPublicData()]);
      showToast('Property deleted.');
    }
  };

  // Enquiry handlers
  const openEnquiryDrawer = (enq: Enquiry) => {
    setSelectedEnquiry(enq);
    setStatusDraft(enq.status);
    setNoteDraft(enq.internalNotes);
  };

  const saveEnquiryUpdate = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedEnquiry) return;
    const res = await authFetch(`/api/admin/enquiries/${selectedEnquiry.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status: statusDraft, internalNotes: noteDraft }),
    });
    if (res.ok) {
      const updated = (await res.json()).enquiry;
      setSelectedEnquiry(updated);
      await loadDashboardData();
      showToast('Enquiry updated.');
    }
  };

  const deleteEnquiry = async (id: number) => {
    const res = await authFetch(`/api/admin/enquiries/${id}`, { method: 'DELETE' });
    if (res.ok) {
      if (selectedEnquiry?.id === id) setSelectedEnquiry(null);
      await loadDashboardData();
      showToast('Enquiry removed.');
    }
  };

  // CMS handlers
  const saveSiteContent = async (e: FormEvent) => {
    e.preventDefault();
    if (!siteContent) return;
    const res = await authFetch('/api/admin/content', {
      method: 'PUT',
      body: JSON.stringify(siteContent),
    });
    if (res.ok) {
      await Promise.all([loadDashboardData(), onRefreshPublicData()]);
      showToast('Website content & contact details saved.');
    }
  };

  const addService = async (e: FormEvent) => {
    e.preventDefault();
    const res = await authFetch('/api/admin/services', {
      method: 'POST',
      body: JSON.stringify({ title: newServiceTitle, description: newServiceDesc }),
    });
    if (res.ok) {
      setNewServiceTitle('');
      setNewServiceDesc('');
      await Promise.all([loadDashboardData(), onRefreshPublicData()]);
      showToast('Service added.');
    }
  };

  const deleteService = async (id: number) => {
    const res = await authFetch(`/api/admin/services/${id}`, { method: 'DELETE' });
    if (res.ok) {
      await Promise.all([loadDashboardData(), onRefreshPublicData()]);
      showToast('Service deleted.');
    }
  };

  const addTestimonial = async (e: FormEvent) => {
    e.preventDefault();
    const res = await authFetch('/api/admin/testimonials', {
      method: 'POST',
      body: JSON.stringify({
        quote: newTestQuote,
        authorLabel: newTestAuthor,
        contextLabel: newTestContext,
        isPlaceholder: newTestPlaceholder,
        isPublished: true,
      }),
    });
    if (res.ok) {
      setNewTestQuote('');
      setNewTestAuthor('');
      setNewTestContext('');
      await Promise.all([loadDashboardData(), onRefreshPublicData()]);
      showToast('Testimonial saved.');
    }
  };

  const toggleTestimonialPublished = async (t: TestimonialItem) => {
    const res = await authFetch(`/api/admin/testimonials/${t.id}`, {
      method: 'PUT',
      body: JSON.stringify({ isPublished: !t.isPublished }),
    });
    if (res.ok) {
      await Promise.all([loadDashboardData(), onRefreshPublicData()]);
    }
  };

  const deleteTestimonial = async (id: number) => {
    const res = await authFetch(`/api/admin/testimonials/${id}`, { method: 'DELETE' });
    if (res.ok) {
      await Promise.all([loadDashboardData(), onRefreshPublicData()]);
      showToast('Testimonial removed.');
    }
  };

  // Team users
  const createAdminUser = async (e: FormEvent) => {
    e.preventDefault();
    const res = await authFetch('/api/admin/users', {
      method: 'POST',
      body: JSON.stringify({
        email: newUserEmail,
        name: newUserName,
        password: newUserPass,
        role: newUserRole,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      showToast(data.error || 'Could not add user.');
      return;
    }
    setAdminUsers(data.users || []);
    setNewUserEmail('');
    setNewUserName('');
    setNewUserPass('');
    showToast('Administrator account created.');
  };

  const removeAdminUser = async (id: number) => {
    const res = await authFetch(`/api/admin/users/${id}`, { method: 'DELETE' });
    if (res.ok) {
      await loadDashboardData();
      showToast('Administrator removed.');
    }
  };

  if (checkingAuth) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center text-sm text-[#77716D]">
        Verifying administrator session...
      </div>
    );
  }

  // ==================== AUTH SCREEN ====================
  if (!authToken || !adminUser) {
    return (
      <div className="min-h-[75vh] flex items-center justify-center px-4 py-14">
        <div className="w-full max-w-md bg-white border border-[#C6A15B]/55 rounded-sm p-8 space-y-6 shadow-sm">
          <div className="space-y-2 border-b border-[#292929]/10 pb-4">
            <div className="flex items-center gap-2 text-[#641E2B]">
              <Lock className="w-5 h-5 text-[#C6A15B]" />
              <span className="text-xs font-semibold uppercase tracking-widest">
                Protected Portal
              </span>
            </div>
            <h1 className="font-serif text-2xl font-bold text-[#292929]">
              {needsSetup ? 'First-Run Administrator Setup' : 'MOHSIN ESTATE Admin Sign In'}
            </h1>
            <p className="text-xs text-[#77716D] leading-relaxed">
              {needsSetup
                ? 'Claim the Super Administrator account for MOHSIN ESTATE. Once created, this initial setup locks automatically.'
                : 'Sign in with your administrator credentials to manage properties, enquiries, and site content.'}
            </p>
          </div>

          <form onSubmit={handleAuthSubmit} className="space-y-4">
            {needsSetup && (
              <div>
                <label className="block text-xs font-medium text-[#77716D] mb-1">
                  Administrator Name
                </label>
                <input
                  type="text"
                  required
                  value={authName}
                  onChange={(e) => setAuthName(e.target.value)}
                  placeholder="Principal Administrator"
                  className="w-full h-11 px-3 text-sm bg-[#F5EFE7]/45 border border-[#292929]/15 rounded-sm focus:outline-none focus:border-[#641E2B]"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-[#77716D] mb-1">Email</label>
              <input
                type="email"
                required
                value={authEmail}
                onChange={(e) => setAuthEmail(e.target.value)}
                placeholder="admin@mohsinestate.pk"
                className="w-full h-11 px-3 text-sm bg-[#F5EFE7]/45 border border-[#292929]/15 rounded-sm focus:outline-none focus:border-[#641E2B]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#77716D] mb-1">
                Password {needsSetup && '(min. 8 characters)'}
              </label>
              <input
                type="password"
                required
                minLength={needsSetup ? 8 : 1}
                value={authPassword}
                onChange={(e) => setAuthPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full h-11 px-3 text-sm bg-[#F5EFE7]/45 border border-[#292929]/15 rounded-sm focus:outline-none focus:border-[#641E2B]"
              />
            </div>

            {authError && (
              <div className="p-3 bg-red-50 border border-red-200 text-red-900 text-xs rounded-sm">
                {authError}
              </div>
            )}

            <button
              type="submit"
              disabled={authSubmitting}
              className="w-full py-3 bg-[#641E2B] hover:bg-[#8B2635] text-white text-sm font-semibold rounded-sm transition-colors"
            >
              {authSubmitting
                ? 'Authenticating...'
                : needsSetup
                  ? 'Create Administrator Account'
                  : 'Sign In to Dashboard'}
            </button>
          </form>

          <div className="pt-2 text-center">
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="text-xs text-[#77716D] hover:text-[#641E2B]"
            >
              Return to Public Website
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ==================== DASHBOARD ====================
  const filteredEnquiries =
    enquiryFilter === 'All'
      ? enquiries
      : enquiries.filter((e) => e.status === enquiryFilter);

  return (
    <div className="min-h-[85vh] bg-[#F5EFE7] flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="w-full lg:w-64 bg-[#641E2B] text-[#F5EFE7] border-b lg:border-b-0 lg:border-r border-[#C6A15B]/35 p-5 flex flex-col justify-between shrink-0">
        <div className="space-y-6">
          <div className="pb-4 border-b border-[#C6A15B]/25">
            <p className="font-serif text-lg font-bold text-[#D9B66F]">MOHSIN ESTATE</p>
            <p className="text-xs text-[#F5EFE7]/75 mt-0.5">
              {adminUser.name} · {adminUser.role === 'super_admin' ? 'Super Admin' : 'Editor'}
            </p>
          </div>

          <nav className="flex lg:flex-col gap-1.5 overflow-x-auto pb-1 lg:pb-0">
            {[
              { id: 'overview', label: 'Overview', icon: LayoutDashboard },
              { id: 'properties', label: 'Properties', icon: Building2 },
              { id: 'enquiries', label: 'Enquiries', icon: Mail },
              { id: 'content', label: 'Content & CMS', icon: FileText },
              ...(adminUser.role === 'super_admin'
                ? [{ id: 'users', label: 'Administrators', icon: Users }]
                : []),
            ].map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id as AdminTab)}
                  className={`flex items-center gap-2.5 px-3.5 py-2.5 text-xs font-semibold rounded-sm transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#C6A15B] text-[#292929]'
                      : 'text-[#F5EFE7]/85 hover:bg-[#8B2635]/60'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="hidden lg:block pt-6 border-t border-[#C6A15B]/25 space-y-2">
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="w-full py-2 px-3 text-xs text-left text-[#D9B66F] hover:underline"
          >
            View Live Website
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full py-2.5 px-3 bg-[#531723] hover:bg-[#8B2635] text-xs font-semibold rounded-sm flex items-center gap-2"
          >
            <LogOut className="w-3.5 h-3.5 text-[#D9B66F]" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 p-5 sm:p-8 lg:p-10 space-y-8 overflow-x-hidden">
        {/* Top Breadcrumb Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#292929]/10">
          <div>
            <p className="text-xs text-[#77716D]">Admin Console / {activeTab.toUpperCase()}</p>
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#292929] capitalize mt-0.5">
              {activeTab === 'content' ? 'Content Management' : activeTab}
            </h1>
          </div>
          <div className="flex items-center gap-2.5">
            {toast && (
              <span className="px-3 py-1.5 bg-[#641E2B] text-[#D9B66F] text-xs font-medium rounded-sm">
                {toast}
              </span>
            )}
            <button
              type="button"
              onClick={openCreateProperty}
              className="px-4 py-2.5 bg-[#641E2B] hover:bg-[#8B2635] text-white text-xs font-semibold rounded-sm inline-flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4 text-[#D9B66F]" />
              Add New Property
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="lg:hidden px-3 py-2.5 border border-[#292929]/20 text-xs font-semibold rounded-sm"
            >
              Sign Out
            </button>
          </div>
        </div>

        {/* TAB 1: OVERVIEW */}
        {activeTab === 'overview' && overview && (
          <div className="space-y-8">
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
              {[
                { label: 'Total Properties', value: overview.metrics.totalProperties },
                { label: 'For Sale', value: overview.metrics.forSaleCount },
                { label: 'For Rent', value: overview.metrics.forRentCount },
                { label: 'Featured', value: overview.metrics.featuredCount },
                { label: 'Total Enquiries', value: overview.metrics.totalEnquiries },
                { label: 'New Enquiries', value: overview.metrics.newEnquiries },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="bg-white border border-[#292929]/10 p-5 rounded-sm space-y-1"
                >
                  <p className="text-xs text-[#77716D]">{stat.label}</p>
                  <p className="font-serif text-2xl font-bold text-[#641E2B] tabular-nums">
                    {stat.value}
                  </p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
              <div className="bg-white border border-[#292929]/10 rounded-sm p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-serif text-lg font-bold text-[#292929]">Recent Listings</h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab('properties')}
                    className="text-xs font-semibold text-[#641E2B] hover:underline"
                  >
                    Manage All
                  </button>
                </div>
                <div className="divide-y divide-[#292929]/10">
                  {overview.recentListings.map((p) => (
                    <div
                      key={p.id}
                      className="py-3 flex items-center justify-between gap-3 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="font-semibold text-[#292929] truncate">{p.title}</p>
                        <p className="text-[#77716D] mt-0.5">
                          {p.refCode} · {p.location} · {p.purpose}
                        </p>
                      </div>
                      <span className="font-semibold text-[#641E2B] tabular-nums shrink-0">
                        {formatPKR(p.price, p.purpose)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white border border-[#292929]/10 rounded-sm p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-serif text-lg font-bold text-[#292929]">Recent Enquiries</h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab('enquiries')}
                    className="text-xs font-semibold text-[#641E2B] hover:underline"
                  >
                    View Inbox
                  </button>
                </div>
                {overview.recentEnquiries.length === 0 ? (
                  <p className="text-xs text-[#77716D] py-6">
                    No customer enquiries submitted yet.
                  </p>
                ) : (
                  <div className="divide-y divide-[#292929]/10">
                    {overview.recentEnquiries.map((e) => (
                      <div
                        key={e.id}
                        className="py-3 flex items-center justify-between gap-3 text-xs"
                      >
                        <div className="min-w-0">
                          <p className="font-semibold text-[#292929] truncate">
                            {e.customerName} · {e.phone}
                          </p>
                          <p className="text-[#77716D] truncate mt-0.5">{e.message}</p>
                        </div>
                        <span className="font-semibold text-[#641E2B] shrink-0">{e.status}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: PROPERTY MANAGEMENT */}
        {activeTab === 'properties' && (
          <div className="bg-white border border-[#292929]/10 rounded-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#F5EFE7] border-b border-[#292929]/10 text-[#77716D] uppercase tracking-wider">
                  <tr>
                    <th className="py-3.5 px-4 font-semibold">Reference / Title</th>
                    <th className="py-3.5 px-4 font-semibold">Category</th>
                    <th className="py-3.5 px-4 font-semibold">Price</th>
                    <th className="py-3.5 px-4 font-semibold">Area</th>
                    <th className="py-3.5 px-4 font-semibold">Status</th>
                    <th className="py-3.5 px-4 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#292929]/10">
                  {properties.map((p) => (
                    <tr key={p.id} className="hover:bg-[#F5EFE7]/40">
                      <td className="py-3.5 px-4 max-w-xs">
                        <p className="font-semibold text-[#292929] truncate">{p.title}</p>
                        <p className="text-[#77716D] mt-0.5 tabular-nums">
                          {p.refCode} · {p.location} {p.isDemo ? '· Demo' : ''}
                        </p>
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        {p.propertyType} · {p.purpose}
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-[#641E2B] tabular-nums whitespace-nowrap">
                        {formatPKR(p.price, p.purpose)}
                      </td>
                      <td className="py-3.5 px-4 tabular-nums whitespace-nowrap">
                        {formatArea(p.areaValue, p.areaUnit)}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span className="font-medium text-[#292929]">
                          {p.isPublished ? 'Published' : 'Draft'} · {p.availabilityStatus}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            title={p.isFeatured ? 'Remove Featured' : 'Mark Featured'}
                            onClick={() => togglePropertyFlag(p, 'isFeatured')}
                            className={`p-1.5 border rounded-sm ${
                              p.isFeatured
                                ? 'bg-[#C6A15B] text-[#292929] border-[#C6A15B]'
                                : 'border-[#292929]/15 text-[#77716D]'
                            }`}
                          >
                            <Star className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            title={p.isPublished ? 'Unpublish' : 'Publish'}
                            onClick={() => togglePropertyFlag(p, 'isPublished')}
                            className="p-1.5 border border-[#292929]/15 rounded-sm text-[#292929]"
                          >
                            {p.isPublished ? (
                              <Eye className="w-3.5 h-3.5" />
                            ) : (
                              <EyeOff className="w-3.5 h-3.5 text-[#77716D]" />
                            )}
                          </button>
                          <button
                            type="button"
                            title="Edit Property"
                            onClick={() => openEditProperty(p)}
                            className="p-1.5 border border-[#292929]/15 rounded-sm text-[#641E2B]"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            title="Delete Property"
                            onClick={() => deleteProperty(p.id)}
                            className="p-1.5 border border-[#292929]/15 rounded-sm text-[#8B2635]"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: ENQUIRY MANAGEMENT */}
        {activeTab === 'enquiries' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7 bg-white border border-[#292929]/10 rounded-sm p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#292929]/10">
                <h2 className="font-serif text-lg font-bold text-[#292929]">Customer Enquiries</h2>
                <div className="flex gap-1.5">
                  {(['All', 'New', 'Contacted', 'Closed'] as const).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setEnquiryFilter(st)}
                      className={`px-3 py-1 text-xs font-semibold rounded-sm ${
                        enquiryFilter === st
                          ? 'bg-[#641E2B] text-white'
                          : 'bg-[#F5EFE7] text-[#292929]'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              {filteredEnquiries.length === 0 ? (
                <p className="text-xs text-[#77716D] py-8 text-center">
                  No enquiries in this status.
                </p>
              ) : (
                <div className="divide-y divide-[#292929]/10">
                  {filteredEnquiries.map((enq) => (
                    <button
                      key={enq.id}
                      type="button"
                      onClick={() => openEnquiryDrawer(enq)}
                      className={`w-full text-left py-3.5 px-3 hover:bg-[#F5EFE7]/60 transition-colors flex items-start justify-between gap-3 ${
                        selectedEnquiry?.id === enq.id ? 'bg-[#F5EFE7]' : ''
                      }`}
                    >
                      <div className="min-w-0 space-y-1">
                        <p className="text-sm font-semibold text-[#292929]">
                          {enq.customerName}{' '}
                          <span className="text-xs font-normal text-[#77716D] tabular-nums">
                            · {enq.phone}
                          </span>
                        </p>
                        <p className="text-xs text-[#641E2B] font-medium">
                          {enq.enquiryType === 'sell_submission'
                            ? `Owner Property Submission: ${enq.propertyTitle}`
                            : enq.propertyTitle
                              ? `Property: ${enq.propertyTitle} (${enq.propertyRef})`
                              : 'General Contact Enquiry'}
                        </p>
                        <p className="text-xs text-[#77716D] line-clamp-2">{enq.message}</p>
                      </div>
                      <div className="text-right shrink-0 space-y-1">
                        <span className="block text-xs font-semibold text-[#641E2B]">
                          {enq.status}
                        </span>
                        <span className="block text-[11px] text-[#77716D] tabular-nums">
                          {enq.createdAt.slice(0, 10)}
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="lg:col-span-5 bg-white border border-[#C6A15B]/45 rounded-sm p-6">
              {!selectedEnquiry ? (
                <p className="text-xs text-[#77716D] py-10 text-center">
                  Select an enquiry from the list to inspect full details, update status, or add
                  internal notes.
                </p>
              ) : (
                <form onSubmit={saveEnquiryUpdate} className="space-y-4">
                  <div className="flex items-start justify-between gap-2 pb-3 border-b border-[#292929]/10">
                    <div>
                      <h3 className="font-serif text-xl font-bold text-[#292929]">
                        {selectedEnquiry.customerName}
                      </h3>
                      <p className="text-xs text-[#77716D] tabular-nums">
                        {selectedEnquiry.phone}
                        {selectedEnquiry.email ? ` · ${selectedEnquiry.email}` : ''}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => deleteEnquiry(selectedEnquiry.id)}
                      className="text-xs text-[#8B2635] hover:underline inline-flex items-center gap-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Delete
                    </button>
                  </div>

                  {selectedEnquiry.propertyTitle && (
                    <div className="text-xs bg-[#F5EFE7] p-3 rounded-sm">
                      <span className="font-semibold text-[#641E2B]">Subject: </span>
                      {selectedEnquiry.propertyTitle}{' '}
                      {selectedEnquiry.propertyRef ? `(${selectedEnquiry.propertyRef})` : ''}
                    </div>
                  )}

                  <div className="text-sm text-[#292929] leading-relaxed whitespace-pre-line">
                    {selectedEnquiry.message}
                  </div>

                  {Array.isArray(selectedEnquiry.submissionDetails?.images) &&
                    (selectedEnquiry.submissionDetails.images as string[]).length > 0 && (
                      <div className="grid grid-cols-3 gap-2 pt-2">
                        {(selectedEnquiry.submissionDetails.images as string[]).map((imgUrl) => (
                          <img
                            key={imgUrl}
                            src={imgUrl}
                            alt="Submitted property"
                            className="aspect-[4/3] object-cover rounded-sm border border-[#292929]/15"
                          />
                        ))}
                      </div>
                    )}

                  <div className="pt-3 border-t border-[#292929]/10 space-y-3">
                    <div>
                      <label className="block text-xs font-medium text-[#77716D] mb-1">
                        Enquiry Status
                      </label>
                      <select
                        value={statusDraft}
                        onChange={(e) => setStatusDraft(e.target.value as EnquiryStatus)}
                        className="w-full h-10 px-3 text-sm bg-[#F5EFE7]/45 border border-[#292929]/15 rounded-sm"
                      >
                        <option value="New">New</option>
                        <option value="Contacted">Contacted</option>
                        <option value="Closed">Closed</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-[#77716D] mb-1">
                        Internal Notes
                      </label>
                      <textarea
                        rows={3}
                        value={noteDraft}
                        onChange={(e) => setNoteDraft(e.target.value)}
                        placeholder="Add internal follow-up notes..."
                        className="w-full p-3 text-sm bg-[#F5EFE7]/45 border border-[#292929]/15 rounded-sm"
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full py-2.5 bg-[#641E2B] hover:bg-[#8B2635] text-white text-xs font-semibold rounded-sm"
                    >
                      Save Enquiry Status &amp; Notes
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        )}

        {/* TAB 4: CONTENT & CMS */}
        {activeTab === 'content' && siteContent && (
          <div className="space-y-8">
            <form
              onSubmit={saveSiteContent}
              className="bg-white border border-[#292929]/10 rounded-sm p-6 sm:p-8 space-y-6"
            >
              <h2 className="font-serif text-xl font-bold text-[#641E2B]">
                Homepage, About &amp; Contact Settings
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-xs font-medium text-[#77716D] mb-1">
                    Homepage Hero Headline
                  </label>
                  <input
                    type="text"
                    value={siteContent.heroHeadline}
                    onChange={(e) =>
                      setSiteContent({ ...siteContent, heroHeadline: e.target.value })
                    }
                    className="w-full h-10 px-3 text-sm bg-[#F5EFE7]/45 border border-[#292929]/15 rounded-sm"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs font-medium text-[#77716D] mb-1">
                    Homepage Supporting Text
                  </label>
                  <textarea
                    rows={2}
                    value={siteContent.heroSubtext}
                    onChange={(e) =>
                      setSiteContent({ ...siteContent, heroSubtext: e.target.value })
                    }
                    className="w-full p-3 text-sm bg-[#F5EFE7]/45 border border-[#292929]/15 rounded-sm"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs font-medium text-[#77716D] mb-1">
                    About Us Headline
                  </label>
                  <input
                    type="text"
                    value={siteContent.aboutHeadline}
                    onChange={(e) =>
                      setSiteContent({ ...siteContent, aboutHeadline: e.target.value })
                    }
                    className="w-full h-10 px-3 text-sm bg-[#F5EFE7]/45 border border-[#292929]/15 rounded-sm"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs font-medium text-[#77716D] mb-1">
                    Company Introduction
                  </label>
                  <textarea
                    rows={3}
                    value={siteContent.aboutIntro}
                    onChange={(e) =>
                      setSiteContent({ ...siteContent, aboutIntro: e.target.value })
                    }
                    className="w-full p-3 text-sm bg-[#F5EFE7]/45 border border-[#292929]/15 rounded-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#77716D] mb-1">
                    Business Phone
                  </label>
                  <input
                    type="text"
                    value={siteContent.businessPhone}
                    onChange={(e) =>
                      setSiteContent({ ...siteContent, businessPhone: e.target.value })
                    }
                    className="w-full h-10 px-3 text-sm bg-[#F5EFE7]/45 border border-[#292929]/15 rounded-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#77716D] mb-1">
                    WhatsApp Number
                  </label>
                  <input
                    type="text"
                    value={siteContent.whatsappNumber}
                    onChange={(e) =>
                      setSiteContent({ ...siteContent, whatsappNumber: e.target.value })
                    }
                    className="w-full h-10 px-3 text-sm bg-[#F5EFE7]/45 border border-[#292929]/15 rounded-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#77716D] mb-1">
                    Business Hours / Closing Time
                  </label>
                  <input
                    type="text"
                    value={siteContent.closingTime}
                    onChange={(e) =>
                      setSiteContent({ ...siteContent, closingTime: e.target.value })
                    }
                    className="w-full h-10 px-3 text-sm bg-[#F5EFE7]/45 border border-[#292929]/15 rounded-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#77716D] mb-1">
                    Office Address
                  </label>
                  <input
                    type="text"
                    value={siteContent.businessAddress}
                    onChange={(e) =>
                      setSiteContent({ ...siteContent, businessAddress: e.target.value })
                    }
                    className="w-full h-10 px-3 text-sm bg-[#F5EFE7]/45 border border-[#292929]/15 rounded-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#77716D] mb-1">
                    Facebook URL (Optional)
                  </label>
                  <input
                    type="url"
                    value={siteContent.socialFacebook}
                    onChange={(e) =>
                      setSiteContent({ ...siteContent, socialFacebook: e.target.value })
                    }
                    placeholder="https://facebook.com/..."
                    className="w-full h-10 px-3 text-sm bg-[#F5EFE7]/45 border border-[#292929]/15 rounded-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#77716D] mb-1">
                    Instagram URL (Optional)
                  </label>
                  <input
                    type="url"
                    value={siteContent.socialInstagram}
                    onChange={(e) =>
                      setSiteContent({ ...siteContent, socialInstagram: e.target.value })
                    }
                    placeholder="https://instagram.com/..."
                    className="w-full h-10 px-3 text-sm bg-[#F5EFE7]/45 border border-[#292929]/15 rounded-sm"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="px-6 py-2.5 bg-[#641E2B] hover:bg-[#8B2635] text-white text-xs font-semibold rounded-sm"
              >
                Save Website Content
              </button>
            </form>

            {/* Services Manager */}
            <div className="bg-white border border-[#292929]/10 rounded-sm p-6 sm:p-8 space-y-5">
              <h2 className="font-serif text-xl font-bold text-[#641E2B]">Manage Services</h2>
              <div className="divide-y divide-[#292929]/10">
                {services.map((s) => (
                  <div
                    key={s.id}
                    className="py-3 flex items-start justify-between gap-4 text-xs"
                  >
                    <div>
                      <p className="font-semibold text-[#292929]">{s.title}</p>
                      <p className="text-[#77716D] mt-0.5">{s.description}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => deleteService(s.id)}
                      className="text-[#8B2635] hover:underline shrink-0"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
              <form onSubmit={addService} className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                <input
                  type="text"
                  required
                  value={newServiceTitle}
                  onChange={(e) => setNewServiceTitle(e.target.value)}
                  placeholder="New service title"
                  className="h-10 px-3 text-xs bg-[#F5EFE7]/45 border border-[#292929]/15 rounded-sm"
                />
                <input
                  type="text"
                  required
                  value={newServiceDesc}
                  onChange={(e) => setNewServiceDesc(e.target.value)}
                  placeholder="Short service description"
                  className="h-10 px-3 text-xs bg-[#F5EFE7]/45 border border-[#292929]/15 rounded-sm"
                />
                <button
                  type="submit"
                  className="h-10 bg-[#641E2B] text-white text-xs font-semibold rounded-sm"
                >
                  Add Service
                </button>
              </form>
            </div>

            {/* Testimonials Manager */}
            <div className="bg-white border border-[#292929]/10 rounded-sm p-6 sm:p-8 space-y-5">
              <h2 className="font-serif text-xl font-bold text-[#641E2B]">
                Manage Client Testimonials
              </h2>
              <div className="divide-y divide-[#292929]/10">
                {testimonials.map((t) => (
                  <div
                    key={t.id}
                    className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                  >
                    <div>
                      <p className="font-semibold text-[#292929]">
                        {t.authorLabel} · {t.contextLabel}{' '}
                        {t.isPlaceholder ? '(Placeholder)' : '(Verified)'}
                      </p>
                      <p className="text-[#77716D] mt-0.5">{t.quote}</p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <button
                        type="button"
                        onClick={() => toggleTestimonialPublished(t)}
                        className="text-[#641E2B] font-semibold hover:underline"
                      >
                        {t.isPublished ? 'Unpublish' : 'Publish'}
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteTestimonial(t.id)}
                        className="text-[#8B2635] hover:underline"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              <form onSubmit={addTestimonial} className="space-y-3 pt-2">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    value={newTestAuthor}
                    onChange={(e) => setNewTestAuthor(e.target.value)}
                    placeholder="Client name or label"
                    className="h-10 px-3 text-xs bg-[#F5EFE7]/45 border border-[#292929]/15 rounded-sm"
                  />
                  <input
                    type="text"
                    required
                    value={newTestContext}
                    onChange={(e) => setNewTestContext(e.target.value)}
                    placeholder="Context (e.g. Home Buyer — DHA Karachi)"
                    className="h-10 px-3 text-xs bg-[#F5EFE7]/45 border border-[#292929]/15 rounded-sm"
                  />
                </div>
                <textarea
                  rows={2}
                  required
                  value={newTestQuote}
                  onChange={(e) => setNewTestQuote(e.target.value)}
                  placeholder="Verified client quote..."
                  className="w-full p-3 text-xs bg-[#F5EFE7]/45 border border-[#292929]/15 rounded-sm"
                />
                <div className="flex items-center justify-between gap-4">
                  <label className="inline-flex items-center gap-2 text-xs text-[#77716D]">
                    <input
                      type="checkbox"
                      checked={newTestPlaceholder}
                      onChange={(e) => setNewTestPlaceholder(e.target.checked)}
                    />
                    Mark as placeholder testimonial
                  </label>
                  <button
                    type="submit"
                    className="px-5 py-2.5 bg-[#641E2B] text-white text-xs font-semibold rounded-sm"
                  >
                    Add Testimonial
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* TAB 5: ADMINISTRATORS (SUPER ADMIN ONLY) */}
        {activeTab === 'users' && adminUser.role === 'super_admin' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7 bg-white border border-[#292929]/10 rounded-sm p-6 space-y-4">
              <h2 className="font-serif text-xl font-bold text-[#641E2B]">
                Team Administrators
              </h2>
              <div className="divide-y divide-[#292929]/10">
                {adminUsers.map((u) => (
                  <div
                    key={u.id}
                    className="py-3 flex items-center justify-between gap-3 text-xs"
                  >
                    <div>
                      <p className="font-semibold text-[#292929]">
                        {u.name} <span className="text-[#77716D] font-normal">({u.email})</span>
                      </p>
                      <p className="text-[#641E2B] font-medium mt-0.5 flex items-center gap-1">
                        <Shield className="w-3 h-3" />
                        {u.role === 'super_admin' ? 'Super Administrator' : 'Inventory Editor'}
                      </p>
                    </div>
                    {u.id !== adminUser.id && (
                      <button
                        type="button"
                        onClick={() => removeAdminUser(u.id)}
                        className="text-[#8B2635] hover:underline"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <form
              onSubmit={createAdminUser}
              className="lg:col-span-5 bg-white border border-[#C6A15B]/45 rounded-sm p-6 space-y-4"
            >
              <h3 className="font-serif text-lg font-bold text-[#292929]">Add Administrator</h3>
              <input
                type="text"
                required
                value={newUserName}
                onChange={(e) => setNewUserName(e.target.value)}
                placeholder="Full Name"
                className="w-full h-10 px-3 text-xs bg-[#F5EFE7]/45 border border-[#292929]/15 rounded-sm"
              />
              <input
                type="email"
                required
                value={newUserEmail}
                onChange={(e) => setNewUserEmail(e.target.value)}
                placeholder="Email"
                className="w-full h-10 px-3 text-xs bg-[#F5EFE7]/45 border border-[#292929]/15 rounded-sm"
              />
              <input
                type="password"
                required
                minLength={8}
                value={newUserPass}
                onChange={(e) => setNewUserPass(e.target.value)}
                placeholder="Password (min. 8 chars)"
                className="w-full h-10 px-3 text-xs bg-[#F5EFE7]/45 border border-[#292929]/15 rounded-sm"
              />
              <select
                value={newUserRole}
                onChange={(e) => setNewUserRole(e.target.value as 'editor' | 'super_admin')}
                className="w-full h-10 px-3 text-xs bg-[#F5EFE7]/45 border border-[#292929]/15 rounded-sm"
              >
                <option value="editor">Inventory Editor</option>
                <option value="super_admin">Super Administrator</option>
              </select>
              <button
                type="submit"
                className="w-full py-2.5 bg-[#641E2B] text-white text-xs font-semibold rounded-sm"
              >
                Create Account
              </button>
            </form>
          </div>
        )}
      </div>

      {/* ADD / EDIT PROPERTY MODAL */}
      {propertyModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-sm border border-[#C6A15B] p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between pb-3 border-b border-[#292929]/10">
              <h2 className="font-serif text-2xl font-bold text-[#641E2B]">
                {propForm.id > 0 ? 'Edit Property Listing' : 'Add New Property'}
              </h2>
              <button
                type="button"
                onClick={() => setPropertyModalOpen(false)}
                aria-label="Close modal"
                className="p-2 text-[#292929]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={saveProperty} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block font-medium text-[#77716D] mb-1">Property Title *</label>
                  <input
                    type="text"
                    required
                    value={propForm.title}
                    onChange={(e) => setPropForm({ ...propForm, title: e.target.value })}
                    className="w-full h-10 px-3 bg-[#F5EFE7]/45 border border-[#292929]/15 rounded-sm"
                  />
                </div>
                <div>
                  <label className="block font-medium text-[#77716D] mb-1">Reference ID *</label>
                  <input
                    type="text"
                    required
                    value={propForm.refCode}
                    onChange={(e) => setPropForm({ ...propForm, refCode: e.target.value })}
                    className="w-full h-10 px-3 bg-[#F5EFE7]/45 border border-[#292929]/15 rounded-sm tabular-nums"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-medium text-[#77716D] mb-1">Purpose *</label>
                  <select
                    value={propForm.purpose}
                    onChange={(e) =>
                      setPropForm({ ...propForm, purpose: e.target.value as ListingPurpose })
                    }
                    className="w-full h-10 px-3 bg-[#F5EFE7]/45 border border-[#292929]/15 rounded-sm"
                  >
                    <option value="For Sale">For Sale</option>
                    <option value="For Rent">For Rent</option>
                  </select>
                </div>
                <div>
                  <label className="block font-medium text-[#77716D] mb-1">Property Type *</label>
                  <select
                    value={propForm.propertyType}
                    onChange={(e) =>
                      setPropForm({ ...propForm, propertyType: e.target.value as PropertyType })
                    }
                    className="w-full h-10 px-3 bg-[#F5EFE7]/45 border border-[#292929]/15 rounded-sm"
                  >
                    {ALL_PROPERTY_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-medium text-[#77716D] mb-1">Location *</label>
                  <input
                    type="text"
                    required
                    list="admin-locations"
                    value={propForm.location}
                    onChange={(e) => setPropForm({ ...propForm, location: e.target.value })}
                    className="w-full h-10 px-3 bg-[#F5EFE7]/45 border border-[#292929]/15 rounded-sm"
                  />
                  <datalist id="admin-locations">
                    {KARACHI_LOCATIONS.map((l) => (
                      <option key={l} value={l} />
                    ))}
                  </datalist>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block font-medium text-[#77716D] mb-1">Price (PKR) *</label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={propForm.price}
                    onChange={(e) => setPropForm({ ...propForm, price: e.target.value })}
                    className="w-full h-10 px-3 bg-[#F5EFE7]/45 border border-[#292929]/15 rounded-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="block font-medium text-[#77716D] mb-1">Area Value *</label>
                  <input
                    type="number"
                    required
                    min="1"
                    step="0.5"
                    value={propForm.areaValue}
                    onChange={(e) => setPropForm({ ...propForm, areaValue: e.target.value })}
                    className="w-full h-10 px-3 bg-[#F5EFE7]/45 border border-[#292929]/15 rounded-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="block font-medium text-[#77716D] mb-1">Area Unit *</label>
                  <select
                    value={propForm.areaUnit}
                    onChange={(e) =>
                      setPropForm({ ...propForm, areaUnit: e.target.value as AreaUnit })
                    }
                    className="w-full h-10 px-3 bg-[#F5EFE7]/45 border border-[#292929]/15 rounded-sm"
                  >
                    <option value="Sq. Yards">Sq. Yards</option>
                    <option value="Sq. Ft.">Sq. Ft.</option>
                    <option value="Kanal">Kanal</option>
                    <option value="Marla">Marla</option>
                  </select>
                </div>
                <div>
                  <label className="block font-medium text-[#77716D] mb-1">Availability</label>
                  <select
                    value={propForm.availabilityStatus}
                    onChange={(e) =>
                      setPropForm({
                        ...propForm,
                        availabilityStatus: e.target.value as AvailabilityStatus,
                      })
                    }
                    className="w-full h-10 px-3 bg-[#F5EFE7]/45 border border-[#292929]/15 rounded-sm"
                  >
                    <option value="Available">Available</option>
                    <option value="Under Offer">Under Offer</option>
                    <option value="Sold">Sold</option>
                    <option value="Rented">Rented</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block font-medium text-[#77716D] mb-1">Bedrooms</label>
                  <input
                    type="number"
                    min="0"
                    value={propForm.bedrooms}
                    onChange={(e) => setPropForm({ ...propForm, bedrooms: e.target.value })}
                    className="w-full h-10 px-3 bg-[#F5EFE7]/45 border border-[#292929]/15 rounded-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="block font-medium text-[#77716D] mb-1">Bathrooms</label>
                  <input
                    type="number"
                    min="0"
                    value={propForm.bathrooms}
                    onChange={(e) => setPropForm({ ...propForm, bathrooms: e.target.value })}
                    className="w-full h-10 px-3 bg-[#F5EFE7]/45 border border-[#292929]/15 rounded-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="block font-medium text-[#77716D] mb-1">Furnishing</label>
                  <select
                    value={propForm.furnishedStatus}
                    onChange={(e) =>
                      setPropForm({
                        ...propForm,
                        furnishedStatus: e.target.value as FurnishedStatus,
                      })
                    }
                    className="w-full h-10 px-3 bg-[#F5EFE7]/45 border border-[#292929]/15 rounded-sm"
                  >
                    <option value="Not Applicable">Not Applicable</option>
                    <option value="Unfurnished">Unfurnished</option>
                    <option value="Semi-Furnished">Semi-Furnished</option>
                    <option value="Furnished">Furnished</option>
                  </select>
                </div>
                <div>
                  <label className="block font-medium text-[#77716D] mb-1">Floor Info</label>
                  <input
                    type="text"
                    value={propForm.floorInfo}
                    onChange={(e) => setPropForm({ ...propForm, floorInfo: e.target.value })}
                    placeholder="e.g. Ground + 1"
                    className="w-full h-10 px-3 bg-[#F5EFE7]/45 border border-[#292929]/15 rounded-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-[#77716D] mb-1">Plot Size</label>
                  <input
                    type="text"
                    value={propForm.plotSize}
                    onChange={(e) => setPropForm({ ...propForm, plotSize: e.target.value })}
                    placeholder="e.g. 240 Sq. Yards"
                    className="w-full h-10 px-3 bg-[#F5EFE7]/45 border border-[#292929]/15 rounded-sm"
                  />
                </div>
                <div>
                  <label className="block font-medium text-[#77716D] mb-1">Parking Info</label>
                  <input
                    type="text"
                    value={propForm.parkingInfo}
                    onChange={(e) => setPropForm({ ...propForm, parkingInfo: e.target.value })}
                    placeholder="e.g. 2 Car Porch"
                    className="w-full h-10 px-3 bg-[#F5EFE7]/45 border border-[#292929]/15 rounded-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block font-medium text-[#77716D] mb-1">
                  Amenities (comma-separated)
                </label>
                <input
                  type="text"
                  value={propForm.amenitiesText}
                  onChange={(e) => setPropForm({ ...propForm, amenitiesText: e.target.value })}
                  placeholder="Standby Power, Terrace, Security Gate, Solar Ready"
                  className="w-full h-10 px-3 bg-[#F5EFE7]/45 border border-[#292929]/15 rounded-sm"
                />
              </div>

              <div>
                <label className="block font-medium text-[#77716D] mb-1">Description *</label>
                <textarea
                  rows={3}
                  required
                  value={propForm.description}
                  onChange={(e) => setPropForm({ ...propForm, description: e.target.value })}
                  className="w-full p-3 bg-[#F5EFE7]/45 border border-[#292929]/15 rounded-sm"
                />
              </div>

              {/* Multi-Photo Upload */}
              <div className="space-y-2">
                <label className="block font-medium text-[#77716D]">Property Photographs</label>
                <label className="inline-flex items-center gap-2 px-4 py-2 bg-[#F5EFE7] border border-[#C6A15B] rounded-sm cursor-pointer font-semibold text-[#292929]">
                  <ImagePlus className="w-4 h-4 text-[#641E2B]" />
                  {uploadingPhotos ? 'Uploading...' : 'Upload Photographs'}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    multiple
                    disabled={uploadingPhotos}
                    onChange={handleAdminPhotoUpload}
                    className="hidden"
                  />
                </label>
                {propForm.images.length > 0 && (
                  <div className="grid grid-cols-4 gap-2 pt-2">
                    {propForm.images.map((url, idx) => (
                      <div key={`${url}-${idx}`} className="relative aspect-[4/3] border rounded-sm overflow-hidden">
                        <img src={url} alt="Property" className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() =>
                            setPropForm((prev) => ({
                              ...prev,
                              images: prev.images.filter((_, i) => i !== idx),
                            }))
                          }
                          className="absolute top-1 right-1 p-1 bg-[#641E2B] text-white rounded-sm"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex flex-wrap gap-5 pt-2">
                <label className="inline-flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={propForm.isPublished}
                    onChange={(e) => setPropForm({ ...propForm, isPublished: e.target.checked })}
                  />
                  Published on website
                </label>
                <label className="inline-flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={propForm.isFeatured}
                    onChange={(e) => setPropForm({ ...propForm, isFeatured: e.target.checked })}
                  />
                  Mark as Featured
                </label>
                <label className="inline-flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={propForm.isDemo}
                    onChange={(e) => setPropForm({ ...propForm, isDemo: e.target.checked })}
                  />
                  Label as Demonstration Listing
                </label>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-[#292929]/10">
                <button
                  type="button"
                  onClick={() => setPropertyModalOpen(false)}
                  className="px-5 py-2.5 border border-[#292929]/20 rounded-sm font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingProp}
                  className="px-6 py-2.5 bg-[#641E2B] hover:bg-[#8B2635] text-white rounded-sm font-semibold"
                >
                  {savingProp ? 'Saving...' : 'Save Property'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
