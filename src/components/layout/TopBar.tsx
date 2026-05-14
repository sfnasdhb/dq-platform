import { Bell, Search, Menu } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { useState } from 'react'
import { useAlertStore } from '../../stores/alertStore'
import { cn, formatRelativeTime, severityColor } from '../../lib/utils'
import * as Popover from '@radix-ui/react-popover'

interface TopBarProps {
  onMenuToggle?: () => void
  title?: string
  subtitle?: string
}

function AlertPanel() {
  const { alerts, unreadCount, markAllRead, markRead } = useAlertStore()

  return (
    <div className="w-80">
      <div className="flex items-center justify-between px-4 py-3 border-b border-white/6">
        <span className="text-sm font-semibold text-white">Alerts</span>
        {unreadCount > 0 && (
          <button
            onClick={markAllRead}
            className="text-xs text-brand-400 hover:text-brand-300 transition-colors"
          >
            Mark all read
          </button>
        )}
      </div>
      <div className="max-h-80 overflow-y-auto divide-y divide-white/5">
        {alerts.length === 0 ? (
          <div className="py-8 text-center text-sm text-slate-500">No alerts</div>
        ) : (
          alerts.map((alert) => (
            <button
              key={alert.id}
              onClick={() => markRead(alert.id)}
              className={cn(
                'w-full text-left px-4 py-3 hover:bg-white/3 transition-colors',
                !alert.read && 'bg-brand-500/4'
              )}
            >
              <div className="flex items-start gap-2">
                {!alert.read && (
                  <div className="w-1.5 h-1.5 rounded-full bg-brand-400 mt-1.5 flex-shrink-0" />
                )}
                <div className={cn('flex-1', alert.read && 'pl-3.5')}>
                  <p className="text-xs font-medium text-white leading-tight">{alert.message}</p>
                  {alert.dataset_name && (
                    <p className="text-2xs text-slate-500 mt-0.5">{alert.dataset_name}</p>
                  )}
                  <div className="flex items-center gap-2 mt-1">
                    <span className={cn('text-2xs px-1.5 py-0.5 rounded border', severityColor(alert.severity))}>
                      {alert.severity}
                    </span>
                    <span className="text-2xs text-slate-600">{formatRelativeTime(alert.ts)}</span>
                  </div>
                </div>
              </div>
            </button>
          ))
        )}
      </div>
    </div>
  )
}

export function TopBar({ onMenuToggle, title, subtitle }: TopBarProps) {
  const { unreadCount } = useAlertStore()
  const [searchFocused, setSearchFocused] = useState(false)

  return (
    <header className="h-14 border-b border-white/6 bg-surface-900/80 backdrop-blur-sm flex items-center px-4 gap-3 sticky top-0 z-40">
      <button
        onClick={onMenuToggle}
        className="text-slate-500 hover:text-slate-300 transition-colors lg:hidden"
      >
        <Menu className="w-5 h-5" />
      </button>

      {/* Title area */}
      <div className="flex-1 min-w-0">
        {title && (
          <div>
            <h1 className="text-sm font-semibold text-white truncate">{title}</h1>
            {subtitle && <p className="text-2xs text-slate-500">{subtitle}</p>}
          </div>
        )}
      </div>

      {/* Search */}
      <div className="relative hidden md:block">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500" />
        <input
          type="text"
          placeholder="Search datasets, runs…"
          onFocus={() => setSearchFocused(true)}
          onBlur={() => setSearchFocused(false)}
          className={cn(
            'pl-9 pr-3 py-1.5 rounded-lg text-xs bg-white/5 border transition-all duration-200',
            'text-slate-300 placeholder:text-slate-600 outline-none',
            searchFocused
              ? 'border-brand-500/50 bg-white/8 w-52'
              : 'border-white/8 w-40'
          )}
        />
      </div>

      {/* Alerts bell */}
      <Popover.Root>
        <Popover.Trigger asChild>
          <button className="relative p-2 rounded-lg hover:bg-white/6 text-slate-500 hover:text-slate-300 transition-colors">
            <Bell className="w-4 h-4" />
            <AnimatePresence>
              {unreadCount > 0 && (
                <motion.span
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  exit={{ scale: 0 }}
                  className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-health-critical text-white text-2xs flex items-center justify-center font-bold"
                >
                  {unreadCount > 99 ? '99+' : unreadCount}
                </motion.span>
              )}
            </AnimatePresence>
          </button>
        </Popover.Trigger>
        <Popover.Portal>
          <Popover.Content
            sideOffset={8}
            align="end"
            className="z-50 bg-surface-850 border border-white/10 rounded-2xl shadow-2xl overflow-hidden animate-slide-up"
          >
            <AlertPanel />
          </Popover.Content>
        </Popover.Portal>
      </Popover.Root>
    </header>
  )
}
