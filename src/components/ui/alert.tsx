import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const alertVariants = cva("relative flex w-full gap-3 rounded-xl border-2 p-4 text-base [&>svg]:mt-0.5 [&>svg]:size-6 [&>svg]:shrink-0", {
  variants: {
    variant: {
      default: "border-border bg-card",
      info: "border-primary/40 bg-info-soft",
      success: "border-success/50 bg-success-soft",
      warning: "border-yellow bg-accent",
      destructive: "border-destructive/50 bg-danger-soft",
    },
  },
  defaultVariants: { variant: "default" },
});

function Alert({ className, variant, ...props }: React.ComponentProps<"div"> & VariantProps<typeof alertVariants>) {
  return <div data-slot="alert" className={cn(alertVariants({ variant }), className)} {...props} />;
}

export { Alert };
