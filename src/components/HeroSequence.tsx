"use client";

import React, { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { ArrowRight, ChevronDown } from "lucide-react";
import { siteContent } from "@/content/siteContent";
import { useWebGLSupport } from "@/hooks/useWebGLSupport";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { HeroDrawingPlate } from "./HeroDrawingFallback";

const HeroScene = dynamic(
  () => import("./three/HeroScene").then((m) => m.HeroScene),
  { ssr: false }
);

gsap.registerPlugin(ScrollTrigger);

export function HeroSequence() {
  const containerRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<number>(0);
  const lenisRef = useRef<Lenis | null>(null);

  const [activeState, setActiveState] = useState(0);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [isInView, setIsInView] = useState(true);
  const [sceneReady, setSceneReady] = useState(false);

  const webglSupported = useWebGLSupport();
  const reducedMotion = usePrefersReducedMotion();

  const states = siteContent.hero.states;
  const currentState = states[activeState] ?? states[0];

  // Pause 3D rendering when Hero is scrolled offscreen
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => setIsInView(entry.isIntersecting),
      { threshold: 0.01 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Initialize progressive 3D mount slightly after initial paint so drawing + headline appear first
  useEffect(() => {
    if (webglSupported) {
      const id = window.requestAnimationFrame(() => setSceneReady(true));
      return () => window.cancelAnimationFrame(id);
    }
  }, [webglSupported]);

  // Lenis + GSAP ScrollTrigger pinned choreography (disabled cleanly under prefers-reduced-motion)
  useEffect(() => {
    if (reducedMotion) return;

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => 1 - Math.pow(1 - t, 3.2),
      smoothWheel: true,
      // Keep native keyboard & touch scrolling completely natural
      syncTouch: false,
    });
    lenisRef.current = lenis;

    lenis.on("scroll", ScrollTrigger.update);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    const ctx = gsap.context(() => {
      if (!containerRef.current) return;
      ScrollTrigger.create({
        trigger: containerRef.current,
        start: "top top",
        end: "bottom bottom",
        scrub: 0.45,
        onUpdate: (self) => {
          const p = self.progress;
          progressRef.current = p;
          setScrollProgress(p);
          const idx = Math.min(6, Math.max(0, Math.floor(p * 6.999)));
          setActiveState((prev) => (prev !== idx ? idx : prev));
        },
      });
    }, containerRef);

    return () => {
      ctx.revert();
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [reducedMotion]);

  const jumpToState = (index: number) => {
    const clamped = Math.max(0, Math.min(states.length - 1, index));
    const targetProgress = (clamped + 0.35) / states.length;

    if (reducedMotion || !containerRef.current) {
      progressRef.current = targetProgress;
      setScrollProgress(targetProgress);
      setActiveState(clamped);
      return;
    }

    const rect = containerRef.current.getBoundingClientRect();
    const top = rect.top + window.scrollY;
    const scrollableSpan = containerRef.current.offsetHeight - window.innerHeight;
    const destination = top + scrollableSpan * (clamped / (states.length - 1));

    if (lenisRef.current) {
      lenisRef.current.scrollTo(destination, { duration: 1.0 });
    } else {
      window.scrollTo({ top: destination, behavior: "smooth" });
    }
  };

  // Drawing layer stays crisp in State 1 (DRAWING) and crossfades seamlessly into 3D wireframe
  const drawingOpacity =
    webglSupported === false
      ? 1
      : activeState === 0
      ? Math.max(0, 1 - Math.max(0, scrollProgress - 0.05) * 9)
      : 0;

  return (
    <section
      id="top"
      ref={containerRef}
      aria-label="From Melt to Mission — Traction Motor Gear Case Sequence"
      className={
        reducedMotion
          ? "relative border-b border-[#9ba3ae]/15 bg-[#0a0c0f]"
          : "relative h-[520vh] border-b border-[#9ba3ae]/15 bg-[#0a0c0f]"
      }
    >
      <div
        className={
          reducedMotion
            ? "relative flex min-h-[calc(100vh-4rem)] w-full flex-col overflow-hidden engineering-grid-dense md:block"
            : "sticky top-16 flex h-[calc(100vh-4rem)] w-full flex-col overflow-hidden engineering-grid-dense md:block"
        }
      >
        {/* Top Metadata Bar — flow on mobile, floating top HUD on desktop */}
        <div className="relative z-20 shrink-0 border-b border-[#9ba3ae]/12 bg-[#0a0c0f]/92 px-4 py-3 md:pointer-events-none md:absolute md:top-0 md:right-0 md:left-0 md:border-b-0 md:bg-transparent md:px-6 md:pt-8 lg:px-10">
          <div className="mx-auto flex max-w-[1440px] flex-wrap items-start justify-between gap-2">
            <div>
              <p className="font-mono text-[10px] tracking-[0.22em] text-[#e85d1a] uppercase sm:text-[11px]">
                {siteContent.hero.conceptTitle} · {currentState.code} / 07
              </p>
              <p className="mt-0.5 font-mono text-[11px] tracking-[0.14em] text-[#9ba3ae] uppercase sm:text-xs">
                {siteContent.hero.componentName} — {currentState.shortLabel}
              </p>
            </div>

            {webglSupported === false && (
              <span className="border border-[#9ba3ae]/30 bg-[#14181e]/90 px-2.5 py-1 font-mono text-[10px] tracking-[0.14em] text-[#c8d0da] uppercase">
                2D Engineering Plate Mode (WebGL Unavailable)
              </span>
            )}
          </div>
        </div>

        {/* Dedicated 3D / CAD Stage — clean upper frame on mobile (zero text overlap), full-bleed on desktop */}
        <div className="relative h-[40vh] min-h-[220px] w-full shrink-0 overflow-hidden bg-[#0a0c0f] md:absolute md:inset-0 md:h-full">
          {/* Progressive 3D WebGL Canvas */}
          {webglSupported && sceneReady && (
            <div className="absolute inset-0">
              <HeroScene
                progressRef={progressRef}
                activeState={activeState}
                isInView={isInView}
              />
            </div>
          )}

          {/* Immediate First-Paint CAD Drawing Layer & Non-WebGL Still Fallback */}
          <HeroDrawingPlate
            activeState={activeState}
            opacity={drawingOpacity}
            isFallbackMode={webglSupported === false}
          />

          {/* Subtle bottom fade on mobile stage */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t from-[#0a0c0f] to-transparent md:hidden" />
        </div>

        {/* Editorial Headline & State Narration — dedicated panel below 3D on mobile, left overlay on desktop */}
        <div className="relative z-10 flex flex-1 flex-col justify-between border-t border-[#9ba3ae]/15 bg-[#0a0c0f] px-4 py-4 md:pointer-events-none md:mx-auto md:h-full md:max-w-[1440px] md:border-t-0 md:bg-transparent md:px-6 md:pt-28 md:pb-10 lg:px-10">
          <div className="my-auto max-w-xl lg:max-w-2xl">
            {activeState === 0 ? (
              <div className="pointer-events-auto">
                <h1 className="font-display text-3xl leading-[1.05] font-bold tracking-[-0.02em] text-[#eceee9] sm:text-5xl lg:text-7xl lg:leading-[1.02]">
                  {states[0].headline}
                </h1>
                <p className="mt-3 max-w-lg text-sm leading-relaxed text-[#c8d0da] sm:mt-4 sm:text-base">
                  {states[0].description}
                </p>
              </div>
            ) : (
              <div className="pointer-events-auto border-l-2 border-[#e85d1a] bg-[#0a0c0f]/80 py-1.5 pl-4 backdrop-blur-xs sm:py-2 sm:pl-6">
                <p className="font-mono text-[10px] tracking-[0.18em] text-[#9ba3ae] uppercase sm:text-[11px]">
                  STATE {currentState.code} · {currentState.shortLabel}
                </p>
                <h2 className="mt-1 font-display text-xl font-bold tracking-[-0.015em] text-[#eceee9] sm:text-3xl lg:text-4xl">
                  {currentState.title}
                </h2>
                <p className="mt-2 max-w-lg text-xs leading-relaxed text-[#c8d0da] sm:mt-2.5 sm:text-base">
                  {currentState.description}
                </p>
                {activeState === 6 && (
                  <a
                    href={siteContent.hero.ctaHref}
                    className="mt-4 inline-flex items-center gap-2.5 bg-[#e85d1a] px-4 py-2.5 font-mono text-xs font-semibold tracking-[0.14em] text-[#0a0c0f] uppercase transition-colors hover:bg-[#ff7a2f] sm:mt-5 sm:px-5 sm:py-3"
                  >
                    {siteContent.hero.ctaLabel}
                    <ArrowRight className="h-4 w-4" />
                  </a>
                )}
              </div>
            )}
          </div>

          {/* Bottom Bar: Technical Callout + Scroll Hint */}
          <div className="mt-3 flex flex-wrap items-end justify-between gap-3 pt-2 md:mt-0 md:pt-0">
            <div className="font-mono text-[10px] tracking-[0.15em] text-[#9ba3ae] uppercase sm:text-[11px]">
              {currentState.technicalNote}
            </div>

            {!reducedMotion && activeState === 0 && (
              <div className="flex items-center gap-2 font-mono text-[10px] tracking-[0.18em] text-[#c8d0da] uppercase sm:text-[11px]">
                <span>Scroll to cast</span>
                <ChevronDown className="h-4 w-4 text-[#e85d1a]" />
              </div>
            )}
          </div>
        </div>

        {/* Slim Process Rail (01–07) — Desktop Right Rail */}
        <nav
          aria-label="Casting Process Sequence"
          className="absolute top-1/2 right-4 z-20 hidden -translate-y-1/2 flex-col items-end gap-2 lg:right-8 md:flex"
        >
          {states.map((st, idx) => {
            const isActive = idx === activeState;
            return (
              <button
                key={st.code}
                type="button"
                onClick={() => jumpToState(idx)}
                aria-current={isActive ? "step" : undefined}
                aria-label={`Jump to stage ${st.code}: ${st.shortLabel}`}
                className="group flex items-center gap-3 py-1 text-right focus-visible:outline-2 focus-visible:outline-[#e85d1a]"
              >
                <span
                  className={`font-mono text-[10px] tracking-[0.16em] uppercase transition-opacity ${
                    isActive
                      ? "text-[#eceee9] opacity-100"
                      : "text-[#9ba3ae] opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100"
                  }`}
                >
                  {st.shortLabel}
                </span>
                <span
                  className={`font-mono text-[11px] tracking-[0.12em] ${
                    isActive ? "text-[#e85d1a] font-semibold" : "text-[#9ba3ae]"
                  }`}
                >
                  {st.code}
                </span>
                <span
                  className={`block h-px transition-all ${
                    isActive
                      ? "w-8 bg-[#e85d1a]"
                      : "w-4 bg-[#9ba3ae]/40 group-hover:w-6 group-hover:bg-[#eceee9]"
                  }`}
                />
              </button>
            );
          })}
        </nav>

        {/* Mobile Bottom Process Rail (01–07) — in flex flow, never overlaps content */}
        <nav
          aria-label="Casting Process Sequence Mobile"
          className="relative z-20 flex shrink-0 items-center justify-between border-t border-[#9ba3ae]/15 bg-[#0a0c0f] px-3 py-2 md:hidden"
        >
          {states.map((st, idx) => {
            const isActive = idx === activeState;
            return (
              <button
                key={st.code}
                type="button"
                onClick={() => jumpToState(idx)}
                aria-current={isActive ? "step" : undefined}
                aria-label={`Stage ${st.code}: ${st.shortLabel}`}
                className={`px-2 py-1 font-mono text-[11px] tracking-[0.1em] ${
                  isActive
                    ? "border-b-2 border-[#e85d1a] font-semibold text-[#eceee9]"
                    : "text-[#9ba3ae]"
                }`}
              >
                {st.code}
              </button>
            );
          })}
        </nav>
      </div>
    </section>
  );
}
