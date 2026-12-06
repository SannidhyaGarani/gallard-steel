import React from "react";
import { MapPin, Film, Camera } from "lucide-react";
import { siteContent } from "@/content/siteContent";

function IndorePithampurMap() {
  return (
    <div className="relative aspect-[16/10] w-full overflow-hidden border border-[#9ba3ae]/20 bg-[#0a0c0f] engineering-grid-dense">
      <svg
        viewBox="0 0 680 420"
        className="h-full w-full"
        fill="none"
        role="img"
        aria-label="Stylised industrial corridor map connecting Indore Registered Office and Pithampur Manufacturing Facility"
      >
        {/* Topographic contour rings */}
        <ellipse cx="470" cy="145" rx="150" ry="95" stroke="#9ba3ae" strokeOpacity="0.09" />
        <ellipse cx="470" cy="145" rx="95" ry="60" stroke="#9ba3ae" strokeOpacity="0.12" />
        <ellipse cx="205" cy="285" rx="160" ry="100" stroke="#9ba3ae" strokeOpacity="0.09" />
        <ellipse cx="205" cy="285" rx="100" ry="62" stroke="#9ba3ae" strokeOpacity="0.12" />

        {/* Industrial Corridor Route (Indore <-> Rau <-> Pithampur Sector-3) */}
        <path
          d="M470 145 C 405 180, 365 215, 325 235 C 280 258, 248 272, 205 285"
          stroke="#e85d1a"
          strokeWidth="2.4"
          strokeDasharray="6 4"
        />
        <path
          d="M90 340 L205 285 L325 235 L470 145 L605 90"
          stroke="#9ba3ae"
          strokeOpacity="0.24"
          strokeWidth="1.2"
        />

        {/* Intermediate Rau Junction */}
        <circle cx="325" cy="235" r="5" fill="#14181e" stroke="#9ba3ae" strokeWidth="1.5" />
        <text x="338" y="246" fill="#9ba3ae" fontSize="10" fontFamily="monospace" letterSpacing="1.4">
          RAU CORRIDOR
        </text>

        {/* Indore Node (Registered Office) */}
        <g transform="translate(470, 145)">
          <circle r="18" stroke="#c8d0da" strokeOpacity="0.35" />
          <circle r="6" fill="#eceee9" />
          <rect x="-132" y="-58" width="210" height="42" fill="#0a0c0f" fillOpacity="0.92" stroke="#9ba3ae" strokeOpacity="0.35" />
          <text x="-122" y="-41" fill="#eceee9" fontSize="10" fontFamily="monospace" fontWeight="600" letterSpacing="1.4">
            INDORE · REGISTERED OFFICE
          </text>
          <text x="-122" y="-26" fill="#9ba3ae" fontSize="9.5" fontFamily="monospace">
            Khatiwala Tank, Indore (M.P.)
          </text>
        </g>

        {/* Pithampur Node (Manufacturing Unit) */}
        <g transform="translate(205, 285)">
          <circle r="24" stroke="#e85d1a" strokeOpacity="0.45" />
          <circle r="13" stroke="#e85d1a" strokeOpacity="0.8" />
          <rect x="-6" y="-6" width="12" height="12" fill="#e85d1a" />
          <rect x="-150" y="24" width="250" height="44" fill="#0a0c0f" fillOpacity="0.94" stroke="#e85d1a" strokeOpacity="0.65" />
          <text x="-140" y="42" fill="#e85d1a" fontSize="10" fontFamily="monospace" fontWeight="600" letterSpacing="1.4">
            PITHAMPUR · MANUFACTURING WORKS
          </text>
          <text x="-140" y="57" fill="#eceee9" fontSize="9.5" fontFamily="monospace">
            Plot 66, Sector-3, IGC, Dhar (M.P.)
          </text>
        </g>

        {/* Compass / Coordinate Grid Legend */}
        <g transform="translate(36, 36)">
          <text x="0" y="10" fill="#9ba3ae" fontSize="10" fontFamily="monospace" letterSpacing="1.8">
            MADHYA PRADESH · INDORE–PITHAMPUR BELT
          </text>
        </g>
      </svg>
    </div>
  );
}

export function FacilitySection() {
  const { facility } = siteContent;

  return (
    <section
      id="facility"
      className="border-b border-[#9ba3ae]/15 bg-[#0e1116] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <div className="max-w-3xl">
          <p className="font-mono text-xs tracking-[0.2em] text-[#e85d1a] uppercase">
            {facility.eyebrow}
          </p>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-[-0.02em] text-[#eceee9] sm:text-5xl">
            {facility.headline}
          </h2>
          <p className="mt-4 text-base leading-relaxed text-[#9ba3ae]">
            {facility.description}
          </p>
        </div>

        {/* Media Slots (Photo + Video) & Map Grid */}
        <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left: Replaceable Photo & Video Slots */}
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:col-span-6 lg:grid-cols-1">
            {/* Plant Photo Slot */}
            <figure className="overflow-hidden border border-[#9ba3ae]/20 bg-[#0a0c0f]">
              <div className="relative aspect-[16/9] w-full">
                {facility.mediaSlots.plantPhotoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={facility.mediaSlots.plantPhotoUrl}
                    alt={facility.mediaSlots.plantPhotoCaption}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center gap-3 p-6 text-center engineering-grid">
                    <Camera className="h-7 w-7 text-[#9ba3ae]" />
                    <span className="font-mono text-xs tracking-[0.16em] text-[#c8d0da] uppercase">
                      PLANT PHOTOGRAPHY SLOT
                    </span>
                    <span className="max-w-xs font-mono text-[11px] text-[#9ba3ae]">
                      Editable in siteContent.ts → facility.mediaSlots.plantPhotoUrl
                    </span>
                  </div>
                )}
              </div>
              <figcaption className="border-t border-[#9ba3ae]/15 px-4 py-3 font-mono text-[11px] tracking-[0.1em] text-[#9ba3ae] uppercase">
                {facility.mediaSlots.plantPhotoCaption}
              </figcaption>
            </figure>

            {/* Plant Video Slot */}
            <figure className="overflow-hidden border border-[#9ba3ae]/20 bg-[#0a0c0f]">
              <div className="relative aspect-[16/9] w-full">
                {facility.mediaSlots.plantVideoUrl ? (
                  <video
                    controls
                    preload="metadata"
                    poster={facility.mediaSlots.plantVideoPosterUrl ?? undefined}
                    className="h-full w-full object-cover"
                  >
                    <source src={facility.mediaSlots.plantVideoUrl} type="video/mp4" />
                  </video>
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center gap-3 p-6 text-center engineering-grid">
                    <Film className="h-7 w-7 text-[#e85d1a]" />
                    <span className="font-mono text-xs tracking-[0.16em] text-[#c8d0da] uppercase">
                      OPERATIONS VIDEO SLOT
                    </span>
                    <span className="max-w-xs font-mono text-[11px] text-[#9ba3ae]">
                      Editable in siteContent.ts → facility.mediaSlots.plantVideoUrl
                    </span>
                  </div>
                )}
              </div>
              <figcaption className="border-t border-[#9ba3ae]/15 px-4 py-3 font-mono text-[11px] tracking-[0.1em] text-[#9ba3ae] uppercase">
                {facility.mediaSlots.plantVideoCaption}
              </figcaption>
            </figure>
          </div>

          {/* Right: Stylised Indore–Pithampur Map + Address Cards */}
          <div className="flex flex-col justify-between gap-6 lg:col-span-6">
            <IndorePithampurMap />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {facility.locations.map((loc) => (
                <div key={loc.code} className="border border-[#9ba3ae]/20 bg-[#0a0c0f] p-5">
                  <div className="flex items-center gap-2 font-mono text-[11px] tracking-[0.16em] text-[#e85d1a] uppercase">
                    <MapPin className="h-3.5 w-3.5" />
                    <span>{loc.code}</span>
                  </div>
                  <h3 className="mt-2 font-display text-lg font-bold text-[#eceee9]">
                    {loc.name}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#c8d0da]">
                    {loc.address}
                  </p>
                  <p className="mt-3 font-mono text-[11px] text-[#9ba3ae]">
                    {loc.role}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
