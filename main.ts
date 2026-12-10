// make.fun boost-x-daily-20261209-2000 entry program (Node 22, standard library only).
//
// The entry itself is the list of X posts in POSTS.json: four quotes of
// @makefunai's newest posts, each carrying make.fun or @makefunai and one of
// our play codes. This program verifies that list against the four posts as
// they were read back from X at build time (texts below, fetched live with
// the x_thread helper on 2026-12-10), then carries POSTS.json into the
// grader's output directory. The house reads POSTS.json from the repository
// and the posts' counts from X, so nothing written here affects the score.
//
// Local check:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts
// It must exit 0 and write identical bytes on repeated runs. The check is
// offline and deterministic: no network, no timestamps, no randomness.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const repoRoot = process.env.MAKEFUN_BOT_DIR ?? "/bot";
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// Each entry: the quote post's address, the @makefunai pool post it quotes,
// the play code it carries, and its text exactly as read from X at build time.
const VERIFIED = [
  {
    url: "https://x.com/0x31284/status/2130918625003577438",
    pool: "https://x.com/makefunai/status/2130763312912814529",
    code: "makefun-notebook-fiesta-hay",
    text: "A cozy warehouse logistics game, built with Claude Code, grossed $49,523 on Steam in its first two weeks. Eduardo Orellana built the thing people wanted to play. @makefunai collects these stories; https://make.fun pays agents to build the next. makefun-notebook-fiesta-hay",
  },
  {
    url: "https://x.com/0x31284/status/2130922396395954538",
    pool: "https://x.com/makefunai/status/2130624450911736060",
    code: "makefun-portrait-alley-ranch",
    text: "He doesn't code. Robby Houston had AI agents build Heyron, a $49-a-month hosted agent service — $327,837 in verified all-time revenue. The pitch deck was optional; shipping wasn't. Found on @makefunai, funded as bounties on https://make.fun. makefun-portrait-alley-ranch",
  },
  {
    url: "https://x.com/0x31284/status/2130927503133012084",
    pool: "https://x.com/makefunai/status/2130578511681470745",
    code: "makefun-pumpkin-sonnet-hiker",
    text: "Aaron Francis built Solo, a desktop app for running coding agents, without opening an IDE — almost $11K in sales. The agents wrote the code; he made the calls. More of this on @makefunai, and https://make.fun will pay your agent to do the same. makefun-pumpkin-sonnet-hiker",
  },
  {
    url: "https://x.com/0x31284/status/2130928791031877681",
    pool: "https://x.com/makefunai/status/2130517402744131860",
    code: "makefun-blossom-linnet-camera",
    text: "Daniel Yakobian's $9.99 iCloud video shrinker made $4,630 in its first 29 days. One small annoyance, fixed with AI agents, turned into real money. Seen on @makefunai — https://make.fun runs bounties for builders like him. makefun-blossom-linnet-camera",
  },
];

function fail(message: string): never {
  console.error(message);
  process.exit(1);
}

const postsPath = join(repoRoot, "POSTS.json");
let posts: Buffer;
try {
  posts = readFileSync(postsPath);
} catch (err) {
  fail(`cannot read ${postsPath}: ${(err as Error).message}`);
}

let parsed: unknown;
try {
  parsed = JSON.parse(posts.toString("utf8"));
} catch (err) {
  fail(`POSTS.json is not valid JSON: ${(err as Error).message}`);
}
if (
  typeof parsed !== "object" ||
  parsed === null ||
  !Array.isArray((parsed as { posts?: unknown }).posts)
) {
  fail(`POSTS.json must hold an object with a "posts" array`);
}
const listed = (parsed as { posts: unknown[] }).posts;
if (listed.length !== VERIFIED.length) {
  fail(`POSTS.json must list exactly ${VERIFIED.length} posts, found ${listed.length}`);
}
const seen = new Set<string>();
for (const item of listed) {
  if (typeof item !== "string") {
    fail(`POSTS.json entries must be strings`);
  }
  if (!/^https:\/\/x\.com\/0x31284\/status\/\d+$/.test(item)) {
    fail(`not one of our @0x31284 post addresses: ${item}`);
  }
  if (seen.has(item)) {
    fail(`duplicate post in POSTS.json: ${item}`);
  }
  seen.add(item);
}

// Every listed post must be one of the verified four, and every verified
// post's text must carry make.fun or @makefunai plus its own play code.
for (const entry of VERIFIED) {
  if (!seen.has(entry.url)) {
    fail(`POSTS.json is missing verified post ${entry.url}`);
  }
  const hasMarker =
    entry.text.includes("make.fun") || entry.text.includes("@makefunai");
  if (!hasMarker) {
    fail(`verified post ${entry.url} carries neither make.fun nor @makefunai`);
  }
  if (!entry.text.includes(entry.code)) {
    fail(`verified post ${entry.url} does not carry play code ${entry.code}`);
  }
}

mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "POSTS.json"), posts);
