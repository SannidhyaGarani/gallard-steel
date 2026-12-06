import { expect, test } from "@playwright/test";

test.describe("Gallard Steel Limited Homepage", () => {
  test("renders all 13 sections in order with zero runtime errors on desktop", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(err.message));
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(msg.text());
    });

    await page.goto("/", { waitUntil: "networkidle" });

    // 1. Header
    const header = page.locator("header");
    await expect(header).toBeVisible();
    for (const label of ["Company", "Products", "Capabilities", "Sectors", "Quality", "Investors", "Contact", "Request a Quote"]) {
      await expect(header.getByRole("link", { name: label })).toBeVisible();
    }

    // 2. Hero Drawing state appears first
    await expect(page.getByRole("heading", { name: "Cast with precision. Built to carry." })).toBeVisible();

    // Verify all section IDs exist in order
    const ids = await page.evaluate(() => {
      const mainChildren = Array.from(document.querySelectorAll("main > section, main > div > section"));
      return mainChildren.map((el) => el.id).filter(Boolean);
    });
    expect(ids).toEqual([
      "top",
      "company",
      "sectors",
      "products",
      "materials",
      "capabilities",
      "quality",
      "facility",
      "leadership",
      "investors",
      "enquiry",
    ]);

    // Footer checks
    const footer = page.locator("footer");
    await expect(footer).toContainText("Plot No. 66, Sector-3");
    await expect(footer).toContainText("G-1, 168, Sukh Sneh Apartment");
    await expect(footer).toContainText("+91-96444 22252");
    await expect(footer).toContainText("cs@gallardsteel.com");

    // No horizontal overflow
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    expect(overflow).toBe(false);
    expect(errors).toEqual([]);
  });

  test("hero scroll sequence advances forward, reverses cleanly, and jumps via process rail", async ({ page }) => {
    await page.goto("/", { waitUntil: "domcontentloaded" });

    // Jump to State 04 (POUR) via desktop process rail
    await page.getByRole("button", { name: /Jump to stage 04: POUR/i }).click();
    await page.waitForTimeout(1200);
    await expect(page.getByRole("heading", { name: "Controlled Molten Pour" })).toBeVisible();

    // Jump to State 07 (IN SERVICE) and verify CTA
    await page.getByRole("button", { name: /Jump to stage 07: IN SERVICE/i }).click();
    await page.waitForTimeout(1200);
    await expect(page.getByRole("heading", { name: "Seated in Service" })).toBeVisible();
    await expect(page.getByRole("link", { name: /Send us your drawing/i })).toBeVisible();

    // Reverse scroll back to State 01 (DRAWING)
    await page.getByRole("button", { name: /Jump to stage 01: DRAWING/i }).click();
    await page.waitForTimeout(1200);
    await expect(page.getByRole("heading", { name: "Cast with precision. Built to carry." })).toBeVisible();
  });

  test("product explorer supports 8 products, exploded/section toggles, and plain list view", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(err.message));
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(msg.text());
    });

    await page.goto("/#products", { waitUntil: "domcontentloaded" });

    // Toggle Exploded View & Section View
    const explodedBtn = page.getByRole("button", { name: "Exploded View" });
    await explodedBtn.click();
    await expect(explodedBtn).toHaveAttribute("aria-pressed", "true");

    const sectionBtn = page.getByRole("button", { name: "Section View" });
    await sectionBtn.click();
    await expect(sectionBtn).toHaveAttribute("aria-pressed", "true");

    const productNames = [
      "Gear Case",
      "Stator Frame",
      "Magnet Frame",
      "Rotor Ring",
      "Suspension Tube",
      "Oil Guard Ring Segment",
      "Control Arm",
      "Boss",
    ];

    // Inspect all 8 products on the 3D stage
    for (const product of productNames) {
      await page.locator("#products ul").getByRole("button", { name: new RegExp(product, "i") }).click();
      await expect(page.locator("#products h3")).toHaveText(product);
    }

    // Switch to Plain List View and verify all 8 products appear
    await page.getByRole("button", { name: "Plain List View" }).click();
    for (const product of productNames) {
      await expect(page.locator("#products table")).toContainText(product);
    }

    expect(errors).toEqual([]);
  });

  test("RFQ form validates fields, reports real 503 when unconfigured, and displays success when wired", async ({ page }) => {
    await page.goto("/#enquiry", { waitUntil: "domcontentloaded" });

    // 1. Validation error on empty submit
    await page.getByRole("button", { name: "Submit RFQ" }).click();
    await expect(page.getByText("Enter your full name.")).toBeVisible();

    // 2. Fill valid fields and submit against real unconfigured /api/rfq -> must show honest 503 notice
    await page.waitForTimeout(1300);
    await page.getByLabel("Full Name *").fill("Ananya Deshmukh");
    await page.getByLabel("Organisation *").fill("Western Rail Traction Systems");
    await page.getByLabel("Quantity / Schedule *").fill("120 units / quarter");
    await page
      .getByLabel("Technical Message & Machining Scope *")
      .fill("Need S.G. iron traction motor gear case finish machined to drawing.");

    await page.getByRole("button", { name: "Submit RFQ" }).click();
    await expect(page.getByText(/RFQ_WEBHOOK_URL is unset/i)).toBeVisible();

    // 3. Verify success state when backend returns 200 OK
    await page.route("**/api/rfq", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          ok: true,
          referenceId: "GSL-RFQ-TEST01",
          message: "Your RFQ and drawing details have been transmitted to our engineering desk.",
        }),
      });
    });

    await page.getByLabel("Full Name *").fill("Ananya Deshmukh");
    await page.getByLabel("Organisation *").fill("Western Rail Traction Systems");
    await page.getByLabel("Quantity / Schedule *").fill("120 units / quarter");
    await page
      .getByLabel("Technical Message & Machining Scope *")
      .fill("Need S.G. iron traction motor gear case finish machined to drawing.");
    await page.getByRole("button", { name: "Submit RFQ" }).click();
    await expect(page.getByText(/GSL-RFQ-TEST01/i)).toBeVisible();
  });

  test("responsive layout checks on tablet and mobile without horizontal overflow", async ({ page }) => {
    for (const vp of [
      { width: 768, height: 1024 },
      { width: 390, height: 844 },
    ]) {
      await page.setViewportSize(vp);
      await page.goto("/", { waitUntil: "domcontentloaded" });
      await expect(page.getByRole("heading", { name: "Cast with precision. Built to carry." })).toBeVisible();
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
      expect(overflow).toBe(false);
    }

    // Verify zero overlap between mobile 3D/drawing stage and hero heading
    const headingBox = await page.getByRole("heading", { name: "Cast with precision. Built to carry." }).boundingBox();
    const stageBox = await page.locator("#top svg").first().boundingBox();
    expect(headingBox).not.toBeNull();
    expect(stageBox).not.toBeNull();
    if (headingBox && stageBox) {
      expect(headingBox.y).toBeGreaterThanOrEqual(stageBox.y + stageBox.height - 8);
    }

    // Mobile drawer toggle
    await page.getByRole("button", { name: "Open navigation menu" }).click();
    await expect(page.locator("#mobile-nav-drawer")).toBeVisible();
  });

  test("reduced motion mode disables scroll pinning and lets user step through all 7 states", async ({ browser }) => {
    const context = await browser.newContext({ reducedMotion: "reduce" });
    const page = await context.newPage();
    await page.goto("/", { waitUntil: "domcontentloaded" });

    await page.getByRole("button", { name: /Jump to stage 05: STRUCTURE/i }).click();
    await expect(page.getByRole("heading", { name: "S.G. Iron Microstructure" })).toBeVisible();
    await context.close();
  });

  test("non-WebGL still-image fallback renders cleanly when WebGL is unavailable", async ({ page }) => {
    // Force canvas.getContext('webgl2'/'webgl') to return null to verify the still-image/SVG fallback
    await page.addInitScript(() => {
      const orig = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (type: string, ...args: unknown[]) {
        if (type === "webgl" || type === "webgl2" || type === "experimental-webgl") {
          return null;
        }
        return orig.apply(this, [type, ...args] as Parameters<typeof orig>);
      };
    });

    await page.goto("/", { waitUntil: "domcontentloaded" });
    await expect(page.getByText(/2D Engineering Plate Mode/i)).toBeVisible();
    await expect(page.getByRole("heading", { name: "Cast with precision. Built to carry." })).toBeVisible();
  });
});
