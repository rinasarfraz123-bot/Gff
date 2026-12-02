import { Clock, MapPin, MessageCircle, Phone } from 'lucide-react';
import { SiteContent } from '../types.ts';
import { buildTelHref, buildWhatsAppUrl, sanitizeExternalUrl } from '../utils/format.ts';

interface FooterProps {
  siteContent: SiteContent;
  onNavigate: (path: string) => void;
}

export function Footer({ siteContent, onNavigate }: FooterProps) {
  const whatsappHref = buildWhatsAppUrl(siteContent.whatsappNumber);
  const telHref = buildTelHref(siteContent.businessPhone);
  const fb = sanitizeExternalUrl(siteContent.socialFacebook);
  const ig = sanitizeExternalUrl(siteContent.socialInstagram);
  const li = sanitizeExternalUrl(siteContent.socialLinkedin);
  const hasSocial = Boolean(fb || ig || li);

  return (
    <footer className="bg-[#641E2B] text-[#F5EFE7] border-t-2 border-[#C6A15B]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-12">
          {/* Brand Summary */}
          <div className="space-y-4">
            <div>
              <p className="font-serif text-2xl font-bold tracking-[0.06em] text-[#D9B66F]">
                MOHSIN ESTATE
              </p>
              <p className="text-sm text-[#D9B66F]/90 italic font-serif mt-1">
                A Legacy of Luxury.
              </p>
            </div>
            <div className="w-12 h-px bg-[#C6A15B]/70" />
            <p className="text-sm text-[#F5EFE7]/85 leading-relaxed">
              Dedicated residential and commercial real estate advisory serving buyers, sellers,
              landlords, and investors across Karachi, Pakistan.
            </p>
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#C6A15B] text-[#292929] hover:bg-[#D9B66F] transition-colors text-xs font-semibold rounded-sm whitespace-nowrap"
            >
              <MessageCircle className="w-4 h-4" />
              Contact on WhatsApp
            </a>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-serif text-base font-semibold text-[#D9B66F] pb-3 border-b border-[#C6A15B]/30 mb-4">
              Quick Links
            </h3>
            <ul className="space-y-2.5 text-sm">
              {[
                { label: 'Home', path: '/' },
                { label: 'Properties', path: '/properties' },
                { label: 'About Us', path: '/about' },
                { label: 'Our Services', path: '/services' },
                { label: 'Sell or List Property', path: '/sell' },
                { label: 'Contact Us', path: '/contact' },
              ].map((link) => (
                <li key={link.path}>
                  <button
                    type="button"
                    onClick={() => onNavigate(link.path)}
                    className="text-[#F5EFE7]/85 hover:text-[#D9B66F] transition-colors text-left"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Property Categories */}
          <div>
            <h3 className="font-serif text-base font-semibold text-[#D9B66F] pb-3 border-b border-[#C6A15B]/30 mb-4">
              Property Categories
            </h3>
            <ul className="space-y-2.5 text-sm">
              {[
                { label: 'Houses', path: '/properties?propertyType=House' },
                { label: 'Apartments & Flats', path: '/properties?propertyType=Apartment' },
                { label: 'Residential Plots', path: '/properties?propertyType=Residential+Plot' },
                { label: 'Commercial Properties', path: '/properties?categoryGroup=Commercial' },
                { label: 'Properties for Sale', path: '/buy' },
                { label: 'Properties for Rent', path: '/rent' },
              ].map((item) => (
                <li key={item.label}>
                  <button
                    type="button"
                    onClick={() => onNavigate(item.path)}
                    className="text-[#F5EFE7]/85 hover:text-[#D9B66F] transition-colors text-left"
                  >
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Details */}
          <div>
            <h3 className="font-serif text-base font-semibold text-[#D9B66F] pb-3 border-b border-[#C6A15B]/30 mb-4">
              Contact Details
            </h3>
            <div className="space-y-3.5 text-sm text-[#F5EFE7]/90">
              <div className="flex items-start gap-2.5">
                <Phone className="w-4 h-4 text-[#C6A15B] shrink-0 mt-0.5" />
                <a href={telHref} className="hover:text-[#D9B66F] transition-colors tabular-nums">
                  {siteContent.businessPhone}
                </a>
              </div>
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#C6A15B] shrink-0 mt-0.5" />
                <span className="leading-relaxed">{siteContent.businessAddress}</span>
              </div>
              <div className="flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-[#C6A15B] shrink-0 mt-0.5" />
                <span>Closing time: {siteContent.closingTime}</span>
              </div>
            </div>

            {hasSocial && (
              <div className="pt-4 mt-4 border-t border-[#C6A15B]/20 flex items-center gap-4 text-xs">
                {fb && (
                  <a
                    href={fb}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#D9B66F] hover:underline"
                  >
                    Facebook
                  </a>
                )}
                {ig && (
                  <a
                    href={ig}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#D9B66F] hover:underline"
                  >
                    Instagram
                  </a>
                )}
                {li && (
                  <a
                    href={li}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#D9B66F] hover:underline"
                  >
                    LinkedIn
                  </a>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Bottom Legal & Admin Strip */}
        <div className="mt-12 pt-6 border-t border-[#C6A15B]/25 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#F5EFE7]/75">
          <p>© {new Date().getFullYear()} MOHSIN ESTATE. All rights reserved. Karachi, Pakistan.</p>
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => onNavigate('/privacy-policy')}
              className="hover:text-[#D9B66F] transition-colors"
            >
              Privacy Policy
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/terms')}
              className="hover:text-[#D9B66F] transition-colors"
            >
              Terms and Conditions
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/admin')}
              className="text-[#D9B66F]/80 hover:text-[#D9B66F] transition-colors"
            >
              Admin Portal
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
