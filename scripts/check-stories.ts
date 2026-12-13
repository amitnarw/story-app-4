import fs from 'fs';
import path from 'path';

import { enCopy } from '../src/content/copy/en';
import { hiCopy } from '../src/content/copy/hi';
import { hinglishCopy } from '../src/content/copy/hinglish';
import type { StoryCopy } from '../src/content/types';

const ROOT = process.cwd();
const MANIFEST_FILE = path.join(ROOT, 'src', 'content', 'manifest.ts');

const copies: Record<string, StoryCopy[]> = {
  en: enCopy,
  hi: hiCopy,
  hinglish: hinglishCopy,
};

let errors = 0;

function fail(msg: string) {
  console.error(msg);
  errors += 1;
}

function describeBlock(block: { kind: string; dropCap?: boolean }) {
  return block.kind === 'paragraph' && block.dropCap ? 'paragraph+' : block.kind;
}

function manifestSlugs(): string[] {
  const text = fs.readFileSync(MANIFEST_FILE, 'utf8');
  const slugs = [...text.matchAll(/slug: '([^']+)'/g)].map((match) => match[1]);
  if (slugs.length === 0) {
    fail(`[manifest] could not read any slugs from ${MANIFEST_FILE}`);
  }
  if (new Set(slugs).size !== slugs.length) {
    fail('[manifest] duplicate slugs in manifest');
  }
  return slugs;
}

const slugs = manifestSlugs();

for (const [language, copy] of Object.entries(copies)) {
  const copySlugs = copy.map((story) => story.slug);
  if (copySlugs.length !== slugs.length) {
    fail(`[${language}] expected ${slugs.length} stories, found ${copySlugs.length}`);
  }
  copySlugs.forEach((slug, index) => {
    if (slug !== slugs[index]) {
      fail(`[${language}] slug at position ${index} is "${slug}", expected "${slugs[index]}"`);
    }
  });

  for (const story of copy) {
    const label = `[${language}] "${story.title}" (${story.slug})`;

    if (!story.title?.trim()) fail(`${label}: empty title`);
    if (!story.author?.trim()) fail(`${label}: empty author`);
    if (!story.kicker?.trim()) fail(`${label}: empty kicker`);
    if (!story.summary?.trim()) fail(`${label}: empty summary`);
    if (!story.coverAlt?.trim()) fail(`${label}: empty coverAlt`);
    if (!Array.isArray(story.tags) || story.tags.length === 0 || story.tags.some((t) => !t.trim())) {
      fail(`${label}: tags missing or empty`);
    }

    if (story.chapters.length === 0) {
      fail(`${label}: no chapters`);
      continue;
    }

    let imageBlocks = 0;

    story.chapters.forEach((chapter, chapterIndex) => {
      if (chapter.blocks.length === 0) {
        fail(`${label}: chapter ${chapterIndex + 1} has no blocks`);
        return;
      }
      const enStory = copies.en.find((item) => item.slug === story.slug);
      const enChapter = enStory?.chapters[chapterIndex];
      if (enChapter && chapter.blocks.length !== enChapter.blocks.length) {
        fail(
          `${label}: chapter ${chapterIndex + 1} has ${chapter.blocks.length} blocks, English has ${enChapter.blocks.length}`,
        );
      }
      if (enChapter?.title && !chapter.title?.trim()) {
        fail(`${label}: chapter ${chapterIndex + 1} title empty`);
      }

      chapter.blocks.forEach((block, blockIndex) => {
        const enBlock = enChapter?.blocks[blockIndex];
        if (enBlock && enBlock.kind !== block.kind) {
          fail(
            `${label}: chapter ${chapterIndex + 1} block ${blockIndex + 1} is "${block.kind}", English has "${enBlock.kind}"`,
          );
        }
        if (block.kind === 'paragraph' && !block.text?.trim()) {
          fail(`${label}: chapter ${chapterIndex + 1} block ${blockIndex + 1}: empty paragraph`);
        }
        if (block.kind === 'image') {
          imageBlocks += 1;
          if (!block.alt?.trim()) {
            fail(`${label}: chapter ${chapterIndex + 1} image block missing alt text`);
          }
        }
      });
    });

    if (imageBlocks > 3) {
      fail(`${label}: ${imageBlocks} image blocks exceed manifest 3 images`);
    }

    const dropCapBlocks = story.chapters.flatMap((chapter) =>
      chapter.blocks.filter((block) => block.kind === 'paragraph' && block.dropCap),
    );
    if (dropCapBlocks.length !== 1) {
      fail(`${label}: expected exactly 1 drop-cap paragraph, found ${dropCapBlocks.length}`);
    }
    const firstBlock = story.chapters[0]?.blocks[0];
    if (firstBlock?.kind !== 'paragraph' || !firstBlock.dropCap) {
      fail(`${label}: first block of chapter 1 is not a drop-cap paragraph`);
    }
  }
}

const signature = (story: StoryCopy) =>
  JSON.stringify(
    story.chapters.map((chapter) => [
      chapter.title !== undefined,
      chapter.blocks.map(describeBlock),
    ]),
  );

for (const story of copies.en) {
  const base = signature(story);
  for (const language of ['hi', 'hinglish'] as const) {
    const other = copies[language].find((item) => item.slug === story.slug);
    if (other && signature(other) !== base) {
      fail(
        `[${language}] "${story.slug}" chapter/block structure differs from English:\n` +
          `  en:        ${base}\n` +
          `  ${language}: ${signature(other)}`,
      );
    }
  }
}

if (errors === 0) {
  const languages = Object.keys(copies).join(', ');
  console.log(`[check-stories] OK — ${slugs.length} stories validated across ${languages}`);
} else {
  console.error(`[check-stories] FAILED — ${errors} error(s)`);
  process.exit(1);
}
