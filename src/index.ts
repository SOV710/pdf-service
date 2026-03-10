import { serve } from "@hono/node-server";
import { Hono } from "hono";
import { cors } from "hono/cors";
import { renderMarkdownToHtml } from "./pdf-renderer.js";
import { generatePdf } from "./pdf-generator.js";
import { closeBrowser } from "./pdf-generator.js";
import type { Locale } from "./i18n.js";

const app = new Hono();

const corsOrigins = process.env.CORS_ORIGINS ?? "*";

app.use(
  "*",
  cors({
    origin: corsOrigins === "*" ? "*" : corsOrigins.split(","),
  })
);

app.get("/health", (c) => {
  return c.json({ status: "ok" });
});

app.post("/api/pdf", async (c) => {
  let body: { markdown?: unknown; locale?: unknown };
  try {
    body = await c.req.json();
  } catch {
    return c.json({ error: "Invalid JSON body" }, 400);
  }

  const { markdown, locale } = body;

  if (typeof markdown !== "string" || !markdown.trim()) {
    return c.json({ error: "Missing or empty 'markdown' field" }, 400);
  }

  if (locale !== undefined && locale !== "en" && locale !== "zh") {
    return c.json({ error: "Invalid 'locale'. Must be 'en' or 'zh'" }, 400);
  }

  const resolvedLocale: Locale = (locale as Locale) ?? "en";

  try {
    const { html, title } = await renderMarkdownToHtml(
      markdown,
      resolvedLocale
    );
    const pdfBuffer = await generatePdf(html);

    const safeTitle = title.replace(/[^\w\s\-\u4e00-\u9fff]/g, "").trim() || "Markdown Export";
    const filename = `${safeTitle}.pdf`;

    return new Response(new Uint8Array(pdfBuffer), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${filename}"`,
      },
    });
  } catch (err) {
    console.error("PDF generation failed:", err);
    return c.json({ error: "PDF generation failed" }, 500);
  }
});

const port = parseInt(process.env.PORT ?? "3001", 10);

serve({ fetch: app.fetch, port }, (info) => {
  console.log(`PDF service listening on http://localhost:${info.port}`);
});

process.on("SIGTERM", async () => {
  await closeBrowser();
  process.exit(0);
});

process.on("SIGINT", async () => {
  await closeBrowser();
  process.exit(0);
});
