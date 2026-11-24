"use client";

import { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { BriefcaseIcon, DownloadIcon, GlobeIcon, MailIcon, PaperclipIcon, PhoneIcon, Trash2Icon } from "lucide-react";

import { toTelHref } from "@/lib/format";
import { useAdminI18n } from "@/components/admin/AdminI18nProvider";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetBody, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Spinner } from "@/components/ui/spinner";
import { applicationsApi } from "@/features/careers/api";
import { applicationStatusOptions } from "@/features/careers/constants";
import type { ApplicationStatus, VacancyApplication } from "@/features/careers/types";
import { formatFileSize } from "@/features/careers/utils";

interface ApplicationSheetProps {
  application: VacancyApplication | null;
  onOpenChange: (open: boolean) => void;
  /** Called after the status changed, with the updated application. */
  onChanged: (application: VacancyApplication) => void;
  onDelete: (application: VacancyApplication) => void;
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

/** Full application in a side panel: contact details, cover letter, CV and the hiring status. */
export function ApplicationSheet({ application, onOpenChange, onChanged, onDelete }: ApplicationSheetProps) {
  const [saving, setSaving] = useState(false);
  const { t, formatDate } = useAdminI18n();
  const s = t.careers.sheet;

  const changeStatus = async (status: ApplicationStatus) => {
    if (!application || status === application.status) return;
    setSaving(true);
    try {
      const updated = await applicationsApi.setStatus(application.id, status);
      toast.success(s.statusUpdated, { description: `${updated.name} · ${t.careers.statuses[status]}` });
      onChanged(updated);
    } catch {
      toast.error(s.statusFailed, { description: t.shell.toasts.tryAgain });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Sheet open={!!application} onOpenChange={onOpenChange}>
      <SheetContent className="sm:max-w-lg">
        {application && (
          <>
            <SheetHeader className="pr-12">
              <SheetTitle>{application.name}</SheetTitle>
              <SheetDescription>
                {application.vacancyTitle ?? t.careers.general} · {formatDate(application.createdAt, "dateTime")}
              </SheetDescription>
            </SheetHeader>

            <SheetBody className="grid content-start gap-6">
              <div className="grid gap-2">
                <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">{s.status}</p>
                <div className="flex items-center gap-2">
                  <Select value={application.status} onValueChange={(value) => changeStatus(value as ApplicationStatus)} disabled={saving}>
                    <SelectTrigger aria-label={s.statusLabel} className="w-48">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {applicationStatusOptions(t.careers).map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {saving && <Spinner />}
                </div>
              </div>

              <dl className="grid gap-4 rounded-xl border bg-muted/30 p-4">
                <Row icon={PhoneIcon} label={s.phone}>
                  <a href={toTelHref(application.phone)} className="hover:text-primary hover:underline">
                    {application.phone}
                  </a>
                </Row>
                <Row icon={MailIcon} label={s.email}>
                  {application.email ? (
                    <a href={`mailto:${application.email}`} className="hover:text-primary hover:underline">
                      {application.email}
                    </a>
                  ) : (
                    <span className="font-normal text-muted-foreground">{s.notProvided}</span>
                  )}
                </Row>
                <Row icon={BriefcaseIcon} label={s.vacancy}>
                  {application.vacancySlug ? (
                    <Link href={`/admin/vacancies/${encodeURIComponent(application.vacancySlug)}/edit`} className="hover:text-primary hover:underline">
                      {application.vacancyTitle}
                    </Link>
                  ) : (
                    (application.vacancyTitle ?? t.careers.general)
                  )}
                </Row>
                <Row icon={GlobeIcon} label={s.appliedIn}>
                  {t.shell.languages[application.locale]}
                </Row>
              </dl>

              <div className="grid gap-2">
                <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">{s.coverLetter}</p>
                {application.message ? (
                  <p className="text-sm leading-relaxed whitespace-pre-line">{application.message}</p>
                ) : (
                  <p className="text-sm text-muted-foreground">{s.noCoverLetter}</p>
                )}
              </div>

              <div className="grid gap-2">
                <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">{s.cv}</p>
                {application.cv ? (
                  <div className="flex items-center gap-3 rounded-xl border p-3">
                    <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
                      <PaperclipIcon aria-hidden className="size-4" />
                    </span>
                    <div className="grid min-w-0 flex-1 leading-tight">
                      <span className="truncate text-sm font-medium">{application.cv.name}</span>
                      <span className="text-xs text-muted-foreground">{formatFileSize(application.cv.size)}</span>
                    </div>
                    <Button asChild variant="outline" size="sm">
                      <a href={application.cv.url} download={application.cv.name}>
                        <DownloadIcon />
                        {s.download}
                      </a>
                    </Button>
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">{s.noCv}</p>
                )}
              </div>
            </SheetBody>

            <SheetFooter>
              <Button variant="outline" className="text-destructive hover:text-destructive" onClick={() => onDelete(application)}>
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
