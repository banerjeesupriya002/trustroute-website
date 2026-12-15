# TrustRoute Journal: scheduled Claude publishing playbook

This is the playbook for the scheduled Claude session that publishes a TrustRoute Journal
article once a week, every Monday morning (IST), on a topic trending that week. It runs on the owner's Claude plan,
so it needs no API key and has no separate bill.

The editorial rules are the ones already used by the API pipeline in
`scripts/generate-blog.mjs`. Read the three prompts there (`topicPrompt`, `writerPrompt`,
`editorPrompt`) and follow them exactly: categories, sourcing, TrustRoute positioning,
style, length and the download link `https://trustroute.app/download/`.

## Steps

1. Work on the latest `main`: `git fetch origin main && git checkout -B main origin/main`, then
   run `npm ci`.
2. Get today's date in IST (`TZ=Asia/Kolkata date +%F`). If `blog/posts.json` already has a
   post with that `date`, stop: there is nothing to do.
3. **Pick the topic.** Follow `topicPrompt`: research the web (last 7 days where there is a
   news angle), avoid overlap with the 60 most recent posts in `blog/posts.json`, and pick
   one of the 7 approved categories.
4. **Write the article.** Follow `writerPrompt`: research again, 900-1400 words, Indian
   English, HTML only in `body_html`, inline source links
   `<a href="URL" rel="nofollow noopener" target="_blank">Source</a>`.
5. **Fact-check it as a separate pass.** Follow `editorPrompt`: verify each important claim
   on the web again and fix or remove anything you cannot verify. Give an honest
   `quality_score` from 0 to 100, and set `publish` to false if the piece is not good enough.
   Never invent statistics, quotes, partnerships or TrustRoute claims.
6. Save the result to a temporary file outside the repository (for example
   `/tmp/article.json`) with exactly these fields:

   ```json
   {
     "title": "...",
     "category": "Carpooling | Traffic & Commuting | Women's Safety | Corporate Mobility | Road Safety | Sustainable Mobility | Commuter Insights",
     "excerpt": "...",
     "body_html": "...",
     "sources": [{ "title": "...", "url": "https://..." }],
     "quality_score": 0,
     "publish": true,
     "editor_notes": "..."
   }
   ```

7. Run `node scripts/generate-blog.mjs --from-json /tmp/article.json`. It applies the
   category guard and the quality gate (score 82 or higher, `publish: true`), then writes the
   article page, `blog/posts.json` and `sitemap.xml`. If the gate blocks the article, improve
   it once and retry. If it is still blocked, stop and report why.
8. Commit only `blog`, `blog.html` and `sitemap.xml` with the message
   `chore: publish TrustRoute mobility insight`, then `git push origin HEAD:main`. If the push
   is rejected, run `git pull --rebase origin main` and push again.
9. Report the title, category, score and live URL
   (`https://trustroute.app/blog/<slug>.html`).
