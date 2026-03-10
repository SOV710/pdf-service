import { chromium, type Browser, type BrowserContext } from "playwright";

let browser: Browser | null = null;
let context: BrowserContext | null = null;

async function getBrowserContext(): Promise<BrowserContext> {
  if (!browser || !browser.isConnected()) {
    browser = await chromium.launch();
    context = await browser.newContext();
  }
  if (!context) {
    context = await browser.newContext();
  }
  return context;
}

export async function generatePdf(html: string): Promise<Buffer> {
  const ctx = await getBrowserContext();
  const page = await ctx.newPage();

  try {
    await page.setContent(html, { waitUntil: "networkidle" });

    const pdf = await page.pdf({
      format: "A4",
      margin: { top: "20mm", right: "18mm", bottom: "20mm", left: "18mm" },
      printBackground: true,
      displayHeaderFooter: true,
      headerTemplate: "<span></span>",
      footerTemplate: `
        <div style="width: 100%; text-align: center; font-size: 10px; color: #888; font-family: sans-serif;">
          <span class="pageNumber"></span> / <span class="totalPages"></span>
        </div>
      `,
    });

    return Buffer.from(pdf);
  } finally {
    await page.close();
  }
}

export async function closeBrowser(): Promise<void> {
  if (context) {
    await context.close();
    context = null;
  }
  if (browser) {
    await browser.close();
    browser = null;
  }
}
