import { DOCUMENT } from '@angular/common';
import { Injectable, inject } from '@angular/core';

export interface ShareImageOptions {
  fileName: string;
  title?: string;
  text?: string;
  url?: string;
  mimeType?: string;
}

export type ShareDeliveryMethod = 'shared' | 'copied' | 'downloaded';

/**
 * Renderer-agnostic Web Share, Clipboard image copy, and fallback download service
 * with cached image loading for canvas export workflows.
 */
@Injectable({
  providedIn: 'root',
})
export class WebShareService {
  private readonly document = inject(DOCUMENT);
  private readonly imageCache = new Map<string, HTMLImageElement>();

  public canShare(): boolean {
    return typeof window !== 'undefined' && ('share' in navigator || 'clipboard' in navigator);
  }

  public loadImage(src: string): Promise<HTMLImageElement> {
    const cached = this.imageCache.get(src);
    if (cached) {
      return Promise.resolve(cached);
    }

    return new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new Image();
      img.onload = (event: Event) => {
        const loaded = (event.target as HTMLImageElement) || img;
        this.imageCache.set(src, loaded);
        resolve(loaded);
      };
      img.onerror = (err) => reject(err);
      img.src = src;
    });
  }

  public async shareImageDataUrl(
    dataUrl: string,
    options: ShareImageOptions,
    docRef?: Document,
  ): Promise<ShareDeliveryMethod> {
    const mimeType = options.mimeType ?? 'image/png';
    const res = await fetch(dataUrl);
    const blob = await res.blob();
    const file = new File([blob], options.fileName, { type: mimeType });

    const shareData: ShareData = {
      title: options.title,
      text: options.text,
      url: options.url,
    };

    if (typeof navigator !== 'undefined' && navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({ ...shareData, files: [file] });
      return 'shared';
    }

    if (
      typeof navigator !== 'undefined' &&
      navigator.clipboard &&
      typeof window !== 'undefined' &&
      window.ClipboardItem
    ) {
      await navigator.clipboard.write([new ClipboardItem({ [mimeType]: blob })]);
      return 'copied';
    }

    this.downloadDataUrl(dataUrl, options.fileName, docRef);
    return 'downloaded';
  }

  public downloadDataUrl(dataUrl: string, fileName: string, docRef?: Document): void {
    const doc = docRef ?? this.document;
    const anchor = doc.createElement('a');
    anchor.download = fileName;
    anchor.href = dataUrl;
    doc.body.appendChild(anchor);
    anchor.click();
    doc.body.removeChild(anchor);
  }
}
