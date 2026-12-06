import React from "react";
import { siteContent } from "@/content/siteContent";

export function Footer() {
  const { company, footer } = siteContent;

  return (
    <footer className="bg-[#0a0c0f] pt-16 pb-10">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 gap-10 border-b border-[#9ba3ae]/15 pb-12 lg:grid-cols-12">
          {/* Brand & Direct Contact */}
          <div className="lg:col-span-4">
            <p className="font-display text-xl font-bold tracking-[0.14em] text-[#eceee9] uppercase">
              {company.name}
            </p>
            <p className="mt-2 font-mono text-xs tracking-[0.14em] text-[#9ba3ae] uppercase">
              Established {company.established} · {company.city}, {company.state}
            </p>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#9ba3ae]">
              {company.tagline} — S.G. (ductile) iron, grey cast iron and special alloy castings, machined components and assemblies.
            </p>

            <div className="mt-6 space-y-2 font-mono text-xs text-[#eceee9]">
              <div>
                <span className="text-[#9ba3ae]">TEL: </span>
                <a href={company.phoneHref} className="hover:text-[#e85d1a]">
                  {company.phone}
                </a>
              </div>
              <div>
                <span className="text-[#9ba3ae]">EMAIL: </span>
                <a href={company.emailHref} className="hover:text-[#e85d1a]">
                  {company.email}
                </a>
              </div>
            </div>
          </div>

          {/* Both Addresses */}
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:col-span-5">
            <div>
              <h3 className="font-mono text-[11px] tracking-[0.18em] text-[#e85d1a] uppercase">
                {company.addresses.manufacturing.label}
              </h3>
              <address className="mt-3 not-italic text-sm leading-relaxed text-[#c8d0da]">
                <div>{company.addresses.manufacturing.line1}</div>
                <div>{company.addresses.manufacturing.line2}</div>
                <div>{company.addresses.manufacturing.line3}</div>
              </address>
            </div>

            <div>
              <h3 className="font-mono text-[11px] tracking-[0.18em] text-[#e85d1a] uppercase">
                {company.addresses.registered.label}
              </h3>
              <address className="mt-3 not-italic text-sm leading-relaxed text-[#c8d0da]">
                <div>{company.addresses.registered.line1}</div>
                <div>{company.addresses.registered.line2}</div>
                <div>{company.addresses.registered.line3}</div>
              </address>
            </div>
          </div>

          {/* Sitemap */}
          <div className="lg:col-span-3">
            <h3 className="font-mono text-[11px] tracking-[0.18em] text-[#9ba3ae] uppercase">
              SITEMAP
            </h3>
            <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2">
              {footer.sitemap.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    className="font-mono text-xs text-[#c8d0da] transition-colors hover:text-[#e85d1a]"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-8 flex flex-col justify-between gap-4 font-mono text-[11px] tracking-[0.1em] text-[#9ba3ae] sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} {company.name}. All rights reserved.</p>
          <div className="flex flex-wrap gap-6">
            {footer.legalLinks
              .filter((l) => l.published)
              .map((l) => (
                <a key={l.label} href={l.href} className="hover:text-[#eceee9]">
                  {l.label}
                </a>
              ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
