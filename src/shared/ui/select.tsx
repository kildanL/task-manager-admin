import type { ComponentProps } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/shared/lib";

export function Select({ className, ...props }: ComponentProps<"select">) {
  return (
    <div className="relative min-w-0">
      <select
        {...props}
        data-slot="select"
        className={cn(
          "peer h-9 w-full appearance-none rounded-md border border-input bg-background ps-3 pe-9 text-sm outline-none",
          "focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 forced-colors:appearance-auto",
          className,
        )}
      />
      <ChevronDown
        aria-hidden="true"
        className="pointer-events-none absolute end-3 top-1/2 size-4 -translate-y-1/2 text-black dark:text-white peer-disabled:opacity-50 peer-[:open]:rotate-180 motion-safe:transition-transform forced-colors:hidden"
      />
    </div>
  );
}
