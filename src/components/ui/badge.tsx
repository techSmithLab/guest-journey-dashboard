import * as React from "react"
import { cn } from "@/lib/utils"

interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'secondary' | 'destructive' | 'outline'
}

const Badge = React.forwardRef<HTMLDivElement, BadgeProps>(
  ({ className, variant = 'default', ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          'inline-flex items-center px-2 py-1 rounded-full text-xs font-medium',
          variant === 'destructive' ? 'bg-red-100 text-red-800' :
          variant === 'secondary' ? 'bg-gray-100 text-gray-800' :
          variant === 'outline' ? 'border border-gray-300 text-gray-700' :
          'bg-blue-100 text-blue-800',
          className
        )}
        {...props}
      />
    )
  }
)
Badge.displayName = "Badge"

export { Badge }