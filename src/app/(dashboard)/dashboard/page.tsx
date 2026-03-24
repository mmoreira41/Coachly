import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

async function getDashboardStats(trainerId: string) {
  const supabase = await createClient()

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const sb = supabase as any
  const [studentsResult, activeResult] = await Promise.all([
    sb
      .from('students')
      .select('id', { count: 'exact', head: true })
      .eq('trainer_id', trainerId),
    sb
      .from('students')
      .select('id', { count: 'exact', head: true })
      .eq('trainer_id', trainerId)
      .eq('status', 'active'),
  ])

  return {
    total: studentsResult.count ?? 0,
    active: activeResult.count ?? 0,
  }
}

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: trainer } = await (supabase as any)
    .from('trainers')
    .select('full_name, plan')
    .eq('id', user.id)
    .single() as { data: { full_name: string | null; plan: string } | null }

  if (!trainer?.full_name) redirect('/onboarding')

  const stats = await getDashboardStats(user.id)

  const firstName = trainer.full_name.split(' ')[0]
  const hour = new Date().getHours()
  const greeting =
    hour < 12 ? 'Bom dia' : hour < 18 ? 'Boa tarde' : 'Boa noite'

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <h1 className="font-display text-3xl text-[var(--color-text-primary)] tracking-tight">
          {greeting}, {firstName}
        </h1>
        <p className="text-[var(--color-text-muted)] mt-1 text-sm">
          Aqui está um resumo da sua operação hoje
        </p>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        <StatCard
          label="Total de alunos"
          value={stats.total}
          description="na sua carteira"
        />
        <StatCard
          label="Alunos ativos"
          value={stats.active}
          description="com plano vigente"
        />
        <StatCard
          label="Taxa de retenção"
          value={stats.total > 0 ? `${Math.round((stats.active / stats.total) * 100)}%` : '—'}
          description="dos alunos estão ativos"
        />
      </div>

      {/* Empty state for new trainers */}
      {stats.total === 0 && (
        <div className="bg-white border border-[var(--color-border)] rounded-xl p-10 text-center">
          <div className="text-4xl mb-4">🏋️</div>
          <h2 className="text-lg font-semibold text-[var(--color-text-primary)] mb-2">
            Sua jornada começa aqui
          </h2>
          <p className="text-sm text-[var(--color-text-muted)] mb-6 max-w-sm mx-auto">
            Adicione seu primeiro aluno para começar a acompanhar a evolução e organizar os treinos.
          </p>
          <a
            href="/alunos/novo"
            className="inline-flex items-center gap-2 bg-[var(--color-surface-dark)] text-[var(--color-text-inverted)] rounded-lg px-5 py-2.5 text-sm font-medium hover:bg-[var(--color-accent)] transition-colors duration-200"
          >
            Adicionar primeiro aluno
          </a>
        </div>
      )}
    </div>
  )
}

function StatCard({
  label,
  value,
  description,
}: {
  label: string
  value: number | string
  description: string
}) {
  return (
    <div className="bg-white border border-[var(--color-border)] rounded-xl p-6">
      <p className="text-xs font-medium text-[var(--color-text-muted)] uppercase tracking-wider mb-3">
        {label}
      </p>
      <p className="font-display text-4xl text-[var(--color-text-primary)] tracking-tight">
        {value}
      </p>
      <p className="text-xs text-[var(--color-text-muted)] mt-1">{description}</p>
    </div>
  )
}
