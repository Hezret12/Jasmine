"use client";

import { useState } from "react";
import Image from "next/image";
import { Maximize2Icon, RotateCcwIcon } from "lucide-react";
import { toast } from "sonner";

import { cn } from "@/lib/utils";
import { unwrap } from "@/lib/action-result";
import { useAsyncData } from "@/hooks/use-async-data";
import { useAdminI18n } from "@/components/admin/AdminI18nProvider";
import { ImageFileInfo } from "@/components/admin/ImageFileInfo";
import { UploadButton } from "@/components/admin/UploadButton";
import { ErrorState } from "@/components/shared/ErrorState";
import { FormSection } from "@/components/shared/FormSection";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { listSiteImages, resetSiteImage, setSiteImage } from "@/features/site-images/actions";
import { SITE_IMAGE_GROUPS, SITE_IMAGE_SLOTS, type SiteImageEntry, type SiteImageSlot } from "@/features/site-images/slots";

const IMAGE_TYPES = "image/jpeg,image/png,image/webp,image/avif";

function SlotCard({
  entry,
  aspect,
  busy,
  onUploaded,
  onReset,
}: {
  entry: SiteImageEntry;
  aspect: string;
  busy: boolean;
  onUploaded: (url: string) => void;
  onReset: () => void;
}) {
  const { t } = useAdminI18n();
  const m = t.content.images;
  const slot = m.slots[entry.slot];
  const [fullScreen, setFullScreen] = useState(false);

  return (
    <div className="grid content-start gap-3 rounded-xl border bg-background p-3">
      <button
        type="button"
        onClick={() => setFullScreen(true)}
        aria-label={`${m.fullScreen}: ${slot.title}`}
        className={cn("group relative w-full cursor-zoom-in overflow-hidden rounded-lg bg-muted outline-none focus-visible:ring-[3px] focus-visible:ring-ring/40", aspect)}
      >
        <Image src={entry.url} alt="" fill sizes="(min-width: 1280px) 360px, (min-width: 640px) 45vw, 100vw" className="object-cover" />
        <span className="absolute right-2 bottom-2 grid size-8 place-items-center rounded-full bg-black/55 text-white opacity-80 backdrop-blur transition-opacity group-hover:opacity-100">
          <Maximize2Icon className="size-4" />
        </span>
        {busy && (
          <span className="absolute inset-0 grid place-items-center bg-background/60">
            <Spinner />
          </span>
        )}
      </button>

      <div className="grid gap-1">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm font-semibold">{slot.title}</p>
          <Badge variant={entry.isDefault ? "secondary" : "default"}>{entry.isDefault ? m.standard : m.custom}</Badge>
        </div>
        <p className="text-xs text-muted-foreground">{slot.where}</p>
        <ImageFileInfo url={entry.url} />
      </div>

      <div className="flex flex-wrap gap-2">
        <UploadButton purpose="image" accept={IMAGE_TYPES} label={entry.isDefault ? m.upload : m.replace} disabled={busy} onUploaded={(file) => onUploaded(file.url)} />
        {!entry.isDefault && (
          <Button type="button" variant="outline" size="lg" disabled={busy} onClick={onReset}>
            <RotateCcwIcon />
            {m.reset}
          </Button>
        )}
      </div>

      <Dialog open={fullScreen} onOpenChange={setFullScreen}>
        <DialogContent className="h-[calc(100dvh-2rem)] max-w-[calc(100vw-2rem)] gap-0 overflow-hidden border-0 bg-black/90 p-0 text-white sm:max-w-[calc(100vw-2rem)] [&>[data-slot=dialog-close]]:text-white">
          <DialogTitle className="sr-only">{slot.title}</DialogTitle>
          <div className="relative size-full">
            <Image src={entry.url} alt="" fill sizes="100vw" className="object-contain" />
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

/** Site content → Site images: the photos of the site's fixed places, replaced one by one. */
export function SiteImagesEditor() {
  const { t } = useAdminI18n();
  const m = t.content.images;
  const [reloadKey, setReloadKey] = useState(0);
  const { data, error, refetch } = useAsyncData(`site-images:${reloadKey}`, () => unwrap(listSiteImages()));
  const [entries, setEntries] = useState<SiteImageEntry[] | null>(null);
  const [busy, setBusy] = useState<SiteImageSlot | null>(null);
  const current = entries ?? data;

  const run = async (slot: SiteImageSlot, action: () => Promise<SiteImageEntry[]>, success: string) => {
    setBusy(slot);
    try {
      setEntries(await action());
      toast.success(success, { description: m.slots[slot].title });
    } catch (error) {
      toast.error(m.failed, { description: error instanceof Error && error.message ? error.message : t.shell.toasts.tryAgain });
      setReloadKey((key) => key + 1);
    } finally {
      setBusy(null);
    }
  };

  if (error) return <ErrorState description={m.loadError} onRetry={refetch} />;
  if (!current) {
    return (
      <div className="grid gap-6">
        <Skeleton className="h-80 rounded-2xl" />
        <Skeleton className="h-80 rounded-2xl" />
      </div>
    );
  }

  return (
    <div className="grid gap-6">
      <p className="text-sm text-muted-foreground">{m.hint}</p>
      {SITE_IMAGE_GROUPS.map((group) => (
        <FormSection key={group} title={m.groups[group]}>
          <div className="grid gap-4 sm:grid-cols-2">
            {SITE_IMAGE_SLOTS.filter((slot) => slot.group === group).map((slot) => {
              const entry = current.find((item) => item.slot === slot.key);
              if (!entry) return null;
              return (
                <SlotCard
                  key={slot.key}
                  entry={entry}
                  aspect={slot.aspect}
                  busy={busy === slot.key}
                  onUploaded={(url) => run(slot.key, () => unwrap(setSiteImage(slot.key, url)), m.saved)}
                  onReset={() => run(slot.key, () => unwrap(resetSiteImage(slot.key)), m.resetDone)}
                />
              );
            })}
          </div>
        </FormSection>
      ))}
    </div>
  );
}
