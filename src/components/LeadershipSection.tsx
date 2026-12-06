import React from "react";
import { User } from "lucide-react";
import { siteContent } from "@/content/siteContent";

export function LeadershipSection() {
  const { leadership } = siteContent;

  return (
    <section
      id="leadership"
      className="border-b border-[#9ba3ae]/15 bg-[#0a0c0f] py-20 sm:py-28 engineering-grid"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <div className="max-w-3xl">
          <p className="font-mono text-xs tracking-[0.2em] text-[#e85d1a] uppercase">
            {leadership.eyebrow}
          </p>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-[-0.02em] text-[#eceee9] sm:text-5xl">
            {leadership.headline}
          </h2>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-3">
          {leadership.profiles.map((person, idx) => (
            <article
              key={person.id}
              className="flex flex-col border border-[#9ba3ae]/20 bg-[#0e1116]"
            >
              {/* Portrait Slot */}
              <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-[#9ba3ae]/15 bg-[#14181e]">
                {person.photoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={person.photoUrl}
                    alt={`${person.name} — ${person.role}`}
                    className="h-full w-full object-cover object-top"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center gap-2 p-6 text-center engineering-grid">
                    <div className="flex h-14 w-14 items-center justify-center border border-[#9ba3ae]/30 bg-[#0a0c0f]">
                      <User className="h-6 w-6 text-[#9ba3ae]" />
                    </div>
                    <span className="mt-2 font-mono text-[10px] tracking-[0.16em] text-[#9ba3ae] uppercase">
                      EXECUTIVE PORTRAIT SLOT · 0{idx + 1}
                    </span>
                  </div>
                )}
              </div>

              <div className="flex flex-1 flex-col justify-between p-6">
                <div>
                  <p className="font-mono text-[11px] tracking-[0.16em] text-[#e85d1a] uppercase">
                    {person.role}
                  </p>
                  <h3 className="mt-2 font-display text-2xl font-bold text-[#eceee9]">
                    {person.name}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#c8d0da]">
                    {person.focus}
                  </p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
