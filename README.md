# Brand Search & Count Web App

A production-ready Next.js application for brand protection teams to compare listing counts and product details for a brand across Alibaba and Lazada. The application provides marketplace-specific totals, rich filtering (price and quantity/MOQ), server-side pagination with sorting, and CSV exports for rapid review.

## Key Features

- **Multi-marketplace search:** Compare Alibaba and Lazada with independent totals.
- **Powerful filters:** Min/max price and quantity (MOQ) filters validated on the server.
- **Robust brand matching:** Configurable word-boundary search to reduce false positives.
- **Responsive UI:** Accessible layout with skeleton loaders, sticky headers, and URL-synced filters.
- **CSV export:** Download the current page of results for offline analysis.
- **Mock & API modes:** Adapter pattern ready for official marketplace APIs, with deterministic mock data for local development.
- **Rate limiting:** In-memory token bucket enforcing 60 requests per minute per IP.
- **Testing & quality:** Vitest unit tests (UI, API route, adapters), ESLint, Prettier, and GitHub Actions CI.

## Tech Stack

- **Frontend:** Next.js (App Router), TypeScript, Tailwind CSS, SWR
- **Backend:** Next.js Route Handlers with Zod validation and token-bucket rate limiting
- **Testing:** Vitest, @testing-library/react, jsdom
- **Tooling:** ESLint, Prettier, Docker, GitHub Actions

## Project Structure

```
/app
  /api/search/route.ts       # Search API route
  /components                # Reusable UI components
  page.tsx                   # Main page and state orchestration
/src
  /datasources               # Marketplace adapters and shared types
  /lib                        # Utilities (validation, rate limit, brand matching, etc.)
/tests                        # Vitest specs (adapters, API, UI)
```

## Getting Started (Mock Mode)

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Run the development server**

   ```bash
   npm run dev
   ```

   Navigate to [http://localhost:3000](http://localhost:3000) and start searching. Mock data powers responses when API credentials are not configured.

3. **Run quality checks**

   ```bash
   npm run lint
   npm run typecheck
   npm run test
   ```

4. **Build for production**

   ```bash
   npm run build
   npm run start
   ```

## Official API Integration (Production Mode)

The adapters default to deterministic mock data to respect marketplace Terms of Service. To integrate with official APIs:

1. **Obtain credentials** from the authorized platforms:

   - **Alibaba Open Platform:** [https://open.alibaba.com/](https://open.alibaba.com/)
   - **Lazada Open Platform:** [https://open.lazada.com/](https://open.lazada.com/)

   Ensure you have proper authorization as a seller/partner and comply with all policies.

2. **Configure environment variables** in `.env.local` (not committed to source control):

   ```dotenv
   ALIBABA_APP_KEY=your_app_key
   ALIBABA_APP_SECRET=your_app_secret
   LAZADA_APP_KEY=your_app_key
   LAZADA_APP_SECRET=your_app_secret
   ```

3. **Implement API Mode** within the adapters (`src/datasources/AlibabaAdapter.ts` and `src/datasources/LazadaAdapter.ts`). Each file contains TODOs showing where to add compliant integrations using the official SDKs/REST endpoints. Remove the mock fallback once implemented.

4. **Avoid scraping:** This project explicitly discourages HTML scraping or other ToS violations. Always use approved APIs, follow rate limits, and store credentials securely.

## Brand Matching Logic

- Case-insensitive matching using escaped regular expressions.
- Optional **word-boundary toggle** (default on) to avoid matching substrings (e.g., "apple" vs. "pineapple").
- Matching applied to product titles and seller fields.

## Filters, Sorting & Pagination

- All filters validated server-side via Zod to prevent injection and enforce numeric ranges.
- Sorting options: price (asc/desc), quantity (asc/desc), and title (asc/desc).
- Pagination is server-driven with a fixed page size of 25 to keep table ordering consistent.

## Rate Limiting

- Token bucket (60 requests/minute/IP) enforced in `/app/api/search/route.ts`.
- Exceeding the limit returns HTTP 429 with a retry hint; the UI presents a retry action.

## Testing

| Command           | Description                                   |
|-------------------|-----------------------------------------------|
| `npm run test`    | Vitest unit/integration tests                  |
| `npm run lint`    | ESLint (Next.js + Prettier config)             |
| `npm run typecheck` | TypeScript strict checking                   |

GitHub Actions (`.github/workflows/ci.yml`) runs all three checks on pushes and pull requests.

## Docker

Build a production image:

```bash
docker build -t brand-search-app .
```

Run the container:

```bash
docker run -p 3000:3000 brand-search-app
```

## Accessibility & UX

- Semantic HTML with labelled inputs, focus rings, and keyboard-accessible controls.
- Sticky table headers, skeleton loaders, error/empty states, and CSV export for offline workflows.
- URLSearchParams ensure searches are shareable/bookmarkable.

## Contributing

1. Fork and clone the repository.
2. Create a feature branch from `work`.
3. Make your changes with accompanying tests.
4. Open a pull request describing the enhancements and any API mode updates.

---

**Compliance Reminder:** Only integrate marketplace data through officially sanctioned APIs or partner services. Never scrape marketplace HTML content or circumvent rate limits—doing so may violate Terms of Service.
