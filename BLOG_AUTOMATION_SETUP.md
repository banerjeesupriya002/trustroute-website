# TrustRoute Autonomous Blog System

The website keeps its existing design and Blog tab. This workflow automates the editorial and publishing process without changing the front-end.

## What happens every week

**Every Monday morning (IST):** a Claude scheduled task starts the pipeline. Every mention of TrustRoute is a bold link to https://trustroute.app/download/ and each article ends with a Download TrustRoute box.

1. Searches the live public web for timely mobility/commuting stories and useful evergreen questions.
2. Scores candidate topics for freshness, reader value, evidence quality, TrustRoute relevance and duplication risk.
3. Reviews the previous 60 TrustRoute articles so it does not keep rewriting the same idea.
4. Writes a 900–1400 word original article using fresh research.
5. A second editorial pass independently fact-checks the draft and researches the web again.
6. The article is blocked if the editorial score is below 82/100 or key claims cannot be verified.
7. The final article gets SEO metadata, canonical URL, Open Graph metadata and Article structured data.
8. The new HTML page is added under `blog/`.
9. `blog/posts.json` is updated.
10. `sitemap.xml` is updated.
11. GitHub commits and pushes the new post, causing the normal hosting deployment to publish it.

## Editorial strategy

The system rotates across:

- Indian traffic and congestion
- Carpooling and shared mobility
- Commuting economics and empty-seat inefficiency
- Women’s commuting confidence and coordination
- Corporate/employee mobility
- Parking and road-capacity pressure
- Public-transport and first/last-mile gaps
- EVs and sustainable mobility
- Mobility technology
- Indian mobility policy/infrastructure

The goal is **people-first usefulness**, not publishing filler for SEO. Google says automatically generated content should add value and warns against scaled, unoriginal pages created primarily to manipulate rankings. This workflow therefore uses trend selection, source verification, duplication checks and a quality gate before publishing.

## How posts are published now (no API bill)

Posts are researched, written, fact-checked and published by a **Claude scheduled task** that runs on the owner's Claude plan once a week, every Monday at about 08:34 IST, on a trending topic. It follows `scripts/BLOG_PLAYBOOK.md` and uses `node scripts/generate-blog.mjs --from-json` for the same category guard, quality gate and page rendering. No API key or separate billing is needed. Manage the schedule in Claude Code under scheduled tasks.

The old GitHub Actions workflow that used the paid Claude API has been removed. Nothing in this repository uses an API key or has a separate bill; the `ANTHROPIC_API_KEY` GitHub secret can be deleted.
