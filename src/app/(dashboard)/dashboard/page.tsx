import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

export default async function DashboardPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  return (
    <div className="min-h-screen bg-bg p-8">
      <h1 className="text-2xl font-bold text-text-primary">Dashboard</h1>
      <p className="text-text-muted mt-2">Implementado no M02</p>
    </div>
  )
}
