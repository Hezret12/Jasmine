"use client";

import { useState } from "react";
import { toast } from "sonner";
import { GlobeIcon, MailIcon, PhoneIcon, ReplyIcon, Trash2Icon } from "lucide-react";

import { toTelHref } from "@/lib/format";
import { useAdminI18n } from "@/components/admin/AdminI18nProvider";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetBody, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Spinner } from "@/components/ui/spinner";
import { messagesApi } from "@/features/messages/api";
import { MESSAGE_STATUSES, type ContactMessage, type MessageStatus } from "@/features/messages/types";

interface MessageSheetProps {
  message: ContactMessage | null;
  onOpenChange: (open: boolean) => void;
  /** Called after the status changed, with the updated message. */
  onChanged: (message: ContactMessage) => void;
  onDelete: (message: ContactMessage) => void;
}

function Row({ icon: Icon, label, children }: { icon: React.ElementType; label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-3">
      <Icon aria-hidden className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
      <div className="grid min-w-0 gap-0.5">
        <dt className="text-xs text-muted-foreground">{label}</dt>
        <dd className="min-w-0 text-sm font-medium break-words">{children}</dd>
      </div>
    </div>
  );
}

/** The full message in a side panel, with the sender's contacts and its status. */
export function MessageSheet({ message, onOpenChange, onChanged, onDelete }: MessageSheetProps) {
  const [saving, setSaving] = useState(false);
  const { t, formatDate } = useAdminI18n();
  const m = t.messages;
  const s = m.sheet;

  const changeStatus = async (status: MessageStatus) => {
    if (!message || status === message.status) return;
    setSaving(true);
    try {
      const updated = await messagesApi.setStatus(message.id, status);
      toast.success(s.statusUpdated, { description: `${updated.name} · ${m.statuses[status]}` });
      onChanged(updated);
    } catch {
      toast.error(s.statusFailed, { description: t.shell.toasts.tryAgain });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Sheet open={!!message} onOpenChange={onOpenChange}>
      <SheetContent className="sm:max-w-lg">
        {message && (
          <>
            <SheetHeader className="pr-12">
              <SheetTitle>{message.name}</SheetTitle>
              <SheetDescription>{formatDate(message.createdAt, "dateTime")}</SheetDescription>
            </SheetHeader>

            <SheetBody className="grid content-start gap-6">
              <div className="grid gap-2">
                <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">{s.status}</p>
                <div className="flex items-center gap-2">
                  <Select value={message.status} onValueChange={(value) => changeStatus(value as MessageStatus)} disabled={saving}>
                    <SelectTrigger aria-label={s.statusLabel} className="w-48">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {MESSAGE_STATUSES.map((status) => (
                        <SelectItem key={status} value={status}>
                          {m.statuses[status]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {saving && <Spinner />}
                </div>
              </div>

              <dl className="grid gap-4 rounded-xl border bg-muted/30 p-4">
                <Row icon={MailIcon} label={s.email}>
                  <a href={`mailto:${message.email}`} className="hover:text-primary hover:underline">
                    {message.email}
                  </a>
                </Row>
                <Row icon={PhoneIcon} label={s.phone}>
                  {message.phone ? (
                    <a href={toTelHref(message.phone)} className="hover:text-primary hover:underline">
                      {message.phone}
                    </a>
                  ) : (
                    <span className="font-normal text-muted-foreground">{s.notProvided}</span>
                  )}
                </Row>
                <Row icon={GlobeIcon} label={s.sentIn}>
                  {t.shell.languages[message.locale]}
                </Row>
              </dl>

              <div className="grid gap-2">
                <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">{s.message}</p>
                <p className="text-sm leading-relaxed break-words whitespace-pre-line">{message.message}</p>
              </div>
            </SheetBody>

            <SheetFooter className="flex-row flex-wrap gap-2">
              <Button asChild>
                <a href={`mailto:${message.email}`}>
                  <ReplyIcon />
                  {s.reply}
                </a>
              </Button>
              <Button variant="outline" className="text-destructive hover:text-destructive" onClick={() => onDelete(message)}>
                <Trash2Icon />
                {s.delete}
              </Button>
            </SheetFooter>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
