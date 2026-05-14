import * as Dialog from '@radix-ui/react-dialog'
import { motion, AnimatePresence } from 'framer-motion'
import { X } from 'lucide-react'
import { cn } from '../../lib/utils'

interface ModalProps {
  open: boolean
  onClose: () => void
  title?: string
  description?: string
  children: React.ReactNode
  className?: string
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'full'
}

const sizes = {
  sm:   'max-w-md',
  md:   'max-w-lg',
  lg:   'max-w-2xl',
  xl:   'max-w-4xl',
  full: 'max-w-6xl',
}

export function Modal({ open, onClose, title, description, children, className, size = 'md' }: ModalProps) {
  return (
    <Dialog.Root open={open} onOpenChange={(v) => !v && onClose()}>
      <AnimatePresence>
        {open && (
          <Dialog.Portal forceMount>
            <Dialog.Overlay asChild>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15 }}
                className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
              />
            </Dialog.Overlay>
            <Dialog.Content asChild>
              <motion.div
                initial={{ opacity: 0, scale: 0.97, x: '-50%', y: 'calc(-50% + 12px)' }}
                animate={{ opacity: 1, scale: 1,    x: '-50%', y: '-50%' }}
                exit={{ opacity: 0, scale: 0.97,    x: '-50%', y: 'calc(-50% + 12px)' }}
                transition={{ type: 'spring', stiffness: 350, damping: 28 }}
                className={cn(
                  'fixed left-1/2 top-1/2 z-50',
                  'w-[calc(100vw-2rem)]',
                  'bg-surface-850 border border-white/8 rounded-2xl shadow-2xl',
                  'max-h-[90vh] overflow-y-auto',
                  sizes[size],
                  className
                )}
              >
                {(title || description) && (
                  <div className="flex items-start justify-between p-6 border-b border-white/6">
                    <div>
                      {title && <Dialog.Title className="text-base font-semibold text-white">{title}</Dialog.Title>}
                      {description && <Dialog.Description className="text-sm text-slate-400 mt-1">{description}</Dialog.Description>}
                    </div>
                    <Dialog.Close asChild>
                      <button className="text-slate-500 hover:text-slate-300 transition-colors ml-4 mt-0.5">
                        <X className="w-4 h-4" />
                      </button>
                    </Dialog.Close>
                  </div>
                )}
                {children}
              </motion.div>
            </Dialog.Content>
          </Dialog.Portal>
        )}
      </AnimatePresence>
    </Dialog.Root>
  )
}
