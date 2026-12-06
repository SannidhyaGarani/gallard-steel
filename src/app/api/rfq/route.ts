import { NextRequest, NextResponse } from "next/server";

const ALLOWED_EXTENSIONS = new Set([
  "pdf",
  "step",
  "stp",
  "iges",
  "igs",
  "dwg",
  "dxf",
  "png",
  "jpg",
  "jpeg",
]);

const MAX_FILE_BYTES = 10 * 1024 * 1024; // 10 MB
const MIN_SUBMISSION_MS = 1200;

export async function POST(request: NextRequest) {
  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { ok: false, code: "INVALID_FORM_DATA", message: "Malformed multipart form submission." },
      { status: 400 }
    );
  }

  // 1. Spam protection: Honeypot check
  const honeypot = String(formData.get("websiteUrl") ?? "").trim();
  if (honeypot.length > 0) {
    return NextResponse.json(
      { ok: false, code: "SPAM_DETECTED", message: "Submission rejected by anti-spam check." },
      { status: 400 }
    );
  }

  // 2. Spam protection: Minimum human interaction duration
  const startedAtRaw = Number(formData.get("formStartedAt") ?? 0);
  if (!Number.isFinite(startedAtRaw) || startedAtRaw <= 0 || Date.now() - startedAtRaw < MIN_SUBMISSION_MS) {
    return NextResponse.json(
      { ok: false, code: "SUBMISSION_TOO_FAST", message: "Please review your enquiry details before submitting." },
      { status: 400 }
    );
  }

  // 3. Field extraction & validation
  const name = String(formData.get("name") ?? "").trim();
  const organisation = String(formData.get("organisation") ?? "").trim();
  const sector = String(formData.get("sector") ?? "").trim();
  const component = String(formData.get("component") ?? "").trim();
  const material = String(formData.get("material") ?? "").trim();
  const quantity = String(formData.get("quantity") ?? "").trim();
  const message = String(formData.get("message") ?? "").trim();
  const drawing = formData.get("drawing");

  const fieldErrors: Record<string, string> = {};
  if (name.length < 2) fieldErrors.name = "Please enter your full name.";
  if (organisation.length < 2) fieldErrors.organisation = "Please enter your organisation name.";
  if (!sector) fieldErrors.sector = "Please select an application sector.";
  if (!component) fieldErrors.component = "Please select a component type.";
  if (!material) fieldErrors.material = "Please select a material family.";
  if (!quantity) fieldErrors.quantity = "Please specify required quantity or batch volume.";
  if (message.length < 10) {
    fieldErrors.message = "Please include engineering notes or requirements (at least 10 characters).";
  }

  let drawingMeta: { fileName: string; sizeBytes: number; mimeType: string } | null = null;
  if (drawing instanceof File && drawing.size > 0) {
    const ext = drawing.name.split(".").pop()?.toLowerCase() ?? "";
    if (!ALLOWED_EXTENSIONS.has(ext)) {
      fieldErrors.drawing = "Unsupported drawing format. Allowed: PDF, STEP, IGES, DWG, DXF, PNG, JPG.";
    } else if (drawing.size > MAX_FILE_BYTES) {
      fieldErrors.drawing = "Drawing file exceeds the 10 MB upload limit.";
    } else {
      drawingMeta = {
        fileName: drawing.name,
        sizeBytes: drawing.size,
        mimeType: drawing.type || "application/octet-stream",
      };
    }
  }

  if (Object.keys(fieldErrors).length > 0) {
    return NextResponse.json(
      {
        ok: false,
        code: "VALIDATION_ERROR",
        message: "Please correct the highlighted enquiry fields.",
        fieldErrors,
      },
      { status: 422 }
    );
  }

  // 4. Documented Backend Connection Point (never fake a successful send)
  const webhookUrl = process.env.RFQ_WEBHOOK_URL;
  if (!webhookUrl) {
    return NextResponse.json(
      {
        ok: false,
        code: "BACKEND_NOT_CONFIGURED",
        message:
          "Online RFQ dispatch is not yet connected (RFQ_WEBHOOK_URL is unset). Please email your drawing directly to cs@gallardsteel.com or call +91-96444 22252.",
      },
      { status: 503 }
    );
  }

  try {
    const outboundHeaders: Record<string, string> = {
      "Content-Type": "application/json",
    };
    if (process.env.RFQ_WEBHOOK_AUTH_TOKEN) {
      outboundHeaders["Authorization"] = `Bearer ${process.env.RFQ_WEBHOOK_AUTH_TOKEN}`;
    }

    const referenceId = `GSL-RFQ-${Date.now().toString(36).toUpperCase()}`;
    const payload = {
      referenceId,
      submittedAt: new Date().toISOString(),
      name,
      organisation,
      sector,
      component,
      material,
      quantity,
      message,
      drawing: drawingMeta,
    };

    const upstream = await fetch(webhookUrl, {
      method: "POST",
      headers: outboundHeaders,
      body: JSON.stringify(payload),
    });

    if (!upstream.ok) {
      return NextResponse.json(
        {
          ok: false,
          code: "UPSTREAM_ERROR",
          message:
            "The RFQ intake server rejected the request. Please try again or email cs@gallardsteel.com.",
        },
        { status: 502 }
      );
    }

    return NextResponse.json({
      ok: true,
      referenceId,
      message: "Your RFQ and drawing details have been transmitted to our engineering desk.",
    });
  } catch {
    return NextResponse.json(
      {
        ok: false,
        code: "NETWORK_ERROR",
        message:
          "Unable to reach the RFQ intake endpoint. Please try again or email cs@gallardsteel.com.",
      },
      { status: 502 }
    );
  }
}
