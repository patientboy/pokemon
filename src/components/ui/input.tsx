import * as React from "react";
import { cn } from "@/lib/utils";

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn("bg-card min-h-12 w-full rounded-xl border-2 border-input px-4 text-lg placeholder:text-muted-foreground focus-visible:border-ring", className)}
      {...props}
    />
  );
}

export { Input };
