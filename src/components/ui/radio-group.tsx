"use client";

import * as React from "react";
import { RadioGroup as RadioGroupPrimitive } from "radix-ui";
import { cn } from "@/lib/utils";

function RadioGroup({ className, ...props }: React.ComponentProps<typeof RadioGroupPrimitive.Root>) {
  return <RadioGroupPrimitive.Root data-slot="radio-group" className={cn("grid gap-3", className)} {...props} />;
}

/** A large, card-like radio option. */
function RadioCard({ className, children, ...props }: React.ComponentProps<typeof RadioGroupPrimitive.Item>) {
  return (
    <RadioGroupPrimitive.Item
      className={cn(
        "flex min-h-12 items-center gap-3 rounded-xl border-2 border-border bg-card px-4 py-3 text-left text-lg font-bold data-[state=checked]:border-primary data-[state=checked]:bg-info-soft",
        className,
      )}
      {...props}
    >
      <span aria-hidden className="flex size-6 shrink-0 items-center justify-center rounded-full border-2 border-outline">
        <RadioGroupPrimitive.Indicator className="size-3 rounded-full bg-primary dark:bg-yellow" />
      </span>
      {children}
    </RadioGroupPrimitive.Item>
  );
}

export { RadioGroup, RadioCard };
