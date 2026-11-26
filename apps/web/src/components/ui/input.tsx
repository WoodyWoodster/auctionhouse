import * as React from "react"
import { cn } from "#/lib/utils"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "h-11 w-full min-w-0 rounded-md border border-control bg-background px-3 text-base text-foreground transition-colors file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-subtle hover:border-muted-foreground disabled:pointer-events-none disabled:cursor-not-allowed disabled:border-border-strong disabled:bg-muted disabled:text-subtle aria-invalid:border-destructive",
        className
      )}
      {...props}
    />
  )
}

export { Input }
