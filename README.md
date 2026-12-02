# Blendcheck

Search public makeup video results across YouTube, Instagram, TikTok, and Facebook. Choose the platforms on each search. Every result links to its original platform; the app does not save, download, embed, or re-host videos or images.

## Run locally

1. Use Node.js 18 or newer.
2. Copy `.env.example` to `.env` and set `YOUTUBE_API_KEY`, `TAVILY_API_KEY`, and `APIFY_API_KEY`.
3. Run `npm start` in this folder.
4. Open `http://localhost:8000`.

Keys are used only by the server and must not be committed. `.env` is ignored by Git. Rotate any key shared in chat before a public deployment.

## Search and images

- YouTube uses Data API v3 `search.list`, sorted by date, 50 results per page. Use **Load more YouTube videos** to request subsequent pages.
- Instagram reels and TikTok videos use Apify Actors on public results. Each platform request is capped at 50 dataset items and a maximum Apify charge of US$0.10 per run. Private or unavailable content is not accessed.
- Facebook search uses Tavily. Result images come from the API response; thumbnails load from their HTTPS source URLs and fall back to a platform tile when missing or unavailable.
- Creator, date, sponsored status, and thumbnails are shown only when present in API output. Search results are not exhaustive; platform indexing, quotas, access, and actor availability limit coverage.

The Critical only control requires a reliable critical verdict. Current search APIs do not supply one consistently, so these results remain unclassified.

## API references

- [YouTube Data API: search.list](https://developers.google.com/youtube/v3/docs/search/list)
- [Apify Actor API](https://docs.apify.com/api/v2)
- [Apify Instagram Scraper](https://apify.com/apify/instagram-scraper)
- [Apify TikTok Scraper](https://apify.com/clockworks/tiktok-scraper)
- [Tavily Search API](https://docs.tavily.com/documentation/api-reference/endpoint/search)
