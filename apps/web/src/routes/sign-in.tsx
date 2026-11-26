import { createFileRoute } from '@tanstack/react-router'
import { AUTH_FIELD_TYPE, AuthField } from '#/components/auth/AuthField'
import { AuthPage } from '#/components/auth/AuthPage'
import { AuthSwitchLink } from '#/components/auth/AuthSwitchLink'
import { SIGN_IN_COPY, authIntent } from '#/components/auth/auth-intent'
import { authClient } from '#/lib/auth/client'
import { validateAuthSearch } from '#/lib/auth/redirect'
import { useAuthForm } from '#/lib/auth/use-auth-form'
import {
  validateCurrentPassword,
  validateEmail,
} from '#/lib/auth/validation'
import { ROUTES, SITE, pageTitle } from '#/lib/site'

export const Route = createFileRoute('/sign-in')({
  validateSearch: validateAuthSearch,
  head: ({ match }) => ({
    meta: [
      {
        title: pageTitle(
          SIGN_IN_COPY[authIntent(match.search.redirect)].title,
        ),
      },
    ],
  }),
  component: SignInPage,
})

function SignInPage() {
  const { redirect } = Route.useSearch()
  const form = useAuthForm({
    redirectTo: redirect,
    initialValues: { email: '', password: '' },
    validators: { email: validateEmail, password: validateCurrentPassword },
    submit: ({ email, password }) =>
      authClient.signIn.email({ email: email.trim(), password }),
  })

  return (
    <AuthPage
      copy={SIGN_IN_COPY[authIntent(redirect)]}
      submitLabel="Sign in"
      submittingLabel="Signing in…"
      isSubmitting={form.isSubmitting}
      formError={form.formError}
      onSubmit={form.handleSubmit}
      switchPrompt={`New to ${SITE.name}?`}
      switchLink={
        <AuthSwitchLink to={ROUTES.signUp} returnTo={redirect}>
          Create an account
        </AuthSwitchLink>
      }
    >
      <AuthField
        label="Email address"
        name="email"
        type={AUTH_FIELD_TYPE.email}
        autoComplete="email"
        value={form.values.email}
        onChange={(value) => form.setValue('email', value)}
        disabled={form.isSubmitting}
        error={form.errors.email}
      />
      <AuthField
        label="Password"
        name="password"
        type={AUTH_FIELD_TYPE.password}
        autoComplete="current-password"
        value={form.values.password}
        onChange={(value) => form.setValue('password', value)}
        disabled={form.isSubmitting}
        error={form.errors.password}
      />
    </AuthPage>
  )
}
