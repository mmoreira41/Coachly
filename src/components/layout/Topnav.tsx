import { createClient } from '@/lib/supabase/server'
import { UserMenu } from './UserMenu'
import Link from 'next/link'

export async function Topnav() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  let trainer: { full_name: string | null; avatar_url: string | null } | null = null
  if (user) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data } = await (supabase as any)
      .from('trainers')
      .select('full_name, avatar_url')
      .eq('id', user.id)
      .single()
    trainer = data
  }

  return (
    <header className="fixed top-0 left-0 right-0 z-50 h-16 bg-white border-b border-[var(--color-border)] flex items-center px-6">
      {/* Brand */}
      <Link
        href="/dashboard"
        className="font-display text-xl text-[var(--color-text-primary)] tracking-tight mr-auto"
      >
        Coachly
      </Link>

      {/* Nav links — visible on larger screens */}
      <nav className="hidden md:flex items-center gap-6 mr-8">
        {[
          { href: '/dashboard', label: 'Dashboard' },
          { href: '/alunos', label: 'Alunos' },
          { href: '/treinos', label: 'Treinos' },
          { href: '/financeiro', label: 'Financeiro' },
        ].map(({ href, label }) => (
          <Link
            key={href}
            href={href}
            className="text-sm text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] transition-colors duration-200"
          >
            {label}
          </Link>
        ))}
      </nav>

      {/* UserMenu */}
      {trainer && (
        <UserMenu
          name={trainer.full_name ?? 'Trainer'}
          avatarUrl={trainer.avatar_url ?? null}
        />
      )}
    </header>
  )
}
