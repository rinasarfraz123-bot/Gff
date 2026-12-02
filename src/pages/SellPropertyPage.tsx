import { CheckCircle2, ImagePlus, Trash2 } from 'lucide-react';
import { ChangeEvent, FormEvent, useState } from 'react';
import { useSeo } from '../hooks/useSeo.ts';
import { SiteContent } from '../types.ts';
import { ALL_PROPERTY_TYPES, KARACHI_LOCATIONS } from '../utils/format.ts';

interface SellPropertyPageProps {
  siteContent: SiteContent;
}

export function SellPropertyPage({ siteContent }: SellPropertyPageProps) {
  useSeo({
    title: 'List or Sell Your Property in Karachi | MOHSIN ESTATE',
    description:
      'Submit your residential or commercial property for sale or rent in Karachi with MOHSIN ESTATE.',
    path: '/sell',
  });

  const [ownerName, setOwnerName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [propertyTitle, setPropertyTitle] = useState('');
  const [propertyType, setPropertyType] = useState('House');
  const [purpose, setPurpose] = useState('For Sale');
  const [location, setLocation] = useState('Korangi / Allahwala Town');
  const [askingPrice, setAskingPrice] = useState('');
  const [propertySize, setPropertySize] = useState('');
  const [bedrooms, setBedrooms] = useState('');
  const [bathrooms, setBathrooms] = useState('');
  const [description, setDescription] = useState('');
  const [additionalInfo, setAdditionalInfo] = useState('');
  const [uploadedImages, setUploadedImages] = useState<string[]>([]);
  const [uploadingImages, setUploadingImages] = useState(false);
  const [website, setWebsite] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const handleImageFiles = async (e: ChangeEvent<HTMLInputElement>) => {
    const fileList = e.target.files;
    if (!fileList || fileList.length === 0) return;

    const files = Array.from(fileList).slice(0, 6);
    setUploadingImages(true);
    setStatusMessage(null);

    try {
      const dataUrls = await Promise.all(
        files.map(
          (file) =>
            new Promise<{ dataUrl: string }>((resolve, reject) => {
              const reader = new FileReader();
              reader.onload = () => resolve({ dataUrl: String(reader.result || '') });
              reader.onerror = () => reject(new Error('Failed to read file.'));
              reader.readAsDataURL(file);
            })
        )
      );

      const res = await fetch('/api/uploads/public', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ files: dataUrls }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Image upload failed.');
      setUploadedImages((prev) => [...prev, ...(data.urls || [])].slice(0, 8));
    } catch (err: unknown) {
      setStatusMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to upload selected photographs.',
      });
    } finally {
      setUploadingImages(false);
      e.target.value = '';
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setStatusMessage(null);

    try {
      const res = await fetch('/api/sell-property', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ownerName,
          phone,
          email,
          propertyTitle,
          propertyType,
          purpose,
          location,
          askingPrice,
          propertySize,
          bedrooms,
          bathrooms,
          description,
          additionalInfo,
          images: uploadedImages,
          website,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not submit property.');
      setStatusMessage({
        type: 'success',
        text: data.message,
      });
      setOwnerName('');
      setPhone('');
      setEmail('');
      setPropertyTitle('');
      setAskingPrice('');
      setPropertySize('');
      setBedrooms('');
      setBathrooms('');
      setDescription('');
      setAdditionalInfo('');
      setUploadedImages([]);
    } catch (err: unknown) {
      setStatusMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Submission failed.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <section className="bg-[#641E2B] text-white py-12 lg:py-16 border-b border-[#C6A15B]/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 max-w-3xl">
          <p className="text-xs font-semibold tracking-[0.16em] uppercase text-[#D9B66F]">
            Property Owner Portal
          </p>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold mt-2">
            Sell or List Your Property
          </h1>
          <p className="text-sm sm:text-base text-[#F5EFE7]/85 mt-3 leading-relaxed">
            Share your residential or commercial property details with MOHSIN ESTATE. All
            submissions are routed directly to our advisory desk ({siteContent.closingTime}).
          </p>
        </div>
      </section>

      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <form
          onSubmit={handleSubmit}
          className="bg-white border border-[#C6A15B]/45 rounded-sm p-6 sm:p-10 space-y-8 shadow-sm"
        >
          <input
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
            className="hidden"
            aria-hidden="true"
          />

          {/* Owner Info */}
          <div className="space-y-4">
            <h2 className="font-serif text-xl font-bold text-[#641E2B] pb-2 border-b border-[#292929]/10">
              01. Owner Contact Details
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#77716D] mb-1.5">
                  Owner Name *
                </label>
                <input
                  type="text"
                  required
                  value={ownerName}
                  onChange={(e) => setOwnerName(e.target.value)}
                  placeholder="Full name"
                  className="w-full h-11 px-3 text-sm bg-[#F5EFE7]/45 border border-[#292929]/15 rounded-sm focus:outline-none focus:border-[#641E2B]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#77716D] mb-1.5">
                  Phone Number *
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+92 3XX XXXXXXX"
                  className="w-full h-11 px-3 text-sm bg-[#F5EFE7]/45 border border-[#292929]/15 rounded-sm focus:outline-none focus:border-[#641E2B] tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#77716D] mb-1.5">Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="owner@example.com"
                  className="w-full h-11 px-3 text-sm bg-[#F5EFE7]/45 border border-[#292929]/15 rounded-sm focus:outline-none focus:border-[#641E2B]"
                />
              </div>
            </div>
          </div>

          {/* Property Specifications */}
          <div className="space-y-4">
            <h2 className="font-serif text-xl font-bold text-[#641E2B] pb-2 border-b border-[#292929]/10">
              02. Property Details
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-[#77716D] mb-1.5">
                  Property Title *
                </label>
                <input
                  type="text"
                  required
                  value={propertyTitle}
                  onChange={(e) => setPropertyTitle(e.target.value)}
                  placeholder="e.g. 240 Sq. Yards Bungalow in Sector 31B, Korangi"
                  className="w-full h-11 px-3 text-sm bg-[#F5EFE7]/45 border border-[#292929]/15 rounded-sm focus:outline-none focus:border-[#641E2B]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#77716D] mb-1.5">
                  Property Type *
                </label>
                <select
                  value={propertyType}
                  onChange={(e) => setPropertyType(e.target.value)}
                  className="w-full h-11 px-3 text-sm bg-[#F5EFE7]/45 border border-[#292929]/15 rounded-sm focus:outline-none focus:border-[#641E2B]"
                >
                  {ALL_PROPERTY_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#77716D] mb-1.5">
                  Sale or Rent *
                </label>
                <select
                  value={purpose}
                  onChange={(e) => setPurpose(e.target.value)}
                  className="w-full h-11 px-3 text-sm bg-[#F5EFE7]/45 border border-[#292929]/15 rounded-sm focus:outline-none focus:border-[#641E2B]"
                >
                  <option value="For Sale">For Sale</option>
                  <option value="For Rent">For Rent</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#77716D] mb-1.5">
                  Location (Karachi) *
                </label>
                <input
                  type="text"
                  required
                  list="karachi-locations-list"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Neighbourhood / Sector"
                  className="w-full h-11 px-3 text-sm bg-[#F5EFE7]/45 border border-[#292929]/15 rounded-sm focus:outline-none focus:border-[#641E2B]"
                />
                <datalist id="karachi-locations-list">
                  {KARACHI_LOCATIONS.map((loc) => (
                    <option key={loc} value={loc} />
                  ))}
                </datalist>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#77716D] mb-1.5">
                  Asking Price (PKR) *
                </label>
                <input
                  type="text"
                  required
                  value={askingPrice}
                  onChange={(e) => setAskingPrice(e.target.value)}
                  placeholder="e.g. PKR 3.5 Crore or PKR 120,000/month"
                  className="w-full h-11 px-3 text-sm bg-[#F5EFE7]/45 border border-[#292929]/15 rounded-sm focus:outline-none focus:border-[#641E2B]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#77716D] mb-1.5">
                  Property Size *
                </label>
                <input
                  type="text"
                  required
                  value={propertySize}
                  onChange={(e) => setPropertySize(e.target.value)}
                  placeholder="e.g. 240 Sq. Yards or 1,800 Sq. Ft."
                  className="w-full h-11 px-3 text-sm bg-[#F5EFE7]/45 border border-[#292929]/15 rounded-sm focus:outline-none focus:border-[#641E2B]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#77716D] mb-1.5">
                    Bedrooms
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={bedrooms}
                    onChange={(e) => setBedrooms(e.target.value)}
                    placeholder="0"
                    className="w-full h-11 px-3 text-sm bg-[#F5EFE7]/45 border border-[#292929]/15 rounded-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#77716D] mb-1.5">
                    Bathrooms
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={bathrooms}
                    onChange={(e) => setBathrooms(e.target.value)}
                    placeholder="0"
                    className="w-full h-11 px-3 text-sm bg-[#F5EFE7]/45 border border-[#292929]/15 rounded-sm tabular-nums"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#77716D] mb-1.5">
                Property Description *
              </label>
              <textarea
                rows={4}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe key architectural features, condition, street access, and utilities..."
                className="w-full p-3 text-sm bg-[#F5EFE7]/45 border border-[#292929]/15 rounded-sm focus:outline-none focus:border-[#641E2B]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#77716D] mb-1.5">
                Additional Information
              </label>
              <textarea
                rows={2}
                value={additionalInfo}
                onChange={(e) => setAdditionalInfo(e.target.value)}
                placeholder="Preferred viewing times or special notes for MOHSIN ESTATE"
                className="w-full p-3 text-sm bg-[#F5EFE7]/45 border border-[#292929]/15 rounded-sm focus:outline-none focus:border-[#641E2B]"
              />
            </div>
          </div>

          {/* Photo Upload */}
          <div className="space-y-3">
            <h2 className="font-serif text-xl font-bold text-[#641E2B] pb-2 border-b border-[#292929]/10">
              03. Property Photographs (Optional)
            </h2>
            <label className="flex flex-col items-center justify-center border-2 border-dashed border-[#C6A15B]/60 bg-[#F5EFE7]/40 hover:bg-[#F5EFE7] transition-colors rounded-sm p-6 cursor-pointer text-center">
              <ImagePlus className="w-7 h-7 text-[#641E2B] mb-2" />
              <span className="text-sm font-medium text-[#292929]">
                {uploadingImages ? 'Uploading photographs...' : 'Select JPEG, PNG, or WebP photos'}
              </span>
              <span className="text-xs text-[#77716D] mt-1">Up to 8 images, max 5 MB each</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                disabled={uploadingImages}
                onChange={handleImageFiles}
                className="hidden"
              />
            </label>

            {uploadedImages.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                {uploadedImages.map((url) => (
                  <div
                    key={url}
                    className="relative aspect-[4/3] border border-[#292929]/15 rounded-sm overflow-hidden group"
                  >
                    <img
                      src={url}
                      alt="Uploaded property preview"
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setUploadedImages((prev) => prev.filter((item) => item !== url))
                      }
                      aria-label="Remove image"
                      className="absolute top-1.5 right-1.5 p-1.5 bg-[#641E2B] text-white rounded-sm opacity-90 hover:opacity-100"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {statusMessage && (
            <div
              className={`p-4 rounded-sm text-sm flex items-start gap-2.5 ${
                statusMessage.type === 'success'
                  ? 'bg-emerald-50 border border-emerald-200 text-emerald-900'
                  : 'bg-red-50 border border-red-200 text-red-900'
              }`}
            >
              {statusMessage.type === 'success' && (
                <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
              )}
              <span>{statusMessage.text}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting || uploadingImages}
            className="w-full py-3.5 bg-[#641E2B] hover:bg-[#8B2635] disabled:opacity-60 text-white text-sm font-semibold rounded-sm transition-colors"
          >
            {submitting ? 'Submitting Property...' : 'Submit Property to MOHSIN ESTATE'}
          </button>
        </form>
      </section>
    </div>
  );
}
