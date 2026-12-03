# ILoveIt

Search public makeup video results across YouTube, Instagram, TikTok, and Facebook. Choose the platforms on each search. Every result links to its original platform; the app does not save, download, embed, or re-host videos or images.

## Run locally

1. Use Node.js 18 or newer.
2. Copy `.env.example` to `.env` and set `YOUTUBE_API_KEY`, `TAVILY_API_KEY`, `APIFY_API_KEY_INSTAGRAM`, and `APIFY_API_KEY_TIKTOK`. The two Apify tokens are used separately for their respective platforms.
3. Run `npm start` in this folder.
4. Open `http://localhost:8000`.

Keys are used only by the server and must not be committed. `.env` is ignored by Git. Rotate any key shared in chat before a public deployment.

## Search and images

- YouTube uses Data API v3 `search.list`, sorted by date, 50 results per page. Use **Load more YouTube videos** to request subsequent pages.
- Instagram Reel links come from Tavily and are enriched with Apify's public Reel metadata and thumbnail URLs. TikTok searches use its own Apify Actor and token. Each Apify run is limited to 15 items and a US$0.50 maximum-charge cap (Apify's minimum accepted cap). Private or unavailable content is not accessed.
- Facebook search uses Tavily. Result images come from the API response; thumbnails load from their HTTPS source URLs and fall back to a platform tile when missing or unavailable.
- Creator, date, sponsored status, and thumbnails are shown only when present in API output. Search results are not exhaustive; platform indexing, quotas, access, and actor availability limit coverage.

The Critical only control requires a reliable critical verdict. Current search APIs do not supply one consistently, so these results remain unclassified.

## API references

- [YouTube Data API: search.list](https://developers.google.com/youtube/v3/docs/search/list)
- [Apify Actor API](https://docs.apify.com/api/v2)
- [Apify Instagram Scraper](https://apify.com/apify/instagram-scraper)
- [Apify TikTok Scraper](https://apify.com/clockworks/tiktok-scraper)
- [Tavily Search API](https://docs.tavily.com/documentation/api-reference/endpoint/search)

### Formula research assistant
The formula assistant uses Tavily to find public ingredient-list and formulation sources, then sends only those search excerpts to Groq for a cautious comparison. Configure `GROQ_API_KEY` and `GROQ_MODEL` in your local `.env` (never commit `.env`). Use a newly rotated key if a prior key was exposed. The assistant labels changes as confirmed only when the supplied evidence supports both ingredient lists; dates remain unverified without a dated source.
