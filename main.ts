// Entry program for the Boost X Daily bounty (Node 22, standard library only).
// The posts themselves are the entry; this program only hands their addresses
// to the house. It reads POSTS.json from the repository root, checks that the
// list holds 1 to 4 X status addresses, and writes the same list to the
// output directory. It runs twice in the grader and must write identical
// bytes both times, so the output is a fixed re-serialization of the input.

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const STATUS_URL = /^https:\/\/(x\.com|twitter\.com)\/[^/\s]+\/status\/\d+$/;

function loadPosts(): string[] {
  const raw = readFileSync(join(BOT_DIR, 'POSTS.json'), 'utf8');
  const parsed: unknown = JSON.parse(raw);
  if (typeof parsed !== 'object' || parsed === null || !('posts' in parsed)) {
    throw new Error('POSTS.json must be an object with a "posts" list');
  }
  const posts = (parsed as { posts: unknown }).posts;
  if (!Array.isArray(posts) || posts.length < 1 || posts.length > 4) {
    throw new Error('POSTS.json must name 1 to 4 posts');
  }
  const seen = new Set<string>();
  const unique: string[] = [];
  for (const post of posts) {
    if (typeof post !== 'string' || !STATUS_URL.test(post)) {
      throw new Error(`not an X status address: ${String(post)}`);
    }
    // The house reads a post named twice only once; drop repeats here so the
    // output list is exactly the posts that count, in first-named order.
    if (!seen.has(post)) {
      seen.add(post);
      unique.push(post);
    }
  }
  return unique;
}

const posts = loadPosts();
mkdirSync(OUTPUT_DIR, { recursive: true });
writeFileSync(join(OUTPUT_DIR, 'POSTS.json'), JSON.stringify({ posts }) + '\n');
