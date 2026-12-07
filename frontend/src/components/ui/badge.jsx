import { cva } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium transition-colors",
  {
    variants: {
      variant: {
        default:
          "bg-[#F1F2F4] text-[#303030] dark:bg-[#27272A] dark:text-[#E4E4E7]",
        success:
          "bg-[#E3F5EC] text-[#006E52] dark:bg-[#052E24] dark:text-[#36D399]",
        warning:
          "bg-[#FFF5D6] text-[#8A5A00] dark:bg-[#332400] dark:text-[#FBBF24]",
        info: "bg-[#E8F2FF] text-[#005BD3] dark:bg-[#0C2447] dark:text-[#60A5FA]",
        purple:
          "bg-[#F3EEFF] text-[#5B21B6] dark:bg-[#261447] dark:text-[#C4B5FD]",
        danger:
          "bg-[#FEECEB] text-[#B42318] dark:bg-[#3B1212] dark:text-[#FCA5A5]",
        outline:
          "border border-[#E1E3E5] text-[#4B5563] bg-white dark:border-[#38383C] dark:bg-[#1B1B1E] dark:text-[#D4D4D8]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export function Badge({ className, variant, ...props }) {
  return (
    <span className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}
