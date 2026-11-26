import { useRouter } from 'expo-router'
import { Button, BUTTON_SIZE, BUTTON_VARIANT } from '@/components/ui/button'
import type { IconName } from '@/components/ui/icon'
import { EmptyState } from '@/components/ui/screen-state'
import { AUTH_INTENT, type AuthIntent } from './auth-intent'

interface SignInPromptProps {
  title: string
  message: string
  icon?: IconName
  intent?: AuthIntent
}

export function SignInPrompt({
  title,
  message,
  icon = 'person',
  intent = AUTH_INTENT.general,
}: SignInPromptProps) {
  const router = useRouter()
  return (
    <EmptyState
      icon={icon}
      title={title}
      message={message}
      action={
        <>
          <Button
            label="Sign in"
            size={BUTTON_SIZE.lg}
            onPress={() => router.push({ pathname: '/sign-in', params: { intent } })}
          />
          <Button
            label="Create an account"
            size={BUTTON_SIZE.lg}
            variant={BUTTON_VARIANT.outline}
            onPress={() => router.push({ pathname: '/sign-up', params: { intent } })}
          />
        </>
      }
    />
  )
}
