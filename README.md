# Blendcheck

Search public makeup video results across YouTube, Instagram, TikTok, and Facebook. Platform chips control which sources are queried. Results link to their original platform; this app does not download, embed, re-host, or claim ownership of them. No product catalog or synthetic video entries are included.

## Run locally

1. Use Node.js 18 or newer.
2. Copy `.env.example` to `.env` and add your `YOUTUBE_API_KEY` and `TAVILY_API_KEY` values.
3. Run `npm start` from this folder.
4. Open `http://localhost:8000`.

Keys are read only by the server and never sent to browser code. `.env` is ignored by Git; do not commit it. Since keys were shared in chat, rotate them in their provider dashboards before using them in a public deployment.

## Search behavior

- YouTube results come from YouTube Data API v3 `search.list`, requested with `order=date`; titles, channel names, dates, and thumbnails come from the API response.
- Instagram, TikTok, and Facebook search use Tavily's search API with domain filters. Only direct links that match known individual post/video URL patterns are shown. A search engine may not index every post, and platform metadata may be unavailable.
- Dates returned by a source are used to sort newest first. Entries without dates appear last. The server fetches results per search and does not persist them.
- The critical-review filter only shows results with a known critical verdict. These APIs do not provide a reliable review-sentiment verdict, so results currently remain unclassified instead of pretending to identify negative reviews.

## API references

- [YouTube Data API: search.list](https://developers.google.com/youtube/v3/docs/search/list)
- [Tavily Search API](https://docs.tavily.com/documentation/api-reference/endpoint/search)

Provider quotas, availability, URL accessibility, ranking, and app handoff are controlled by YouTube, Tavily, and the destination platforms.
