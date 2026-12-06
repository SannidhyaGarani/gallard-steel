export type ModelSlotKey =
  | "gear-case"
  | "mould-top"
  | "mould-bottom"
  | "bogie"
  | "boss"
  | "oil-guard-ring-segment"
  | "control-arm"
  | "rotor-ring"
  | "magnet-frame"
  | "suspension-tube"
  | "stator-frame";

export interface ModelSlot {
  key: ModelSlotKey;
  label: string;
  /**
   * Drop a real .glb file in /public/models/ and set glbUrl (e.g. "/models/gear-case.glb").
   * When null or empty, the precision procedural Three.js engineering geometry renders automatically.
   */
  glbUrl: string | null;
  scale?: number;
}

export interface HeroStateContent {
  index: number;
  code: string;
  shortLabel: string;
  title: string;
  headline?: string;
  description: string;
  technicalNote: string;
  calloutLabels: { label: string; value: string; position: [number, number, number] }[];
}

export interface ProductItem {
  id: string;
  name: string;
  modelSlot: ModelSlotKey;
  material: string;
  application: string;
  sectorFocus: string;
  summary: string;
  explodedNote: string;
  sectionNote: string;
  /** Optional still render image path in /public/images/products/ */
  imageUrl: string | null;
}

export interface SectorItem {
  id: string;
  index: string;
  name: string;
  eyebrow: string;
  headline: string;
  description: string;
  applications: string[];
  visualMotif: "railways" | "defence" | "turbines" | "machinery" | "automotive";
  imageUrl: string | null;
}

export interface MaterialComparisonItem {
  id: string;
  name: string;
  designation: string;
  microstructure: string;
  character: string[];
  typicalUse: string[];
}

export interface CapabilityStage {
  id: string;
  step: string;
  title: string;
  subtitle: string;
  description: string;
  focusPoints: string[];
  imageUrl: string | null;
}

export interface TraceabilityStage {
  step: string;
  code: string;
  title: string;
  recordField: string;
  description: string;
}

export interface LeadershipProfile {
  id: string;
  name: string;
  role: string;
  focus: string;
  photoUrl: string | null;
}

export interface InvestorLink {
  id: string;
  category: "Announcements" | "Financials" | "Policies";
  title: string;
  description: string;
  /**
   * Set published: true and provide a real href once official BSE/company filing URLs are supplied.
   * Items with published: false are hidden from the public build automatically.
   */
  href: string | null;
  published: boolean;
}

export interface OptionalFactSlot {
  id: string;
  label: string;
  value: string | null;
  published: boolean;
}

export const siteContent = {
  company: {
    name: "Gallard Steel Limited",
    shortName: "Gallard Steel",
    established: 2015,
    city: "Indore",
    state: "Madhya Pradesh",
    country: "India",
    tagline: "Precision Castings & Machined Assemblies",
    logoUrl: null as string | null,
    phone: "+91-96444 22252",
    phoneHref: "tel:+919644422252",
    email: "cs@gallardsteel.com",
    emailHref: "mailto:cs@gallardsteel.com",
    addresses: {
      manufacturing: {
        label: "Manufacturing Unit",
        line1: "Plot No. 66, Sector-3",
        line2: "Industrial Growth Centre, Pithampur",
        line3: "Dist. Dhar, Madhya Pradesh, India",
      },
      registered: {
        label: "Registered Office",
        line1: "G-1, 168, Sukh Sneh Apartment",
        line2: "Khatiwala Tank, Indore",
        line3: "Madhya Pradesh, India",
      },
    },
  },

  seo: {
    title: "Gallard Steel Limited | Precision Castings & Machined Assemblies",
    description:
      "Gallard Steel Limited (est. 2015, Indore, Madhya Pradesh) manufactures S.G. (ductile) iron, grey cast iron and special alloy castings, machined components and assemblies for Railways, Defence applications, turbines and industrial machinery.",
    url: "https://gallardsteel.com",
  },

  header: {
    navLinks: [
      { label: "Company", href: "#company" },
      { label: "Products", href: "#products" },
      { label: "Capabilities", href: "#capabilities" },
      { label: "Sectors", href: "#sectors" },
      { label: "Quality", href: "#quality" },
      { label: "Investors", href: "#investors" },
      { label: "Contact", href: "#enquiry" },
    ],
    ctaLabel: "Request a Quote",
    ctaHref: "#enquiry",
  },

  modelSlots: {
    "gear-case": {
      key: "gear-case",
      label: "Traction Motor Gear Case",
      glbUrl: null,
      scale: 1,
    },
    "mould-top": {
      key: "mould-top",
      label: "Sand Mould Cope Half",
      glbUrl: null,
      scale: 1,
    },
    "mould-bottom": {
      key: "mould-bottom",
      label: "Sand Mould Drag Half",
      glbUrl: null,
      scale: 1,
    },
    bogie: {
      key: "bogie",
      label: "Railway Bogie Frame Assembly",
      glbUrl: null,
      scale: 1,
    },
    boss: {
      key: "boss",
      label: "Boss",
      glbUrl: null,
      scale: 1,
    },
    "oil-guard-ring-segment": {
      key: "oil-guard-ring-segment",
      label: "Oil Guard Ring Segment",
      glbUrl: null,
      scale: 1,
    },
    "control-arm": {
      key: "control-arm",
      label: "Control Arm",
      glbUrl: null,
      scale: 1,
    },
    "rotor-ring": {
      key: "rotor-ring",
      label: "Rotor Ring",
      glbUrl: null,
      scale: 1,
    },
    "magnet-frame": {
      key: "magnet-frame",
      label: "Magnet Frame",
      glbUrl: null,
      scale: 1,
    },
    "suspension-tube": {
      key: "suspension-tube",
      label: "Suspension Tube",
      glbUrl: null,
      scale: 1,
    },
    "stator-frame": {
      key: "stator-frame",
      label: "Stator Frame",
      glbUrl: null,
      scale: 1,
    },
  } satisfies Record<ModelSlotKey, ModelSlot>,

  hero: {
    conceptTitle: "FROM MELT TO MISSION",
    componentName: "Traction Motor Gear Case",
    drawingBlock: {
      drawingRef: "GSL-TMGC-01",
      partTitle: "TRACTION MOTOR GEAR CASE",
      materialSpec: "S.G. (DUCTILE) IRON",
      projection: "THIRD ANGLE",
      unit: "MM",
      location: "PITHAMPUR WORKS, M.P.",
    },
    ctaLabel: "Send us your drawing",
    ctaHref: "#enquiry",
    states: [
      {
        index: 0,
        code: "01",
        shortLabel: "DRAWING",
        title: "Engineering Drawing",
        headline: "Cast with precision. Built to carry.",
        description:
          "Every assembly begins as controlled engineering geometry — split flanges, bearing housings, oil seals and mounting ribs defined before pattern making.",
        technicalNote: "SEC A-A · CENTRE LINE DATUM · SPLIT HOUSING GEOMETRY",
        calloutLabels: [],
      },
      {
        index: 1,
        code: "02",
        shortLabel: "MODEL",
        title: "3D CAD Solidification Geometry",
        description:
          "Orthographic views resolve into a unified three-dimensional casing with directional ribbing, machining allowances and draft geometry.",
        technicalNote: "3D WIREFRAME → SOLID BODY · PATTERN ALLOWANCE APPLIED",
        calloutLabels: [],
      },
      {
        index: 2,
        code: "03",
        shortLabel: "MOULD",
        title: "Sand Mould Assembly",
        description:
          "Upper cope and lower drag sand mould halves align over locating pins, enclosing the cavity, gating runners and feeding risers.",
        technicalNote: "COPE & DRAG CLOSURE · GATING & FEEDING CAVITY",
        calloutLabels: [],
      },
      {
        index: 3,
        code: "04",
        shortLabel: "POUR",
        title: "Controlled Molten Pour",
        description:
          "Molten iron fills the closed cavity under controlled thermal conditions. Solidification proceeds uniformly through the heavy sections.",
        technicalNote: "THERMAL FILL · CONTROLLED SOLIDIFICATION FRONT",
        calloutLabels: [],
      },
      {
        index: 4,
        code: "05",
        shortLabel: "STRUCTURE",
        title: "S.G. Iron Microstructure",
        description:
          "Inside the solidified matrix, spheroidal graphite nodules disperse stress rather than propagating cracks — giving S.G. (ductile) iron high toughness under cyclic railway loads.",
        technicalNote: "SPHEROIDAL GRAPHITE NODULES · DUCTILE IRON MATRIX",
        calloutLabels: [],
      },
      {
        index: 5,
        code: "06",
        shortLabel: "MACHINING",
        title: "Machining & Inspection",
        description:
          "Rough sand-cast faces are CNC machined at critical datums, bore seats and split mating flanges, followed by dimensional and surface verification.",
        technicalNote: "DATUM FACING · BORE ALIGNMENT · METROLOGY SCAN",
        calloutLabels: [
          { label: "SPLIT FLANGE FACE", value: "CNC MILLED DATUM", position: [0.95, 0.42, 0.28] },
          { label: "AXLE BEARING BORE", value: "FINISH BORED", position: [-0.88, -0.18, 0.42] },
          { label: "SEAL GROOVE SEAT", value: "INSPECTED PROFILE", position: [0.22, -0.64, 0.55] },
        ],
      },
      {
        index: 6,
        code: "07",
        shortLabel: "IN SERVICE",
        title: "Seated in Service",
        description:
          "Finished and assembled, the gear case seats into the railway bogie and traction drive — built to carry continuous service loads.",
        technicalNote: "TRACTION DRIVE ASSEMBLY · RAILWAY BOGIE INTERFACE",
        calloutLabels: [],
      },
    ] satisfies HeroStateContent[],
  },

  companyStatement: {
    eyebrow: "01 · GALLARD STEEL LIMITED · EST. 2015",
    lines: [
      "Established in 2015 in Indore, Madhya Pradesh,",
      "Gallard Steel Limited casts and machines",
      "S.G. (ductile) iron, grey cast iron and special alloy",
      "components built for critical duty.",
      "From raw melt to finished assembly,",
      "our focus is uncompromising execution for",
      "Railways, defence engineering and heavy industry.",
    ],
    factsRow: [
      { label: "INCORPORATED", value: "2015" },
      { label: "WORKS", value: "Pithampur, Dhar, M.P." },
      { label: "METALLURGY", value: "S.G. Iron · Grey Iron · Special Alloys" },
      { label: "DELIVERY", value: "Castings · Machined Components · Assemblies" },
    ],
  },

  sectors: [
    {
      id: "railways",
      index: "01",
      name: "Railways",
      eyebrow: "PRIMARY SECTOR · RAILWAYS",
      headline: "Structural housings and drive components built for rail duty.",
      description:
        "Precision S.G. iron and grey cast iron castings, finish-machined for traction motors, bogie assemblies and rolling stock sub-systems where cyclic vibration and fatigue demand metallurgical consistency.",
      applications: [
        "Traction motor housings and stator frames",
        "Gear cases and oil guard ring segments",
        "Bogie suspension tubes and structural bosses",
      ],
      visualMotif: "railways",
      imageUrl: null,
    },
    {
      id: "defence",
      index: "02",
      name: "Defence",
      eyebrow: "PRIMARY SECTOR · DEFENCE APPLICATIONS",
      headline: "Engineering capability for defence applications.",
      description:
        "Dedicated foundry-to-machine-shop execution offering engineering capability for defence applications, focused on dimensional repeatability, alloy integrity and controlled heat-to-part documentation.",
      applications: [
        "Heavy-duty structural alloy castings",
        "Machined housings and mechanical assemblies",
        "Batch-traceable metallurgical production",
      ],
      visualMotif: "defence",
      imageUrl: null,
    },
    {
      id: "power-turbines",
      index: "03",
      name: "Power & Turbines",
      eyebrow: "SECTOR · THERMAL & HYDRO TURBINES",
      headline: "Pressure-sound casings for thermal and hydro generation.",
      description:
        "Complex cored castings and special alloy components engineered for thermal and hydro turbine installations operating under sustained mechanical and thermal load.",
      applications: [
        "Thermal turbine housings and ring segments",
        "Hydro turbine stationary and structural castings",
        "Heavy machined flange interfaces",
      ],
      visualMotif: "turbines",
      imageUrl: null,
    },
    {
      id: "industrial-machinery",
      index: "04",
      name: "Industrial Machinery",
      eyebrow: "SECTOR · INDUSTRIAL MACHINERY & ENGINEERING",
      headline: "Rigid machine bases, frames and power-transmission housings.",
      description:
        "Vibration-damping grey iron and high-strength ductile iron castings supplied as raw castings or ready-to-assemble machined units for capital equipment builders.",
      applications: [
        "Gearbox and drive housings",
        "Heavy structural frames and control arms",
        "Custom engineered industrial sub-assemblies",
      ],
      visualMotif: "machinery",
      imageUrl: null,
    },
    {
      id: "automotive",
      index: "05",
      name: "Automotive",
      eyebrow: "SECTOR · AUTOMOTIVE & COMMERCIAL DRIVETRAINS",
      headline: "Repeatable castings for chassis and axle assemblies.",
      description:
        "Consistent dimensional control and clean surface finish across medium-to-heavy automotive chassis, suspension and drivetrain castings.",
      applications: [
        "Control arms and suspension brackets",
        "Machined hubs, bosses and housings",
        "S.G. iron safety-critical structural parts",
      ],
      visualMotif: "automotive",
      imageUrl: null,
    },
  ] satisfies SectorItem[],

  products: [
    {
      id: "gear-case",
      name: "Gear Case",
      modelSlot: "gear-case",
      material: "S.G. (Ductile) Iron / Grey Cast Iron",
      application: "Traction Motor & Railway Drive Assembly",
      sectorFocus: "Railways",
      summary:
        "Split-housing protective enclosure engineered to retain lubricant, shield traction gearing and resist trackside impact.",
      explodedNote:
        "Upper and lower cast halves separate along precision-milled mating flanges with captive fastener bosses.",
      sectionNote:
        "Internal oil-return ribs and stepped bearing seats maintain concentric alignment around drive pinions.",
      imageUrl: null,
    },
    {
      id: "stator-frame",
      name: "Stator Frame",
      modelSlot: "stator-frame",
      material: "S.G. (Ductile) Iron / Special Alloy",
      application: "Traction Motor & Heavy Industrial Drives",
      sectorFocus: "Railways & Engineering",
      summary:
        "Rigid cylindrical housing supporting stator laminations, cooling air channels and heavy trunnion mounting feet.",
      explodedNote:
        "End-shield registers, lifting lugs and terminal box pad separate from the ribbed main barrel.",
      sectionNote:
        "Uniform wall thickness around axial cooling ribs supports magnetic symmetry and heat dissipation.",
      imageUrl: null,
    },
    {
      id: "magnet-frame",
      name: "Magnet Frame",
      modelSlot: "magnet-frame",
      material: "Special Alloy / S.G. Iron",
      application: "Traction Motor Electromagnetic Core Housing",
      sectorFocus: "Railways & Power",
      summary:
        "Heavy-section magnetic yoke frame machined to exact concentricity for pole-shoe seating and end-bell fitment.",
      explodedNote:
        "Pole mounting pads and end-bracket rings align coaxially around the central magnetic yoke.",
      sectionNote:
        "Cross-section reveals dense, sound wall geometry free of centreline shrinkage across thick pole bosses.",
      imageUrl: null,
    },
    {
      id: "rotor-ring",
      name: "Rotor Ring",
      modelSlot: "rotor-ring",
      material: "Special Alloy / S.G. (Ductile) Iron",
      application: "Turbine & Rotating Electrical Assemblies",
      sectorFocus: "Thermal & Hydro Turbines / Railways",
      summary:
        "High-integrity annular ring casting finish-machined for dynamic balance and axial retention under rotational load.",
      explodedNote:
        "Inner retaining collar and keyed drive ring separate cleanly along the axial assembly axis.",
      sectionNote:
        "Radial section shows stepped spigot shoulders and balanced cross-sectional mass distribution.",
      imageUrl: null,
    },
    {
      id: "suspension-tube",
      name: "Suspension Tube",
      modelSlot: "suspension-tube",
      material: "S.G. (Ductile) Iron",
      application: "Bogie Assembly & Axle-Hung Traction Drives",
      sectorFocus: "Railways",
      summary:
        "Tubular structural housing carrying axle-suspension bearings and reacting traction torque directly to the bogie.",
      explodedNote:
        "Clamping half-caps and bearing liner sleeves detach along the split axle centreline.",
      sectionNote:
        "Longitudinal section highlights heavy flange transitions and continuous bore concentricity.",
      imageUrl: null,
    },
    {
      id: "oil-guard-ring-segment",
      name: "Oil Guard Ring Segment",
      modelSlot: "oil-guard-ring-segment",
      material: "Grey Cast Iron / Special Alloy",
      application: "Traction Motor & Turbine Bearing Sealing",
      sectorFocus: "Railways & Turbines",
      summary:
        "Precision-segmented labyrinth seal ring designed to contain bearing oil and exclude track dust and moisture.",
      explodedNote:
        "Segmented arc halves and bolting tabs separate radially for service installation without shaft removal.",
      sectionNote:
        "Stepped labyrinth knife-edge grooves revealed in radial cross-section.",
      imageUrl: null,
    },
    {
      id: "control-arm",
      name: "Control Arm",
      modelSlot: "control-arm",
      material: "S.G. (Ductile) Iron",
      application: "Bogie Linkages, Automotive & Heavy Suspensions",
      sectorFocus: "Railways & Automotive",
      summary:
        "Load-bearing articulated arm combining ribbed I-section rigidity with finish-bored pivot and bush housings.",
      explodedNote:
        "Pivot bush sleeves and retaining collars separate from the main forged-profile cast arm.",
      sectionNote:
        "Webbed section profile balances bending stiffness against unsprung mass.",
      imageUrl: null,
    },
    {
      id: "boss",
      name: "Boss",
      modelSlot: "boss",
      material: "S.G. Iron / Grey Cast Iron / Special Alloy",
      application: "Industrial Machinery, Bogie & Turbine Assemblies",
      sectorFocus: "Industrial Machinery & Railways",
      summary:
        "Heavy machined hub and mounting boss engineered for shaft keying, flange bolting and high-torque joint interfaces.",
      explodedNote:
        "Keyed bore sleeve and flange fastener ring separate cleanly along the shaft axis.",
      sectionNote:
        "Stepped internal bore, chamfered keyway and counterbored flange face shown in section.",
      imageUrl: null,
    },
  ] satisfies ProductItem[],

  materials: [
    {
      id: "sg-iron",
      name: "S.G. (Ductile) Iron",
      designation: "SPHEROIDAL GRAPHITE IRON",
      microstructure:
        "Graphite precipitates as discrete spheres within a controlled ferritic/pearlitic matrix, eliminating sharp crack-initiation tips.",
      character: [
        "High tensile toughness and resistance to shock and cyclic fatigue",
        "Strong castability for complex ribbed traction and bogie housings",
        "Reliable machinability across tight bearing and flange datums",
      ],
      typicalUse: [
        "Traction motor gear cases and suspension tubes",
        "Control arms and high-stress bogie brackets",
        "Heavy industrial drive housings",
      ],
    },
    {
      id: "grey-iron",
      name: "Grey Cast Iron",
      designation: "LAMELLAR GRAPHITE IRON",
      microstructure:
        "Interconnected flake graphite network dispersed through an iron matrix, converting mechanical vibration into internal damping.",
      character: [
        "High natural vibration damping and acoustic stability",
        "Good thermal conductivity and dimensional stability during machining",
        "Natural dry-lubrication and wear resistance on sliding surfaces",
      ],
      typicalUse: [
        "Oil guard ring segments and sealing housings",
        "Machinery frames, bases and bearing covers",
        "Non-impact structural covers and brackets",
      ],
    },
    {
      id: "special-alloys",
      name: "Special Alloy Castings",
      designation: "ENGINEERED ALLOY GRADES",
      microstructure:
        "Tailored alloying additions formulated to elevate heat stability, wear resistance, corrosion behaviour or magnetic characteristics.",
      character: [
        "Adapted chemistry for elevated thermal or erosive duty",
        "Consistent soundness across thick-to-thin section transitions",
        "Suitable for specialised electrical, turbine and defence engineering needs",
      ],
      typicalUse: [
        "Magnet frames and stator structural assemblies",
        "Thermal and hydro turbine ring segments and casings",
        "Engineering capability for defence applications",
      ],
    },
  ] satisfies MaterialComparisonItem[],

  capabilities: [
    {
      id: "melting",
      step: "01",
      title: "Melting",
      subtitle: "Controlled Charge & Metallurgy",
      description:
        "Carefully weighed metallic charge, inoculants and alloying elements melted under strict temperature and chemistry control prior to tapping.",
      focusPoints: [
        "Spectrometric chemistry verification per heat",
        "Controlled nodularisation treatment for S.G. iron",
        "Thermal supervision from furnace to pouring ladle",
      ],
      imageUrl: null,
    },
    {
      id: "moulding",
      step: "02",
      title: "Moulding",
      subtitle: "Pattern Integrity & Cavity Preparation",
      description:
        "Accurate cope and drag sand moulds with engineered core boxes, gating systems and risers to feed heavy sections cleanly.",
      focusPoints: [
        "Precision pattern and core-box alignment",
        "Engineered runner, gate and riser placement",
        "Mould hardness and cavity cleanliness checks",
      ],
      imageUrl: null,
    },
    {
      id: "casting",
      step: "03",
      title: "Casting",
      subtitle: "Solidification & Fettling",
      description:
        "Steady pouring discipline followed by controlled cooling, shakeout, shot blasting and fettling to reveal clean, sound raw castings.",
      focusPoints: [
        "Controlled pour rate to minimise turbulence",
        "Post-shakeout cleaning and riser removal",
        "Visual and surface preparation prior to machining",
      ],
      imageUrl: null,
    },
    {
      id: "machining",
      step: "04",
      title: "Machining",
      subtitle: "CNC Turning, Boring & Milling",
      description:
        "In-house precision machining transforms rough cast datums into finish-bored bearing seats, milled split faces and drilled bolt patterns.",
      focusPoints: [
        "Single-source cast-to-machined responsibility",
        "Datum-driven CNC boring and facing",
        "Assembly-ready sub-component fitment",
      ],
      imageUrl: null,
    },
    {
      id: "painting-finishing",
      step: "05",
      title: "Painting & Finishing",
      subtitle: "Protection, Preservation & Dispatch",
      description:
        "Surface degreasing, primer and industrial protective coatings, rust-preventive treatment on machined bores, and export-grade packaging.",
      focusPoints: [
        "Protective primer and topcoat application",
        "Machined datum rust-inhibition masking",
        "Part marking and dispatch documentation",
      ],
      imageUrl: null,
    },
  ] satisfies CapabilityStage[],

  quality: {
    eyebrow: "06 · QUALITY & TRACEABILITY",
    headline: "Connected heat-to-part accountability.",
    description:
      "Critical railway, turbine and defence assemblies require every finished component to trace cleanly back to the melt that poured it. Our quality discipline links raw charge chemistry, moulding records, in-process checks and final machined inspection into one connected record.",
    recordChain: [
      {
        step: "01",
        code: "HEAT ID",
        title: "Melt & Chemistry Log",
        recordField: "Batch Charge · Alloy Composition",
        description:
          "Each furnace heat is logged with charge makeup, nodularisation treatment and elemental chemistry before pouring commences.",
      },
      {
        step: "02",
        code: "CASTING",
        title: "Mould & Pour Verification",
        recordField: "Pattern Ref · Pouring Sequence",
        description:
          "Moulds are linked to heat numbers with core placement verification and pouring temperature discipline.",
      },
      {
        step: "03",
        code: "VALIDATION",
        title: "Metallurgical & Surface Checks",
        recordField: "Microstructure · Soundness Check",
        description:
          "Test coupons and castings undergo structural validation and non-destructive evaluation aligned to customer drawing requirements.",
      },
      {
        step: "04",
        code: "METROLOGY",
        title: "Dimensional Inspection",
        recordField: "Datum Bores · Geometric Fit",
        description:
          "Finish-machined bores, split flanges and mounting interfaces are verified against customer engineering drawings prior to release.",
      },
      {
        step: "05",
        code: "DISPATCH",
        title: "Part Marking & Dossier",
        recordField: "Serial / Heat Stamp · Release Note",
        description:
          "Components are permanently identified for end-use traceability alongside inspection documentation.",
      },
    ] satisfies TraceabilityStage[],
  },

  facility: {
    eyebrow: "07 · MANUFACTURING FACILITY",
    headline: "Pithampur Industrial Growth Centre, Madhya Pradesh.",
    description:
      "Located in Sector-3 of the Pithampur Industrial Growth Centre (District Dhar), near the Indore industrial and logistics hub, our manufacturing works houses integrated foundry and machining operations.",
    mediaSlots: {
      plantPhotoUrl: null as string | null,
      plantPhotoCaption: "Pithampur Foundry & Machine Shop — Plot No. 66, Sector-3",
      plantVideoUrl: null as string | null,
      plantVideoPosterUrl: null as string | null,
      plantVideoCaption: "Melting, Moulding & CNC Machining Operations Walkthrough",
    },
    locations: [
      {
        code: "WORKS",
        name: "Manufacturing Facility — Pithampur",
        address: "Plot No. 66, Sector-3, Industrial Growth Centre, Pithampur, Dhar, M.P.",
        role: "Foundry, Machining, Finishing & Dispatch",
      },
      {
        code: "OFFICE",
        name: "Registered Office — Indore",
        address: "G-1, 168, Sukh Sneh Apartment, Khatiwala Tank, Indore, M.P.",
        role: "Corporate, Secretarial & Investor Relations",
      },
    ],
  },

  leadership: {
    eyebrow: "08 · LEADERSHIP",
    headline: "Hands-on stewardship across metallurgy, operations and finance.",
    profiles: [
      {
        id: "zakiuddin-sujauddin",
        name: "Zakiuddin Sujauddin",
        role: "Managing Director",
        focus: "Strategic direction, customer engineering partnerships and core sector growth across railways, defence applications and heavy industry.",
        photoUrl: null,
      },
      {
        id: "hakimuddin-ghantawala",
        name: "Hakimuddin Ghantawala",
        role: "Whole Time Director & CFO",
        focus: "Financial governance, capital discipline, statutory compliance and investor relations.",
        photoUrl: null,
      },
      {
        id: "kaid-johar-kalabhai",
        name: "Kaid Johar Kalabhai",
        role: "Chief Operating Officer (COO)",
        focus: "Plant execution at Pithampur, foundry-to-machining throughput, quality systems and delivery reliability.",
        photoUrl: null,
      },
    ] satisfies LeadershipProfile[],
  },

  investors: {
    eyebrow: "09 · INVESTOR RELATIONS",
    headline: "Listed on BSE SME with direct secretarial access.",
    description:
      "Gallard Steel Limited maintains transparent corporate governance and timely statutory disclosures for shareholders and institutional stakeholders.",
    listingLabel: "EXCHANGE LISTING",
    listingValue: "BSE SME",
    grievanceLabel: "Investor Grievance & Company Secretary",
    grievanceEmail: "cs@gallardsteel.com",
    grievancePhone: "+91-96444 22252",
    /**
     * Real external filing links are marked published: false until verified URLs are provided,
     * keeping placeholder URLs hidden from the public build per content rules.
     */
    links: [
      {
        id: "bse-announcements",
        category: "Announcements",
        title: "Corporate Announcements & Board Outcomes",
        description: "Official exchange filings and statutory disclosures.",
        href: null,
        published: false,
      },
      {
        id: "financial-results",
        category: "Financials",
        title: "Audited Financial Statements & Annual Reports",
        description: "Half-yearly and annual financial performance filings.",
        href: null,
        published: false,
      },
      {
        id: "governance-policies",
        category: "Policies",
        title: "Corporate Governance & Vigil Policies",
        description: "Code of conduct, related-party and disclosure policies.",
        href: null,
        published: false,
      },
    ] satisfies InvestorLink[],
  },

  enquiry: {
    eyebrow: "10 · REQUEST FOR QUOTATION",
    headline: "Send us your drawing.",
    description:
      "Share component specifications, material grade requirements and batch quantities. Attach a 2D drawing or 3D model reference for engineering review.",
    sectors: [
      "Railways",
      "Defence Applications",
      "Power & Turbines",
      "Industrial Machinery",
      "Automotive",
      "General Engineering",
    ],
    components: [
      "Gear Case",
      "Stator Frame",
      "Magnet Frame",
      "Rotor Ring",
      "Suspension Tube",
      "Oil Guard Ring Segment",
      "Control Arm",
      "Boss",
      "Custom Engineered Casting / Assembly",
    ],
    materials: [
      "S.G. (Ductile) Iron",
      "Grey Cast Iron",
      "Special Alloy Casting",
      "To Be Advised from Drawing",
    ],
    acceptedFileTypes: ".pdf,.step,.stp,.iges,.igs,.dwg,.dxf,.png,.jpg,.jpeg",
    maxFileSizeMb: 10,
  },

  footer: {
    sitemap: [
      { label: "Company", href: "#company" },
      { label: "Sectors", href: "#sectors" },
      { label: "Products", href: "#products" },
      { label: "Materials", href: "#materials" },
      { label: "Capabilities", href: "#capabilities" },
      { label: "Quality", href: "#quality" },
      { label: "Facility", href: "#facility" },
      { label: "Leadership", href: "#leadership" },
      { label: "Investors", href: "#investors" },
      { label: "Request a Quote", href: "#enquiry" },
    ],
    legalLinks: [
      { label: "Privacy Notice", href: "#enquiry", published: true },
      { label: "Investor Grievance: cs@gallardsteel.com", href: "mailto:cs@gallardsteel.com", published: true },
    ],
  },

  /**
   * Unconfirmed facts registry — kept explicitly unpublished (published: false)
   * so nothing is fabricated in the public build. Populate & set published: true when verified.
   */
  optionalFacts: [
    { id: "bse-scrip-code", label: "BSE SME Scrip Code / ISIN", value: null, published: false },
    { id: "iso-certifications", label: "Quality / ISO Certifications", value: null, published: false },
    { id: "installed-capacity", label: "Annual Installed Tonnage Capacity", value: null, published: false },
    { id: "furnace-specs", label: "Induction Furnace Batch Sizes", value: null, published: false },
    { id: "dimensional-tolerances", label: "Standard Casting / CNC Tolerances", value: null, published: false },
    { id: "cin-number", label: "Corporate Identification Number (CIN)", value: null, published: false },
  ] satisfies OptionalFactSlot[],
} as const;
