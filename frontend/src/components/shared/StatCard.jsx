import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export function StatCard({ label, value, icon: Icon, loading, to, hint }) {
  const content = (
    <Card
      className={cn(
        "transition-all",
        to &&
          "group cursor-pointer hover:border-[#C9CCCF] hover:shadow-sm dark:hover:border-[#3F3F46]"
      )}
    >
      <CardContent className="flex items-center justify-between p-5">
        <div className="min-w-0">
          <div className="flex items-center gap-1 text-xs font-medium text-[#616161] dark:text-[#A1A1AA]">
            <span className="truncate">{label}</span>
            {to && (
              <ArrowUpRight className="h-3 w-3 opacity-0 transition-opacity group-hover:opacity-100" />
            )}
          </div>
          {loading ? (
            <Skeleton className="mt-2 h-7 w-12" />
          ) : (
            <p className="mt-1 text-2xl font-bold tracking-tight text-[#1A1A1A] dark:text-white tabular-nums">
              {value}
            </p>
          )}
          {hint && (
            <p className="mt-1 text-[11px] text-[#8C9196] dark:text-[#71717A]">
              {hint}
            </p>
          )}
        </div>
        {Icon && (
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#E1E3E5] bg-[#F6F6F7] text-[#1A1A1A] dark:border-[#38383C] dark:bg-[#27272A] dark:text-[#F4F4F5]">
            <Icon className="h-4 w-4" />
          </div>
        )}
      </CardContent>
    </Card>
  );

  if (to) {
    return (
      <Link to={to} className="block focus:outline-none">
        {content}
      </Link>
    );
  }

  return content;
}
