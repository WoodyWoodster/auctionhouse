import { useRouter } from 'expo-router'
import { Stack } from 'expo-router/stack'
import { useState } from 'react'
import { KeyboardAvoidingView, ScrollView, View } from 'react-native'
import { Wordmark } from '@/components/brand/wordmark'
import { AppText } from '@/components/ui/app-text'
import { Button, BUTTON_SIZE, BUTTON_VARIANT } from '@/components/ui/button'
import { Notice } from '@/components/ui/notice'
import { TextField } from '@/components/ui/text-field'
import { authClient } from '@/lib/auth/auth-client'
import { APP_NAME } from '@/lib/brand'
import { HAIRLINE, LAYOUT, SPACE } from '@/theme/tokens'
import { useTheme } from '@/theme/use-theme'
import { type AuthIntent, SIGN_IN_COPY, SIGN_UP_COPY } from './auth-intent'
import {
  describeAuthFailure,
  NEW_PASSWORD_HINT,
  validateCurrentPassword,
  validateEmail,
  validateName,
  validateNewPassword,
} from './auth-messages'
import { LegalNote } from './legal-note'
import { PasswordField } from './password-field'

export const AUTH_MODE = { signIn: 'sign_in', signUp: 'sign_up' } as const
export type AuthMode = (typeof AUTH_MODE)[keyof typeof AUTH_MODE]

const IOS = 'ios'
const FORM_MAX_WIDTH = 400

const MODE = {
  [AUTH_MODE.signIn]: {
    copy: SIGN_IN_COPY,
    submit: 'Sign in',
    busy: 'Signing in',
    switchPrompt: `New to ${APP_NAME}?`,
    switchLabel: 'Create an account',
    switchTo: '/sign-up',
  },
  [AUTH_MODE.signUp]: {
    copy: SIGN_UP_COPY,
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

function HeaderWordmark() {
  return <Wordmark />
}

interface AuthScreenProps {
  mode: AuthMode
  intent: AuthIntent
}

export function AuthScreen({ mode, intent }: AuthScreenProps) {
  const theme = useTheme()
  const router = useRouter()
  const { copy, submit: submitLabel, busy, switchPrompt, switchLabel, switchTo } =
    MODE[mode]
  const { title, reason } = copy[intent]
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
      <Stack.Screen options={{ headerTitle: HeaderWordmark }} />
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          alignSelf: 'center',
          width: '100%',
          maxWidth: FORM_MAX_WIDTH,
          paddingHorizontal: LAYOUT.gutter,
          paddingVertical: SPACE.xl,
          gap: SPACE.xl,
        }}
      >
        <View style={{ gap: SPACE.sm }}>
          <AppText variant="titleLg">{title}</AppText>
          <AppText tone="muted">{reason}</AppText>
        </View>
        <View style={{ gap: SPACE.lg }}>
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
          <PasswordField
            label="Password"
            value={password}
            onChangeText={setPassword}
            error={errors.password}
            autoComplete={isSignUp ? 'new-password' : 'current-password'}
            textContentType={isSignUp ? 'newPassword' : 'password'}
            onSubmitEditing={() => void submit()}
            {...(isSignUp ? { hint: NEW_PASSWORD_HINT } : {})}
          />
          <Button
            label={submitLabel}
            busyLabel={busy}
            size={BUTTON_SIZE.lg}
            busy={isSubmitting}
            onPress={() => void submit()}
          />
          {isSignUp ? <LegalNote /> : null}
        </View>
        <View
          style={{
            flexDirection: 'row',
            flexWrap: 'wrap',
            alignItems: 'center',
            columnGap: SPACE.xs,
            paddingTop: SPACE.md,
            borderTopWidth: HAIRLINE,
            borderTopColor: theme.border,
          }}
        >
          <AppText variant="ui" tone="muted">
            {switchPrompt}
          </AppText>
          <Button
            label={switchLabel}
            variant={BUTTON_VARIANT.quiet}
            onPress={() => router.replace({ pathname: switchTo, params: { intent } })}
          />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}
