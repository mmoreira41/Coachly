import { OnboardingWizard } from '@/components/onboarding/OnboardingWizard'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

export default async function OnboardingPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const { data: trainer } = await supabase
    .from('trainers')
    .select('full_name, bio, whatsapp, avatar_url')
    .eq('id', user.id)
    .maybeSingle()

  return (
    <div className="min-h-screen bg-[var(--color-bg)] flex items-center justify-center px-4 py-16">
      <div className="w-full max-w-lg">
        <div className="text-center mb-10">
          <h1 className="font-display text-4xl font-normal text-[var(--color-text-primary)] tracking-tight">
            Coachly
          </h1>
          <p className="text-[var(--color-text-muted)] text-sm mt-2">
            Vamos configurar sua conta em 3 passos rápidos
          </p>
        </div>
        <OnboardingWizard initialData={trainer} />
      </div>
    </div>
  )
}
