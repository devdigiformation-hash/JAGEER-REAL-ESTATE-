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

test.describe("Cinematic 3-scene automatic video playback verification", () => {
  test("auto-plays visible scenes without scroll, allows free scroll, pauses/resets on exit, restarts on re-entry, and holds final frame", async ({
    page,
  }) => {
    test.setTimeout(90000);
    await page.goto("/", { waitUntil: "domcontentloaded" });

    const sceneIds = [
      "scene-01-office",
      "scene-02-viewing",
      "scene-03-handover",
    ] as const;

    // 1. All 3 sections use native <video> (no canvas scrubbing) and allow free unpinned scrolling
    const viewportHeight = page.viewportSize()?.height ?? 900;
    for (const id of sceneIds) {
      const section = page.locator(`[data-cinematic-scene="${id}"]`);
      await expect(section).toBeVisible();
      await expect(section.locator("canvas")).toHaveCount(0);
      const video = section.locator("video");
      await expect(video).toHaveCount(1);
      const box = await section.boundingBox();
      expect(box).not.toBeNull();
      // No artificial forced 200vh+ pinned scroll traps
      expect(box!.height).toBeLessThanOrEqual(viewportHeight * 1.15);
    }

    // 2. Advisory card & search selector remain strictly below Hero banner (zero video overlay)
    const heroVideoBox = await page
      .locator('[data-cinematic-scene="scene-01-office"]')
      .boundingBox();
    const advisoryBox = await page.locator("#hero-advisory").boundingBox();
    expect(heroVideoBox).not.toBeNull();
    expect(advisoryBox).not.toBeNull();
    expect(advisoryBox!.y).toBeGreaterThanOrEqual(
      heroVideoBox!.y + heroVideoBox!.height - 2,
    );

    // 3. Scene 1 auto-plays at normal speed cleanly while page remains stationary (no scrolling)
    const heroVideo = page.locator('[data-cinematic-scene="scene-01-office"] video');
    await expect
      .poll(
        async () =>
          heroVideo.evaluate((v: HTMLVideoElement) => ({
            paused: v.paused,
            muted: v.muted,
            playsInline: v.playsInline,
            loop: v.loop,
            playbackRate: v.playbackRate,
            time: v.currentTime,
            err: v.error !== null,
          })),
        { timeout: 15000 },
      )
      .toMatchObject({
        paused: false,
        muted: true,
        playsInline: true,
        loop: false,
        playbackRate: 1,
        err: false,
      });

    const t1 = await heroVideo.evaluate((v: HTMLVideoElement) => v.currentTime);
    await page.waitForTimeout(900);
    const t2 = await heroVideo.evaluate((v: HTMLVideoElement) => v.currentTime);
    expect(t2).toBeGreaterThan(t1);

    // Off-screen Scene 2 & Scene 3 must remain paused (deferred preload) on initial load
    const scene2Video = page.locator('[data-cinematic-scene="scene-02-viewing"] video');
    expect(await scene2Video.evaluate((v: HTMLVideoElement) => v.paused)).toBe(true);

    // 4. Scroll freely down to Scene 2 -> auto-plays automatically; Hero exits, pauses, and resets to 0
    await scene2Video.scrollIntoViewIfNeeded();
    await page.waitForTimeout(300);

    await expect
      .poll(
        async () => heroVideo.evaluate((v: HTMLVideoElement) => ({
          paused: v.paused,
          time: v.currentTime,
        })),
        { timeout: 8000 },
      )
      .toMatchObject({ paused: true });
    expect(await heroVideo.evaluate((v: HTMLVideoElement) => v.currentTime)).toBeLessThan(0.25);

    await expect
      .poll(
        async () => scene2Video.evaluate((v: HTMLVideoElement) => !v.paused && v.currentTime > 0.1),
        { timeout: 15000 },
      )
      .toBe(true);

    // Scrolling slightly within Scene 2 must NOT reverse or scrub video progress backwards
    const s2BeforeMinorScroll = await scene2Video.evaluate((v: HTMLVideoElement) => v.currentTime);
    await page.evaluate(() => window.scrollBy(0, -40));
    await page.waitForTimeout(500);
    const s2AfterMinorScroll = await scene2Video.evaluate((v: HTMLVideoElement) => v.currentTime);
    expect(s2AfterMinorScroll).toBeGreaterThanOrEqual(s2BeforeMinorScroll);

    // 5. Scroll down to Scene 3 -> Scene 3 auto-plays and Scene 2 pauses & resets
    const scene3Video = page.locator('[data-cinematic-scene="scene-03-handover"] video');
    await scene3Video.scrollIntoViewIfNeeded();
    await expect
      .poll(
        async () => scene3Video.evaluate((v: HTMLVideoElement) => !v.paused && v.currentTime > 0.1),
        { timeout: 15000 },
      )
      .toBe(true);
    expect(await scene2Video.evaluate((v: HTMLVideoElement) => v.paused)).toBe(true);
    expect(await scene2Video.evaluate((v: HTMLVideoElement) => v.currentTime)).toBeLessThan(0.25);

    // 6. Test holding final frame when video reaches the end (no auto-loop while visible)
    await scene3Video.evaluate((v: HTMLVideoElement) => {
      if (Number.isFinite(v.duration) && v.duration > 0.5) {
        v.currentTime = Math.max(0, v.duration - 0.15);
      }
    });
    await expect
      .poll(
        async () =>
          scene3Video.evaluate((v: HTMLVideoElement) => ({
            ended: v.ended,
            paused: v.paused,
          })),
        { timeout: 8000 },
      )
      .toEqual({ ended: true, paused: true });

    // Wait briefly in same section to confirm final frame stays held (does not restart/loop)
    await page.waitForTimeout(450);
    expect(await scene3Video.evaluate((v: HTMLVideoElement) => v.ended && v.paused)).toBe(true);

    // 7. Scroll back up to Scene 2 -> restarts from beginning cleanly
    await scene2Video.scrollIntoViewIfNeeded();
    await expect
      .poll(
        async () =>
          scene2Video.evaluate(
            (v: HTMLVideoElement) => !v.paused && v.currentTime > 0.05 && v.currentTime < 3,
          ),
        { timeout: 12000 },
      )
      .toBe(true);

    // 8. Verify quick navigation/jump to top & resize keeps zero horizontal overflow
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    await expect
      .poll(
        async () =>
          heroVideo.evaluate((v: HTMLVideoElement) => !v.paused && v.currentTime < 3),
        { timeout: 12000 },
      )
      .toBe(true);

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
    await page.goto("/", { waitUntil: "domcontentloaded" });

    for (const sceneId of [
      "scene-01-office",
      "scene-02-viewing",
      "scene-03-handover",
    ]) {
      const section = page.locator(`[data-cinematic-scene="${sceneId}"]`);
      await expect(section.locator("img")).toBeVisible({ timeout: 10000 });
      await expect(section.locator("video")).toHaveCount(0);
      expect(await section.getAttribute("data-playback-state")).toBe("reduced-motion");
    }
  });
});
