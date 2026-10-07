import { fontVariables } from "@/lib/fonts";
import { themeInitScript } from "@/lib/theme";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";

interface RootDocumentProps {
  /** BCP 47 language of the document — set per area so `<html lang>` is always correct. */
  lang: string;
  children: React.ReactNode;
}

/**
 * The `<html>` / `<body>` shell shared by every area of the app (public site,
 * auth, admin, 404). Each area renders it from its own layout so the document
 * language can follow the route.
 */
export function RootDocument({ lang, children }: RootDocumentProps) {
  return (
    // suppressHydrationWarning: the theme script sets classes/style on <html> before React hydrates.
    <html lang={lang} suppressHydrationWarning className={fontVariables}>
      {/* A real <head> is required here: this component is the document shell of the App Router. */}
      {/* eslint-disable-next-line @next/next/no-head-element */}
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-dvh font-sans">
        <TooltipProvider>
          {children}
          <Toaster />
        </TooltipProvider>
      </body>
    </html>
  );
}
