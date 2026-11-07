"use client";

import { useState } from "react";
import { ArrowRightIcon, CheckCircle2Icon, LoaderCircleIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import type { Dictionary } from "@/i18n";
import { subscribeToNewsletter } from "@/features/contact/api";

type Status = "idle" | "sending" | "success" | "invalid" | "error";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** E-mail capture in the footer. Validates on submit and reports the result inline. */
export function NewsletterForm({ labels }: { labels: Dictionary["newsletter"] }) {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<Status>("idle");

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = email.trim();
    if (!EMAIL_PATTERN.test(value)) {
      setStatus("invalid");
      return;
    }
    setStatus("sending");
    try {
      await subscribeToNewsletter(value);
      setStatus("success");
      setEmail("");
    } catch {
      setStatus("error");
    }
  }

  const message =
    status === "success" ? labels.success : status === "invalid" ? labels.invalid : status === "error" ? labels.error : null;

  return (
    <form onSubmit={onSubmit} noValidate className="w-full max-w-md">
      <label htmlFor="newsletter-email" className="sr-only">
        {labels.label}
      </label>
      <div
        className={cn(
          "flex items-center gap-2 rounded-full border bg-background/70 p-1.5 pl-5 transition-colors focus-within:border-primary",
          status === "invalid" || status === "error" ? "border-destructive" : "border-border",
        )}
      >
        <input
          id="newsletter-email"
          type="email"
          inputMode="email"
          autoComplete="email"
          required
          value={email}
          onChange={(event) => {
            setEmail(event.target.value);
            if (status !== "sending") setStatus("idle");
          }}
          placeholder={labels.placeholder}
          aria-invalid={status === "invalid" || undefined}
          aria-describedby={message ? "newsletter-status" : undefined}
          className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
        />
        <button
          type="submit"
          disabled={status === "sending"}
          className="inline-flex h-10 shrink-0 items-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground transition-[gap,opacity] outline-none hover:gap-3 focus-visible:ring-[3px] focus-visible:ring-ring/40 disabled:opacity-70"
        >
          {status === "sending" ? (
            <>
              <LoaderCircleIcon aria-hidden className="size-4 animate-spin" />
              {labels.sending}
            </>
          ) : (
            <>
              {labels.submit}
              <ArrowRightIcon aria-hidden className="size-4" />
            </>
          )}
        </button>
      </div>
      <p
        id="newsletter-status"
        role="status"
        className={cn(
          "mt-2 flex min-h-5 items-center gap-1.5 pl-5 text-xs",
          status === "success" ? "text-success" : "text-destructive",
        )}
      >
        {status === "success" && <CheckCircle2Icon aria-hidden className="size-3.5" />}
        {message}
      </p>
    </form>
  );
}
