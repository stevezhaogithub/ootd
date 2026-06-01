const { chromium } = require("playwright");

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  const errors = [];
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  await page.goto("http://localhost:3100/playground", { waitUntil: "load" });

  const btn = page.getByRole("button");
  await btn.click();

  // Wait for a matplotlib figure (proves numpy + matplotlib ran end-to-end).
  await page.waitForSelector('img[alt="matplotlib figure"]', { timeout: 120000 });

  const imgCount = await page.locator('img[alt="matplotlib figure"]').count();
  const stdout = await page
    .locator("pre")
    .first()
    .textContent()
    .catch(() => null);

  console.log("IMAGES:", imgCount);
  console.log("STDOUT:", JSON.stringify(stdout));
  console.log("CONSOLE_ERRORS:", errors.length);

  await browser.close();
  if (imgCount < 1) {
    console.error("FAIL: no matplotlib figure rendered");
    process.exit(1);
  }
  console.log("PYODIDE_SPIKE_PASS");
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
