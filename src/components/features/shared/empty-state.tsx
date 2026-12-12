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
    <Card className="border-dashed border-slate-300 bg-white/80 shadow-none">
      <CardContent className="flex flex-col items-center justify-center px-6 py-9 text-center">
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-700">
          <Icon className="h-5 w-5" />
        </div>
        <h3 className="text-[15px] font-bold tracking-tight text-slate-950">
          {title}
        </h3>
        <p className="mt-1.5 max-w-xs text-xs leading-relaxed text-slate-500">
          {description}
        </p>
        {action && <div className="mt-4">{action}</div>}
      </CardContent>
    </Card>
  );
}
