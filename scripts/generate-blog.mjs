import fs from "node:fs/promises";
import path from "node:path";
import Anthropic from "@anthropic-ai/sdk";

const ROOT = process.cwd();
const fromJsonIndex = process.argv.indexOf("--from-json");
const fromJson = fromJsonIndex > -1 ? process.argv[fromJsonIndex + 1] : null;
const apiKey = process.env.ANTHROPIC_API_KEY;
const model = process.env.CLAUDE_MODEL || "claude-opus-5-5";
const minQualityScore = 82;
const DOWNLOAD_URL = "https://trustroute.app/download/";

/* =========================================================
   APPROVED TRUSTROUTE CATEGORIES
   ========================================================= */

const APPROVED_CATEGORIES = [
  "Carpooling",
  "Traffic & Commuting",
  "Women's Safety",
  "Corporate Mobility",
  "Road Safety",
  "Sustainable Mobility",
  "Commuter Insights"
];

/*
 * Normalize any accidental/legacy category returned by AI.
 *
 * IMPORTANT:
 * The website must ONLY receive one of the approved
 * TrustRoute categories above.
 */
function normalizeCategory(category) {
  const value = String(category || "").trim();

  /* Already correct */
  if (APPROVED_CATEGORIES.includes(value)) {
    return value;
  }

  const lower = value.toLowerCase();

  /* Corporate / employer / workplace related */
  if (
    lower.includes("employer") ||
    lower.includes("workplace") ||
    lower.includes("corporate") ||
    lower.includes("employee") ||
    lower.includes("office mobility") ||
    lower.includes("employee mobility")
  ) {
    return "Corporate Mobility";
  }

  /* Women's safety */
  if (
    lower.includes("women") ||
    lower.includes("female commuter") ||
    lower.includes("women's")
  ) {
    return "Women's Safety";
  }

  /* Road safety */
  if (
    lower.includes("road safety") ||
    lower.includes("road-safety") ||
    lower.includes("driving safety") ||
    lower.includes("traffic safety") ||
    lower.includes("accident")
  ) {
    return "Road Safety";
  }

  /* Sustainable mobility */
  if (
    lower.includes("sustain") ||
    lower.includes("sustainable") ||
    lower.includes("carbon") ||
    lower.includes("emission") ||
    lower.includes("ev ") ||
    lower === "ev" ||
    lower.includes("electric vehicle")
  ) {
    return "Sustainable Mobility";
  }

  /* Carpooling */
  if (
    lower.includes("carpool") ||
    lower.includes("car pool") ||
    lower.includes("shared ride") ||
    lower.includes("shared rides") ||
    lower.includes("ride sharing") ||
    lower.includes("ridesharing")
  ) {
    return "Carpooling";
  }

  /* Traffic / commuting */
  if (
    lower.includes("traffic") ||
    lower.includes("congestion") ||
    lower.includes("commut") ||
    lower.includes("parking")
  ) {
    return "Traffic & Commuting";
  }

  /*
   * Safe fallback.
   *
   * Never allow an unknown category to reach the website.
   */
  return "Commuter Insights";
}


/* =========================================================
   ENVIRONMENT CHECK
   ========================================================= */

if (!apiKey && !fromJson) {
  throw new Error("ANTHROPIC_API_KEY GitHub secret is required (or pass --from-json <article.json>).");
}

const anthropic = apiKey ? new Anthropic({ apiKey }) : null;

const FALLBACK_BETA = "server-side-fallback-2026-07-01";
const MAX_PAUSE_RESUMES = 5;



/* =========================================================
   LOAD POSTS
   ========================================================= */

const postsPath = path.join(ROOT, "blog", "posts.json");
const posts = JSON.parse(await fs.readFile(postsPath, "utf8"));


/* =========================================================
   DATE
   ========================================================= */

function istDate() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).format(new Date());
}

const today = istDate();


/* =========================================================
   PREVENT DUPLICATE DAILY POST
   ========================================================= */

if (posts.some(p => p.date === today)) {
  console.log(`A post for ${today} already exists.`);
  process.exit(0);
}


/* =========================================================
   RECENT ARTICLE HISTORY
   ========================================================= */

const recentHistory = posts.slice(0, 60).map(p => ({
  date: p.date,
  title: p.title,
  category: p.category,
  excerpt: p.excerpt
}));


/* =========================================================
   EDITORIAL PILLARS
   ========================================================= */

const editorialPillars = [
  "Why India needs practical carpooling and shared commuting",
  "Traffic congestion, road capacity, parking pressure and the cost of empty car seats",
  "Women's commuting confidence, identity verification, trip visibility and coordination",
  "Corporate mobility, employee transportation, parking, sustainability and commute productivity",
  "Carpooling economics: fuel, tolls, parking and household commute costs",
  "Live location, group chat and technology that improves pickup/drop coordination",
  "Road safety and responsible shared mobility",
  "EVs, emissions and the role of shared rides in sustainable mobility",
  "Public transport gaps, first/last-mile connectivity and multimodal commuting",
  "Relevant Indian mobility policy, infrastructure and urban-development changes"
];


/*
 * Two ways to get the article:
 *
 * --from-json <file>  An article already researched, written and
 *                     fact-checked by a scheduled Claude session
 *                     (no API key, runs on the Claude plan).
 * (default)           Generate it here through the Claude API.
 */
const edited = fromJson
  ? JSON.parse(await fs.readFile(path.resolve(fromJson), "utf8"))
  : await generateWithClaude();

async function generateWithClaude() {

/* =========================================================
   TOPIC SELECTION PROMPT
   ========================================================= */

const topicPrompt = `
You are TrustRoute's autonomous editorial strategist for India.

Today is ${today} (IST).

Select ONE high-value topic for today's TrustRoute Journal article.

MISSION

Find a genuinely useful topic that an Indian office commuter, woman commuter, HR leader, facilities leader, employer, mobility professional, or city resident would care about.

The article must teach the reader something substantial and then naturally explain why verified, coordinated carpooling is increasingly relevant.

TrustRoute should be positioned as a practical example of that solution, never as a forced advertisement.

TREND DISCOVERY

Use fresh public web research.

This is a WEEKLY article, so it must be about what is trending right now. Pick a story that Indian commuters are talking about this week (last 7 days): a news event, a viral commuting problem, a new rule, a disruption or a widely shared debate. Only fall back to an evergreen topic if nothing relevant and verifiable is trending.

Consider:

${editorialPillars.map(x => `- ${x}`).join("\n")}

Examples of angles:

- traffic/congestion stories
- major bus or public-transport crowding
- parking pressure
- commuting costs
- women commuting safety
- corporate transport strategy
- empty-seat inefficiency
- carpooling benefits
- shared mobility
- EV/shared-ride interaction
- first/last-mile gaps
- road-safety developments
- new mobility policy

QUALITY RULES

- Prefer primary, government, research and credible news sources.
- Do not invent statistics, quotes, events, studies or company claims.
- Do not use a topic merely because it is trending; it must be relevant to TrustRoute's intended audience.
- Avoid topics substantially overlapping with recent articles.
- Do not select a topic that requires unsupported claims about TrustRoute.
- Prefer a topic with a strong factual backbone and a clear practical takeaway.

RECENT TRUSTROUTE ARTICLES:

${JSON.stringify(recentHistory)}

CATEGORY RULE

The category MUST be exactly ONE of these seven values:

- Carpooling
- Traffic & Commuting
- Women's Safety
- Corporate Mobility
- Road Safety
- Sustainable Mobility
- Commuter Insights

NEVER create, invent, abbreviate, modify, rename or use any other category.

For employer, workplace, employee transportation, corporate commute, office mobility or business mobility topics, use:

Corporate Mobility

Return ONLY JSON with:

{
  "title": "working title",
  "angle": "why this topic is timely/useful",
  "category": "one approved TrustRoute category",
  "reason": "why this is the best topic today",
  "source_urls": ["credible URL", "credible URL"]
}
`;


/* =========================================================
   SELECT TOPIC
   ========================================================= */

const topic = await callClaude({
  model,
  input: topicPrompt,
  reasoningEffort: "low",
  maxOutputTokens: 1600,
  webSearch: true,
  schemaName: "trustroute_topic",
  schema: {
    type: "object",
    additionalProperties: false,
    properties: {
      title: {
        type: "string"
      },

      angle: {
        type: "string"
      },

      category: {
        type: "string",
        enum: APPROVED_CATEGORIES
      },

      reason: {
        type: "string"
      },

      source_urls: {
        type: "array",
        items: {
          type: "string"
        }
      }
    },

    required: [
      "title",
      "angle",
      "category",
      "reason",
      "source_urls"
    ]
  }
});


/*
 * HARD SAFETY CHECK
 *
 * Even though the schema already restricts the category,
 * normalize it before sending it to the writer.
 */
topic.category = normalizeCategory(topic.category);


/* =========================================================
   WRITER PROMPT
   ========================================================= */

const writerPrompt = `
You are the senior writer for TrustRoute Journal, an India-focused mobility publication.

Today: ${today} IST

Selected topic:
${topic.title}

Editorial angle:
${topic.angle}

Category:
${topic.category}

The category has already been selected from TrustRoute's approved category list.

Preserve it exactly.

Do not rename it.
Do not invent another category.

Why selected:
${topic.reason}

Candidate sources:
${JSON.stringify(topic.source_urls)}

Write a genuinely useful, original article for Indian readers.

Research the topic again on the public web before writing.

Use fresh sources and verify every factual claim.

ARTICLE GOAL

The reader should finish thinking:

"I understand this commuting problem better, and I understand why a verified, coordinated carpool network is a practical part of the answer."

TRUSTROUTE POSITIONING

Mention TrustRoute naturally, usually after the problem and evidence have been explained.
When TrustRoute is mentioned as a product, use the exact app download URL https://trustroute.app/download/ where a link is appropriate. Never invent another TrustRoute download URL.

Explain relevant product ideas accurately when applicable:

- Aadhaar/eKYC verification
- employer trust signals
- driver/vehicle checks
- fixed fares
- group chat
- live location
- reliability information
- women-only ride matching
- direct rider-to-owner payment

Do not claim TrustRoute guarantees safety, eliminates traffic, is the safest service, has partnerships, users, cities, statistics or outcomes unless explicitly supported by the provided site context or a source.

STYLE

- 900-1400 words.
- Clear Indian English.
- Strong opening.
- Useful subheadings.
- Practical examples.
- No generic AI openings such as "In today's fast-paced world".
- No keyword stuffing.
- No fake quotes.
- No fabricated first-hand experiences.
- No sensationalism.
- Do not simply rewrite one news article.
- Synthesize multiple sources and add analysis.
- If the topic is news-driven, clearly distinguish confirmed facts from interpretation.
- Use HTML only in body_html.
- Include inline source links for important factual claims using:
  <a href="URL" rel="nofollow noopener" target="_blank">Source</a>
- Finish with a useful takeaway, then a clear, warm closing paragraph that invites the reader to download TrustRoute (for example: "Download TrustRoute to find verified co-commuters on your route."). Mention TrustRoute at least twice in the article.
- Always write the brand exactly as "TrustRoute". Every mention is automatically turned into a bold link to https://trustroute.app/download/, so do not add your own link or bold around it.
- TrustRoute copy rules: never call it "free", "safe" or "safest", never promise safety, never quote prices or user numbers.

CATEGORY

The final category must remain exactly:

${topic.category}

Return ONLY the requested JSON.
`;


/* =========================================================
   WRITE ARTICLE
   ========================================================= */

const draft = await callClaude({
  model,
  input: writerPrompt,
  reasoningEffort: "medium",
  maxOutputTokens: 7000,
  webSearch: true,
  schemaName: "trustroute_blog_draft",
  schema: blogSchema()
});


/* =========================================================
   FINAL EDITOR PROMPT
   ========================================================= */

const editorPrompt = `
You are the final fact-checking editor for TrustRoute Journal.

Review the proposed article below.

Research the public web again and independently verify the important factual claims.

Reject or repair:

- unsupported claims
- outdated numbers
- weak sources
- duplicated ideas
- generic AI phrasing
- excessive promotion
- statements that overpromise TrustRoute's capabilities

A GOOD ARTICLE MUST:

1. Be useful even if the reader never uses TrustRoute.
2. Add analysis instead of merely summarizing sources.
3. Use credible and relevant sources.
4. Avoid fabricated statistics, quotes, partnerships, customer stories or safety guarantees.
5. Explain why the issue matters to Indian commuters/corporates/women where relevant.
6. Connect TrustRoute naturally and accurately.
7. End with a clear invitation to download TrustRoute (https://trustroute.app/download/), without hype, and follow the copy rules: never "free", "safe" or "safest", no safety promises, no prices or user numbers.
8. Avoid substantial overlap with these recent titles:

${JSON.stringify(recentHistory.slice(0, 30))}

CATEGORY RULE

The article category MUST be exactly ONE of:

- Carpooling
- Traffic & Commuting
- Women's Safety
- Corporate Mobility
- Road Safety
- Sustainable Mobility
- Commuter Insights

NEVER create or return:

- Employer Mobility
- Workplace Mobility
- Employee Mobility
- Office Mobility
- Shared Mobility
- Urban Mobility
- any other category

If the article concerns employers, workplaces, employee transportation, corporate commute or business mobility, the correct category is:

Corporate Mobility

If any key claim cannot be verified, rewrite it conservatively or remove it.

If the topic itself has become unsuitable or unverifiable, set publish=false.

ARTICLE:

${JSON.stringify(draft)}

Return the corrected final article in the same schema plus:

- quality_score: integer 0-100
- publish: boolean
- editor_notes: short string
`;


/* =========================================================
   FINAL EDITOR
   ========================================================= */

return await callClaude({
  model,
  input: editorPrompt,
  reasoningEffort: "medium",
  maxOutputTokens: 7000,
  webSearch: true,
  schemaName: "trustroute_blog_editor",
  schema: {
    type: "object",
    additionalProperties: false,

    properties: {
      title: {
        type: "string"
      },

      category: {
        type: "string",
        enum: APPROVED_CATEGORIES
      },

      excerpt: {
        type: "string"
      },

      body_html: {
        type: "string"
      },

      sources: {
        type: "array",
        items: {
          type: "object",
          additionalProperties: false,

          properties: {
            title: {
              type: "string"
            },

            url: {
              type: "string"
            }
          },

          required: [
            "title",
            "url"
          ]
        }
      },

      quality_score: {
        type: "integer",
        minimum: 0,
        maximum: 100
      },

      publish: {
        type: "boolean"
      },

      editor_notes: {
        type: "string"
      }
    },

    required: [
      "title",
      "category",
      "excerpt",
      "body_html",
      "sources",
      "quality_score",
      "publish",
      "editor_notes"
    ]
  }
});
}


/*
 * FINAL HARD CATEGORY ENFORCEMENT
 *
 * This is the last protection before anything is written
 * to posts.json or published to the website.
 */
edited.category = normalizeCategory(edited.category);


/* =========================================================
   EDITORIAL QUALITY GATE
   ========================================================= */

edited.quality_score = Math.max(0, Math.min(100, Math.round(Number(edited.quality_score) || 0)));

if (!edited.publish || edited.quality_score < minQualityScore) {
  throw new Error(
    `Editorial gate blocked publication. score=${edited.quality_score}; publish=${edited.publish}; notes=${edited.editor_notes}`
  );
}


const post = {
  ...edited,
  body_html: promoteTrustRoute(postBodyHtml(edited.body_html))
};


/* =========================================================
   SLUG
   ========================================================= */

const slug = `${slugify(post.title)}-${today}`;


/* =========================================================
   ARTICLE PATH
   ========================================================= */

const articlePath = path.join(
  ROOT,
  "blog",
  `${slug}.html`
);


/* =========================================================
   ARTICLE HTML
   ========================================================= */

const articleHtml = `<!doctype html>
<html lang="en">

<head>

<meta charset="utf-8">

<meta
  name="viewport"
  content="width=device-width,initial-scale=1"
>

<title>${escapeHtml(post.title)} — TrustRoute</title>

<meta
  name="description"
  content="${escapeHtml(post.excerpt)}"
>

<link
  rel="canonical"
  href="https://trustroute.app/blog/${slug}.html"
>

<link
  rel="icon"
  href="../assets/favicon-32.png"
>

<link
  rel="stylesheet"
  href="../blog-article.css"
>

<meta
  property="og:title"
  content="${escapeHtml(post.title)} — TrustRoute"
>

<meta
  property="og:description"
  content="${escapeHtml(post.excerpt)}"
>

<meta
  property="og:type"
  content="article"
>

<meta
  property="og:url"
  content="https://trustroute.app/blog/${slug}.html"
>

<script type="application/ld+json">${JSON.stringify({
  "@context": "https://schema.org",
  "@type": "Article",
  headline: post.title,
  description: post.excerpt,
  datePublished: today,
  dateModified: today,
  mainEntityOfPage:
    `https://trustroute.app/blog/${slug}.html`,
  publisher: {
    "@type": "Organization",
    name: "TrustRoute",
    url: "https://trustroute.app/"
  }
})}</script>

</head>

<body>

<header class="article-nav">

  <a
    href="../index.html"
    class="brand"
  >
    <img
      src="../assets/logo.png"
      alt=""
    >
    Trust<b>Route</b>
  </a>

  <a href="../blog.html">
    ← All insights
  </a>

</header>


<main class="article">

  <div class="eyebrow">
    ${escapeHtml(post.category)} · ${today}
  </div>

  <h1>
    ${escapeHtml(post.title)}
  </h1>

  <p class="dek">
    ${escapeHtml(post.excerpt)}
  </p>

  <article>
    ${post.body_html}
  </article>


  <aside class="download-cta">
    <p class="download-cta__title">Commute with verified people on your route</p>
    <p>Find Aadhaar-verified co-commuters, share empty seats and pay by UPI with <strong><a href="${DOWNLOAD_URL}" rel="noopener">TrustRoute</a></strong>.</p>
    <a class="download-cta__btn" href="${DOWNLOAD_URL}" rel="noopener">Download TrustRoute</a>
  </aside>


  <div class="sources">

    <strong>Sources</strong>

    <ul>

      ${post.sources
        .map(
          s =>
            `<li>
              <a
                href="${safeUrl(s.url)}"
                rel="nofollow noopener"
                target="_blank"
              >
                ${escapeHtml(s.title)}
              </a>
            </li>`
        )
        .join("")}

    </ul>

  </div>


  <div class="back">

    <a href="../blog.html">
      ← Back to TrustRoute Journal
    </a>

  </div>

</main>

</body>

</html>`;


/* =========================================================
   ENSURE BLOG DIRECTORY
   ========================================================= */

await fs.mkdir(
  path.join(ROOT, "blog"),
  {
    recursive: true
  }
);


/* =========================================================
   WRITE ARTICLE
   ========================================================= */

await fs.writeFile(
  articlePath,
  articleHtml,
  "utf8"
);


/* =========================================================
   UPDATE POSTS.JSON
   ========================================================= */

posts.unshift({
  date: today,
  title: post.title,
  slug,
  category: post.category,
  excerpt: post.excerpt,
  sources: post.sources
});


await fs.writeFile(
  postsPath,
  JSON.stringify(posts.slice(0, 60), null, 2),
  "utf8"
);


/* =========================================================
   UPDATE SITEMAP
   ========================================================= */

await updateSitemap(posts);


/* =========================================================
   SUCCESS LOG
   ========================================================= */

console.log(
  JSON.stringify({
    published: true,
    title: post.title,
    slug,
    category: post.category,
    quality_score: edited.quality_score,
    date: today
  })
);


/* =========================================================
   CLAUDE
   ========================================================= */

/*
 * Two stages:
 *
 * 1. Research + write with Claude and live web search.
 * 2. Turn that answer into JSON that is guaranteed to match
 *    the schema (structured outputs, no tools).
 */
async function callClaude({
  model,
  input,
  webSearch = false,
  schemaName,
  schema,
  reasoningEffort = "medium",
  maxOutputTokens = 7000
}) {
  const jsonSchema = toStructuredOutputSchema(schema);

  let researched = input;

  if (webSearch) {
    const messages = [
      {
        role: "user",
        content:
          `${input}\n\nUse web search to research and verify facts. ` +
          `Then give your complete answer as a single JSON object matching this schema ` +
          `(named ${schemaName}):\n${JSON.stringify(jsonSchema)}`
      }
    ];

    let message;

    for (let resumes = 0; ; resumes++) {
      message = await runClaude({
        model,
        max_tokens: Math.max(16000, maxOutputTokens * 2),
        thinking: { type: "adaptive" },
        output_config: { effort: reasoningEffort },
        tools: [{ type: "web_search_20260318", name: "web_search", max_uses: 8 }],
        messages
      });

      if (message.stop_reason !== "pause_turn") break;

      if (resumes >= MAX_PAUSE_RESUMES) {
        throw new Error("Claude web research did not finish after several resumes.");
      }

      // Resume a paused server-side tool loop: send the paused turn back unchanged.
      messages.push({ role: "assistant", content: message.content });
    }

    researched = collectText(message);

    if (!researched) {
      throw new Error(`Claude returned no text after web research (stop_reason=${message.stop_reason}).`);
    }
  }

  const formatted = await runClaude({
    model,
    max_tokens: Math.max(16000, maxOutputTokens * 2),
    thinking: { type: "adaptive" },
    output_config: {
      effort: "low",
      format: { type: "json_schema", schema: jsonSchema }
    },
    messages: [
      {
        role: "user",
        content: webSearch
          ? "Return the following answer as JSON that matches the required schema. " +
            "Keep every fact, URL, number and HTML exactly as written; do not add new claims.\n\n" +
            researched
          : researched
      }
    ]
  });

  const text = collectText(formatted);

  try {
    return JSON.parse(text);
  } catch {
    throw new Error(`Claude returned non-JSON text: ${text.slice(0, 500)}`);
  }
}


async function runClaude(params) {
  let message;

  try {
    message = await anthropic.beta.messages
      .stream({
        ...params,
        betas: [FALLBACK_BETA],
        fallbacks: "default"
      })
      .finalMessage();
  } catch (err) {
    if (err instanceof Anthropic.AuthenticationError) {
      throw new Error(
        "Claude API key was rejected. Check the ANTHROPIC_API_KEY GitHub secret."
      );
    }

    if (
      err instanceof Anthropic.APIError &&
      /credit balance/i.test(String(err.message))
    ) {
      throw new Error(
        "Claude API credits are exhausted. Add credits in the Claude Console (Billing), then rerun this workflow. This is an API billing issue, not a TrustRoute website/code issue."
      );
    }

    throw err;
  }

  if (message.stop_reason === "refusal") {
    throw new Error("Claude declined this request (stop_reason=refusal).");
  }

  if (message.stop_reason === "max_tokens") {
    throw new Error("Claude response was cut off (max_tokens). Raise maxOutputTokens.");
  }

  return message;
}


function collectText(message) {
  return message.content
    .filter(block => block.type === "text")
    .map(block => block.text)
    .join("")
    .trim();
}


/*
 * Structured outputs do not accept numeric range keywords,
 * so drop them (quality_score is clamped in code instead).
 */
function toStructuredOutputSchema(node) {
  if (Array.isArray(node)) return node.map(toStructuredOutputSchema);

  if (node && typeof node === "object") {
    const out = {};

    for (const [key, value] of Object.entries(node)) {
      if (["minimum", "maximum", "exclusiveMinimum", "exclusiveMaximum"].includes(key)) continue;
      out[key] = toStructuredOutputSchema(value);
    }

    return out;
  }

  return node;
}


/* =========================================================
   BLOG SCHEMA
   ========================================================= */

function blogSchema() {

  return {

    type: "object",

    additionalProperties: false,

    properties: {

      title: {
        type: "string"
      },

      category: {
        type: "string",
        enum: APPROVED_CATEGORIES
      },

      excerpt: {
        type: "string"
      },

      body_html: {
        type: "string"
      },

      sources: {

        type: "array",

        items: {

          type: "object",

          additionalProperties: false,

          properties: {

            title: {
              type: "string"
            },

            url: {
              type: "string"
            }

          },

          required: [
            "title",
            "url"
          ]
        }
      }
    },

    required: [
      "title",
      "category",
      "excerpt",
      "body_html",
      "sources"
    ]
  };
}


/* =========================================================
   TRUSTROUTE DOWNLOAD LINK PROMOTION
   ========================================================= */

function postBodyHtml(value) {
  return linkifyMarkdown(String(value ?? ""));
}

/*
 * The model sometimes cites sources as raw Markdown, e.g.
 * "([apps.apple.com](https://apps.apple.com/...?utm_source=openai))",
 * which renders as unclickable text. Turn those into real links and
 * strip utm_* tracking parameters from every href.
 */
function cleanUrl(value) {
  try {
    const u = new URL(value);
    [...u.searchParams.keys()]
      .filter(k => /^utm_/i.test(k))
      .forEach(k => u.searchParams.delete(k));
    return u.href;
  } catch {
    return value;
  }
}

function escapeText(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function linkifyMarkdown(html) {
  return html
    .replace(
      /\[([^\]\n<>]{1,200})\]\((https?:\/\/[^\s)<>"]+)\)/g,
      (_, label, url) =>
        `<a href="${safeUrl(cleanUrl(url))}" target="_blank" rel="noopener">${escapeText(label)}</a>`
    )
    .replace(
      /href="(https?:\/\/[^"]+)"/g,
      (_, url) => `href="${cleanUrl(url).replace(/"/g, "%22")}"`
    );
}

function promoteTrustRoute(html) {
  const parts = String(html ?? "").split(/(<[^>]+>)/g);
  let insideAnchor = false;

  return parts.map(part => {
    if (part.startsWith("<")) {
      if (/^<a\b/i.test(part)) insideAnchor = true;
      if (/^<\/a>/i.test(part)) insideAnchor = false;
      return part;
    }

    if (insideAnchor || !/\bTrust\s?Route\b/i.test(part)) {
      return part;
    }

    // Catches spelling variants too (Trustroute, TRUSTROUTE, Trust Route)
    // and always shows the brand as "TrustRoute".
    return part.replace(
      /\bTrust\s?Route\b/gi,
      `<strong><a href="${DOWNLOAD_URL}" rel="noopener">TrustRoute</a></strong>`
    );
  }).join("");
}


/* =========================================================
   SLUG
   ========================================================= */

function slugify(s) {

  return s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 90);
}


/* =========================================================
   HTML ESCAPE
   ========================================================= */

function escapeHtml(value) {

  return String(value ?? "")
    .replace(
      /[&<>"']/g,
      c =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;"
        })[c]
    );
}


/* =========================================================
   SAFE URL
   ========================================================= */

function safeUrl(value) {

  try {

    const u = new URL(value);

    if (
      !["https:", "http:"].includes(u.protocol)
    ) {

      throw new Error("bad protocol");
    }

    return u.href.replace(/"/g, "%22");

  } catch {

    return "#";
  }
}


/* =========================================================
   XML ESCAPE
   ========================================================= */

function escapeXml(value) {

  return String(value).replace(
    /[<>&'"]/g,
    c =>
      ({
        "<": "&lt;",
        ">": "&gt;",
        "&": "&amp;",
        "'": "&apos;",
        '"': "&quot;"
      })[c]
  );
}


/* =========================================================
   SITEMAP
   ========================================================= */

async function updateSitemap(allPosts) {

  const urls = [

    [
      "https://trustroute.app/",
      "1.0"
    ],

    [
      "https://trustroute.app/blog.html",
      "0.9"
    ],

    [
      "https://trustroute.app/trending.html",
      "0.8"
    ],

    [
      "https://trustroute.app/investors.html",
      "0.7"
    ],

    [
      "https://trustroute.app/privacy.html",
      "0.3"
    ],

    [
      "https://trustroute.app/terms.html",
      "0.3"
    ],

    ...allPosts.map(
      p => [
        `https://trustroute.app/blog/${p.slug}.html`,
        "0.7"
      ]
    )

  ];


  const xml =
`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    ([loc, priority]) =>
      `  <url><loc>${escapeXml(loc)}</loc><priority>${priority}</priority></url>`
  )
  .join("\n")}
</urlset>
`;


  await fs.writeFile(
    path.join(ROOT, "sitemap.xml"),
    xml,
    "utf8"
  );
}
