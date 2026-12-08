# ILoveIt

**Makeup video discovery across platforms, with ingredient research in one place.** Search any brand, product, shade, or look; explore public video links from YouTube, Instagram, TikTok, and Facebook; and ask the AI Helper questions about published product ingredients.

     
 Add the full project demo video here. 
## See it in action





https://github.com/user-attachments/assets/76fde837-4e7a-43bf-a676-1a9bc331fd11









## What it does

ILoveIt helps makeup shoppers and beauty enthusiasts find product reviews, shade comparisons, dupe discussions, and sponsored or gifted content without being limited to a built-in product catalogue. Search results include direct public links and available metadata such as creator, date, and thumbnail. Open a result on its original platform to watch it.

The **AI Helper** researches public ingredient sources for a product question, gives a concise, evidence-based answer, links its sources, and supports follow-up questions. It is designed to distinguish what an ingredient list can show from claims that need other evidence, such as how opaque a product looks in a swatch.

## Features
1. Universal Beauty Search
Search any brand, product, shade, or makeup look using free-text queries.
2. Cross-Platform Video Discovery
Find product reviews, dupes, sponsored content, and gifted collaborations across supported platforms.
3. Smart Content Filters
Filter by platform, date range, and sponsorship status. Sort results by date.
4. Creator & Video Insights
View available video thumbnails, titles, creator names, publication dates, and sponsorship indicators.
5. AI Ingredient Research Assistant
Ask questions about cosmetic ingredients, explore product formulations, and follow linked research sources.
6. Extended YouTube Discovery
Load additional YouTube results when more matching videos are available.
7. Direct Source Access
Open videos on their original platforms. ILoveIt does not host, download, or embed video content.

## Challenges I faced

One of the biggest challenges was finding makeup videos across several social apps. It is not as simple as scraping a page: platforms expose different information, and direct scraping can break when a site changes or restricts access. Search coverage and available details such as creator names, dates, and sponsorship labels also vary from source to source.

I had to combine different sources to make cross-platform discovery work: YouTube's Data API, Tavily search, and Apify actors. I also added URL checks, duplicate removal, and fallbacks where possible. Even with that work, results depend on what each provider can access and return, so the search is useful but not exhaustive.

## What I learned

- Building the interface is only one part of a product; connecting to real services means handling missing data, provider errors, rate limits, and changing access.
- Combining sources and validating results makes search more resilient, while clear limits help set honest expectations about coverage.
- API credentials belong on the server. Keeping provider calls out of browser code protects keys and makes the app easier to deploy safely.
- AI answers are only as reliable as the evidence behind them. Ingredient lists can inform some questions, but they cannot prove things like how opaque a product looks on the lips.
- Deployment affects how an app is structured. Moving the backend to Vercel Functions let me keep the same API paths while serving the frontend as static files.

## How it works

```mermaid
flowchart LR
  U[Browser] -->|Search query and filters| S[Node.js server]
  S --> Y[YouTube Data API]
  S --> T[Tavily search]
  S --> A[Apify actors]
  Y --> S
  T --> S
  A --> S
  S -->|Video links and metadata| U
  U -->|Product question| S
  S -->|Ingredient source search| T
  T -->|Source excerpts| S
  S -->|Evidence-based answer| G[Groq API]
  G --> S
  S -->|Answer and source links| U
```

The browser sends requests to the built-in Node.js HTTP server. The server calls the relevant providers, validates and deduplicates supported public URLs, and returns results to the page. Instagram search can fall back between Tavily and Apify. For formula questions, Tavily finds public sources and Groq generates a short answer from the returned evidence. API credentials stay on the server in `.env`.

## Technology

- **Runtime:** Node.js 18 or newer; built-in HTTP, filesystem, and URL modules
- **Frontend:** HTML, CSS, and browser JavaScript; no frontend framework or package dependencies
- **Search providers:** YouTube Data API v3, Tavily Search API, and Apify Instagram and TikTok actors
- **AI research:** Tavily Search and Extract APIs, with Groq chat completions

## Run locally

1. Install [Node.js 18+](https://nodejs.org/).
2. Copy `.env.example` to `.env` and add the credentials for the providers you want to use. Keep `.env` private; it is excluded from Git.
3. Start the server:

   ```bash
   npm start
   ```

4. Open [http://localhost:8000](http://localhost:8000). Set `PORT` in `.env` to use a different port.

## Deploy to Vercel

The frontend is served as static files, and the two API routes run as Vercel Node.js Functions. The `api/` functions call the same provider logic used by the local server. No frontend build command is needed.

1. Push this repository to GitHub and import `sonam2006-sandanshiv/ILoveItt` from the Vercel dashboard.
2. Set the Framework Preset to **Other**. Leave the Build Command and Output Directory empty; use the repository root as the Root Directory.
3. In **Project Settings → Environment Variables**, add the provider keys listed below. Add `GROQ_MODEL` only if you want to override the default model. Do not add `PORT`; Vercel supplies the runtime configuration.
4. Deploy, then test a search and an AI Helper question. Provider features without their corresponding key will report that the key is missing.

The project sets a 120-second maximum duration for its API functions because some provider searches can take longer than a typical short request. Function duration limits depend on the Vercel plan. Keep `.env` out of Git; configure secrets in Vercel instead.

### API keys

| Variable | Used for |
| --- | --- |
| `YOUTUBE_API_KEY` | YouTube search |
| `TAVILY_API_KEY` | Instagram/Facebook search and ingredient source research |
| `APIFY_API_KEY_INSTAGRAM` | Instagram Reel metadata and fallback search |
| `APIFY_API_KEY_TIKTOK` | TikTok search |
| `GROQ_API_KEY` | AI Helper answers |
| `GROQ_FALLBACK_API_KEY` | Optional retry if the primary Groq key hits quota or rate limits |
| `GROQ_MODEL` | Optional model override; defaults to `openai/gpt-oss-20b` |
| `PORT` | Optional server port; defaults to `8000` |

Missing credentials disable the related provider or feature and are reported in the interface. Search results depend on provider access, quotas, indexing, and availability; they are not exhaustive. Sponsorship labels and dates are shown only when the source provides enough information. The current search sources do not provide reliable critical-review verdicts, so a critical-only filter is not available.

## Project files

```text
.
├── index.html          # Page structure and AI Helper dialog
├── styles.css          # Responsive visual styles
├── app.js              # Search, filters, results, and AI Helper interactions
├── butterflies.js      # Decorative hero animation
├── server.js           # Local static server and shared provider integrations
├── api/                # Vercel serverless API entry points
├── vercel.json         # Vercel function duration configuration
├── .env.example        # Environment variable template
└── package.json        # Start scripts and Node.js requirement
```

## Validation and limitations

Searches query live provider APIs; the project has no local video dataset, database, or seeded results. The server rejects unsupported video URLs and deduplicates results, but provider metadata and coverage vary. Dupe and sponsorship categories rely on searchable text or provider metadata and can miss relevant videos or misclassify ambiguous ones. Ingredient answers reflect the public source excerpts returned at request time; they are research assistance, not product testing or a substitute for a visual swatch. No automated test suite or benchmark dataset is currently included.

## Credits and license

ILoveIt integrates third-party search and AI APIs; video content remains with its original publishers. No author attribution or license is currently specified in this repository. Add contributor details and a `LICENSE` file before redistributing the project.
