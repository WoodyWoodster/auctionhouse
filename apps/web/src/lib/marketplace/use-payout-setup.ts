import { describeOnboardingFailure, startOnboarding } from './selling'
import { useApiAction } from './use-api-action'

export function usePayoutSetup() {
  return useApiAction({
    request: startOnboarding,
    describeFailure: describeOnboardingFailure,
    onSuccess: (url) => window.location.assign(url),
    leavesPage: true,
  })
}
