"use client";

import { useMemo } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";

import { unwrap } from "@/lib/action-result";
import { contentLocales, type Locale } from "@/i18n/config";
import { useAdminI18n } from "@/components/admin/AdminI18nProvider";
import { languageLabel } from "@/components/admin/language-label";
import { FormSection } from "@/components/shared/FormSection";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { saveSiteContacts } from "@/features/settings/actions";
import type { SiteContacts } from "@/features/settings/data";
import { createContactsSchema, type ContactsFormValues } from "@/features/settings/schemas-contacts";

const ADDRESS_FIELD: Record<Locale, "addressTk" | "addressRu" | "addressEn"> = { tk: "addressTk", ru: "addressRu", en: "addressEn" };

const toValues = (contacts: SiteContacts): ContactsFormValues => ({
  email: contacts.email,
  phone: contacts.phone,
  factoryPhone: contacts.factoryPhone,
  addressTk: contacts.address.tk,
  addressRu: contacts.address.ru,
  addressEn: contacts.address.en,
});

/** The company contacts the site shows (footer, Contacts page, search results), editable by administrators. */
export function ContactsForm({ contacts }: { contacts: SiteContacts }) {
  const { t, fmt } = useAdminI18n();
  const s = t.settings;
  const schema = useMemo(() => createContactsSchema(s.contactsValidation), [s.contactsValidation]);
  const form = useForm<ContactsFormValues>({
    resolver: zodResolver(schema),
    defaultValues: toValues(contacts),
    // Fields are checked when Save is clicked, not while typing.
    mode: "onSubmit",
    reValidateMode: "onSubmit",
  });
  const { isSubmitting, isDirty } = form.formState;

  const onSubmit = async (values: ContactsFormValues) => {
    try {
      const saved = await unwrap(saveSiteContacts(values));
      form.reset(toValues(saved));
      toast.success(s.contactsSaved, { description: s.contactsSavedText });
    } catch (error) {
      toast.error(s.contactsFailed, { description: error instanceof Error && error.message ? error.message : t.shell.toasts.tryAgain });
    }
  };

  const text = (name: "email" | "phone" | "factoryPhone", label: string, type: "email" | "tel") => (
    <FormField
      control={form.control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel>{label}</FormLabel>
          <FormControl>
            <Input type={type} autoComplete="off" {...field} />
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  );

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
        <FormSection
          title={s.contactsTitle}
          description={s.contactsText}
          footer={
            <Button type="submit" disabled={isSubmitting || !isDirty}>
              {isSubmitting && <Spinner />}
              {s.contactsSave}
            </Button>
          }
        >
          <div className="grid gap-5 sm:grid-cols-2">
            {text("email", s.email, "email")}
            {text("phone", s.phone, "tel")}
            {text("factoryPhone", s.factoryPhone, "tel")}
            <div aria-hidden className="hidden sm:block" />
            {contentLocales.map((language) => (
              <FormField
                key={language}
                control={form.control}
                name={ADDRESS_FIELD[language]}
                render={({ field }) => (
                  <FormItem className="sm:col-span-2">
                    <FormLabel>{fmt(s.address, { language: languageLabel(t.shell, language) })}</FormLabel>
                    <FormControl>
                      <Input lang={language} autoComplete="off" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            ))}
          </div>
        </FormSection>
      </form>
    </Form>
  );
}
