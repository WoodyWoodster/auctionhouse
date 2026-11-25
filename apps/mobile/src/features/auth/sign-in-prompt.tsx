import { useRouter } from 'expo-router'
import { Button, BUTTON_VARIANT } from '@/components/ui/button'
import { EmptyState } from '@/components/ui/screen-state'

interface SignInPromptProps {
  title: string
  message: string
}

export function SignInPrompt({ title, message }: SignInPromptProps) {
  const router = useRouter()
  return (
    <EmptyState
      title={title}
      message={message}
      action={
        <>
          <Button label="Sign in" onPress={() => router.push('/sign-in')} />
          <Button
            label="Create an account"
            variant={BUTTON_VARIANT.outline}
            onPress={() => router.push('/sign-up')}
          />
        </>
      }
    />
  )
}
