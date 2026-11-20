"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { FileWarningIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import { LoadingBadge } from "@/components/shared/LoadingBadge";

type PdfJs = typeof import("pdfjs-dist");

/** Width (px) each page is rendered at: sharp in a large modal on a 2× screen, still light. */
const RENDER_WIDTH = 1600;
/** Upper bound on pages rendered, so a huge upload can't stall the viewer. */
const MAX_PAGES = 20;

let pdfjsPromise: Promise<PdfJs> | null = null;

/**
 * Loads pdf.js on first use (client only). The worker is emitted as a plain static file
 * (`new URL(…, import.meta.url)`) and started by pdf.js itself; bundling it as a module
 * worker (`new Worker(…)`) wraps it with Next's `process` polyfill and it never answers.
 */
function loadPdfJs() {
  pdfjsPromise ??= import("pdfjs-dist").then((pdfjs) => {
    pdfjs.GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/build/pdf.worker.min.mjs", import.meta.url).toString();
    return pdfjs;
  });
  return pdfjsPromise;
}

interface RenderedPage {
  src: string;
  width: number;
  height: number;
}

type State =
  | { url: string; status: "loading" }
  | { url: string; status: "ready"; pages: RenderedPage[] }
  | { url: string; status: "error" };

interface PdfPagesProps {
  url: string;
  /** Accessible name of the document; pages are labelled "title — 2 / 3". */
  title: string;
  /** Image of the first page, shown while the PDF renders (and if it can't be rendered). */
  previewUrl?: string;
  /** Shown when the PDF can't be rendered and there's no preview, e.g. an "Open in a new tab" link. */
  fallback?: React.ReactNode;
  /** Text next to the spinner while the PDF renders, e.g. "Loading document…". */
  loadingLabel: string;
  /**
   * `fit`: a single page is scaled to fit the box like a photo (multi-page documents scroll).
   * `scroll`: pages always stack at full width and the box scrolls.
   */
  layout?: "fit" | "scroll";
  className?: string;
}

/**
 * Renders a PDF as sheets of paper (one image per page, via pdf.js) instead of the
 * browser's PDF viewer, so a PDF looks the same as a scanned image and works on phones.
 */
export function PdfPages({ url, title, previewUrl, fallback, loadingLabel, layout = "fit", className }: PdfPagesProps) {
  const [state, setState] = useState<State>({ url, status: "loading" });
  // A new document starts from "loading" without an extra effect pass.
  const current: State = state.url === url ? state : { url, status: "loading" };

  useEffect(() => {
    let cancelled = false;
    const created: string[] = [];
    let destroy: (() => void) | undefined;

    (async () => {
      const pdfjs = await loadPdfJs();
      const task = pdfjs.getDocument({ url });
      destroy = () => void task.destroy();
      const pdf = await task.promise;

      const pages: RenderedPage[] = [];
      for (let number = 1; number <= Math.min(pdf.numPages, MAX_PAGES); number++) {
        const page = await pdf.getPage(number);
        const base = page.getViewport({ scale: 1 });
        const viewport = page.getViewport({ scale: Math.min(RENDER_WIDTH / base.width, 4) });
        const canvas = document.createElement("canvas");
        canvas.width = Math.floor(viewport.width);
        canvas.height = Math.floor(viewport.height);
        await page.render({ canvas, viewport, background: "#ffffff" }).promise;
        const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.9));
        if (cancelled) return;
        if (!blob) throw new Error("Could not encode the page");
        const src = URL.createObjectURL(blob);
        created.push(src);
        pages.push({ src, width: canvas.width, height: canvas.height });
        page.cleanup();
      }
      if (!cancelled) setState({ url, status: "ready", pages });
    })().catch(() => {
      if (!cancelled) setState({ url, status: "error" });
    });

    return () => {
      cancelled = true;
      destroy?.();
      created.forEach((src) => URL.revokeObjectURL(src));
    };
  }, [url]);

  const sheet = "bg-white shadow-xl ring-1 ring-black/5";

  if (current.status === "ready" && current.pages.length > 0) {
    const { pages } = current;
    if (layout === "fit" && pages.length === 1) {
      return (
        <div className={cn("relative size-full", className)}>
          <Image src={pages[0].src} alt={title} fill unoptimized className="animate-in object-contain duration-300 fade-in" />
        </div>
      );
    }
    return (
      <div className={cn("size-full overflow-y-auto", className)}>
        <div className="mx-auto grid max-w-3xl gap-4">
          {pages.map((page, index) => (
            <Image
              key={page.src}
              src={page.src}
              alt={pages.length > 1 ? `${title} — ${index + 1} / ${pages.length}` : title}
              width={page.width}
              height={page.height}
              unoptimized
              className={cn("h-auto w-full animate-in duration-300 fade-in", sheet)}
            />
          ))}
        </div>
      </div>
    );
  }

  // Loading or failed: the first-page preview when there is one, otherwise a spinner / the fallback.
  return (
    <div className={cn("relative grid size-full place-items-center", className)}>
      {previewUrl ? (
        <Image src={previewUrl} alt={title} fill sizes="(min-width: 768px) 680px, 100vw" className="object-contain" />
      ) : current.status === "error" ? (
        <div className="grid justify-items-center gap-3 text-center text-sm text-muted-foreground">
          <FileWarningIcon aria-hidden className="size-8" />
          {fallback}
        </div>
      ) : null}
      {current.status === "loading" && <LoadingBadge label={loadingLabel} className="absolute" />}
    </div>
  );
}
