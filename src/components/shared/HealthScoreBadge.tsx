import { cn, healthBgColor } from '../../lib/utils'

interface HealthScoreBadgeProps {
  score: number
  size?: 'sm' | 'md' | 'lg'
  showLabel?: boolean
}

export function HealthScoreBadge({ score, size = 'md', showLabel = false }: HealthScoreBadgeProps) {
  const colorClass = healthBgColor(score)
  const sizes = { sm: 'text-xs px-2 py-0.5', md: 'text-sm px-2.5 py-1', lg: 'text-base px-3 py-1.5' }

  return (
    <span className={cn(
      'inline-flex items-center gap-1.5 rounded-full font-mono font-semibold border',
      colorClass, sizes[size]
    )}>
      {score.toFixed(1)}
      {showLabel && <span className="font-sans font-normal opacity-70">HS</span>}
    </span>
  )
}

interface HealthBarProps {
  score: number
  className?: string
}

export function HealthBar({ score, className }: HealthBarProps) {
  const color = score >= 90 ? 'bg-health-good' : score >= 70 ? 'bg-health-warning' : 'bg-health-critical'
  return (
    <div className={cn('h-1.5 bg-white/6 rounded-full overflow-hidden', className)}>
      <div
        className={cn('h-full rounded-full transition-all duration-700', color)}
        style={{ width: `${Math.min(score, 100)}%` }}
      />
    </div>
  )
}
