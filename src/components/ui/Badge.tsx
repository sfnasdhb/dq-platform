import { cn } from '../../lib/utils'

interface BadgeProps {
  children: React.ReactNode
  className?: string
  dot?: boolean
  dotClass?: string
}

export function Badge({ children, className, dot, dotClass }: BadgeProps) {
  return (
    <span className={cn(
      'inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium border',
      className
    )}>
      {dot && <span className={cn('w-1.5 h-1.5 rounded-full', dotClass)} />}
      {children}
    </span>
  )
}
