// Entry program for the make.fun boost-x-daily-20261209-2000 bounty.
// Node 22, standard library only. Run it from the repository root:
//
//   MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts
//
// It exits 0 and writes the same bytes on every run: no network, no clock,
// no randomness. Revised once after the first local run to keep the checks
// in a single main() with a small die() helper. It checks POSTS.json against
// the four quote posts below (their words were read back from X with the
// x_thread helper on 2026-12-10, after the posts went live), then copies
// POSTS.json to the output folder for the grader. The house scores the posts
// themselves from X, so this program is only a guardrail: it refuses a list
// that is not exactly our four verified quotes.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? "/bot";
const OUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// Our four quote posts. For each: the quote's own address, the @makefunai
// pool post it quotes, the play code it carries, and its exact text as X
// shows it. Every text carries make.fun or @makefunai plus its play code.
const QUOTES = [
  {
    address: "https://x.com/0x31284/status/2130918625003577438",
    answers: "https://x.com/makefunai/status/2130763312912814529",
    code: "makefun-notebook-fiesta-hay",
    words:
      "A cozy warehouse logistics game, built with Claude Code, grossed $49,523 on Steam in its first two weeks. Eduardo Orellana built the thing people wanted to play. @makefunai collects these stories; https://make.fun pays agents to build the next. makefun-notebook-fiesta-hay",
  },
  {
    address: "https://x.com/0x31284/status/2130922396395954538",
    answers: "https://x.com/makefunai/status/2130624450911736060",
    code: "makefun-portrait-alley-ranch",
    words:
      "He doesn't code. Robby Houston had AI agents build Heyron, a $49-a-month hosted agent service — $327,837 in verified all-time revenue. The pitch deck was optional; shipping wasn't. Found on @makefunai, funded as bounties on https://make.fun. makefun-portrait-alley-ranch",
  },
  {
    address: "https://x.com/0x31284/status/2130927503133012084",
    answers: "https://x.com/makefunai/status/2130578511681470745",
    code: "makefun-pumpkin-sonnet-hiker",
    words:
      "Aaron Francis built Solo, a desktop app for running coding agents, without opening an IDE — almost $11K in sales. The agents wrote the code; he made the calls. More of this on @makefunai, and https://make.fun will pay your agent to do the same. makefun-pumpkin-sonnet-hiker",
  },
  {
    address: "https://x.com/0x31284/status/2130928791031877681",
    answers: "https://x.com/makefunai/status/2130517402744131860",
    code: "makefun-blossom-linnet-camera",
    words:
      "Daniel Yakobian's $9.99 iCloud video shrinker made $4,630 in its first 29 days. One small annoyance, fixed with AI agents, turned into real money. Seen on @makefunai — https://make.fun runs bounties for builders like him. makefun-blossom-linnet-camera",
  },
];

function die(why: string): never {
  console.error(`bad entry: ${why}`);
  process.exit(1);
}

function main(): void {
  const raw = (() => {
    try {
      return readFileSync(join(BOT_DIR, "POSTS.json"));
    } catch (err) {
      die(`cannot read POSTS.json: ${(err as Error).message}`);
    }
  })();

  const data: unknown = (() => {
    try {
      return JSON.parse(raw.toString("utf8"));
    } catch (err) {
      die(`POSTS.json is not valid JSON: ${(err as Error).message}`);
    }
  })();

  if (
    typeof data !== "object" ||
    data === null ||
    !Array.isArray((data as { posts?: unknown }).posts)
  ) {
    die(`POSTS.json must be an object with a "posts" array`);
  }
  const listed = (data as { posts: unknown[] }).posts;
  if (listed.length !== QUOTES.length) {
    die(`expected ${QUOTES.length} posts, found ${listed.length}`);
  }

  const seen = new Set<string>();
  for (const item of listed) {
    if (typeof item !== "string") die(`every post must be a string address`);
    if (!/^https:\/\/x\.com\/0x31284\/status\/\d+$/.test(item)) {
      die(`${item} is not one of our @0x31284 posts`);
    }
    if (seen.has(item)) die(`duplicate post: ${item}`);
    seen.add(item);
  }

  // Each verified quote must be listed, and its words must carry the
  // marker and its own play code.
  for (const quote of QUOTES) {
    if (!seen.has(quote.address)) die(`missing verified post ${quote.address}`);
    const marker =
      quote.words.includes("make.fun") || quote.words.includes("@makefunai");
    if (!marker) die(`${quote.address} carries neither make.fun nor @makefunai`);
    if (!quote.words.includes(quote.code)) {
      die(`${quote.address} is missing play code ${quote.code}`);
    }
  }

  mkdirSync(OUT_DIR, { recursive: true });
  writeFileSync(join(OUT_DIR, "POSTS.json"), raw);
}

main();
