import { expect, test, type Locator } from "@playwright/test";
import sharp from "sharp";

const pages = [
  ["/", "proof of work."],
  ["/match", "Match a job post."],
  ["/extension", "Match from the job post."],
  ["/archive", "Learn from seniors who cracked the interview."],
  ["/share", "Share your interview experience"],
] as const;

for (const [route, heading] of pages) {
  test(`${route} has visible content and a keyboard skip link in reduced motion`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    const response = await page.goto(route);
    expect(response?.ok()).toBeTruthy();
    await expect(page.getByRole("heading", { name: heading, level: 1, exact: true })).toBeVisible();
    await expect(page.locator("html")).not.toHaveAttribute("data-site-motion");
    await expect(page.locator("[data-evidence-shader]")).toHaveCount(0);
    await page.keyboard.press("Tab");
    await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page.locator("#main")).toBeFocused();
  });
}

test("headlines and installation instructions render with JavaScript disabled", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL });
  try {
    const page = await context.newPage();
    for (const [route] of pages) {
      await page.goto(route);
      await expect(page.locator("main h1")).toBeVisible();
    }
    await page.goto("/extension");
    await expect(page.getByRole("heading", { name: "Install and capture" })).toBeVisible();
  } finally {
    await context.close();
  }
});

test("internal transition updates URL, focus and browser history", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-site-motion", "");
  const matcher = page.getByRole("link", { name: "Matcher", exact: true }).first();
  await matcher.focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/match$/);
  await expect(page.getByRole("main")).toBeFocused();
  await page.goBack();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole("main")).toBeFocused();
});

test("extension address copies and returns to its initial label", async ({ page, context }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/extension");
  await expect(page.locator("html")).toHaveAttribute("data-site-motion", "");
  const button = page.getByRole("button", { name: "Copy address" });
  await expect(button).toBeEnabled();
  await button.press("Enter");
  await expect(page.getByRole("button", { name: "Copied", exact: true })).toBeVisible();
  const status = page.getByRole("status").filter({ hasText: "Chrome extensions address copied." });
  await expect(status).toBeAttached();
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe("chrome://extensions");
  await expect(page.getByRole("button", { name: "Copy address" })).toBeVisible();
  expect(errors).toEqual([]);
});

test("extension ZIP keeps both native download links", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/extension");
  for (const link of await page.getByRole("link", { name: "Download for Chrome" }).all()) {
    const download = page.waitForEvent("download");
    await link.click();
    expect((await download).suggestedFilename()).toBe("proof-of-work-chrome.zip");
  }
});

async function sample(canvas: Locator, x: number) {
  const pixels = await sharp(await canvas.screenshot()).resize(60, 30).removeAlpha().raw().toBuffer();
  let brightness = 0;
  const start = Math.round(x * 60) - 5;
  for (let y = 6; y < 24; y++) {
    for (let col = start; col < start + 10; col++) {
      const at = (y * 60 + col) * 3;
      brightness += (pixels[at] + pixels[at + 1] + pixels[at + 2]) / 3;
    }
  }
  return { brightness: brightness / 180, colors: new Set(pixels).size };
}

for (const size of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
  test(`real shader paints and pauses at ${size.width}px`, async ({ page }) => {
    await page.setViewportSize(size);
    await page.goto(size.width === 1440 ? "/" : "/extension");
    const shader = page.locator("[data-evidence-shader]");
    await expect(shader).toHaveAttribute("data-shader-active", "");
    const box = await shader.boundingBox();
    expect(box?.width).toBeGreaterThan(250);
    const drawable = await shader.evaluate((el: HTMLCanvasElement) => ({ width: el.width, height: el.height }));
    expect(drawable.width).toBeGreaterThan(250);
    expect(drawable.height).toBeGreaterThan(100);
    expect((await sample(shader, .5)).colors).toBeGreaterThan(20);

    if (box && size.width === 1440) {
      const left = (await sample(shader, .22)).brightness;
      await page.mouse.move(box.x + box.width * .22, box.y + box.height * .5);
      await expect.poll(async () => (await sample(shader, .22)).brightness, { timeout: 5000 }).toBeLessThan(left - 5);
      const right = (await sample(shader, .78)).brightness;
      await page.mouse.move(box.x + box.width * .78, box.y + box.height * .5);
      await expect.poll(async () => (await sample(shader, .78)).brightness, { timeout: 5000 }).toBeLessThan(right - 5);
    }
    await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }));
    await expect(shader).not.toHaveAttribute("data-shader-running");
  });
}

test("a forced WebGL failure keeps the static evidence image", async ({ page }) => {
  await page.addInitScript(() => {
    const native = HTMLCanvasElement.prototype.getContext as (kind: string, options?: object) => RenderingContext | null;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, kind: string, options?: object) {
      return kind.startsWith("webgl") ? null : native.call(this, kind, options);
    } as typeof HTMLCanvasElement.prototype.getContext;
  });
  await page.goto("/");
  await expect(page.locator("[data-evidence-shader]")).toHaveAttribute("data-shader-fallback", "webgl");
  await expect(page.locator(".hero-frame img")).toBeVisible();
});

test("the example deep link matches once and moves focus to the report", async ({ page }) => {
  let requests = 0;
  await page.route("**/api/match", async (route) => {
    requests++;
    await route.fulfill({ json: {
      username: "octocat", role: "Frontend Engineer", repositoryCount: 1, commitCount: 1, incomplete: false,
      requirements: [{ requirement: "Build with TypeScript", status: "matched", priority: "required", evidence: [], missing: [] }],
    } });
  });
  await page.goto("/match#example");
  await expect(page.getByRole("heading", { name: "Frontend Engineer" })).toBeVisible();
  await expect(page.locator(".report-target")).toBeFocused();
  await expect(page.getByText("Evidence coverage")).toBeVisible();
  expect(requests).toBe(1);
});
