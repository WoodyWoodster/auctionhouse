import { createFileRoute } from '@tanstack/react-router'
import { AuthPage } from '#/components/auth/AuthPage'
import { AuthSwitchLink } from '#/components/auth/AuthSwitchLink'
import { TextField } from '#/components/forms/TextField'
import { authClient } from '#/lib/auth/client'
import { validateAuthSearch } from '#/lib/auth/redirect'
import { useAuthForm } from '#/lib/auth/use-auth-form'
import {
  validateEmail,
  validateName,
  validateNewPassword,
} from '#/lib/auth/validation'
import { ROUTES, pageTitle } from '#/lib/site'

export const Route = createFileRoute('/sign-up')({
  validateSearch: validateAuthSearch,
  head: () => ({ meta: [{ title: pageTitle('Create account') }] }),
  component: SignUpPage,
})

function SignUpPage() {
  const { redirect } = Route.useSearch()
  const form = useAuthForm({
    redirectTo: redirect,
    initialValues: { name: '', email: '', password: '' },
    validators: {
      name: validateName,
      email: validateEmail,
      password: validateNewPassword,
    },
    submit: ({ name, email, password }) =>
      authClient.signUp.email({
        name: name.trim(),
        email: email.trim(),
        password,
      }),
  })

  return (
    <AuthPage
      title="Create your account"
      reason="One account to buy from every seller on Krimsy in a single cart, and to sell your own things."
      submitLabel="Create account"
      submittingLabel="Creating account…"
      isSubmitting={form.isSubmitting}
      formError={form.formError}
      onSubmit={form.handleSubmit}
      footer={
        <>
          Already have an account?{' '}
          <AuthSwitchLink to={ROUTES.signIn} returnTo={redirect}>Sign in</AuthSwitchLink>
        </>
      }
    >
      <TextField
        label="Name"
        name="name"
        type="text"
        autoComplete="name"
        value={form.values.name}
        onChange={(value) => form.setValue('name', value)}
        disabled={form.isSubmitting}
        error={form.errors.name}
      />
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
        autoComplete="new-password"
        value={form.values.password}
        onChange={(value) => form.setValue('password', value)}
        disabled={form.isSubmitting}
        error={form.errors.password}
        hint="At least 8 characters."
      />
    </AuthPage>
  )
}
