import { cva } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A1A1A]/20 disabled:pointer-events-none disabled:opacity-50 cursor-pointer",
  {
    variants: {
      variant: {
        default:
          "bg-[#1A1A1A] text-white hover:bg-[#303030] shadow-xs dark:bg-white dark:text-[#1A1A1A] dark:hover:bg-[#E4E4E7]",
        primary: "bg-[#008060] text-white hover:bg-[#006E52] shadow-xs",
        secondary:
          "bg-[#F1F2F4] text-[#1A1A1A] hover:bg-[#E4E5E7] border border-transparent dark:bg-[#27272A] dark:text-[#F4F4F5] dark:hover:bg-[#323236]",
        outline:
          "border border-[#E1E3E5] bg-white text-[#1A1A1A] hover:bg-[#F6F6F7] shadow-2xs dark:border-[#38383C] dark:bg-[#1B1B1E] dark:text-[#F4F4F5] dark:hover:bg-[#27272A]",
        ghost:
          "text-[#4B5563] hover:bg-[#F1F2F4] hover:text-[#1A1A1A] dark:text-[#A1A1AA] dark:hover:bg-[#27272A] dark:hover:text-white",
        destructive: "bg-[#D72C0D] text-white hover:bg-[#BC2200] shadow-xs",
      },
      size: {
        default: "h-9 px-3.5 py-2",
        sm: "h-8 px-2.5 text-xs rounded-md",
        lg: "h-10 px-5 text-sm",
        icon: "h-9 w-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export function Button({ className, variant, size, ...props }) {
  return (
    <button
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}
