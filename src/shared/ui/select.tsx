import type { ComponentProps } from "react";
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
      <span
        aria-hidden="true"
        className="pointer-events-none absolute end-3 top-1/2 size-2 -translate-y-1/2 rotate-45 border-e border-b border-black dark:border-white peer-disabled:opacity-50 peer-[:open]:rotate-[225deg] motion-safe:transition-transform forced-colors:hidden"
      />
    </div>
  );
}
