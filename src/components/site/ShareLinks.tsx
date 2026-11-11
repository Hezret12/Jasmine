"use client";

import { useState } from "react";
import { CheckIcon, LinkIcon, MessageCircleIcon, SendIcon } from "lucide-react";
import { toast } from "sonner";

import { cn } from "@/lib/utils";

interface ShareLinksProps {
  /** Canonical, absolute URL of the page. */
  url: string;
  /** Page title, used as the message text. */
  title: string;
  labels: { copyLink: string; copied: string };
  /** `column` stacks the buttons (sticky sidebar); `row` lines them up (end of article on phones). */
  layout?: "column" | "row";
  className?: string;
}

const item =
  "inline-flex h-10 items-center gap-2.5 rounded-full border border-border bg-card px-4 text-sm font-semibold text-foreground/85 shadow-xs transition-colors outline-none hover:border-primary/50 hover:text-primary focus-visible:ring-[3px] focus-visible:ring-ring/40";

/** Share an article: Telegram and WhatsApp (the messengers people use most in Turkmenistan) plus copy link. */
export function ShareLinks({ url, title, labels, layout = "column", className }: ShareLinksProps) {
  const [copied, setCopied] = useState(false);
  const text = encodeURIComponent(title);
  const link = encodeURIComponent(url);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      toast.success(labels.copied);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard can be blocked (permissions, insecure origin); the messenger links still work.
    }
  };

  return (
    <div className={cn("flex gap-2", layout === "column" ? "flex-col items-stretch" : "flex-wrap", className)}>
      <a href={`https://t.me/share/url?url=${link}&text=${text}`} target="_blank" rel="noopener noreferrer" className={item}>
        <SendIcon aria-hidden className="size-4 text-primary" />
        Telegram
      </a>
      <a href={`https://wa.me/?text=${text}%20${link}`} target="_blank" rel="noopener noreferrer" className={item}>
        <MessageCircleIcon aria-hidden className="size-4 text-primary" />
        WhatsApp
      </a>
      <button type="button" onClick={copy} className={item}>
        {copied ? <CheckIcon aria-hidden className="size-4 text-success" /> : <LinkIcon aria-hidden className="size-4 text-primary" />}
        <span aria-live="polite">{copied ? labels.copied : labels.copyLink}</span>
      </button>
    </div>
  );
}
