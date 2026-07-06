import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex min-h-5 w-fit shrink-0 items-center justify-center rounded-full border px-2 py-0.5 text-xs font-medium",
  {
    variants: {
      variant: {
        default: "border-[#118f7a]/20 bg-[#e8f4ef] text-[#0d6d61]",
        warning: "border-[#f3c24d]/45 bg-[#fff4cf] text-[#8a6500]",
        danger: "border-[#f43f5e]/25 bg-[#fff1f4] text-[#be123c]",
        info: "border-[#3b82f6]/20 bg-[#eff6ff] text-[#1d4ed8]",
        neutral: "border-[#dedbd0] bg-[#f0eee6] text-[#66736d]",
        dark: "border-[#0b0f0d] bg-[#0b0f0d] text-white",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

function Badge({
  className,
  variant,
  ...props
}: React.ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return (
    <span
      data-slot="badge"
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    />
  );
}

export { Badge, badgeVariants };
