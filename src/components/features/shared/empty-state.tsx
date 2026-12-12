import type { LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

type EmptyStateProps = {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: React.ReactNode;
};

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
}: EmptyStateProps) {
  return (
    <Card className="border-dashed border-slate-800 bg-slate-900/40 shadow-none">
      <CardContent className="flex flex-col items-center justify-center px-6 py-10 text-center">
        <div className="mb-3.5 flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-800/90 text-slate-300">
          <Icon className="h-5 w-5" />
        </div>
        <h3 className="text-base font-semibold tracking-tight text-slate-100">
          {title}
        </h3>
        <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-slate-400">
          {description}
        </p>
        {action && <div className="mt-5">{action}</div>}
      </CardContent>
    </Card>
  );
}
