import { cn } from "@/lib/utils";

export function Skeleton({ className, ...props }) {
  return (
    <div
      className={cn(
        "animate-pulse rounded-md bg-[#EAECEF] dark:bg-[#27272A]",
        className
      )}
      {...props}
    />
  );
}
