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

The GitHub Actions workflow below is kept as a manual fallback that uses the paid Claude API.

## One-time setup (only for the manual API fallback)

### Required

In the GitHub repository that deploys TrustRoute:

**Settings → Secrets and variables → Actions**

Create:

- `ANTHROPIC_API_KEY`: your Claude API key from the Claude Console (console.anthropic.com → API keys). The account needs API credits (Console → Billing); turn on auto-reload so posting never stops.

The articles are researched (with live web search), written and fact-checked by Claude. The workflow defaults to `claude-opus-5-5`. You can override it with the repository variable `CLAUDE_MODEL` if desired.

The old `OPENAI_API_KEY` secret is no longer used and can be deleted.

### Optional Slack failure alert

Create this repository secret:

- `SLACK_WEBHOOK_URL`

If the workflow fails, it sends one alert to that Slack webhook. If you do not configure it, the failure remains visible in GitHub Actions and follows your normal GitHub notification settings.

### Hosting requirement

Your normal deployment must publish repository changes after `git push`. No manual publishing action is required.

## When will posts appear?

Once `ANTHROPIC_API_KEY` is configured and this workflow is committed to the live repository, posts will be scheduled for **Monday, Wednesday and Friday at 09:00 IST**. If a run succeeds, the article is committed and pushed automatically immediately afterward.

You can also use **Actions → Daily TrustRoute Blog → Run workflow** once to test it immediately; after that, daily runs are automatic.

## Why Monday, Wednesday and Friday at 09:00 IST?

The repository workflow currently uses **three weekday morning publications: Monday, Wednesday and Friday at 09:00 IST**. This keeps a steady presence without flooding readers with daily articles. Blog research shows Tuesday/Wednesday are strong traffic days overall, with weekday mornings outperforming later-day publication; India-specific professional audience research also points to roughly 08:00–10:00 IST as a strong window. citeturn0search13turn0search8

This schedule is deliberately focused on the working week because TrustRoute's audience includes office commuters and corporate decision-makers. After enough real traffic data accumulates, the schedule should be refined using TrustRoute's own analytics rather than generic benchmarks.

## Important trust rules

The system must never invent:

- user numbers
- city launches
- corporate partnerships
- safety guarantees
- customer stories
- quotes
- traffic statistics
- research findings
- TrustRoute capabilities

It must explain problems first and introduce TrustRoute naturally as a relevant solution. It must not turn every article into an advertisement.
