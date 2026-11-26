import { Link, createFileRoute } from '@tanstack/react-router'
import { AUTH_FIELD_TYPE, AuthField } from '#/components/auth/AuthField'
import { AuthPage } from '#/components/auth/AuthPage'
import { AuthSwitchLink } from '#/components/auth/AuthSwitchLink'
import { SIGN_UP_COPY, authIntent } from '#/components/auth/auth-intent'
import { authClient } from '#/lib/auth/client'
import { validateAuthSearch } from '#/lib/auth/redirect'
import { useAuthForm } from '#/lib/auth/use-auth-form'
import {
  validateEmail,
  validateName,
  validateNewPassword,
} from '#/lib/auth/validation'
import { TEXT_LINK_CLASS } from '#/lib/layout'
import { ROUTES, pageTitle } from '#/lib/site'

export const Route = createFileRoute('/sign-up')({
  validateSearch: validateAuthSearch,
  head: ({ match }) => ({
    meta: [
      {
        title: pageTitle(
          SIGN_UP_COPY[authIntent(match.search.redirect)].title,
        ),
      },
    ],
  }),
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
      copy={SIGN_UP_COPY[authIntent(redirect)]}
      submitLabel="Create account"
      submittingLabel="Creating account…"
      isSubmitting={form.isSubmitting}
      formError={form.formError}
      onSubmit={form.handleSubmit}
      note={
        <>
          How your account and data are handled is set out in the{' '}
          <Link to={ROUTES.terms} className={TEXT_LINK_CLASS}>
            terms of use
          </Link>{' '}
          and the{' '}
          <Link to={ROUTES.privacy} className={TEXT_LINK_CLASS}>
            privacy page
          </Link>
          .
        </>
      }
      switchPrompt="Already have an account?"
      switchLink={
        <AuthSwitchLink to={ROUTES.signIn} returnTo={redirect}>
          Sign in
        </AuthSwitchLink>
      }
    >
      <AuthField
        label="Name"
        name="name"
        type={AUTH_FIELD_TYPE.text}
        autoComplete="name"
        value={form.values.name}
        onChange={(value) => form.setValue('name', value)}
        disabled={form.isSubmitting}
        error={form.errors.name}
      />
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
