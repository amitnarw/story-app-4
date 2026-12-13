import { useMemo } from 'react';

import { dictionaries } from '@/i18n';
import type { Language } from '@/i18n/types';
import { useSettings } from '@/store/settings';

import { enCopy } from './copy/en';
import { hiCopy } from './copy/hi';
import { hinglishCopy } from './copy/hinglish';
import { manifestBySlug } from './manifest';
import type { Story, StoryCopy } from './types';

export type { Story, StoryCopy, StoryBlock, StoryChapter } from './types';

const copyByLanguage: Record<Language, StoryCopy[]> = {
  en: enCopy,
  hi: hiCopy,
  hinglish: hinglishCopy,
};

const storiesCache: Partial<Record<Language, Story[]>> = {};
const storyMapCache: Partial<Record<Language, Map<string, Story>>> = {};

/**
 * Merge the language-independent manifest (artwork, order, minutes) with the
 * copy for one language, cached globally so opening a story is O(1).
 */
export function buildStories(language: Language): Story[] {
  const existing = storiesCache[language];
  if (existing) return existing;

  const copy = copyByLanguage[language];
  const merged = copy.map((storyCopy) => {
    const entry = manifestBySlug.get(storyCopy.slug);
    if (!entry) {
      throw new Error(`[content] no manifest entry for slug "${storyCopy.slug}"`);
    }
    let imageOrdinal = 0;
    const chapters = storyCopy.chapters.map((chapter) => ({
      title: chapter.title,
      blocks: chapter.blocks.map((block) => {
        if (block.kind !== 'image') return block;
        imageOrdinal += 1;
        const source = entry.images[imageOrdinal - 1];
        if (!source) {
          throw new Error(
            `[content] story "${storyCopy.slug}" has more image blocks than the manifest provides`,
          );
        }
        return { kind: 'image' as const, source, alt: block.alt, caption: block.caption };
      }),
    }));
    return { ...entry, ...storyCopy, chapters };
  });

  const sorted = merged.sort((a, b) => a.order - b.order);
  storiesCache[language] = sorted;
  storyMapCache[language] = new Map(sorted.map((s) => [s.slug, s]));
  return sorted;
}

/** All stories for the active language. Re-sorted by library order. */
export function useStories(): Story[] {
  const language = useSettings((state) => state.language);
  return useMemo(() => buildStories(language), [language]);
}

/** One story by slug, in the active language (O(1) cached lookup). */
export function useStory(slug: string | undefined): Story | undefined {
  const language = useSettings((state) => state.language);
  return useMemo(() => {
    if (!slug) return undefined;
    buildStories(language);
    return storyMapCache[language]?.get(slug);
  }, [language, slug]);
}

/** The story that fronts the library and the onboarding screen. */
export function useFeatured(): Story {
  const stories = useStories();
  return stories[0];
}

export function storyProgressText(language: Language, minutes: number): string {
  const { progress } = dictionaries[language];
  if (minutes < 5) return progress.short;
  if (minutes < 12) return progress.quick;
  return progress.long;
}
