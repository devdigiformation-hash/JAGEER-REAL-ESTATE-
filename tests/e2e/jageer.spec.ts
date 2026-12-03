import { expect, test } from "@playwright/test";

const PUBLIC_ROUTES = [
  "/",
  "/properties",
  "/buy",
  "/rent",
  "/commercial",
  "/plots",
  "/sell-with-us",
  "/book-visit",
  "/about",
  "/agents",
  "/contact",
  "/faq",
  "/privacy",
  "/terms",
  "/cookies",
  "/accessibility",
];

test.describe("Jageer Real Estate public routes, layout, and RBAC", () => {
  for (const route of PUBLIC_ROUTES) {
    test(`renders ${route} cleanly without horizontal overflow`, async ({
      page,
    }) => {
      const consoleErrors: string[] = [];
      page.on("pageerror", (err) => consoleErrors.push(err.message));

      const response = await page.goto(route, { waitUntil: "domcontentloaded" });
      expect(response?.status()).toBeLessThan(400);

      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth + 1,
      );
      expect(overflow).toBe(false);
      expect(consoleErrors).toEqual([]);
    });
  }

  test("displays custom 404 for unknown routes", async ({ page }) => {
    const res = await page.goto("/definitely-not-a-real-jageer-route");
    expect(res?.status()).toBe(404);
    await expect(
      page.getByText(/This Listing or Page Could Not Be Located/i),
    ).toBeVisible();
  });

  test("redirects unauthenticated visitors away from /admin", async ({ page }) => {
    await page.goto("/admin");
    await expect(page).toHaveURL(/\/login/);
  });

  test("property detail page shows Demo label and listing-specific WhatsApp CTA", async ({
    page,
  }) => {
    await page.goto("/property/dha-phase-6-modern-stone-residence-lahore");
    await expect(
      page.getByText(/Demo Listing \/ Illustrative/i).first(),
    ).toBeVisible();

    const wa = page.getByTestId("property-whatsapp-cta");
    const href = await wa.getAttribute("href");
    expect(href).toContain("https://wa.me/digiformationltd");
    expect(href).toContain("JGR-1001");
  });

  test("authenticates staff user into /admin and displays reports & dashboard", async ({
    page,
  }) => {
    await page.goto("/login");
    await page.locator("#auth-email").fill(
      process.env.DEMO_SUPER_ADMIN_EMAIL || "admin@jageer.pk",
    );
    await page.locator("#auth-password").fill(
      process.env.DEMO_SUPER_ADMIN_PASSWORD || "ChangeMeAdmin!2026",
    );
    await page.locator('[data-testid="login-form"] button[type="submit"]').click();
    await expect(page).toHaveURL(/\/admin/, { timeout: 15000 });
    await expect(
      page.getByText(/Agency Operations Dashboard/i),
    ).toBeVisible({ timeout: 15000 });

    await page.goto("/admin/reports");
    await expect(page.getByTestId("export-csv")).toBeVisible();
    await expect(page.getByTestId("export-xlsx")).toBeVisible();
    await expect(page.getByTestId("export-pdf")).toBeVisible();
  });

  test("filters and clears search parameters cleanly on /properties", async ({
    page,
  }) => {
    await page.goto("/properties?intent=buy&city=Lahore");
    await expect(page.locator("[data-testid^='property-card-']").first()).toBeVisible();
    await page.getByRole("link", { name: /Clear All/i }).click();
    await expect(page).toHaveURL(/\/properties$/, { timeout: 10000 });
  });
});

test.describe("Cinematic 3-scene scroll engine verification", () => {
  test("scrubs all 3 scenes from 0% to 100%, reverses accurately, handles resize, and clears header", async ({
    page,
  }) => {
    test.setTimeout(90000);
    await page.goto("/", { waitUntil: "load" });
    await expect(
      page.locator('[data-cinematic-scene="scene-01-office"]'),
    ).toBeVisible();
    await page.waitForTimeout(300);

    const headerRect = await page
      .getByTestId("site-header")
      .boundingBox();
    expect(headerRect).not.toBeNull();

    const sceneIds = [
      "scene-01-office",
      "scene-02-viewing",
      "scene-03-handover",
    ] as const;

    for (const sceneId of sceneIds) {
      const section = page.locator(`[data-cinematic-scene="${sceneId}"]`);
      const box = await section.boundingBox();
      expect(box).not.toBeNull();

      const metrics = await section.evaluate((el) => {
        const rect = el.getBoundingClientRect();
        const sticky = el.querySelector("div")!;
        return {
          absTop: window.scrollY + rect.top,
          travel: el.scrollHeight - sticky.clientHeight,
        };
      });

      const checkpoints = [0, 0.25, 0.5, 0.75, 1];
      const frames: number[] = [];

      for (const pct of checkpoints) {
        const targetScrollY = Math.max(0, metrics.absTop - 72 + metrics.travel * pct);
        await page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), targetScrollY);
        await page.waitForTimeout(320);

        const attr = await section.evaluate((el) => ({
          progress: Number(el.getAttribute("data-scroll-progress")),
          frame: Number(el.getAttribute("data-frame-index")),
          stickyTop: el.querySelector("div")!.getBoundingClientRect().top,
        }));

        expect(attr.stickyTop).toBeGreaterThanOrEqual((headerRect?.height ?? 72) - 2);
        expect(attr.progress).toBeGreaterThanOrEqual(Math.max(0, pct - 0.14));
        expect(attr.progress).toBeLessThanOrEqual(Math.min(1, pct + 0.14));
        frames.push(attr.frame);
      }

      // Assert strictly monotonic frame progression 0% -> 100%
      expect(frames[0]).toBeLessThan(frames[2]);
      expect(frames[2]).toBeLessThan(frames[4]);
      expect(frames[4]).toBeGreaterThanOrEqual(210);

      // Reverse scroll verification (100% -> 25%)
      const backScrollY = Math.max(0, metrics.absTop - 72 + metrics.travel * 0.25);
      await page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), backScrollY);
      await page.waitForTimeout(320);
      const backFrame = Number(await section.getAttribute("data-frame-index"));
      expect(backFrame).toBeLessThan(frames[3]);
    }

    // Verify orientation/resize stability keeps zero horizontal overflow
    const currentSize = page.viewportSize() || { width: 1440, height: 900 };
    await page.setViewportSize({ width: currentSize.height, height: currentSize.width });
    await page.waitForTimeout(150);
    const overflowAfterResize = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1,
    );
    expect(overflowAfterResize).toBe(false);
  });

  test("honors prefers-reduced-motion with static posters", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/", { waitUntil: "load" });

    for (const sceneId of [
      "scene-01-office",
      "scene-02-viewing",
      "scene-03-handover",
    ]) {
      const section = page.locator(`[data-cinematic-scene="${sceneId}"]`);
      await expect(section.locator("img")).toBeVisible({ timeout: 10000 });
      expect(await section.getAttribute("data-scroll-progress")).toBe("0.0000");
    }
  });
});
