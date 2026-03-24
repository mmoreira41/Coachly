import { LoginForm } from '@/components/auth/LoginForm'
import Link from 'next/link'

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-[var(--color-bg)] flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        {/* Logo / Brand */}
        <div className="text-center mb-10">
          <h1 className="font-display text-4xl font-normal text-[var(--color-text-primary)] tracking-tight">
            Coachly
          </h1>
          <p className="text-[var(--color-text-muted)] text-sm mt-2">
            Sua operação de coaching em um lugar só
          </p>
        </div>

        {/* Card */}
        <div className="bg-white border border-[var(--color-border)] rounded-xl p-8">
          <h2 className="text-[var(--color-text-primary)] font-semibold text-lg mb-6">
            Entrar na sua conta
          </h2>
          <LoginForm />
        </div>

        {/* Footer link */}
        <p className="text-center text-sm text-[var(--color-text-muted)] mt-6">
          Novo no Coachly?{' '}
          <Link
            href="/signup"
            className="text-[var(--color-text-primary)] font-medium hover:text-[var(--color-accent)] transition-colors duration-200 underline-offset-4 hover:underline"
          >
            Criar conta grátis
          </Link>
        </p>
      </div>
    </div>
  )
}
