import { ImageResponse } from "next/og";

export const alt = "Gallard Steel Limited — Precision Castings & Machined Assemblies";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          backgroundColor: "#0a0c0f",
          color: "#eceee9",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "56px 64px",
          border: "1px solid #262c35",
          fontFamily: "sans-serif",
          backgroundImage:
            "linear-gradient(to right, rgba(155,163,174,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(155,163,174,0.06) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderBottom: "1px solid rgba(155,163,174,0.22)",
            paddingBottom: "24px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
            <div
              style={{
                width: "14px",
                height: "14px",
                backgroundColor: "#e85d1a",
              }}
            />
            <span
              style={{
                fontSize: "20px",
                letterSpacing: "0.22em",
                color: "#c8d0da",
                textTransform: "uppercase",
              }}
            >
              GALLARD STEEL LIMITED · EST. 2015
            </span>
          </div>
          <span
            style={{
              fontSize: "16px",
              letterSpacing: "0.14em",
              color: "#9ba3ae",
            }}
          >
            INDORE · PITHAMPUR, M.P.
          </span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <span
            style={{
              fontSize: "18px",
              letterSpacing: "0.18em",
              color: "#e85d1a",
              textTransform: "uppercase",
            }}
          >
            FROM MELT TO MISSION
          </span>
          <div
            style={{
              fontSize: "68px",
              fontWeight: 700,
              lineHeight: 1.02,
              letterSpacing: "-0.02em",
            }}
          >
            Cast with precision. Built to carry.
          </div>
          <div
            style={{
              fontSize: "24px",
              color: "#9ba3ae",
              maxWidth: "880px",
              lineHeight: 1.4,
            }}
          >
            S.G. (ductile) iron, grey cast iron and special alloy castings, machined components and assemblies for Railways, defence applications and heavy industry.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            borderTop: "1px solid rgba(155,163,174,0.22)",
            paddingTop: "20px",
            fontSize: "16px",
            color: "#9ba3ae",
            letterSpacing: "0.1em",
          }}
        >
          <span>RAILWAYS · DEFENCE APPLICATIONS · TURBINES · MACHINERY</span>
          <span>CS@GALLARDSTEEL.COM</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
