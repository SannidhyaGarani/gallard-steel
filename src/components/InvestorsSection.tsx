import React from "react";
import { ArrowUpRight, Mail, Phone } from "lucide-react";
import { siteContent } from "@/content/siteContent";

export function InvestorsSection() {
  const { investors } = siteContent;
  const publishedLinks = investors.links.filter((l) => l.published && l.href);

  return (
    <section
      id="investors"
      className="border-b border-[#9ba3ae]/15 bg-[#0e1116] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <p className="font-mono text-xs tracking-[0.2em] text-[#e85d1a] uppercase">
              {investors.eyebrow}
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-[-0.02em] text-[#eceee9] sm:text-5xl">
              {investors.headline}
            </h2>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-[#9ba3ae]">
              {investors.description}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-6">
            {/* BSE SME Exchange Listing Card */}
            <div className="border border-[#9ba3ae]/20 bg-[#0a0c0f] p-6">
              <p className="font-mono text-[11px] tracking-[0.16em] text-[#9ba3ae] uppercase">
                {investors.listingLabel}
              </p>
              <p className="mt-3 font-display text-3xl font-bold text-[#eceee9]">
                {investors.listingValue}
              </p>
              <p className="mt-3 font-mono text-xs text-[#9ba3ae]">
                Equity Shares Listed · Gallard Steel Limited
              </p>
            </div>

            {/* Investor Grievance & Company Secretary Card */}
            <div className="border border-[#9ba3ae]/20 bg-[#0a0c0f] p-6">
              <p className="font-mono text-[11px] tracking-[0.16em] text-[#e85d1a] uppercase">
                {investors.grievanceLabel}
              </p>
              <div className="mt-4 space-y-3">
                <a
                  href={`mailto:${investors.grievanceEmail}`}
                  className="flex items-center gap-2.5 text-sm font-medium text-[#eceee9] hover:text-[#e85d1a]"
                >
                  <Mail className="h-4 w-4 text-[#e85d1a]" />
                  <span>{investors.grievanceEmail}</span>
                </a>
                <a
                  href={siteContent.company.phoneHref}
                  className="flex items-center gap-2.5 text-sm font-medium text-[#c8d0da] hover:text-[#eceee9]"
                >
                  <Phone className="h-4 w-4 text-[#9ba3ae]" />
                  <span>{investors.grievancePhone}</span>
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Statutory Filings & Disclosures — only displays links once real URLs are published */}
        <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-3">
          {publishedLinks.length > 0
            ? publishedLinks.map((doc) => (
                <a
                  key={doc.id}
                  href={doc.href!}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex flex-col justify-between border border-[#9ba3ae]/20 bg-[#0a0c0f] p-6 transition-colors hover:border-[#e85d1a]"
                >
                  <div>
                    <div className="flex items-center justify-between font-mono text-[11px] tracking-[0.16em] text-[#e85d1a] uppercase">
                      <span>{doc.category}</span>
                      <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </div>
                    <h3 className="mt-3 font-display text-lg font-bold text-[#eceee9]">
                      {doc.title}
                    </h3>
                    <p className="mt-2 text-sm text-[#9ba3ae]">{doc.description}</p>
                  </div>
                </a>
              ))
            : investors.links.map((doc) => (
                <div
                  key={doc.id}
                  className="flex flex-col justify-between border border-[#9ba3ae]/15 bg-[#0a0c0f] p-6"
                >
                  <div>
                    <div className="font-mono text-[11px] tracking-[0.16em] text-[#9ba3ae] uppercase">
                      {doc.category}
                    </div>
                    <h3 className="mt-3 font-display text-lg font-bold text-[#eceee9]">
                      {doc.title}
                    </h3>
                    <p className="mt-2 text-sm text-[#9ba3ae]">{doc.description}</p>
                  </div>
                  <p className="mt-5 font-mono text-[11px] tracking-[0.1em] text-[#c8d0da]">
                    Available via secretarial desk:{" "}
                    <a
                      href={`mailto:${investors.grievanceEmail}`}
                      className="text-[#e85d1a] underline underline-offset-4"
                    >
                      {investors.grievanceEmail}
                    </a>
                  </p>
                </div>
              ))}
        </div>
      </div>
    </section>
  );
}
