import { ArrowRight, MessageCircle } from 'lucide-react';
import { ResilientImage } from '../components/ResilientImage.tsx';
import { useSeo } from '../hooks/useSeo.ts';
import { SiteContent } from '../types.ts';
import { buildWhatsAppUrl } from '../utils/format.ts';

interface AboutPageProps {
  siteContent: SiteContent;
  onNavigate: (path: string) => void;
}

export function AboutPage({ siteContent, onNavigate }: AboutPageProps) {
  useSeo({
    title: 'About MOHSIN ESTATE | Real Estate Agency in Karachi',
    description:
      'Learn about MOHSIN ESTATE, our mission, vision, values, and client-first approach to residential and commercial real estate in Karachi.',
    path: '/about',
  });

  return (
    <div>
      {/* Header */}
      <section className="bg-[#641E2B] text-white py-14 lg:py-20 border-b border-[#C6A15B]/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 max-w-4xl">
          <p className="text-xs font-semibold tracking-[0.16em] uppercase text-[#D9B66F]">
            About MOHSIN ESTATE
          </p>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold mt-2">
            {siteContent.aboutHeadline}
          </h1>
          <p className="text-base text-[#F5EFE7]/90 mt-4 leading-relaxed max-w-2xl">
            {siteContent.aboutIntro}
          </p>
        </div>
      </section>

      {/* Editorial Split */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 relative min-h-[360px] rounded-sm overflow-hidden border border-[#C6A15B]/40">
            <ResilientImage
              src="/src/assets/images/about_architectural_studio_1796204488599.jpg"
              alt="MOHSIN ESTATE consultation lounge"
              fallbackTitle="MOHSIN ESTATE"
              className="w-full h-full object-cover"
            />
          </div>

          <div className="lg:col-span-6 space-y-6 flex flex-col justify-center">
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#292929]">
              Serving Karachi Property Buyers, Sellers &amp; Investors
            </h2>
            <div className="w-16 h-0.5 bg-[#C6A15B]" />
            <p className="text-sm sm:text-base text-[#292929]/85 leading-relaxed">
              Operating from Korangi, Karachi, MOHSIN ESTATE brings thoughtful market research,
              attentive communication, and disciplined real estate guidance to residential families,
              property owners, and commercial enterprises.
            </p>
            <p className="text-sm text-[#77716D] leading-relaxed">
              Whether evaluating a family residence, positioning a plot or home for sale, securing
              a commercial showroom, or reviewing Karachi neighbourhood fundamentals for long-term
              investment, every consultation is handled personally and transparently.
            </p>
          </div>
        </div>
      </section>

      {/* Mission, Vision, Values */}
      <section className="bg-white border-y border-[#C6A15B]/30 py-14 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="p-7 bg-[#F5EFE7]/60 border border-[#292929]/10 rounded-sm space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#8B2635]">01</p>
            <h3 className="font-serif text-2xl font-bold text-[#292929]">Our Mission</h3>
            <p className="text-sm text-[#77716D] leading-relaxed">{siteContent.aboutMission}</p>
          </div>

          <div className="p-7 bg-[#F5EFE7]/60 border border-[#292929]/10 rounded-sm space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#8B2635]">02</p>
            <h3 className="font-serif text-2xl font-bold text-[#292929]">Our Vision</h3>
            <p className="text-sm text-[#77716D] leading-relaxed">{siteContent.aboutVision}</p>
          </div>

          <div className="p-7 bg-[#F5EFE7]/60 border border-[#292929]/10 rounded-sm space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#8B2635]">03</p>
            <h3 className="font-serif text-2xl font-bold text-[#292929]">Our Values</h3>
            <p className="text-sm text-[#77716D] leading-relaxed">{siteContent.aboutValues}</p>
          </div>
        </div>
      </section>

      {/* Advisory Pillars */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
        <div className="max-w-2xl mb-10">
          <p className="text-xs font-semibold tracking-[0.15em] uppercase text-[#8B2635]">
            How We Work
          </p>
          <h2 className="font-serif text-3xl font-bold text-[#292929] mt-1">
            Client-First Real Estate Stewardship
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            {
              title: 'Customer-First Approach',
              body: 'Every recommendation begins with your exact budget, preferred Karachi locality, timeline, and practical requirements.',
            },
            {
              title: 'Property Consultation',
              body: 'Clear, structured advice comparing residential homes, plots, apartments, and commercial units across Karachi.',
            },
            {
              title: 'Investment Guidance',
              body: 'Objective perspectives on urban corridors, rental demand, and holding horizons to support informed real estate decisions.',
            },
            {
              title: 'Professional Service',
              body: 'Responsive scheduling, direct communication, and reliable coordination from first enquiry through final handover.',
            },
          ].map((pillar) => (
            <div
              key={pillar.title}
              className="bg-white border border-[#292929]/10 p-6 rounded-sm space-y-2.5"
            >
              <h3 className="font-serif text-lg font-bold text-[#641E2B]">{pillar.title}</h3>
              <p className="text-sm text-[#77716D] leading-relaxed">{pillar.body}</p>
            </div>
          ))}
        </div>

        <div className="mt-12 bg-[#641E2B] text-white p-8 sm:p-10 rounded-sm flex flex-col md:flex-row md:items-center justify-between gap-6 border border-[#C6A15B]/45">
          <div>
            <h3 className="font-serif text-2xl font-bold text-[#D9B66F]">
              Speak With MOHSIN ESTATE
            </h3>
            <p className="text-sm text-[#F5EFE7]/85 mt-1.5">
              Visit our office in Korangi, Karachi ({siteContent.closingTime}) or connect directly
              on WhatsApp.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('/contact')}
              className="px-5 py-3 bg-[#C6A15B] text-[#292929] hover:bg-[#D9B66F] text-xs font-semibold rounded-sm inline-flex items-center gap-2"
            >
              Contact Us
              <ArrowRight className="w-4 h-4" />
            </button>
            <a
              href={buildWhatsAppUrl(siteContent.whatsappNumber)}
              target="_blank"
              rel="noopener noreferrer"
              className="px-5 py-3 border border-[#F5EFE7]/60 text-white hover:bg-white/10 text-xs font-semibold rounded-sm inline-flex items-center gap-2"
            >
              <MessageCircle className="w-4 h-4 text-[#D9B66F]" />
              WhatsApp
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
