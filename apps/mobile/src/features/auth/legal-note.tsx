import * as WebBrowser from 'expo-web-browser'
import { AppText } from '@/components/ui/app-text'
import { absoluteUrl } from '@/lib/config'

const LEGAL_PATH = { terms: '/terms', privacy: '/privacy' } as const
type LegalPath = (typeof LEGAL_PATH)[keyof typeof LEGAL_PATH]

function LegalLink({ path, children }: { path: LegalPath; children: string }) {
  return (
    <AppText
      variant="small"
      weight="medium"
      accessibilityRole="link"
      accessibilityHint="Opens in your browser"
      onPress={() => void WebBrowser.openBrowserAsync(absoluteUrl(path))}
      style={{ textDecorationLine: 'underline' }}
    >
      {children}
    </AppText>
  )
}

export function LegalNote() {
  return (
    <AppText variant="small" tone="muted">
      How your account and data are handled is set out in the{' '}
      <LegalLink path={LEGAL_PATH.terms}>terms of use</LegalLink> and the{' '}
      <LegalLink path={LEGAL_PATH.privacy}>privacy page</LegalLink>.
    </AppText>
  )
}
