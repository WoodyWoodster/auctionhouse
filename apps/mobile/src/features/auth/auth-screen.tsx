import { useRouter } from 'expo-router'
import { useState } from 'react'
import { KeyboardAvoidingView, ScrollView, View } from 'react-native'
import { Wordmark } from '@/components/brand/wordmark'
import { AppText } from '@/components/ui/app-text'
import { Button, BUTTON_SIZE, BUTTON_VARIANT } from '@/components/ui/button'
import { Icon } from '@/components/ui/icon'
import { Notice } from '@/components/ui/notice'
import { TextField } from '@/components/ui/text-field'
import { authClient } from '@/lib/auth/auth-client'
import { APP_NAME } from '@/lib/brand'
import { ICON_SIZE, SPACE } from '@/theme/tokens'
import { useTheme } from '@/theme/use-theme'
import {
  describeAuthFailure,
  validateCurrentPassword,
  validateEmail,
  validateName,
  validateNewPassword,
} from './auth-messages'

export const AUTH_MODE = { signIn: 'sign_in', signUp: 'sign_up' } as const
export type AuthMode = (typeof AUTH_MODE)[keyof typeof AUTH_MODE]

const IOS = 'ios'
const PAYMENT_NOTE = 'When you buy, you pay once on a page hosted by Stripe.'

const COPY = {
  [AUTH_MODE.signIn]: {
    intro: 'Sign in to buy, message sellers and follow your orders.',
    submit: 'Sign in',
    busy: 'Signing in',
    switchPrompt: `New to ${APP_NAME}?`,
    switchLabel: 'Create an account',
    switchTo: '/sign-up',
  },
  [AUTH_MODE.signUp]: {
    intro: `One account for buying from every seller on ${APP_NAME}.`,
    submit: 'Create account',
    busy: 'Creating account',
    switchPrompt: 'Already have an account?',
    switchLabel: 'Sign in',
    switchTo: '/sign-in',
  },
} as const

interface FieldErrors {
  name: string | null
  email: string | null
  password: string | null
}

const NO_ERRORS: FieldErrors = { name: null, email: null, password: null }

export function AuthScreen({ mode }: { mode: AuthMode }) {
  const theme = useTheme()
  const router = useRouter()
  const copy = COPY[mode]
  const isSignUp = mode === AUTH_MODE.signUp
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState(NO_ERRORS)
  const [failure, setFailure] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  function leave() {
    if (router.canGoBack()) {
      router.back()
    } else {
      router.replace('/')
    }
  }

  async function submit() {
    const found: FieldErrors = {
      name: isSignUp ? validateName(name) : null,
      email: validateEmail(email),
      password: isSignUp
        ? validateNewPassword(password)
        : validateCurrentPassword(password),
    }
    setErrors(found)
    if (Object.values(found).some((problem) => problem !== null)) {
      return
    }
    setIsSubmitting(true)
    setFailure(null)
    const credentials = { email: email.trim(), password }
    const { error } = isSignUp
      ? await authClient.signUp.email({ ...credentials, name: name.trim() })
      : await authClient.signIn.email(credentials)
    setIsSubmitting(false)
    if (error === null) {
      leave()
    } else {
      setFailure(describeAuthFailure(error))
    }
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: theme.background }}
      {...(process.env.EXPO_OS === IOS ? { behavior: 'padding' as const } : {})}
    >
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ padding: SPACE.lg, gap: SPACE.lg }}
      >
        <View style={{ alignItems: 'center', gap: SPACE.sm, paddingTop: SPACE.sm }}>
          <Wordmark size="large" />
          <AppText tone="muted" centered>
            {copy.intro}
          </AppText>
        </View>
        <Notice message={failure} />
        {isSignUp ? (
          <TextField
            label="Name"
            value={name}
            onChangeText={setName}
            error={errors.name}
            autoComplete="name"
            textContentType="name"
            autoCapitalize="words"
          />
        ) : null}
        <TextField
          label="Email address"
          value={email}
          onChangeText={setEmail}
          error={errors.email}
          autoComplete="email"
          textContentType="emailAddress"
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
        />
        <TextField
          label="Password"
          value={password}
          onChangeText={setPassword}
          error={errors.password}
          secureTextEntry
          autoComplete={isSignUp ? 'new-password' : 'current-password'}
          textContentType={isSignUp ? 'newPassword' : 'password'}
          autoCapitalize="none"
          autoCorrect={false}
          onSubmitEditing={() => void submit()}
          {...(isSignUp ? { hint: 'At least 8 characters.' } : {})}
        />
        <Button
          label={copy.submit}
          busyLabel={copy.busy}
          size={BUTTON_SIZE.lg}
          busy={isSubmitting}
          onPress={() => void submit()}
        />
        <View
          style={{
            flexDirection: 'row',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'center',
            columnGap: SPACE.xs,
          }}
        >
          <AppText tone="muted">{copy.switchPrompt}</AppText>
          <Button
            label={copy.switchLabel}
            variant={BUTTON_VARIANT.plain}
            onPress={() => router.replace(copy.switchTo)}
          />
        </View>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: SPACE.sm,
          }}
        >
          <Icon name="lock" color={theme.mutedForeground} size={ICON_SIZE.sm} />
          <AppText variant="small" tone="muted" style={{ flexShrink: 1 }}>
            {PAYMENT_NOTE}
          </AppText>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}
