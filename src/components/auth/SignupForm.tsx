'use client'

import { useActionState } from 'react'
import { useFormStatus } from 'react-dom'
import { signupAction, type ActionState } from '@/lib/actions/auth'

function SubmitButton() {
  const { pending } = useFormStatus()
  return (
    <button
      type="submit"
      disabled={pending}
      className="w-full bg-[var(--color-surface-dark)] text-[var(--color-text-inverted)] rounded-lg px-5 py-3 text-sm font-medium hover:bg-[var(--color-accent)] transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
    >
      {pending ? 'Criando conta...' : 'Criar conta grátis'}
    </button>
  )
}

export function SignupForm() {
  const [state, action] = useActionState<ActionState, FormData>(signupAction, {})

  return (
    <form action={action} className="space-y-4">
      {state.error && (
        <div className="bg-[var(--color-danger)]/10 text-[var(--color-danger)] text-sm rounded-lg px-4 py-3">
          {state.error}
        </div>
      )}
      {state.message && !state.error && (
        <div className="bg-[var(--color-accent)]/10 text-[var(--color-text-primary)] text-sm rounded-lg px-4 py-3 border border-[var(--color-accent)]/20">
          {state.message}
        </div>
      )}

      <div className="space-y-1.5">
        <label
          htmlFor="name"
          className="block text-sm font-medium text-[var(--color-text-primary)]"
        >
          Seu nome
        </label>
        <input
          id="name"
          name="name"
          type="text"
          autoComplete="name"
          required
          placeholder="João Silva"
          className="w-full bg-white border border-[var(--color-border)] rounded-lg px-4 py-2.5 text-sm text-[var(--color-text-body)] placeholder:text-[var(--color-text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]/25 focus:border-[var(--color-accent)] transition-all duration-200"
        />
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="email"
          className="block text-sm font-medium text-[var(--color-text-primary)]"
        >
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          placeholder="seu@email.com"
          className="w-full bg-white border border-[var(--color-border)] rounded-lg px-4 py-2.5 text-sm text-[var(--color-text-body)] placeholder:text-[var(--color-text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]/25 focus:border-[var(--color-accent)] transition-all duration-200"
        />
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="password"
          className="block text-sm font-medium text-[var(--color-text-primary)]"
        >
          Senha
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="new-password"
          required
          placeholder="Mínimo 6 caracteres"
          className="w-full bg-white border border-[var(--color-border)] rounded-lg px-4 py-2.5 text-sm text-[var(--color-text-body)] placeholder:text-[var(--color-text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]/25 focus:border-[var(--color-accent)] transition-all duration-200"
        />
      </div>

      <SubmitButton />

      <p className="text-xs text-[var(--color-text-muted)] text-center">
        Ao criar conta você concorda com os{' '}
        <span className="underline cursor-pointer hover:text-[var(--color-text-primary)] transition-colors">
          Termos de Uso
        </span>
      </p>
    </form>
  )
}
