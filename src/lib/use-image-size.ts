import { Image } from 'react-native';
import { useCallback, useMemo, useState } from 'react';

export type ImageSize = { width: number; height: number; ratio: number };

const FALLBACK: ImageSize = { width: 16, height: 9, ratio: 16 / 9 };

/**
 * Resolve an image's real dimensions.
 *
 * The manifest may carry placeholder dimensions, but the decoded bitmap is
 * authoritative. Once `onLoad` fires, its measured width/height always win so
 * every image renders at its own real aspect ratio.
 */
export function useImageSize(source: any): {
  size: ImageSize;
  onLoad: (e: any) => void;
} {
  const [measured, setMeasured] = useState<{ source: any; size: ImageSize } | null>(null);

  const manifest = useMemo(() => {
    try {
      const asset = Image.resolveAssetSource(source);
      const w = asset?.width ?? 0;
      const h = asset?.height ?? 0;
      if (w > 0 && h > 0) {
        return { width: w, height: h, ratio: w / h };
      }
    } catch {
      // ignore
    }
    return null;
  }, [source]);

  const onLoad = useCallback(
    (e: any) => {
      const ev = e ?? {};
      const w = ev.width ?? ev.naturalWidth ?? ev.source?.width ?? 0;
      const h = ev.height ?? ev.naturalHeight ?? ev.source?.height ?? 0;
      if (w > 0 && h > 0) {
        setMeasured({ source, size: { width: w, height: h, ratio: w / h } });
      }
    },
    [source],
  );

  const size = measured && measured.source === source ? measured.size : manifest ?? FALLBACK;
  return { size, onLoad };
}