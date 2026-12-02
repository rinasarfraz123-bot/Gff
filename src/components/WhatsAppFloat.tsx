import { MessageCircle } from 'lucide-react';
import { buildWhatsAppUrl } from '../utils/format.ts';

interface WhatsAppFloatProps {
  whatsappNumber: string;
}

export function WhatsAppFloat({ whatsappNumber }: WhatsAppFloatProps) {
  const href = buildWhatsAppUrl(whatsappNumber);

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with MOHSIN ESTATE on WhatsApp"
      className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2.5 bg-[#641E2B] hover:bg-[#8B2635] text-white border border-[#C6A15B] px-4 py-3 rounded-sm shadow-lg transition-transform hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C6A15B]"
    >
      <MessageCircle className="w-5 h-5 text-[#D9B66F]" />
      <span className="hidden sm:inline text-xs font-semibold tracking-wide whitespace-nowrap">
        WhatsApp Us
      </span>
    </a>
  );
}
