import {
  ArrowRight,
  BadgeDollarSign,
  Building2,
  Compass,
  Home,
  KeyRound,
  Landmark,
  Megaphone,
  MessageCircle,
  TrendingUp,
} from 'lucide-react';
import { useSeo } from '../hooks/useSeo.ts';
import { ServiceItem, SiteContent } from '../types.ts';
import { buildWhatsAppUrl } from '../utils/format.ts';

interface ServicesPageProps {
  services: ServiceItem[];
  siteContent: SiteContent;
  onNavigate: (path: string) => void;
}

const ICON_MAP: Record<string, typeof Home> = {
  Home,
  BadgeDollarSign,
  KeyRound,
  Building2,
  Landmark,
  TrendingUp,
  Megaphone,
  Compass,
};

export function ServicesPage({ services, siteContent, onNavigate }: ServicesPageProps) {
  useSeo({
    title: 'Our Real Estate Services in Karachi | MOHSIN ESTATE',
    description:
      'Explore residential and commercial property buying, selling, rental assistance, marketing, and investment consultation services at MOHSIN ESTATE Karachi.',
    path: '/services',
  });

  return (
    <div>
      <section className="bg-[#641E2B] text-white py-14 lg:py-20 border-b border-[#C6A15B]/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 max-w-3xl">
          <p className="text-xs font-semibold tracking-[0.16em] uppercase text-[#D9B66F]">
            MOHSIN ESTATE Advisory
          </p>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold mt-2">Our Services</h1>
          <p className="text-base text-[#F5EFE7]/85 mt-4 leading-relaxed">
            Focused, transparent real estate representation tailored for homeowners, buyers,
            tenants, landlords, and commercial investors in Karachi.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {services.map((service, index) => {
            const Icon = ICON_MAP[service.iconName] || Compass;
            const waHref = buildWhatsAppUrl(
              siteContent.whatsappNumber,
              `Hello MOHSIN ESTATE, I would like to enquire about ${service.title}.`
            );
            return (
              <div
                key={service.id}
                className="bg-white border border-[#292929]/10 hover:border-[#C6A15B] transition-colors rounded-sm p-6 flex flex-col justify-between gap-6"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="w-11 h-11 bg-[#641E2B] text-[#D9B66F] flex items-center justify-center rounded-sm">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-xs font-semibold text-[#77716D] tabular-nums">
                      0{index + 1}
                    </span>
                  </div>
                  <h2 className="font-serif text-xl font-bold text-[#292929]">{service.title}</h2>
                  <p className="text-sm text-[#77716D] leading-relaxed">{service.description}</p>
                </div>

                <div className="pt-4 border-t border-[#292929]/10 flex flex-col gap-2">
                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-2.5 px-4 bg-[#C6A15B] hover:bg-[#D9B66F] text-[#292929] text-xs font-semibold rounded-sm inline-flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    Enquire on WhatsApp
                  </a>
                  <button
                    type="button"
                    onClick={() => onNavigate('/contact')}
                    className="w-full py-2.5 px-4 border border-[#292929]/15 hover:border-[#641E2B] text-[#292929] text-xs font-semibold rounded-sm inline-flex items-center justify-center gap-1.5 transition-colors"
                  >
                    Schedule Consultation
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
