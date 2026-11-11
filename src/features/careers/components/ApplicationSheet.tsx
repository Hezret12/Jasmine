"use client";

import { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { BriefcaseIcon, DownloadIcon, GlobeIcon, MailIcon, PaperclipIcon, PhoneIcon, Trash2Icon } from "lucide-react";

import { formatDate, toTelHref } from "@/lib/format";
import { localeConfig } from "@/i18n/config";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetBody, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Spinner } from "@/components/ui/spinner";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { applicationsApi } from "@/features/careers/api";
import { GENERAL_APPLICATION_LABEL } from "@/features/careers/components/applicationColumns";
import { APPLICATION_STATUS_OPTIONS } from "@/features/careers/constants";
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

  const changeStatus = async (status: ApplicationStatus) => {
    if (!application || status === application.status) return;
    setSaving(true);
    try {
      const updated = await applicationsApi.setStatus(application.id, status);
      toast.success("Status updated", {
        description: `${updated.name} · ${APPLICATION_STATUS_OPTIONS.find((option) => option.value === status)?.label}`,
      });
      onChanged(updated);
    } catch {
      toast.error("Couldn't update the status", { description: "Please try again." });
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
                {application.vacancyTitle ?? GENERAL_APPLICATION_LABEL} · {formatDate(application.createdAt, "dateTime")}
              </SheetDescription>
            </SheetHeader>

            <SheetBody className="grid content-start gap-6">
              <div className="grid gap-2">
                <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">Status</p>
                <div className="flex items-center gap-2">
                  <Select value={application.status} onValueChange={(value) => changeStatus(value as ApplicationStatus)} disabled={saving}>
                    <SelectTrigger aria-label="Application status" className="w-48">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {APPLICATION_STATUS_OPTIONS.map((option) => (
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
                <Row icon={PhoneIcon} label="Phone">
                  <a href={toTelHref(application.phone)} className="hover:text-primary hover:underline">
                    {application.phone}
                  </a>
                </Row>
                <Row icon={MailIcon} label="Email">
                  {application.email ? (
                    <a href={`mailto:${application.email}`} className="hover:text-primary hover:underline">
                      {application.email}
                    </a>
                  ) : (
                    <span className="font-normal text-muted-foreground">Not provided</span>
                  )}
                </Row>
                <Row icon={BriefcaseIcon} label="Vacancy">
                  {application.vacancySlug ? (
                    <Link href={`/admin/vacancies/${application.vacancySlug}/edit`} className="hover:text-primary hover:underline">
                      {application.vacancyTitle}
                    </Link>
                  ) : (
                    (application.vacancyTitle ?? GENERAL_APPLICATION_LABEL)
                  )}
                </Row>
                <Row icon={GlobeIcon} label="Applied in">
                  {localeConfig[application.locale].name}
                </Row>
              </dl>

              <div className="grid gap-2">
                <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">Cover letter</p>
                {application.message ? (
                  <p className="text-sm leading-relaxed whitespace-pre-line">{application.message}</p>
                ) : (
                  <p className="text-sm text-muted-foreground">The candidate didn&apos;t write a cover letter.</p>
                )}
              </div>

              <div className="grid gap-2">
                <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">CV</p>
                {application.cv ? (
                  <div className="flex items-center gap-3 rounded-xl border p-3">
                    <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
                      <PaperclipIcon aria-hidden className="size-4" />
                    </span>
                    <div className="grid min-w-0 flex-1 leading-tight">
                      <span className="truncate text-sm font-medium">{application.cv.name}</span>
                      <span className="text-xs text-muted-foreground">{formatFileSize(application.cv.size)}</span>
                    </div>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        {/* A span keeps the tooltip working on the disabled button. */}
                        <span tabIndex={0}>
                          <Button variant="outline" size="sm" disabled>
                            <DownloadIcon />
                            Download
                          </Button>
                        </span>
                      </TooltipTrigger>
                      <TooltipContent>Available once file storage is connected</TooltipContent>
                    </Tooltip>
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">No CV attached.</p>
                )}
              </div>
            </SheetBody>

            <SheetFooter>
              <Button variant="outline" className="text-destructive hover:text-destructive" onClick={() => onDelete(application)}>
                <Trash2Icon />
                Delete application
              </Button>
            </SheetFooter>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
