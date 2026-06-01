const { chromium } = require("playwright");

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  const errors = [];
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  page.on("pageerror", (e) => errors.push("PAGEERROR: " + e.message));

  const url =
    "http://localhost:3100/learn/01-foundations/01-linear-regression/02-loss-and-gradient-descent";
  await page.goto(url, { waitUntil: "load" });

  // The lesson has two CodeRunners; run the first one ("运行" button).
  await page.getByRole("button", { name: "运行" }).first().click();

  await page.waitForSelector('img[alt="matplotlib figure"]', { timeout: 120000 });

  const imgCount = await page.locator('img[alt="matplotlib figure"]').count();
  const stdout = await page
    .locator("pre")
    .first()
    .textContent()
    .catch(() => null);

  // Verify the Quiz is interactive.
  const quizBtns = await page.getByText("如果学习率设得过大").count();

  console.log("IMAGES:", imgCount);
  console.log("STDOUT_SNIPPET:", JSON.stringify((stdout || "").slice(0, 80)));
  console.log("QUIZ_PRESENT:", quizBtns > 0);
  console.log("CONSOLE_ERRORS:", errors.length, errors.slice(0, 3));

  await browser.close();
  if (imgCount < 1 || quizBtns < 1) {
    console.error("FAIL");
    process.exit(1);
  }
  console.log("LESSON_SMOKE_PASS");
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
