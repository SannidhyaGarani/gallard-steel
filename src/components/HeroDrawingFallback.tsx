"use client";

import React from "react";
import { siteContent } from "@/content/siteContent";

/**
 * Technical orthographic blueprint of the Traction Motor Gear Case.
 * Renders immediately on first paint (0ms, zero WebGL dependency) for State 1 (DRAWING)
 * and serves as the still-image/CAD plate fallback across all 7 states when WebGL is disabled.
 */
export function HeroDrawingPlate({
  activeState,
  opacity = 1,
  isFallbackMode = false,
}: {
  activeState: number;
  opacity?: number;
  isFallbackMode?: boolean;
}) {
  const { drawingBlock } = siteContent.hero;
  const showHeatGlow = activeState === 3;
  const showMould = activeState === 2 || activeState === 3;
  const showNodules = activeState === 4;
  const showScan = activeState === 5;
  const showBogie = activeState === 6;

  return (
    <div
      style={{ opacity }}
      className="pointer-events-none absolute inset-0 flex items-center justify-center p-2 transition-opacity duration-300 md:p-6"
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 1200 720"
        preserveAspectRatio="xMidYMid meet"
        className="h-full w-full max-w-[1280px] select-none"
        fill="none"
      >
        <defs>
          <radialGradient id="moltenGlowFallback" cx="50%" cy="50%" r="45%">
            <stop offset="0%" stopColor="#ff9a44" stopOpacity="0.6" />
            <stop offset="55%" stopColor="#e85d1a" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#0a0c0f" stopOpacity="0" />
          </radialGradient>
          <pattern id="sectionHatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <line x1="0" y1="0" x2="0" y2="8" stroke="#9ba3ae" strokeOpacity="0.22" strokeWidth="1" />
          </pattern>
        </defs>

        {/* Outer Engineering Sheet Border */}
        <rect
          x="36"
          y="28"
          width="1128"
          height="664"
          stroke="#9ba3ae"
          strokeOpacity="0.22"
          strokeWidth="1"
        />

        {/* Molten ambient glow for State 4 fallback */}
        {showHeatGlow && (
          <rect x="36" y="28" width="1128" height="664" fill="url(#moltenGlowFallback)" />
        )}

        {/* Centre lines (dash-dot convention) */}
        <line
          x1="120"
          y1="350"
          x2="1080"
          y2="350"
          stroke="#9ba3ae"
          strokeOpacity="0.28"
          strokeDasharray="18 6 3 6"
          strokeWidth="1"
        />
        <line
          x1="470"
          y1="100"
          x2="470"
          y2="600"
          stroke="#9ba3ae"
          strokeOpacity="0.28"
          strokeDasharray="18 6 3 6"
          strokeWidth="1"
        />
        <line
          x1="760"
          y1="140"
          x2="760"
          y2="520"
          stroke="#9ba3ae"
          strokeOpacity="0.24"
          strokeDasharray="18 6 3 6"
          strokeWidth="1"
        />

        {/* Sand Mould Outline (States 3–4 fallback) */}
        {showMould && (
          <g opacity="0.85">
            <rect
              x="255"
              y="135"
              width="660"
              height="195"
              stroke="#9ba3ae"
              strokeDasharray="6 4"
              strokeWidth="1.2"
              fill="#14181e"
              fillOpacity="0.55"
            />
            <rect
              x="255"
              y="340"
              width="660"
              height="195"
              stroke="#9ba3ae"
              strokeDasharray="6 4"
              strokeWidth="1.2"
              fill="#14181e"
              fillOpacity="0.55"
            />
            <text x="270" y="156" fill="#9ba3ae" fontSize="11" fontFamily="monospace" letterSpacing="2">
              COPE HALF — SAND MOULD
            </text>
            <text x="270" y="522" fill="#9ba3ae" fontSize="11" fontFamily="monospace" letterSpacing="2">
              DRAG HALF — SAND MOULD
            </text>
          </g>
        )}

        {/* Bogie Frame Silhouette (State 7 fallback) */}
        {showBogie && (
          <g opacity="0.72">
            <line x1="120" y1="540" x2="1080" y2="540" stroke="#9ba3ae" strokeWidth="2.5" />
            <circle cx="310" cy="435" r="102" stroke="#9ba3ae" strokeWidth="2" />
            <circle cx="310" cy="435" r="78" stroke="#9ba3ae" strokeOpacity="0.4" strokeWidth="1" />
            <circle cx="890" cy="435" r="102" stroke="#9ba3ae" strokeWidth="2" />
            <circle cx="890" cy="435" r="78" stroke="#9ba3ae" strokeOpacity="0.4" strokeWidth="1" />
            <rect x="240" y="310" width="720" height="44" stroke="#c8d0da" strokeWidth="1.6" fill="#14181e" fillOpacity="0.45" />
          </g>
        )}

        {/* Primary Traction Motor Gear Case Orthographic Elevation */}
        <g
          transform={showBogie ? "translate(40, -10) scale(0.88)" : "translate(0, 0)"}
          opacity={showNodules ? 0.2 : 1}
        >
          {/* Main Axle Drum */}
          <circle
            cx="470"
            cy="350"
            r="146"
            stroke={showHeatGlow ? "#ff7a2f" : "#c8d0da"}
            strokeWidth={isFallbackMode ? "2" : "1.4"}
            fill={showHeatGlow ? "#e85d1a" : "url(#sectionHatch)"}
            fillOpacity={showHeatGlow ? 0.25 : 0.35}
          />
          <circle cx="470" cy="350" r="88" stroke="#9ba3ae" strokeWidth="1.2" />
          <circle cx="470" cy="350" r="64" stroke="#e85d1a" strokeOpacity="0.75" strokeDasharray="5 3" strokeWidth="1.1" />

          {/* Pinion Drum */}
          <circle
            cx="760"
            cy="308"
            r="102"
            stroke={showHeatGlow ? "#ff7a2f" : "#c8d0da"}
            strokeWidth={isFallbackMode ? "2" : "1.4"}
            fill={showHeatGlow ? "#e85d1a" : "url(#sectionHatch)"}
            fillOpacity={showHeatGlow ? 0.22 : 0.3}
          />
          <circle cx="760" cy="308" r="54" stroke="#9ba3ae" strokeWidth="1.2" />

          {/* Split Flange Contour & Connecting Housing */}
          <path
            d="M312 356 L878 272 L878 302 L312 386 Z"
            stroke="#eceee9"
            strokeOpacity="0.78"
            strokeWidth="1.3"
            fill="#14181e"
            fillOpacity="0.7"
          />
          <path
            d="M470 204 L760 206 M470 496 L760 410"
            stroke="#c8d0da"
            strokeWidth="1.4"
          />

          {/* Section A-A Cutting Plane Marks */}
          <line x1="470" y1="150" x2="470" y2="185" stroke="#e85d1a" strokeWidth="2.2" />
          <line x1="470" y1="515" x2="470" y2="550" stroke="#e85d1a" strokeWidth="2.2" />
          <text x="480" y="168" fill="#e85d1a" fontSize="13" fontFamily="monospace" fontWeight="600">
            SEC A-A
          </text>
          <text x="480" y="542" fill="#e85d1a" fontSize="13" fontFamily="monospace" fontWeight="600">
            A
          </text>

          {/* Dimension Witness Lines (non-numeric geometric callouts) */}
          <line x1="324" y1="120" x2="324" y2="350" stroke="#9ba3ae" strokeOpacity="0.35" strokeWidth="0.9" />
          <line x1="862" y1="120" x2="862" y2="308" stroke="#9ba3ae" strokeOpacity="0.35" strokeWidth="0.9" />
          <line x1="324" y1="128" x2="862" y2="128" stroke="#9ba3ae" strokeOpacity="0.55" strokeWidth="1" />
          <text x="530" y="121" fill="#9ba3ae" fontSize="11" fontFamily="monospace" letterSpacing="2">
            HOUSING SPAN DATUM
          </text>
        </g>

        {/* S.G. Iron Spheroidal Graphite Nodules (State 5 fallback) */}
        {showNodules && (
          <g>
            {[
              [420, 290, 26],
              [525, 250, 19],
              [630, 320, 28],
              [490, 395, 22],
              [715, 280, 20],
              [590, 425, 24],
              [370, 385, 18],
              [675, 395, 17],
            ].map(([cx, cy, r], idx) => (
              <g key={idx}>
                <circle cx={cx} cy={cy} r={r * 1.45} stroke="#9ba3ae" strokeOpacity="0.3" strokeDasharray="3 3" />
                <circle cx={cx} cy={cy} r={r} fill="#1f252e" stroke="#c8d0da" strokeWidth="1.8" />
              </g>
            ))}
            <text x="380" y="490" fill="#eceee9" fontSize="13" fontFamily="monospace" letterSpacing="2">
              SPHEROIDAL GRAPHITE NODULES IN DUCTILE MATRIX
            </text>
          </g>
        )}

        {/* Metrology Scan Line (State 6 fallback) */}
        {showScan && (
          <g>
            <line x1="620" y1="130" x2="620" y2="550" stroke="#e85d1a" strokeWidth="2.2" />
            <rect x="590" y="130" width="30" height="420" fill="#e85d1a" fillOpacity="0.09" />
            <text x="634" y="160" fill="#e85d1a" fontSize="11" fontFamily="monospace" letterSpacing="2">
              METROLOGY SCAN SWEEP
            </text>
          </g>
        )}

        {/* Engineering Title Block (Bottom Right) */}
        <g transform="translate(836, 566)">
          <rect width="312" height="110" fill="#0a0c0f" fillOpacity="0.88" stroke="#9ba3ae" strokeOpacity="0.38" />
          <line x1="0" y1="32" x2="312" y2="32" stroke="#9ba3ae" strokeOpacity="0.28" />
          <line x1="0" y1="68" x2="312" y2="68" stroke="#9ba3ae" strokeOpacity="0.28" />
          <line x1="168" y1="68" x2="168" y2="110" stroke="#9ba3ae" strokeOpacity="0.28" />

          <text x="12" y="21" fill="#eceee9" fontSize="11" fontFamily="monospace" letterSpacing="1.6">
            {drawingBlock.partTitle}
          </text>
          <text x="12" y="54" fill="#9ba3ae" fontSize="10" fontFamily="monospace" letterSpacing="1.2">
            MATL: {drawingBlock.materialSpec}
          </text>
          <text x="12" y="93" fill="#e85d1a" fontSize="10" fontFamily="monospace" letterSpacing="1.2">
            DWG: {drawingBlock.drawingRef}
          </text>
          <text x="180" y="93" fill="#9ba3ae" fontSize="10" fontFamily="monospace" letterSpacing="1">
            {drawingBlock.projection} · {drawingBlock.unit}
          </text>
        </g>
      </svg>
    </div>
  );
}
