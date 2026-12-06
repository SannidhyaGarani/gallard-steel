"use client";

import React, { useState } from "react";
import { Menu, X } from "lucide-react";
import { siteContent } from "@/content/siteContent";

export function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-[#9ba3ae]/15 bg-[#0a0c0f]/92 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-4 sm:px-6 lg:px-10">
        {/* Logo Slot */}
        <a
          href="#top"
          className="group flex items-center gap-3 focus-visible:outline-2 focus-visible:outline-[#e85d1a]"
          aria-label={`${siteContent.company.name} — Home`}
        >
          {siteContent.company.logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={siteContent.company.logoUrl}
              alt={siteContent.company.name}
              className="h-8 w-auto object-contain"
            />
          ) : (
            <div className="flex items-center gap-3">
              <div className="relative flex h-9 w-9 items-center justify-center border border-[#9ba3ae]/35 bg-[#14181e]">
                <svg
                  viewBox="0 0 32 32"
                  className="h-5 w-5 text-[#eceee9]"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M22 9H11C9.34 9 8 10.34 8 12V20C8 21.66 9.34 23 11 23H21V16H15"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="square"
                  />
                  <rect x="20" y="15" width="4" height="4" fill="#e85d1a" />
                </svg>
              </div>
              <div className="flex flex-col leading-none">
                <span className="font-display text-sm font-bold tracking-[0.16em] text-[#eceee9] uppercase sm:text-base">
                  {siteContent.company.shortName}
                </span>
                <span className="mt-1 font-mono text-[10px] tracking-[0.2em] text-[#9ba3ae] uppercase">
                  LIMITED · EST. {siteContent.company.established}
                </span>
              </div>
            </div>
          )}
        </a>

        {/* Desktop Navigation */}
        <nav aria-label="Primary Navigation" className="hidden items-center gap-6 xl:gap-8 lg:flex">
          {siteContent.header.navLinks.map((item) => (
            <a
              key={item.label}
              href={item.href}
              className="font-mono text-xs tracking-[0.12em] text-[#c8d0da] uppercase transition-colors hover:text-[#eceee9]"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-3">
          <a
            href={siteContent.header.ctaHref}
            className="hidden bg-[#e85d1a] px-4 py-2.5 font-mono text-xs font-semibold tracking-[0.12em] text-[#0a0c0f] uppercase transition-colors hover:bg-[#ff7a2f] sm:inline-flex"
          >
            {siteContent.header.ctaLabel}
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            className="inline-flex h-10 w-10 items-center justify-center border border-[#9ba3ae]/30 bg-[#14181e] text-[#eceee9] lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          id="mobile-nav-drawer"
          className="border-t border-[#9ba3ae]/15 bg-[#0a0c0f] px-4 py-5 lg:hidden"
        >
          <nav aria-label="Mobile Navigation" className="flex flex-col gap-3">
            {siteContent.header.navLinks.map((item) => (
              <a
                key={item.label}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="border-b border-[#9ba3ae]/10 py-2 font-mono text-xs tracking-[0.16em] text-[#c8d0da] uppercase hover:text-[#eceee9]"
              >
                {item.label}
              </a>
            ))}
            <a
              href={siteContent.header.ctaHref}
              onClick={() => setMobileOpen(false)}
              className="mt-2 inline-flex justify-center bg-[#e85d1a] px-4 py-3 font-mono text-xs font-semibold tracking-[0.14em] text-[#0a0c0f] uppercase"
            >
              {siteContent.header.ctaLabel}
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}
