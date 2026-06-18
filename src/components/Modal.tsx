import type { ReactNode } from 'react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from './ui/dotted-dialog'

export function Modal({
  open,
  title,
  onClose,
  children,
}: {
  open: boolean
  title: string
  onClose: () => void
  children: ReactNode
}) {
  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent className="sm:max-w-2xl bg-surface border-border-base p-0 gap-0 overflow-hidden shadow-2xl shadow-black">
        <div className="px-6 py-4 border-b border-border-dim bg-surface-hover/50 pr-12">
          <DialogHeader>
            <p className="text-[10px] text-left font-mono text-text-tertiary uppercase tracking-widest mb-1">System Override</p>
            <DialogTitle className="text-xl font-medium tracking-tight text-text-primary text-left">
              {title}
            </DialogTitle>
            <DialogDescription className="sr-only">
              Configuration interface for {title}
            </DialogDescription>
          </DialogHeader>
        </div>
        <div className="px-6 py-6 pb-8 bg-surface">
          {children}
        </div>
      </DialogContent>
    </Dialog>
  )
}
