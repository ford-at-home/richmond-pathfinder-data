import type { ReactNode } from "react";

import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

/**
 * An explanation that opens when its label is clicked.
 *
 * A caveat that applies to every row of a list is true once and tiring six
 * times. The label stays in the row, the explanation sits behind it, and the
 * page reads at the length of its facts.
 */
export function InfoNote({ label, children }: { label: string; children: ReactNode }) {
  return (
    <Popover>
      <PopoverTrigger className="info-note">{label}</PopoverTrigger>
      <PopoverContent
        align="start"
        className="w-[min(22rem,calc(100vw-2rem))] rounded-none border-foreground bg-background p-4 text-sm leading-relaxed text-foreground shadow-none"
      >
        {children}
      </PopoverContent>
    </Popover>
  );
}
