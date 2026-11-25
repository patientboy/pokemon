import * as React from "react";
import { Slot } from "radix-ui";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl font-bold transition-[transform,background-color,box-shadow] disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-5 active:translate-y-px focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ring",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground shadow-[0_3px_0_0_rgba(23,38,74,0.45)] hover:brightness-110",
        secondary: "bg-secondary text-secondary-foreground border-2 border-navy shadow-[0_3px_0_0_rgba(23,38,74,0.45)] hover:brightness-105",
        destructive: "bg-destructive text-destructive-foreground shadow-[0_3px_0_0_rgba(23,38,74,0.45)] hover:brightness-110",
        outline: "border-2 border-outline bg-card text-card-foreground hover:bg-muted",
        ghost: "hover:bg-muted text-foreground",
        link: "text-primary underline-offset-4 underline hover:no-underline dark:text-yellow",
      },
      size: {
        default: "min-h-12 px-5 py-2 text-lg",
        sm: "min-h-12 px-4 text-base",
        lg: "min-h-14 px-7 text-xl",
        icon: "size-12",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);

function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: React.ComponentProps<"button"> & VariantProps<typeof buttonVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "button";
  return <Comp data-slot="button" className={cn(buttonVariants({ variant, size, className }))} {...props} />;
}

export { Button, buttonVariants };
