# PDF Rendering Microservice

A microservice that converts Markdown to PDF via an HTTP API. Built with Hono, Playwright, and markdown-it.

## Features

- Markdown to PDF conversion with A4 page layout
- KaTeX math rendering (inline `$...$` and block `$$...$$`)
- Syntax-highlighted code blocks (lowlight / highlight.js)
- PlantUML diagram embedding
- Video link QR code cards
- `==highlight==` markup support
- Centered page numbers
- i18n support (English and Chinese)

## Quick Start

```bash
# Install dependencies
pnpm install

# Install Playwright's Chromium
npx playwright install chromium

# Start the dev server
pnpm dev
```

The service starts on `http://localhost:3001`.

## API

### `POST /api/pdf`

Converts Markdown content to a PDF file.

**Request:**

```json
{
  "markdown": "# Hello World\n\nSome **bold** text and $E=mc^2$",
  "locale": "en"
}
```

| Field      | Type             | Required | Description                    |
|------------|------------------|----------|--------------------------------|
| `markdown` | `string`         | Yes      | Raw Markdown content           |
| `locale`   | `"en"` \| `"zh"` | No       | Language for localized strings (default: `"en"`) |

**Response (200):**

```
Content-Type: application/pdf
Content-Disposition: attachment; filename="Hello World.pdf"
```

The filename is derived from the first `# H1` heading. Falls back to `"Markdown Export.pdf"`.

**Response (400 / 500):**

```json
{ "error": "description of the problem" }
```

### `GET /health`

Returns `{ "status": "ok" }`.

## Environment Variables

| Variable       | Default | Description                              |
|----------------|---------|------------------------------------------|
| `PORT`         | `3001`  | Server port                              |
| `CORS_ORIGINS` | `*`     | Allowed origins (comma-separated or `*`) |

## Docker

```bash
docker build -t pdf-service .
docker run -p 3001:3001 pdf-service
```

## Scripts

| Command      | Description                  |
|--------------|------------------------------|
| `pnpm dev`   | Start dev server with watch  |
| `pnpm build` | Compile TypeScript           |
| `pnpm start` | Run compiled JS in production|

## Project Structure

```
src/
  index.ts              Hono app, routes, CORS, health check
  pdf-renderer.ts       markdown-it setup, HTML generation, video cards
  pdf-generator.ts      Playwright browser pool + page.pdf()
  qr-code.ts            QR code generation
  i18n.ts               Locale strings
```

## Tech Stack

- **Runtime:** Node.js (ES modules)
- **HTTP:** Hono
- **PDF engine:** Playwright (headless Chromium)
- **Markdown:** markdown-it with custom plugins
- **Math:** KaTeX
- **Code highlighting:** lowlight
- **Diagrams:** PlantUML (via plantuml-encoder)
- **QR codes:** qrcode
