import { Menu, X } from 'lucide-react';
import { useState } from 'react';

interface NavbarProps {
  currentPath: string;
  onNavigate: (path: string) => void;
}

export function Navbar({ currentPath, onNavigate }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { label: 'Home', path: '/' },
    { label: 'Properties', path: '/properties' },
    { label: 'Buy Property', path: '/buy' },
    { label: 'Rent Property', path: '/rent' },
    { label: 'About Us', path: '/about' },
    { label: 'Contact Us', path: '/contact' },
  ];

  const handleNav = (path: string) => {
    setMobileOpen(false);
    onNavigate(path);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#641E2B] text-white border-b border-[#C6A15B]/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 lg:h-20 flex items-center justify-between gap-6">
        {/* Zone 1: Single clean brand wordmark */}
        <button
          type="button"
          onClick={() => handleNav('/')}
          className="font-serif text-lg sm:text-xl lg:text-2xl font-bold tracking-[0.06em] text-[#D9B66F] hover:text-white transition-colors whitespace-nowrap shrink-0 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C6A15B]"
        >
          MOHSIN ESTATE
        </button>

        {/* Zone 2: Clean single-line navigation links */}
        <nav className="hidden lg:flex items-center gap-6" aria-label="Primary Navigation">
          {navLinks.map((item) => {
            const active =
              item.path === '/'
                ? currentPath === '/'
                : currentPath.startsWith(item.path);
            return (
              <button
                key={item.path}
                type="button"
                onClick={() => handleNav(item.path)}
                className={`text-sm font-medium transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 ${
                  active
                    ? 'text-[#D9B66F] border-[#C6A15B]'
                    : 'text-[#F5EFE7]/90 border-transparent hover:text-[#D9B66F] hover:border-[#C6A15B]/60'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Gold-highlighted List Your Property primary CTA + Mobile toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleNav('/sell')}
            className="hidden sm:inline-flex items-center justify-center px-4 py-2.5 text-xs lg:text-sm font-semibold bg-[#C6A15B] text-[#292929] hover:bg-[#D9B66F] transition-colors rounded-sm whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            List Your Property
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="lg:hidden p-2.5 text-[#F5EFE7] hover:text-[#D9B66F] transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center"
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="lg:hidden bg-[#531723] border-t border-[#C6A15B]/25 px-4 py-4 space-y-1">
          {[
            ...navLinks,
            { label: 'Sell Property', path: '/sell' },
            { label: 'Our Services', path: '/services' },
          ].map((item) => {
            const active =
              item.path === '/'
                ? currentPath === '/'
                : currentPath.startsWith(item.path);
            return (
              <button
                key={item.path}
                type="button"
                onClick={() => handleNav(item.path)}
                className={`block w-full text-left px-3 py-3 text-sm font-medium rounded-sm transition-colors ${
                  active
                    ? 'bg-[#641E2B] text-[#D9B66F]'
                    : 'text-[#F5EFE7] hover:bg-[#641E2B]/60 hover:text-[#D9B66F]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
          <div className="pt-2">
            <button
              type="button"
              onClick={() => handleNav('/sell')}
              className="w-full py-3 px-4 text-sm font-semibold bg-[#C6A15B] text-[#292929] hover:bg-[#D9B66F] transition-colors rounded-sm text-center"
            >
              List Your Property
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
