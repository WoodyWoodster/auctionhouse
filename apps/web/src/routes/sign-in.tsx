import { createFileRoute } from '@tanstack/react-router'
import { AuthPage } from '#/components/auth/AuthPage'
import { AuthSwitchLink } from '#/components/auth/AuthSwitchLink'
import { TextField } from '#/components/auth/TextField'
import { authClient } from '#/lib/auth/client'
import { useAuthForm } from '#/lib/auth/use-auth-form'
import {
  validateCurrentPassword,
  validateEmail,
} from '#/lib/auth/validation'
import { ROUTES, pageTitle } from '#/lib/site'

export const Route = createFileRoute('/sign-in')({
  head: () => ({ meta: [{ title: pageTitle('Sign in') }] }),
  component: SignInPage,
})

function SignInPage() {
  const form = useAuthForm({
    initialValues: { email: '', password: '' },
    validators: { email: validateEmail, password: validateCurrentPassword },
    submit: ({ email, password }) =>
      authClient.signIn.email({ email: email.trim(), password }),
  })

  return (
    <AuthPage
      title="Sign in"
      submitLabel="Sign in"
      submittingLabel="Signing in…"
      isSubmitting={form.isSubmitting}
      formError={form.formError}
      onSubmit={form.handleSubmit}
      footer={
        <>
          New here?{' '}
          <AuthSwitchLink to={ROUTES.signUp}>Create account</AuthSwitchLink>
        </>
      }
    >
      <TextField
        label="Email address"
        name="email"
        type="email"
        autoComplete="email"
        value={form.values.email}
        onChange={(value) => form.setValue('email', value)}
        disabled={form.isSubmitting}
        error={form.errors.email}
      />
      <TextField
        label="Password"
        name="password"
        type="password"
        autoComplete="current-password"
        value={form.values.password}
        onChange={(value) => form.setValue('password', value)}
        disabled={form.isSubmitting}
        error={form.errors.password}
      />
    </AuthPage>
  )
}
