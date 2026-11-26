import type { ReactNode } from 'react'
import { ProgressSteps } from '#/components/marketplace/ProgressSteps'
import { NARROW_CONTAINER_CLASS, PANEL_CLASS } from '#/lib/layout'
import type { SellerProgress } from '#/lib/marketplace/seller-loader'
import { describeSellerSetup } from '#/lib/marketplace/seller-setup'
import { cn } from '#/lib/utils'

interface PayoutSetupPanelProps {
  progress: SellerProgress
  children: ReactNode
}

export function PayoutSetupPanel({ progress, children }: PayoutSetupPanelProps) {
  const setup = describeSellerSetup(progress.seller, progress.listings)

  return (
    <div className={cn(NARROW_CONTAINER_CLASS, 'py-6 sm:py-10')}>
      <section className={cn(PANEL_CLASS, 'flex flex-col gap-6 p-4 sm:p-6')}>
        <ProgressSteps label="Steps to your first sale" steps={setup.steps} />
        <div className="flex flex-col items-start gap-4 border-t pt-6">
          <h1 className="type-title-lg">Payout setup</h1>
          {children}
        </div>
      </section>
    </div>
  )
}
