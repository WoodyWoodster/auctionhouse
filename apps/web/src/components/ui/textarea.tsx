import * as React from "react"
import { cn } from "#/lib/utils"

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "flex field-sizing-content min-h-24 w-full rounded-md border border-control bg-background px-3 py-2.5 text-base text-foreground transition-colors placeholder:text-subtle hover:border-muted-foreground disabled:cursor-not-allowed disabled:border-border-strong disabled:bg-muted disabled:text-subtle aria-invalid:border-destructive",
        className
      )}
      {...props}
    />
  )
}

export { Textarea }
