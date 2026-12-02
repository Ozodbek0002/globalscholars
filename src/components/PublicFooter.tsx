import Link from "next/link";
import { Mail, Phone, Globe } from "lucide-react";

interface PublicFooterProps {
  siteName: string;
  contactName: string;
  contactEmail: string;
  contactPhone?: string;
}

export function PublicFooter({
  siteName,
  contactName,
  contactEmail,
  contactPhone = "+998930901912",
}: PublicFooterProps) {
  return (
    <footer className="mt-auto bg-[#0f2a57] text-slate-200 border-t border-[#163b7a]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 md:grid-cols-3 gap-8">
        <div>
          <h3 className="text-white font-bold text-base mb-3">{siteName}</h3>
          <p className="text-sm text-blue-100/80 leading-relaxed">
            Open Access academic publishing portal for peer-reviewed scientific journals and
            international conferences. Licensed under Creative Commons Attribution 4.0 (CC BY 4.0).
          </p>
        </div>

        <div>
          <h4 className="text-white font-semibold text-sm mb-3 uppercase tracking-wider">
            Quick Links
          </h4>
          <ul className="space-y-2 text-sm">
            <li>
              <Link href="/" className="hover:text-white transition-colors">
                Portal Home
              </Link>
            </li>
            <li>
              <Link href="/journals/ijsir" className="hover:text-white transition-colors">
                IJSIR Flagship Journal
              </Link>
            </li>
            <li>
              <Link href="/search" className="hover:text-white transition-colors">
                Article Search
              </Link>
            </li>
            <li>
              <Link href="/submit" className="hover:text-white transition-colors">
                Submit Manuscript
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="text-white font-semibold text-sm mb-3 uppercase tracking-wider">
            Contact
          </h4>
          <ul className="space-y-2 text-sm text-blue-100/90">
            <li className="flex items-center gap-2">
              <Globe className="w-4 h-4 text-blue-300 shrink-0" />
              <span>{contactName}</span>
            </li>
            <li className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-blue-300 shrink-0" />
              <a href={`mailto:${contactEmail}`} className="hover:text-white">
                {contactEmail}
              </a>
            </li>
            <li className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-blue-300 shrink-0" />
              <span>{contactPhone}</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10 py-4 text-center text-xs text-blue-200/75">
        © {new Date().getFullYear()} {siteName}. All rights reserved.
      </div>
    </footer>
  );
}
