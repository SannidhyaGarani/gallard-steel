"use client";

import React, { useEffect, useRef, useState } from "react";
import { AlertCircle, CheckCircle2, FileUp, Send } from "lucide-react";
import { siteContent } from "@/content/siteContent";

interface FieldErrors {
  name?: string;
  organisation?: string;
  sector?: string;
  component?: string;
  material?: string;
  quantity?: string;
  message?: string;
  drawing?: string;
}

export function EnquirySection() {
  const { enquiry, company } = siteContent;
  const startedAtRef = useRef<number>(0);

  useEffect(() => {
    startedAtRef.current = Date.now();
  }, []);

  const [name, setName] = useState("");
  const [organisation, setOrganisation] = useState("");
  const [sector, setSector] = useState<string>(enquiry.sectors[0]);
  const [component, setComponent] = useState<string>(enquiry.components[0]);
  const [material, setMaterial] = useState<string>(enquiry.materials[0]);
  const [quantity, setQuantity] = useState("");
  const [message, setMessage] = useState("");
  const [drawingFile, setDrawingFile] = useState<File | null>(null);
  const [honeypot, setHoneypot] = useState("");

  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<
    | { type: "idle" }
    | { type: "success"; message: string; referenceId?: string }
    | { type: "error"; message: string }
  >({ type: "idle" });

  const validateClient = (): FieldErrors => {
    const errors: FieldErrors = {};
    if (name.trim().length < 2) errors.name = "Enter your full name.";
    if (organisation.trim().length < 2) errors.organisation = "Enter your organisation.";
    if (!sector) errors.sector = "Select a sector.";
    if (!component) errors.component = "Select a component.";
    if (!material) errors.material = "Select a material.";
    if (!quantity.trim()) errors.quantity = "Specify quantity or batch size.";
    if (message.trim().length < 10) {
      errors.message = "Provide drawing notes or scope (at least 10 characters).";
    }
    if (drawingFile) {
      const ext = drawingFile.name.split(".").pop()?.toLowerCase() ?? "";
      const allowed = ["pdf", "step", "stp", "iges", "igs", "dwg", "dxf", "png", "jpg", "jpeg"];
      if (!allowed.includes(ext)) {
        errors.drawing = "Allowed formats: PDF, STEP, IGES, DWG, DXF, PNG, JPG.";
      } else if (drawingFile.size > enquiry.maxFileSizeMb * 1024 * 1024) {
        errors.drawing = `File exceeds ${enquiry.maxFileSizeMb} MB maximum.`;
      }
    }
    return errors;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus({ type: "idle" });

    const errors = validateClient();
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      setStatus({ type: "error", message: "Please fix the highlighted fields before submitting." });
      return;
    }

    setSubmitting(true);
    try {
      const body = new FormData();
      body.append("name", name.trim());
      body.append("organisation", organisation.trim());
      body.append("sector", sector);
      body.append("component", component);
      body.append("material", material);
      body.append("quantity", quantity.trim());
      body.append("message", message.trim());
      body.append("websiteUrl", honeypot);
      body.append("formStartedAt", String(startedAtRef.current || Date.now() - 2000));
      if (drawingFile) {
        body.append("drawing", drawingFile);
      }

      const res = await fetch("/api/rfq", {
        method: "POST",
        body,
      });

      const data = (await res.json()) as {
        ok: boolean;
        message?: string;
        referenceId?: string;
        fieldErrors?: FieldErrors;
      };

      if (!res.ok || !data.ok) {
        if (data.fieldErrors) setFieldErrors(data.fieldErrors);
        setStatus({
          type: "error",
          message:
            data.message ??
            "Submission could not be completed. Please email cs@gallardsteel.com.",
        });
        return;
      }

      setStatus({
        type: "success",
        message: data.message ?? "RFQ submitted successfully.",
        referenceId: data.referenceId,
      });
      setName("");
      setOrganisation("");
      setQuantity("");
      setMessage("");
      setDrawingFile(null);
      setFieldErrors({});
    } catch {
      setStatus({
        type: "error",
        message: "Network failure while dispatching RFQ. Please email cs@gallardsteel.com.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="enquiry"
      className="border-b border-[#9ba3ae]/15 bg-[#0a0c0f] py-20 sm:py-28 engineering-grid"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* Left Column: Direct Engineering Desk Info */}
          <div className="lg:col-span-5">
            <p className="font-mono text-xs tracking-[0.2em] text-[#e85d1a] uppercase">
              {enquiry.eyebrow}
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-[-0.02em] text-[#eceee9] sm:text-5xl">
              {enquiry.headline}
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#9ba3ae]">
              {enquiry.description}
            </p>

            <div className="mt-10 space-y-6 border-t border-[#9ba3ae]/15 pt-8">
              <div>
                <p className="font-mono text-[11px] tracking-[0.16em] text-[#9ba3ae] uppercase">
                  DIRECT ENGINEERING & SECRETARIAL DESK
                </p>
                <p className="mt-2 font-mono text-sm text-[#eceee9]">
                  <a href={company.emailHref} className="hover:text-[#e85d1a]">
                    {company.email}
                  </a>
                </p>
                <p className="mt-1 font-mono text-sm text-[#c8d0da]">
                  <a href={company.phoneHref} className="hover:text-[#e85d1a]">
                    {company.phone}
                  </a>
                </p>
              </div>

              <div className="border border-[#9ba3ae]/15 bg-[#0e1116] p-5">
                <p className="font-mono text-[11px] tracking-[0.16em] text-[#e85d1a] uppercase">
                  ACCEPTED DRAWING FORMATS
                </p>
                <p className="mt-2 font-mono text-xs leading-relaxed text-[#c8d0da]">
                  PDF · STEP (.stp/.step) · IGES (.igs/.iges) · DWG · DXF · PNG · JPG (Max {enquiry.maxFileSizeMb} MB)
                </p>
              </div>
            </div>
          </div>

          {/* Right Column: Validated RFQ Form */}
          <div className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              noValidate
              className="border border-[#9ba3ae]/20 bg-[#0e1116] p-6 sm:p-8"
            >
              {/* Spam protection honeypot */}
              <div className="hidden" aria-hidden="true">
                <label htmlFor="rfq-website-url">Leave this field empty</label>
                <input
                  id="rfq-website-url"
                  name="websiteUrl"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="rfq-name"
                    className="block font-mono text-[11px] tracking-[0.14em] text-[#c8d0da] uppercase"
                  >
                    Full Name *
                  </label>
                  <input
                    id="rfq-name"
                    name="name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    aria-invalid={Boolean(fieldErrors.name)}
                    className="mt-2 w-full border border-[#9ba3ae]/25 bg-[#0a0c0f] px-3.5 py-2.5 text-sm text-[#eceee9] placeholder:text-[#9ba3ae]/50 focus:border-[#e85d1a]"
                    placeholder="e.g. Rajesh Kulkarni"
                  />
                  {fieldErrors.name && (
                    <p role="alert" className="mt-1.5 font-mono text-[11px] text-[#ff7a2f]">
                      {fieldErrors.name}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="rfq-organisation"
                    className="block font-mono text-[11px] tracking-[0.14em] text-[#c8d0da] uppercase"
                  >
                    Organisation *
                  </label>
                  <input
                    id="rfq-organisation"
                    name="organisation"
                    type="text"
                    required
                    value={organisation}
                    onChange={(e) => setOrganisation(e.target.value)}
                    aria-invalid={Boolean(fieldErrors.organisation)}
                    className="mt-2 w-full border border-[#9ba3ae]/25 bg-[#0a0c0f] px-3.5 py-2.5 text-sm text-[#eceee9] placeholder:text-[#9ba3ae]/50 focus:border-[#e85d1a]"
                    placeholder="Company / Procurement Unit"
                  />
                  {fieldErrors.organisation && (
                    <p role="alert" className="mt-1.5 font-mono text-[11px] text-[#ff7a2f]">
                      {fieldErrors.organisation}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="rfq-sector"
                    className="block font-mono text-[11px] tracking-[0.14em] text-[#c8d0da] uppercase"
                  >
                    Sector *
                  </label>
                  <select
                    id="rfq-sector"
                    name="sector"
                    value={sector}
                    onChange={(e) => setSector(e.target.value)}
                    className="mt-2 w-full border border-[#9ba3ae]/25 bg-[#0a0c0f] px-3.5 py-2.5 text-sm text-[#eceee9] focus:border-[#e85d1a]"
                  >
                    {enquiry.sectors.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="rfq-component"
                    className="block font-mono text-[11px] tracking-[0.14em] text-[#c8d0da] uppercase"
                  >
                    Component *
                  </label>
                  <select
                    id="rfq-component"
                    name="component"
                    value={component}
                    onChange={(e) => setComponent(e.target.value)}
                    className="mt-2 w-full border border-[#9ba3ae]/25 bg-[#0a0c0f] px-3.5 py-2.5 text-sm text-[#eceee9] focus:border-[#e85d1a]"
                  >
                    {enquiry.components.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="rfq-material"
                    className="block font-mono text-[11px] tracking-[0.14em] text-[#c8d0da] uppercase"
                  >
                    Material *
                  </label>
                  <select
                    id="rfq-material"
                    name="material"
                    value={material}
                    onChange={(e) => setMaterial(e.target.value)}
                    className="mt-2 w-full border border-[#9ba3ae]/25 bg-[#0a0c0f] px-3.5 py-2.5 text-sm text-[#eceee9] focus:border-[#e85d1a]"
                  >
                    {enquiry.materials.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="rfq-quantity"
                    className="block font-mono text-[11px] tracking-[0.14em] text-[#c8d0da] uppercase"
                  >
                    Quantity / Schedule *
                  </label>
                  <input
                    id="rfq-quantity"
                    name="quantity"
                    type="text"
                    required
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    aria-invalid={Boolean(fieldErrors.quantity)}
                    className="mt-2 w-full border border-[#9ba3ae]/25 bg-[#0a0c0f] px-3.5 py-2.5 text-sm text-[#eceee9] placeholder:text-[#9ba3ae]/50 focus:border-[#e85d1a]"
                    placeholder="e.g. 250 units / quarter"
                  />
                  {fieldErrors.quantity && (
                    <p role="alert" className="mt-1.5 font-mono text-[11px] text-[#ff7a2f]">
                      {fieldErrors.quantity}
                    </p>
                  )}
                </div>
              </div>

              <div className="mt-5">
                <label
                  htmlFor="rfq-message"
                  className="block font-mono text-[11px] tracking-[0.14em] text-[#c8d0da] uppercase"
                >
                  Technical Message & Machining Scope *
                </label>
                <textarea
                  id="rfq-message"
                  name="message"
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  aria-invalid={Boolean(fieldErrors.message)}
                  className="mt-2 w-full border border-[#9ba3ae]/25 bg-[#0a0c0f] px-3.5 py-2.5 text-sm text-[#eceee9] placeholder:text-[#9ba3ae]/50 focus:border-[#e85d1a]"
                  placeholder="Specify raw vs finish-machined delivery, alloy standard, inspection norms or target schedule."
                />
                {fieldErrors.message && (
                  <p role="alert" className="mt-1.5 font-mono text-[11px] text-[#ff7a2f]">
                    {fieldErrors.message}
                  </p>
                )}
              </div>

              <div className="mt-5">
                <label
                  htmlFor="rfq-drawing"
                  className="block font-mono text-[11px] tracking-[0.14em] text-[#c8d0da] uppercase"
                >
                  Engineering Drawing Upload (Optional)
                </label>
                <label
                  htmlFor="rfq-drawing"
                  className="mt-2 flex cursor-pointer items-center justify-between border border-dashed border-[#9ba3ae]/35 bg-[#0a0c0f] px-4 py-3.5 transition-colors hover:border-[#e85d1a]"
                >
                  <span className="flex items-center gap-3 text-sm text-[#c8d0da]">
                    <FileUp className="h-4 w-4 text-[#e85d1a]" />
                    <span>
                      {drawingFile
                        ? `${drawingFile.name} (${(drawingFile.size / (1024 * 1024)).toFixed(2)} MB)`
                        : "Attach 2D Drawing or 3D CAD Reference"}
                    </span>
                  </span>
                  <span className="font-mono text-[11px] tracking-[0.12em] text-[#9ba3ae] uppercase">
                    BROWSE
                  </span>
                </label>
                <input
                  id="rfq-drawing"
                  name="drawing"
                  type="file"
                  accept={enquiry.acceptedFileTypes}
                  onChange={(e) => setDrawingFile(e.target.files?.[0] ?? null)}
                  className="sr-only"
                />
                {fieldErrors.drawing && (
                  <p role="alert" className="mt-1.5 font-mono text-[11px] text-[#ff7a2f]">
                    {fieldErrors.drawing}
                  </p>
                )}
              </div>

              {/* Status Banner (Explicit Success & Error States — Never Faked) */}
              {status.type === "error" && (
                <div
                  role="alert"
                  className="mt-6 flex items-start gap-3 border border-[#e85d1a]/60 bg-[#e85d1a]/10 p-4 text-sm text-[#eceee9]"
                >
                  <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#ff7a2f]" />
                  <div>
                    <p className="font-mono text-xs font-semibold tracking-[0.12em] text-[#ff7a2f] uppercase">
                      Submission Notice
                    </p>
                    <p className="mt-1 leading-relaxed">{status.message}</p>
                  </div>
                </div>
              )}

              {status.type === "success" && (
                <div
                  role="status"
                  className="mt-6 flex items-start gap-3 border border-emerald-500/50 bg-emerald-950/30 p-4 text-sm text-[#eceee9]"
                >
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
                  <div>
                    <p className="font-mono text-xs font-semibold tracking-[0.12em] text-emerald-400 uppercase">
                      RFQ Dispatched {status.referenceId ? `· ${status.referenceId}` : ""}
                    </p>
                    <p className="mt-1 leading-relaxed">{status.message}</p>
                  </div>
                </div>
              )}

              <div className="mt-7 flex flex-col items-start justify-between gap-4 border-t border-[#9ba3ae]/15 pt-6 sm:flex-row sm:items-center">
                <p className="font-mono text-[11px] text-[#9ba3ae]">
                  Backend hook: <code className="text-[#c8d0da]">POST /api/rfq</code>
                </p>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2.5 bg-[#e85d1a] px-6 py-3 font-mono text-xs font-semibold tracking-[0.14em] text-[#0a0c0f] uppercase transition-colors hover:bg-[#ff7a2f] disabled:opacity-60"
                >
                  <Send className="h-4 w-4" />
                  {submitting ? "Submitting RFQ..." : "Submit RFQ"}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
