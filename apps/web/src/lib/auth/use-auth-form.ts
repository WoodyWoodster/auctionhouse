import { useRouter } from '@tanstack/react-router'
import { type FieldValidator, useForm } from '#/lib/forms/use-form'
import { claimGuestCart } from '#/lib/marketplace/guest-cart-merge'
import { ROUTES } from '#/lib/site'
import {
  AUTH_MESSAGE,
  type AuthFailure,
  describeAuthFailure,
} from './errors'
import { safeReturnPath } from './redirect'

type Values<Field extends string> = Record<Field, string>

interface AuthFormOptions<Field extends string> {
  initialValues: Values<Field>
  validators: Record<Field, FieldValidator>
  submit: (values: Values<Field>) => Promise<{ error: AuthFailure | null }>
  redirectTo: string | undefined
}

export function useAuthForm<Field extends string>({
  initialValues,
  validators,
  submit,
  redirectTo,
}: AuthFormOptions<Field>) {
  const router = useRouter()

  async function send(values: Values<Field>): Promise<string | null> {
    try {
      const { error } = await submit(values)
      return error === null ? null : describeAuthFailure(error)
    } catch {
      return AUTH_MESSAGE.network
    }
  }

  async function leave() {
    await claimGuestCart()
    await router.invalidate()
    const returnPath = safeReturnPath(redirectTo)
    await (returnPath === null
      ? router.navigate({ to: ROUTES.home })
      : router.navigate({ href: returnPath }))
  }

  return useForm({ initialValues, validators, submit: send, onSuccess: leave })
}
