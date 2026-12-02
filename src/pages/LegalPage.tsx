import { useSeo } from '../hooks/useSeo.ts';
import { SiteContent } from '../types.ts';

interface LegalPageProps {
  mode: 'privacy' | 'terms';
  siteContent: SiteContent;
}

export function LegalPage({ mode, siteContent }: LegalPageProps) {
  const isPrivacy = mode === 'privacy';

  useSeo({
    title: isPrivacy
      ? 'Privacy Policy | MOHSIN ESTATE'
      : 'Terms and Conditions | MOHSIN ESTATE',
    description: isPrivacy
      ? 'Privacy Policy describing how MOHSIN ESTATE collects and protects client enquiry data.'
      : 'Terms and Conditions governing use of the MOHSIN ESTATE website and property listings.',
    path: isPrivacy ? '/privacy-policy' : '/terms',
  });

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
      <div className="bg-white border border-[#292929]/10 rounded-sm p-8 sm:p-12 space-y-6">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#8B2635]">
          MOHSIN ESTATE · Legal Information
        </p>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#292929]">
          {isPrivacy ? 'Privacy Policy' : 'Terms and Conditions'}
        </h1>
        <div className="w-16 h-0.5 bg-[#C6A15B]" />

        {isPrivacy ? (
          <div className="space-y-4 text-sm text-[#292929]/85 leading-relaxed">
            <p>
              MOHSIN ESTATE respects the confidentiality of prospective buyers, tenants, sellers,
              and investors who submit enquiries or property details through this website.
            </p>
            <h2 className="font-serif text-lg font-bold text-[#641E2B] pt-2">
              Information We Collect
            </h2>
            <p>
              When you submit a property enquiry, consultation request, or owner property listing
              form, we collect only the contact details and property information you provide (such
              as name, phone number, email address, and message).
            </p>
            <h2 className="font-serif text-lg font-bold text-[#641E2B] pt-2">
              How Information Is Used
            </h2>
            <p>
              Your contact details are used solely to respond to your enquiry, arrange property
              viewings, or discuss listing representation. MOHSIN ESTATE does not sell or rent
              client contact details to third-party marketers.
            </p>
            <h2 className="font-serif text-lg font-bold text-[#641E2B] pt-2">Contact</h2>
            <p>
              For privacy questions or removal of a submitted enquiry, please reach us at{' '}
              {siteContent.businessPhone} or visit {siteContent.businessAddress}.
            </p>
          </div>
        ) : (
          <div className="space-y-4 text-sm text-[#292929]/85 leading-relaxed">
            <p>
              By accessing the MOHSIN ESTATE website, you agree to the terms below regarding
              property listings, demonstration records, and advisory communications.
            </p>
            <h2 className="font-serif text-lg font-bold text-[#641E2B] pt-2">
              Property Information &amp; Demonstration Listings
            </h2>
            <p>
              Listings marked as &ldquo;Demonstration Listing&rdquo; are sample display records
              provided solely to illustrate layout and search functionality until live property
              inventory is entered by the administrator. Active property prices, dimensions, and
              availability remain subject to confirmation directly with MOHSIN ESTATE.
            </p>
            <h2 className="font-serif text-lg font-bold text-[#641E2B] pt-2">
              Consultation Scope
            </h2>
            <p>
              MOHSIN ESTATE provides real estate buying, selling, rental, marketing, and market
              consultation services. Independent legal or tax verification remains the
              responsibility of the respective transaction parties and their appointed advisors.
            </p>
            <h2 className="font-serif text-lg font-bold text-[#641E2B] pt-2">Office Details</h2>
            <p>
              {siteContent.businessAddress} · Phone: {siteContent.businessPhone} ·{' '}
              {siteContent.closingTime}.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
