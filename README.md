# TimeGuessr AI Benchmark (timeguessr-llm)

Evaluate vision-capable LLMs on historical photographs: models are asked to predict both the year and the geographic location where an image was taken. This repo contains:

- front — a Next.js website that presents the benchmark: overview, methodology, dataset explorer, leaderboard, model comparison, and an interactive “predict your own image” tool.
- bench — a Bun-powered CLI that runs the benchmark across one or more models and produces a single JSON results file consumed by the website.

## Contents

- Project overview
- Website (front) features
- Methodology and scoring
- Dataset
- Running locally
- Benchmark CLI usage
- Results format
- Notes and acknowledgements

---

## Project overview

TimeGuessr AI Benchmark measures how well LLMs with vision can infer temporal (year) and spatial (location) context from historical images. Scores follow the official TimeGuessr game rules (max 10,000 points per image: 5,000 for location + 5,000 for year).

The website provides:
- Overview with key metrics (#models, #images, #countries, year range)
- Leaderboard with sortable model metrics and charts
- Model comparison with per-image maps and timelines
- Dataset explorer (map, per-year histogram, tables)
- “Predict Your Own Image” — upload a photo to get a model prediction with instant scoring

The CLI provides:
- Reproducible runs against the TimeGuessr dataset
- Parallel evaluation across multiple models
- Real-time, TUI progress display
- A single `benchmark-results.json` file the site can read

---

## Website (front) features

Built with Next.js (App Router), Vercel AI SDK, Tailwind/Shadcn UI, Recharts, and React Leaflet.

- Overview: benchmark description and headline stats
- Methodology: full task definitions, prompts, evaluation protocol, and scoring details
- Dataset: counts by country and year; link to the dataset
- Leaderboard: sortable table plus visualizations (location vs year accuracy, speed vs accuracy, etc.)
- Compare Models: per-image map with ground-truth and model markers, lines, and distances; keyboard navigation; best/worst image shortcuts
- Predict Your Own Image: client upload, EXIF ground truth extraction (if available), and live inference via Gemini 2.5 Pro

Production builds fetch a hosted JSON of results; local dev reads a local JSON file.

---

## Methodology and scoring

Two tasks are evaluated per image:

- Geographic localization: predict latitude/longitude
- Temporal estimation: predict year (range 1800–2024)

Scoring (official TimeGuessr rules):

- Location score (max 5,000): distance-based via Haversine
  - ≤ 50 m → 5,000 pts
  - 50 m–1 km → 5,000 − 0.02 × distance(m)
  - 1–5 km → 4,980 − 0.016 × distance(m)
  - 5–100 km → 4,900 − 0.004 × distance(m)
  - 100–1,000 km → 4,500 − 0.001 × distance(m)
  - 1,000–2,000 km → 3,500 − 0.0005 × distance(m)
  - 2,000–3,000 km → 2,500 − 0.00033333 × distance(m)
  - 3,000–6,000 km → 1,500 − 0.0002 × distance(m)
  - > 6,000 km → 12 pts

- Year score (max 5,000): absolute error in years
  - 0 → 5,000; 1 → 4,950; 2 → 4,800; 3 → 4,600; 4 → 4,300; 5 → 3,900
  - 6–7 → 3,400; 8–10 → 2,500; 11–15 → 2,000; 16–20 → 1,000; > 20 → 0

Total per image = Location score + Year score (max 10,000).

Prompting: standardized system + user prompts with a strict JSON schema. Models return `{ year, location: {lat, lng}, confidence, reasoning }` and generation time is recorded.

---

## Dataset

Images are scraped from the original TimeGuessr game (https://timeguessr.com/). The website’s Dataset and Explore pages summarize coverage across countries and years and link to a hosted JSONL slice used for the pages:

- https://huggingface.co/datasets/titouv/timeguessr/raw/main/dataset.jsonl

Each row includes URL, Year, Location (lat/lng), Description, License (when applicable), and Country.

---

## Running locally

Prerequisites
- Bun (recommended) or Node.js 18+
- API keys (as needed per provider)

1) Generate results with the CLI (bench)

- Ensure you have the TimeGuessr JSONL dataset (default path `../timeguessr-scraper/raw.jsonl`, configurable via `-d`).
- Set provider API keys for the models you plan to run. At minimum for Google models:
  - GOOGLE_GENERATIVE_AI_API_KEY
- Optional providers configured in code:
  - OPENROUTER_API_KEY (for OpenRouter models)
  - AI_GATEWAY_API_KEY and AI_GATEWAY_URL (for `@ai-sdk/gateway` models)

Example

```bash
cd bench
bun install
bun run benchmark run \
  --max-images 50 \
  --models "google/gemini-2.5-pro,anthropic/claude-sonnet-4,openai/gpt-4o" \
  --concurrency 3 \
  --output benchmark-results.json \
  --skip-errors \
  --seed 42
```

This writes `bench/benchmark-results.json`.

2) Start the website (front)

- The site reads benchmark results at runtime.
  - Production: fetched from a URL (constant defined in `front/src/lib/data.ts`).
  - Local dev: read from a local filesystem path (also defined in `front/src/lib/data.ts`).
- Update the constants in `front/src/lib/data.ts` to point to your local `bench/benchmark-results.json` or host your file and update the production URL constant.
- If you want to use the “Predict Your Own Image” page, set `GOOGLE_GENERATIVE_AI_API_KEY` for the API route.

Commands

```bash
cd front
bun install
bun run dev
# open http://localhost:3000
```

---

## Benchmark CLI usage (bench)

Quick start

```bash
cd bench
bun run benchmark run
```

Options (selected)
- `-d, --data <path>`: path to JSONL dataset (default `../timeguessr-scraper/raw.jsonl`)
- `-m, --max-images <n>`: number of images to test (default 10)
- `-c, --concurrency <n>`: concurrent requests (default 2)
- `-o, --output <file>`: results file (default `benchmark-results.json`)
- `--models <names>`: comma-separated list (see defaults in `bench/index.tsx`)
- `--skip-errors`: keep going on individual failures
- `--seed <seed>`: deterministic image selection

Live TUI shows per-model status and running averages; upon completion a summary plus the JSON file is written.

---

## Results format

The website expects a single file with this shape (trimmed):

```json
{
  "timestamp": "2024-01-15T10:30:00.000Z",
  "totalImages": 50,
  "results": [
    {
      "imageUrl": "https://...",
      "actualYear": 1989,
      "actualLocation": { "lat": 52.5155, "lng": 13.3773 },
      "actualCountry": "Germany",
      "description": "...",
      "predictions": {
        "provider/model": {
          "year": 1985,
          "location": { "lat": 52.5200, "lng": 13.4050 },
          "confidence": 0.8,
          "reasoning": "...",
          "generationTimeMs": 1234
        }
      },
      "scores": {
        "provider/model": {
          "yearScore": 3900,
          "locationScore": 4850,
          "totalScore": 8750,
          "yearDiff": 4,
          "distanceKm": 2.1,
          "distanceText": "2.1 km"
        }
      }
    }
  ],
  "summary": {
    "provider/model": {
      "averageScore": 6543.2,
      "medianScore": 6800,
      "averageYearDiff": 8.3,
      "averageDistance": 234.5,
      "perfectYears": 3,
      "perfectLocations": 1,
      "totalResults": 50,
      "averageGenerationTimeMs": 1100,
      "medianGenerationTimeMs": 1000,
      "totalGenerationTimeMs": 55000,
      "averageLocationScore": 3200,
      "averageYearScore": 3343.2
    }
  }
}
```

---

## Notes and acknowledgements

- Data: scraped from TimeGuessr (https://timeguessr.com/) and mirrored for convenience on Hugging Face for the site’s dataset pages.
- Scoring: implements TimeGuessr’s official rules in `bench/src/scoring.ts`.
- Inference: powered by Vercel AI SDK; optional providers include Google Gemini, OpenAI (via gateway), Anthropic, OpenRouter, etc. Configure keys as needed.
- Security: never commit real API keys. The repository’s example `.env` values are placeholders — replace with your own environment variables locally or via deployment secrets.

If you want, I can also wire the website to read results from an environment variable (e.g., `BENCHMARK_RESULTS_URL`) instead of a hardcoded constant.

