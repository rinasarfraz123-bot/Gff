import { useCallback, useEffect, useState } from 'react';
import { Footer } from './components/Footer.tsx';
import { Navbar } from './components/Navbar.tsx';
import { WhatsAppFloat } from './components/WhatsAppFloat.tsx';
import { AboutPage } from './pages/AboutPage.tsx';
import { AdminPage } from './pages/AdminPage.tsx';
import { ContactPage } from './pages/ContactPage.tsx';
import { HomePage } from './pages/HomePage.tsx';
import { LegalPage } from './pages/LegalPage.tsx';
import { PropertiesPage } from './pages/PropertiesPage.tsx';
import { PropertyDetailPage } from './pages/PropertyDetailPage.tsx';
import { SellPropertyPage } from './pages/SellPropertyPage.tsx';
import { ServicesPage } from './pages/ServicesPage.tsx';
import { Property, ServiceItem, SiteContent, TestimonialItem } from './types.ts';

interface BootstrapState {
  siteContent: SiteContent;
  services: ServiceItem[];
  testimonials: TestimonialItem[];
  featuredProperties: Property[];
  latestProperties: Property[];
  residentialProperties: Property[];
  commercialProperties: Property[];
}

const FALLBACK_SITE_CONTENT: SiteContent = {
  heroHeadline: 'A Legacy of Luxury. A Future of Possibilities.',
  heroSubtext:
    'Discover exceptional properties and explore remarkable real estate opportunities with MOHSIN ESTATE. Your trusted partner in finding the right property in Karachi.',
  aboutHeadline: 'Building Trust. Creating Opportunities.',
  aboutIntro:
    'MOHSIN ESTATE is a real estate agency based in Korangi, Karachi, dedicated to guiding residential homebuyers, property owners, landlords, tenants, and commercial investors.',
  aboutMission:
    'To provide attentive, transparent, and well-researched property consultation across Karachi.',
  aboutVision:
    'To stand as a respected and enduring name in Karachi real estate recognized for integrity and thoughtful client stewardship.',
  aboutValues:
    'Client-first diligence, honest market communication, and disciplined attention to residential and commercial fundamentals.',
  businessAddress:
    'R4H6+8P7, KDA Employees Road, Allahwala Town - Sector 31B, Allah Wala Town Sector 31 C2, Korangi, Karachi, Pakistan.',
  businessPhone: '+92 336 2842584',
  whatsappNumber: '+923362842584',
  closingTime: 'Open until 9:30 PM',
  socialFacebook: '',
  socialInstagram: '',
  socialLinkedin: '',
};

export default function App() {
  const [routeUrl, setRouteUrl] = useState(
    () => window.location.pathname + window.location.search
  );
  const [data, setData] = useState<BootstrapState | null>(null);

  const loadBootstrap = useCallback(async () => {
    try {
      const res = await fetch('/api/bootstrap');
      if (res.ok) {
        setData(await res.json());
      }
    } catch {
      // Keep fallback content cleanly if offline
    }
  }, []);

  useEffect(() => {
    loadBootstrap();
  }, [loadBootstrap]);

  useEffect(() => {
    const onPopState = () => {
      setRouteUrl(window.location.pathname + window.location.search);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((path: string) => {
    window.history.pushState({}, '', path);
    setRouteUrl(path);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  const [pathname, queryString = ''] = routeUrl.split('?');
  const siteContent = data?.siteContent || FALLBACK_SITE_CONTENT;
  const isAdminRoute = pathname.startsWith('/admin');

  const propertyDetailMatch = /^\/properties\/(\d+)$/.exec(pathname);

  const renderPage = () => {
    if (isAdminRoute) {
      return <AdminPage onRefreshPublicData={loadBootstrap} onNavigate={navigate} />;
    }
    if (propertyDetailMatch) {
      return (
        <PropertyDetailPage
          propertyId={Number(propertyDetailMatch[1])}
          siteContent={siteContent}
          onNavigate={navigate}
        />
      );
    }
    if (pathname === '/properties') {
      return (
        <PropertiesPage
          siteContent={siteContent}
          queryString={queryString}
          onNavigate={navigate}
        />
      );
    }
    if (pathname === '/buy') {
      return (
        <PropertiesPage
          siteContent={siteContent}
          initialPurpose="For Sale"
          queryString={queryString}
          onNavigate={navigate}
        />
      );
    }
    if (pathname === '/rent') {
      return (
        <PropertiesPage
          siteContent={siteContent}
          initialPurpose="For Rent"
          queryString={queryString}
          onNavigate={navigate}
        />
      );
    }
    if (pathname === '/sell') {
      return <SellPropertyPage siteContent={siteContent} />;
    }
    if (pathname === '/about') {
      return <AboutPage siteContent={siteContent} onNavigate={navigate} />;
    }
    if (pathname === '/services') {
      return (
        <ServicesPage
          services={data?.services || []}
          siteContent={siteContent}
          onNavigate={navigate}
        />
      );
    }
    if (pathname === '/contact') {
      return <ContactPage siteContent={siteContent} />;
    }
    if (pathname === '/privacy-policy') {
      return <LegalPage mode="privacy" siteContent={siteContent} />;
    }
    if (pathname === '/terms') {
      return <LegalPage mode="terms" siteContent={siteContent} />;
    }

    return (
      <HomePage
        siteContent={siteContent}
        featuredProperties={data?.featuredProperties || []}
        latestProperties={data?.latestProperties || []}
        residentialProperties={data?.residentialProperties || []}
        commercialProperties={data?.commercialProperties || []}
        services={data?.services || []}
        testimonials={data?.testimonials || []}
        onNavigate={navigate}
      />
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F5EFE7] text-[#292929]">
      <Navbar currentPath={pathname} onNavigate={navigate} />
      <main className="flex-1">{renderPage()}</main>
      {!isAdminRoute && <Footer siteContent={siteContent} onNavigate={navigate} />}
      {!isAdminRoute && <WhatsAppFloat whatsappNumber={siteContent.whatsappNumber} />}
    </div>
  );
}
