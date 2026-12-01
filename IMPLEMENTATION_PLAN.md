# Link-only product decision

This build deliberately has no local catalog, database, seed records, synthetic video URLs, or fabricated review content. Any brand, product, and shade can be entered as free text. The four platform buttons send that query to the platform's own search route, and each platform remains the source of truth for video results, ordering, disclosure labels, and availability.

Individual results from four platforms cannot be fetched and unified without either platform APIs, creator/user submitted links, or scraping. Those paths are excluded from this no-synthetic, link-out build. A future aggregated feed would require first-party authorized integrations or a link submission workflow and would only show verified URLs.
