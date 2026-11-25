import type { ReactNode } from 'react'
import { ProgressSteps } from '#/components/marketplace/ProgressSteps'
import { CARD_CLASS } from '#/lib/layout'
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
    <section
      className={cn(
        CARD_CLASS,
        'mx-auto flex w-full max-w-2xl flex-col gap-6 p-6 sm:p-8',
      )}
    >
      <ProgressSteps label="Steps to your first sale" steps={setup.steps} />
      <div className="flex flex-col items-start gap-4 border-t pt-6">
        <h1 className="font-display text-3xl font-bold tracking-tight">
          Payout setup
        </h1>
        {children}
      </div>
    </section>
  )
}
