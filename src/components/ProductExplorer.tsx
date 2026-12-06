"use client";

import React, { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { Layers, List, Box, Scissors } from "lucide-react";
import { siteContent } from "@/content/siteContent";
import { useWebGLSupport } from "@/hooks/useWebGLSupport";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

const ProductStageScene = dynamic(
  () => import("./three/ProductStageScene").then((m) => m.ProductStageScene),
  { ssr: false }
);

function ProductStaticPlate({ name, exploded, sectionCut }: { name: string; exploded: boolean; sectionCut: boolean }) {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center p-8 engineering-grid-dense">
      <svg viewBox="0 0 420 260" className="h-56 w-full max-w-md" fill="none" aria-hidden="true">
        <rect x="20" y="20" width="380" height="220" stroke="#9ba3ae" strokeOpacity="0.24" />
        <circle cx="210" cy="130" r={exploded ? 76 : 64} stroke="#c8d0da" strokeWidth="1.6" />
        <circle
          cx="210"
          cy="130"
          r="38"
          stroke="#e85d1a"
          strokeDasharray={sectionCut ? "6 4" : undefined}
          strokeWidth="1.4"
        />
        <line x1="80" y1="130" x2="340" y2="130" stroke="#9ba3ae" strokeOpacity="0.35" strokeDasharray="12 4 2 4" />
        <line x1="210" y1="42" x2="210" y2="218" stroke="#9ba3ae" strokeOpacity="0.35" strokeDasharray="12 4 2 4" />
      </svg>
      <p className="mt-2 font-mono text-xs tracking-[0.16em] text-[#9ba3ae] uppercase">
        {name} · {exploded ? "EXPLODED VIEW" : sectionCut ? "SECTION CUT" : "STANDARD VIEW"}
      </p>
    </div>
  );
}

export function ProductExplorer() {
  const sectionRef = useRef<HTMLElement>(null);
  const [selectedId, setSelectedId] = useState<string>(siteContent.products[0].id);
  const [viewMode, setViewMode] = useState<"stage" | "list">("stage");
  const [exploded, setExploded] = useState(false);
  const [sectionCut, setSectionCut] = useState(false);
  const [isInView, setIsInView] = useState(false);

  const webglSupported = useWebGLSupport();
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => setIsInView(entry.isIntersecting),
      { threshold: 0.05 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const activeProduct =
    siteContent.products.find((p) => p.id === selectedId) ?? siteContent.products[0];

  return (
    <section
      id="products"
      ref={sectionRef}
      className="border-b border-[#9ba3ae]/15 bg-[#0e1116] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        {/* Section Header + Mode Switcher */}
        <div className="flex flex-col justify-between gap-6 border-b border-[#9ba3ae]/15 pb-8 lg:flex-row lg:items-end">
          <div>
            <p className="font-mono text-xs tracking-[0.2em] text-[#e85d1a] uppercase">
              03 · PRODUCT EXPLORER
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-[-0.02em] text-[#eceee9] sm:text-5xl">
              Eight core castings & machined assemblies.
            </h2>
          </div>

          <div
            role="group"
            aria-label="Product Explorer View Mode"
            className="inline-flex border border-[#9ba3ae]/25 bg-[#0a0c0f] p-1 self-start lg:self-auto"
          >
            <button
              type="button"
              onClick={() => setViewMode("stage")}
              aria-pressed={viewMode === "stage"}
              className={`inline-flex items-center gap-2 px-3.5 py-2 font-mono text-xs tracking-[0.12em] uppercase transition-colors ${
                viewMode === "stage"
                  ? "bg-[#e85d1a] text-[#0a0c0f] font-semibold"
                  : "text-[#c8d0da] hover:text-[#eceee9]"
              }`}
            >
              <Box className="h-3.5 w-3.5" />
              3D Inspection Stage
            </button>
            <button
              type="button"
              onClick={() => setViewMode("list")}
              aria-pressed={viewMode === "list"}
              className={`inline-flex items-center gap-2 px-3.5 py-2 font-mono text-xs tracking-[0.12em] uppercase transition-colors ${
                viewMode === "list"
                  ? "bg-[#e85d1a] text-[#0a0c0f] font-semibold"
                  : "text-[#c8d0da] hover:text-[#eceee9]"
              }`}
            >
              <List className="h-3.5 w-3.5" />
              Plain List View
            </button>
          </div>
        </div>

        {viewMode === "stage" ? (
          <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Left Selector Column */}
            <div className="lg:col-span-4">
              <div className="border border-[#9ba3ae]/15 bg-[#0a0c0f]">
                <div className="border-b border-[#9ba3ae]/15 px-4 py-3 font-mono text-[11px] tracking-[0.16em] text-[#9ba3ae] uppercase">
                  SELECT COMPONENT (01–08)
                </div>
                <ul className="divide-y divide-[#9ba3ae]/10">
                  {siteContent.products.map((product, idx) => {
                    const isSelected = product.id === activeProduct.id;
                    return (
                      <li key={product.id}>
                        <button
                          type="button"
                          onClick={() => setSelectedId(product.id)}
                          aria-current={isSelected ? "true" : undefined}
                          className={`flex w-full items-center justify-between px-4 py-3.5 text-left transition-colors ${
                            isSelected
                              ? "bg-[#1a1f27] text-[#eceee9] border-l-2 border-[#e85d1a]"
                              : "text-[#9ba3ae] hover:bg-[#14181e] hover:text-[#eceee9]"
                          }`}
                        >
                          <div>
                            <span className="mr-3 font-mono text-[11px] text-[#e85d1a]">
                              {String(idx + 1).padStart(2, "0")}
                            </span>
                            <span className="font-display text-sm font-semibold sm:text-base">
                              {product.name}
                            </span>
                          </div>
                          <span className="font-mono text-[10px] tracking-[0.12em] text-[#9ba3ae] uppercase">
                            {product.sectorFocus.split("&")[0].trim()}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>

            {/* Right Interactive 3D Stage & Spec Card */}
            <div className="flex flex-col gap-6 lg:col-span-8">
              <div className="relative aspect-[16/10] w-full overflow-hidden border border-[#9ba3ae]/20 bg-[#0a0c0f]">
                {webglSupported ? (
                  <ProductStageScene
                    slotKey={activeProduct.modelSlot}
                    exploded={exploded}
                    sectionCut={sectionCut}
                    isInView={isInView}
                    reducedMotion={reducedMotion}
                  />
                ) : activeProduct.imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={activeProduct.imageUrl}
                    alt={activeProduct.name}
                    className="h-full w-full object-contain"
                  />
                ) : (
                  <ProductStaticPlate
                    name={activeProduct.name}
                    exploded={exploded}
                    sectionCut={sectionCut}
                  />
                )}

                {/* Stage Controls Overlay */}
                <div className="absolute top-3 left-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setExploded((prev) => !prev)}
                    aria-pressed={exploded}
                    className={`inline-flex items-center gap-1.5 border px-3 py-1.5 font-mono text-[11px] tracking-[0.12em] uppercase transition-colors ${
                      exploded
                        ? "border-[#e85d1a] bg-[#e85d1a] text-[#0a0c0f] font-semibold"
                        : "border-[#9ba3ae]/30 bg-[#0a0c0f]/85 text-[#eceee9] hover:border-[#eceee9]"
                    }`}
                  >
                    <Layers className="h-3.5 w-3.5" />
                    Exploded View
                  </button>
                  <button
                    type="button"
                    onClick={() => setSectionCut((prev) => !prev)}
                    aria-pressed={sectionCut}
                    className={`inline-flex items-center gap-1.5 border px-3 py-1.5 font-mono text-[11px] tracking-[0.12em] uppercase transition-colors ${
                      sectionCut
                        ? "border-[#e85d1a] bg-[#e85d1a] text-[#0a0c0f] font-semibold"
                        : "border-[#9ba3ae]/30 bg-[#0a0c0f]/85 text-[#eceee9] hover:border-[#eceee9]"
                    }`}
                  >
                    <Scissors className="h-3.5 w-3.5" />
                    Section View
                  </button>
                </div>

                {webglSupported && (
                  <div className="pointer-events-none absolute right-3 bottom-3 border border-[#9ba3ae]/20 bg-[#0a0c0f]/85 px-2.5 py-1 font-mono text-[10px] tracking-[0.14em] text-[#9ba3ae] uppercase">
                    DRAG TO ROTATE · SCROLL TO ZOOM
                  </div>
                )}
              </div>

              {/* Active Product Specifications */}
              <div className="border border-[#9ba3ae]/15 bg-[#0a0c0f] p-6">
                <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-[#9ba3ae]/15 pb-4">
                  <h3 className="font-display text-2xl font-bold text-[#eceee9]">
                    {activeProduct.name}
                  </h3>
                  <span className="font-mono text-xs tracking-[0.14em] text-[#e85d1a] uppercase">
                    GLB SLOT: {activeProduct.modelSlot}
                  </span>
                </div>

                <p className="mt-4 text-sm leading-relaxed text-[#c8d0da] sm:text-base">
                  {exploded
                    ? activeProduct.explodedNote
                    : sectionCut
                    ? activeProduct.sectionNote
                    : activeProduct.summary}
                </p>

                <dl className="mt-6 grid grid-cols-1 gap-4 border-t border-[#9ba3ae]/15 pt-5 sm:grid-cols-3">
                  <div>
                    <dt className="font-mono text-[10px] tracking-[0.16em] text-[#9ba3ae] uppercase">
                      MATERIAL
                    </dt>
                    <dd className="mt-1 text-sm font-medium text-[#eceee9]">
                      {activeProduct.material}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-mono text-[10px] tracking-[0.16em] text-[#9ba3ae] uppercase">
                      APPLICATION
                    </dt>
                    <dd className="mt-1 text-sm font-medium text-[#eceee9]">
                      {activeProduct.application}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-mono text-[10px] tracking-[0.16em] text-[#9ba3ae] uppercase">
                      PRIMARY SECTORS
                    </dt>
                    <dd className="mt-1 text-sm font-medium text-[#eceee9]">
                      {activeProduct.sectorFocus}
                    </dd>
                  </div>
                </dl>
              </div>
            </div>
          </div>
        ) : (
          /* Plain List View for rapid procurement scanning & full keyboard accessibility */
          <div className="mt-10 overflow-x-auto border border-[#9ba3ae]/20 bg-[#0a0c0f]">
            <table className="w-full min-w-[760px] border-collapse text-left">
              <thead>
                <tr className="border-b border-[#9ba3ae]/20 bg-[#14181e] font-mono text-[11px] tracking-[0.14em] text-[#9ba3ae] uppercase">
                  <th className="px-4 py-3.5">Ref</th>
                  <th className="px-4 py-3.5">Component</th>
                  <th className="px-4 py-3.5">Material</th>
                  <th className="px-4 py-3.5">Application</th>
                  <th className="px-4 py-3.5">Sector</th>
                  <th className="px-4 py-3.5 text-right">Inspect</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#9ba3ae]/12 text-sm">
                {siteContent.products.map((product, idx) => (
                  <tr key={product.id} className="hover:bg-[#14181e]/60">
                    <td className="px-4 py-4 font-mono text-xs text-[#e85d1a]">
                      {String(idx + 1).padStart(2, "0")}
                    </td>
                    <td className="px-4 py-4 font-display font-semibold text-[#eceee9]">
                      {product.name}
                    </td>
                    <td className="px-4 py-4 text-[#c8d0da]">{product.material}</td>
                    <td className="px-4 py-4 text-[#9ba3ae]">{product.application}</td>
                    <td className="px-4 py-4 font-mono text-xs text-[#c8d0da]">
                      {product.sectorFocus}
                    </td>
                    <td className="px-4 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedId(product.id);
                          setViewMode("stage");
                        }}
                        className="border border-[#9ba3ae]/30 px-2.5 py-1 font-mono text-[11px] tracking-[0.12em] text-[#eceee9] uppercase hover:border-[#e85d1a] hover:text-[#e85d1a]"
                      >
                        Open 3D
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
