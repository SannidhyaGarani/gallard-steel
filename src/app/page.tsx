import React from "react";
import { Header } from "@/components/Header";
import { HeroSequence } from "@/components/HeroSequence";
import { CompanyStatement } from "@/components/CompanyStatement";
import { SectorsSection } from "@/components/SectorsSection";
import { ProductExplorer } from "@/components/ProductExplorer";
import { MaterialsSection } from "@/components/MaterialsSection";
import { CapabilitiesSection } from "@/components/CapabilitiesSection";
import { QualitySection } from "@/components/QualitySection";
import { FacilitySection } from "@/components/FacilitySection";
import { LeadershipSection } from "@/components/LeadershipSection";
import { InvestorsSection } from "@/components/InvestorsSection";
import { EnquirySection } from "@/components/EnquirySection";
import { Footer } from "@/components/Footer";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[#0a0c0f] text-[#eceee9]">
      {/* 1. Header */}
      <Header />

      <main id="main-content">
        {/* 2. Hero Scroll Sequence (Pinned 7 States: From Melt to Mission) */}
        <HeroSequence />

        {/* 3. Company Statement */}
        <CompanyStatement />

        {/* 4. Sectors (Railways, Defence, Power & Turbines, Industrial Machinery, Automotive) */}
        <SectorsSection />

        {/* 5. Product Explorer (8 Products + Plain List View) */}
        <ProductExplorer />

        {/* 6. Materials Comparison */}
        <MaterialsSection />

        {/* 7. Capabilities (Horizontal Factory-Line Scroll) */}
        <CapabilitiesSection />

        {/* 8. Quality & Traceability */}
        <QualitySection />

        {/* 9. Facility (Pithampur Plant, Media Slots & Indore-Pithampur Map) */}
        <FacilitySection />

        {/* 10. Leadership */}
        <LeadershipSection />

        {/* 11. Investors (BSE SME) */}
        <InvestorsSection />

        {/* 12. Enquiry / RFQ Form */}
        <EnquirySection />
      </main>

      {/* 13. Footer */}
      <Footer />
    </div>
  );
}
