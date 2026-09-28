import { cn } from "@/lib/utils";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

interface FormSectionProps {
  title: string;
  description?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  className?: string;
  contentClassName?: string;
}

/** Card-based group of related form fields with a heading. */
export function FormSection({ title, description, children, footer, className, contentClassName }: FormSectionProps) {
  return (
    <Card className={className}>
      <CardHeader className="border-b">
        <CardTitle>{title}</CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
      </CardHeader>
      <CardContent className={cn("grid gap-5", contentClassName)}>{children}</CardContent>
      {footer && <div className="flex justify-end gap-2 border-t bg-muted/30 px-5 py-3 sm:px-6">{footer}</div>}
    </Card>
  );
}
