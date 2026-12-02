import { Clock, ExternalLink, MapPin, MessageCircle, Phone } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { useSeo } from '../hooks/useSeo.ts';
import { SiteContent } from '../types.ts';
import { buildTelHref, buildWhatsAppUrl, sanitizeExternalUrl } from '../utils/format.ts';

interface ContactPageProps {
  siteContent: SiteContent;
}

export function ContactPage({ siteContent }: ContactPageProps) {
  useSeo({
    title: 'Contact MOHSIN ESTATE | Real Estate Office in Korangi, Karachi',
    description:
      'Contact MOHSIN ESTATE at R4H6+8P7, KDA Employees Road, Allahwala Town, Korangi, Karachi. Call +92 336 2842584 or message us on WhatsApp.',
    path: '/contact',
  });

  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const mapQuery = encodeURIComponent(siteContent.businessAddress);
  const directionsUrl = `https://www.google.com/maps/search/?api=1&query=${mapQuery}`;
  const embedUrl = `https://maps.google.com/maps?q=${mapQuery}&t=&z=16&ie=UTF8&iwloc=&output=embed`;

  const fb = sanitizeExternalUrl(siteContent.socialFacebook);
  const ig = sanitizeExternalUrl(siteContent.socialInstagram);
  const li = sanitizeExternalUrl(siteContent.socialLinkedin);
  const hasSocial = Boolean(fb || ig || li);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setStatus(null);

    try {
      const res = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          enquiryType: 'general',
          customerName,
          phone,
          email,
          message,
          website,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not submit enquiry.');
      setStatus({ type: 'success', text: data.message });
      setCustomerName('');
      setPhone('');
      setEmail('');
      setMessage('');
    } catch (err: unknown) {
      setStatus({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to send message.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <section className="bg-[#641E2B] text-white py-12 lg:py-16 border-b border-[#C6A15B]/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold tracking-[0.16em] uppercase text-[#D9B66F]">
            MOHSIN ESTATE · Karachi
          </p>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold mt-2">Contact Us</h1>
          <p className="text-sm sm:text-base text-[#F5EFE7]/85 mt-3 max-w-2xl">
            Reach our real estate team by phone, WhatsApp, online enquiry, or visit our office in
            Allahwala Town, Korangi, Karachi.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 space-y-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Office Details */}
          <div className="lg:col-span-5 bg-white border border-[#C6A15B]/45 rounded-sm p-7 space-y-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#8B2635]">
                Office Information
              </p>
              <h2 className="font-serif text-2xl font-bold text-[#292929] mt-1">MOHSIN ESTATE</h2>
              <p className="text-xs italic font-serif text-[#77716D]">A Legacy of Luxury.</p>
            </div>

            <div className="space-y-4 pt-2 border-t border-[#292929]/10 text-sm">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-[#C6A15B] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-[#292929]">Office Address</p>
                  <p className="text-[#77716D] leading-relaxed mt-0.5">
                    {siteContent.businessAddress}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="w-5 h-5 text-[#C6A15B] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-[#292929]">Phone / WhatsApp</p>
                  <a
                    href={buildTelHref(siteContent.businessPhone)}
                    className="text-[#641E2B] font-semibold hover:underline tabular-nums mt-0.5 inline-block"
                  >
                    {siteContent.businessPhone}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="w-5 h-5 text-[#C6A15B] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-[#292929]">Business Hours</p>
                  <p className="text-[#77716D] mt-0.5">{siteContent.closingTime}</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <a
                href={buildWhatsAppUrl(siteContent.whatsappNumber)}
                target="_blank"
                rel="noopener noreferrer"
                className="py-3 px-4 bg-[#C6A15B] hover:bg-[#D9B66F] text-[#292929] text-xs font-semibold rounded-sm inline-flex items-center justify-center gap-2 transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                WhatsApp Now
              </a>
              <a
                href={directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="py-3 px-4 bg-[#641E2B] hover:bg-[#8B2635] text-white text-xs font-semibold rounded-sm inline-flex items-center justify-center gap-2 transition-colors"
              >
                <ExternalLink className="w-4 h-4 text-[#D9B66F]" />
                Get Directions
              </a>
            </div>

            {hasSocial && (
              <div className="pt-4 border-t border-[#292929]/10">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#77716D] mb-2">
                  Official Channels
                </p>
                <div className="flex flex-wrap gap-4 text-xs font-semibold text-[#641E2B]">
                  {fb && (
                    <a href={fb} target="_blank" rel="noopener noreferrer" className="hover:underline">
                      Facebook
                    </a>
                  )}
                  {ig && (
                    <a href={ig} target="_blank" rel="noopener noreferrer" className="hover:underline">
                      Instagram
                    </a>
                  )}
                  {li && (
                    <a href={li} target="_blank" rel="noopener noreferrer" className="hover:underline">
                      LinkedIn
                    </a>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Enquiry Form */}
          <div className="lg:col-span-7 bg-white border border-[#292929]/10 rounded-sm p-7 sm:p-9">
            <h2 className="font-serif text-2xl font-bold text-[#641E2B] mb-2">
              Send an Enquiry
            </h2>
            <p className="text-sm text-[#77716D] mb-6">
              Share your property requirements or schedule a consultation with MOHSIN ESTATE.
            </p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <input
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                className="hidden"
                aria-hidden="true"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#77716D] mb-1.5">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Your name"
                    className="w-full h-11 px-3 text-sm bg-[#F5EFE7]/45 border border-[#292929]/15 rounded-sm focus:outline-none focus:border-[#641E2B]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#77716D] mb-1.5">
                    Phone / WhatsApp *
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
              </div>

              <div>
                <label className="block text-xs font-medium text-[#77716D] mb-1.5">Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full h-11 px-3 text-sm bg-[#F5EFE7]/45 border border-[#292929]/15 rounded-sm focus:outline-none focus:border-[#641E2B]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#77716D] mb-1.5">
                  Message *
                </label>
                <textarea
                  rows={5}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell us about the property type, Karachi location, or advisory service you are looking for..."
                  className="w-full p-3 text-sm bg-[#F5EFE7]/45 border border-[#292929]/15 rounded-sm focus:outline-none focus:border-[#641E2B]"
                />
              </div>

              {status && (
                <div
                  className={`p-3.5 rounded-sm text-xs ${
                    status.type === 'success'
                      ? 'bg-emerald-50 border border-emerald-200 text-emerald-900'
                      : 'bg-red-50 border border-red-200 text-red-900'
                  }`}
                >
                  {status.text}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="px-7 py-3.5 bg-[#641E2B] hover:bg-[#8B2635] disabled:opacity-60 text-white text-sm font-semibold rounded-sm transition-colors"
              >
                {submitting ? 'Sending...' : 'Send Message'}
              </button>
            </form>
          </div>
        </div>

        {/* Google Maps Embed using exact Plus Code / Address */}
        <div className="bg-white border border-[#292929]/10 rounded-sm p-5 sm:p-7 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="font-serif text-xl font-bold text-[#641E2B]">
                Office Location — Korangi, Karachi
              </h2>
              <p className="text-xs text-[#77716D] mt-0.5">{siteContent.businessAddress}</p>
            </div>
            <a
              href={directionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-semibold text-[#641E2B] hover:underline inline-flex items-center gap-1"
            >
              Open Google Maps Directions
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
          <div className="aspect-[16/9] max-h-[420px] w-full border border-[#292929]/15 rounded-sm overflow-hidden bg-[#F5EFE7]">
            <iframe
              title="MOHSIN ESTATE Location Map"
              src={embedUrl}
              className="w-full h-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
