'use server'

import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { z } from 'zod'

// ─── Schemas Zod v4 ──────────────────────────────────────────────────────────

const loginSchema = z.object({
  email: z.string().email({ message: 'Email inválido' }),
  password: z.string().min(6, { message: 'Senha deve ter no mínimo 6 caracteres' }),
})

const signupSchema = z.object({
  email: z.string().email({ message: 'Email inválido' }),
  password: z.string().min(6, { message: 'Senha deve ter no mínimo 6 caracteres' }),
  name: z.string().min(2, { message: 'Nome deve ter no mínimo 2 caracteres' }),
})

const magicLinkSchema = z.object({
  email: z.string().email({ message: 'Email inválido' }),
})

// ─── ActionState type ─────────────────────────────────────────────────────────

export type ActionState = {
  error?: string
  success?: boolean
  /** Mensagem informativa (ex.: confirmação de email), sem ser erro */
  message?: string
}

// ─── Login (email + senha — trainer) ─────────────────────────────────────────

export async function loginAction(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  const parsed = loginSchema.safeParse({
    email: formData.get('email'),
    password: formData.get('password'),
  })

  if (!parsed.success) {
    return { error: parsed.error.issues[0].message }
  }

  const supabase = await createClient()
  const { error } = await supabase.auth.signInWithPassword(parsed.data)

  if (error) {
    const msg = error.message.toLowerCase()
    if (msg.includes('invalid login credentials') || msg.includes('invalid credentials')) {
      return { error: 'Email ou senha incorretos' }
    }
    if (
      msg.includes('email not confirmed') ||
      msg.includes('not confirmed') ||
      msg.includes('email_not_confirmed')
    ) {
      return {
        error:
          'Confirme o seu email antes de entrar. Verifique a caixa de entrada (e spam).',
      }
    }
    console.error('[login]', error.message, error)
    return { error: 'Erro ao fazer login. Tente novamente.' }
  }

  // Verificar se trainer já completou onboarding
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Erro de autenticação' }

  const { data: trainer } = await supabase
    .from('trainers')
    .select('full_name')
    .eq('id', user.id)
    .maybeSingle() as { data: { full_name: string } | null }

  if (!trainer?.full_name) {
    redirect('/onboarding')
  }

  redirect('/dashboard')
}

// ─── Signup (email + senha — trainer) ────────────────────────────────────────

export async function signupAction(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  const parsed = signupSchema.safeParse({
    email: formData.get('email'),
    password: formData.get('password'),
    name: formData.get('name'),
  })

  if (!parsed.success) {
    return { error: parsed.error.issues[0].message }
  }

  const supabase = await createClient()
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? ''
  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      data: { full_name: parsed.data.name },
      emailRedirectTo: appUrl ? `${appUrl}/callback` : undefined,
    },
  })

  if (error) {
    const authCode =
      typeof error === 'object' && error !== null && 'code' in error
        ? String((error as { code?: string }).code ?? '')
        : ''
    const authStatus =
      typeof error === 'object' && error !== null && 'status' in error
        ? Number((error as { status?: number }).status)
        : NaN
    const em = error.message.toLowerCase()

    if (
      authCode === 'over_email_send_rate_limit' ||
      authStatus === 429 ||
      em.includes('rate limit')
    ) {
      return {
        error:
          'Limite de envio de emails do Supabase atingido (confirmações de conta). Aguarde alguns minutos e tente de novo, ou faça login se a conta já existir. Em desenvolvimento: Supabase → Authentication → Providers → Email → desative "Confirm email" para evitar este limite.',
      }
    }
    if (
      em.includes('already') ||
      em.includes('registered') ||
      em.includes('exists') ||
      em.includes('user already')
    ) {
      return { error: 'Este email já está cadastrado' }
    }
    console.error('[signup]', error.message, error)
    return { error: 'Erro ao criar conta. Tente novamente.' }
  }

  // Com "Confirm email" ativo no Supabase não há sessão até o utilizador confirmar;
  // sem JWT o upsert em trainers falha no RLS — não redirecionar como autenticado.
  if (data.user && !data.session) {
    return {
      message:
        'Enviamos um link de confirmação para o seu email. Abra-o para ativar a conta; depois pode entrar com email e senha.',
      success: true,
    }
  }

  if (data.user && data.session) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error: upsertError } = await (supabase.from('trainers') as any).upsert({
      id: data.user.id,
      full_name: parsed.data.name,
      plan: 'free',
    })
    if (upsertError) {
      console.error('[signup] trainers upsert:', upsertError.message, upsertError)
      return {
        error:
          'Conta criada, mas falhou ao preparar o perfil. Tente entrar ou contacte suporte.',
      }
    }
  }

  redirect('/onboarding')
}

// ─── Magic Link (aluno) ───────────────────────────────────────────────────────

export async function magicLinkAction(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  const parsed = magicLinkSchema.safeParse({
    email: formData.get('email'),
  })

  if (!parsed.success) {
    return { error: parsed.error.issues[0].message }
  }

  const supabase = await createClient()
  const { error } = await supabase.auth.signInWithOtp({
    email: parsed.data.email,
    options: {
      emailRedirectTo: `${process.env.NEXT_PUBLIC_APP_URL ?? ''}/callback`,
    },
  })

  if (error) {
    return { error: 'Erro ao enviar link de acesso.' }
  }

  return { success: true }
}

// ─── Logout ───────────────────────────────────────────────────────────────────

export async function logoutAction(): Promise<void> {
  const supabase = await createClient()
  await supabase.auth.signOut()
  redirect('/login')
}
