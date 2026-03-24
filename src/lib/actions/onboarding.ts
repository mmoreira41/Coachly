'use server'

import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { z } from 'zod'

const step1Schema = z.object({
  full_name: z.string().min(2, 'Nome deve ter no mínimo 2 caracteres'),
  bio: z.string().max(280, 'Bio deve ter no máximo 280 caracteres').optional(),
  phone: z.string().optional(),
})

const step3Schema = z.object({
  plan_name: z.string().min(1, 'Nome do plano é obrigatório'),
  plan_price: z.string().regex(/^\d+([,\.]\d{1,2})?$/, 'Valor inválido'),
  plan_duration_days: z.enum(['30', '15', '7']),
})

export type OnboardingStep1State = { error?: string }
export type OnboardingStep3State = { error?: string }

export async function onboardingStep1Action(
  _prev: OnboardingStep1State,
  formData: FormData
): Promise<OnboardingStep1State> {
  const parsed = step1Schema.safeParse({
    full_name: formData.get('full_name'),
    bio: formData.get('bio'),
    phone: formData.get('phone'),
  })

  if (!parsed.success) {
    return { error: parsed.error.issues[0].message }
  }

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Sessão expirada. Faça login novamente.' }

  // Upsert: após registo com confirmação de email a linha pode ainda não existir.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase as any).from('trainers').upsert(
    {
      id: user.id,
      full_name: parsed.data.full_name,
      bio: parsed.data.bio ?? null,
      whatsapp: parsed.data.phone ?? null,
      plan: 'free',
    },
    { onConflict: 'id' }
  )

  if (error) return { error: 'Erro ao salvar. Tente novamente.' }

  return {}
}

export async function onboardingStep2Action(
  _prev: { error?: string },
  formData: FormData
): Promise<{ error?: string }> {
  const avatarUrl = formData.get('avatar_url') as string | null

  if (avatarUrl) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { error: 'Sessão expirada' }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (supabase as any)
      .from('trainers')
      .update({ avatar_url: avatarUrl })
      .eq('id', user.id)
  }

  return {}
}

export async function onboardingStep3Action(
  _prev: OnboardingStep3State,
  formData: FormData
): Promise<OnboardingStep3State> {
  const parsed = step3Schema.safeParse({
    plan_name: formData.get('plan_name'),
    plan_price: formData.get('plan_price'),
    plan_duration_days: formData.get('plan_duration_days'),
  })

  if (!parsed.success) {
    return { error: parsed.error.issues[0].message }
  }

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Sessão expirada' }

  const price = parseFloat(parsed.data.plan_price.replace(',', '.'))

  // plans table may not exist yet in M02 — log and continue
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase as any).from('plans').insert({
    trainer_id: user.id,
    name: parsed.data.plan_name,
    price,
    duration_days: parseInt(parsed.data.plan_duration_days),
    is_active: true,
  })

  if (error) {
    console.error('Plans insert error (ignorar se tabela ainda não existe):', error)
  }

  redirect('/dashboard')
}
