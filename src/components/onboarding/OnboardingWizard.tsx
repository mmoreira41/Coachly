'use client'

import { useState, useActionState, useEffect, useRef } from 'react'
import { useFormStatus } from 'react-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  onboardingStep1Action,
  onboardingStep2Action,
  onboardingStep3Action,
} from '@/lib/actions/onboarding'

// ─── Types ───────────────────────────────────────────────────────────────────

interface InitialData {
  full_name?: string | null
  bio?: string | null
  whatsapp?: string | null
  avatar_url?: string | null
}

interface OnboardingWizardProps {
  initialData: InitialData | null
}

// ─── Animation variants ───────────────────────────────────────────────────────

const EASE: [number, number, number, number] = [0.4, 0, 0.2, 1]

const stepVariants = {
  initial: (direction: number) => ({
    opacity: 0,
    x: direction > 0 ? 40 : -40,
  }),
  animate: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.25, ease: EASE },
  },
  exit: (direction: number) => ({
    opacity: 0,
    x: direction > 0 ? -40 : 40,
    transition: { duration: 0.2, ease: EASE },
  }),
}

// ─── Submit Button ────────────────────────────────────────────────────────────

function SubmitButton({ label }: { label: string }) {
  const { pending } = useFormStatus()
  return (
    <button
      type="submit"
      disabled={pending}
      className="w-full bg-[var(--color-surface-dark)] text-[var(--color-text-inverted)] rounded-lg px-5 py-3 text-sm font-medium hover:bg-[var(--color-accent)] transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
    >
      {pending ? 'Salvando...' : label}
    </button>
  )
}

// ─── Step 1 — Profile ─────────────────────────────────────────────────────────

function Step1({
  initialData,
  onSuccess,
}: {
  initialData: InitialData | null
  onSuccess: () => void
}) {
  const [state, action, isPending] = useActionState(onboardingStep1Action, {} as { error?: string })
  const prevPendingRef = useRef(false)

  useEffect(() => {
    // Advance when a submission just finished without error
    if (prevPendingRef.current && !isPending && !state.error) {
      onSuccess()
    }
    prevPendingRef.current = isPending
  }, [isPending, state.error, onSuccess])

  return (
    <form action={action} className="space-y-5">
      {state.error && (
        <div className="bg-[var(--color-danger)]/10 text-[var(--color-danger)] text-sm rounded-lg px-4 py-3">
          {state.error}
        </div>
      )}

      <div className="space-y-1.5">
        <label className="block text-sm font-medium text-[var(--color-text-primary)]">
          Seu nome completo <span className="text-[var(--color-danger)]">*</span>
        </label>
        <input
          name="full_name"
          type="text"
          required
          defaultValue={initialData?.full_name ?? ''}
          placeholder="João Silva"
          className="w-full bg-white border border-[var(--color-border)] rounded-lg px-4 py-2.5 text-sm text-[var(--color-text-body)] placeholder:text-[var(--color-text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]/25 focus:border-[var(--color-accent)] transition-all duration-200"
        />
      </div>

      <div className="space-y-1.5">
        <label className="block text-sm font-medium text-[var(--color-text-primary)]">
          Bio{' '}
          <span className="text-[var(--color-text-muted)] font-normal">
            (aparece no seu perfil público)
          </span>
        </label>
        <textarea
          name="bio"
          defaultValue={initialData?.bio ?? ''}
          placeholder="Personal trainer especializado em hipertrofia e emagrecimento..."
          maxLength={280}
          rows={3}
          className="w-full bg-white border border-[var(--color-border)] rounded-lg px-4 py-2.5 text-sm text-[var(--color-text-body)] placeholder:text-[var(--color-text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]/25 focus:border-[var(--color-accent)] transition-all duration-200 resize-none"
        />
      </div>

      <div className="space-y-1.5">
        <label className="block text-sm font-medium text-[var(--color-text-primary)]">
          WhatsApp{' '}
          <span className="text-[var(--color-text-muted)] font-normal">(com DDD)</span>
        </label>
        <input
          name="phone"
          type="tel"
          defaultValue={initialData?.whatsapp ?? ''}
          placeholder="(31) 99999-9999"
          className="w-full bg-white border border-[var(--color-border)] rounded-lg px-4 py-2.5 text-sm text-[var(--color-text-body)] placeholder:text-[var(--color-text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]/25 focus:border-[var(--color-accent)] transition-all duration-200"
        />
      </div>

      <SubmitButton label="Continuar →" />
    </form>
  )
}

// ─── Step 2 — Photo ───────────────────────────────────────────────────────────

function Step2({
  initialData,
  onSuccess,
  onSkip,
}: {
  initialData: InitialData | null
  onSuccess: () => void
  onSkip: () => void
}) {
  const [state, action, isPending] = useActionState(onboardingStep2Action, {} as { error?: string })
  const [preview, setPreview] = useState<string>(initialData?.avatar_url ?? '')
  const prevPendingRef = useRef(false)

  useEffect(() => {
    if (prevPendingRef.current && !isPending && !state.error) {
      onSuccess()
    }
    prevPendingRef.current = isPending
  }, [isPending, state.error, onSuccess])

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const objectUrl = URL.createObjectURL(file)
    setPreview(objectUrl)

    const fd = new FormData()
    fd.append('file', file)

    try {
      const res = await fetch('/api/upload-avatar', { method: 'POST', body: fd })
      const { url } = await res.json()
      if (url) setPreview(url)
    } catch {
      // keep local preview on failure
    }
  }

  return (
    <form action={action} className="space-y-6">
      {state.error && (
        <div className="bg-[var(--color-danger)]/10 text-[var(--color-danger)] text-sm rounded-lg px-4 py-3">
          {state.error}
        </div>
      )}

      <div className="flex flex-col items-center gap-4">
        <div className="w-24 h-24 rounded-full overflow-hidden bg-[var(--color-surface-muted)] border-2 border-[var(--color-border)] flex items-center justify-center">
          {preview ? (
            <img src={preview} alt="Avatar" className="w-full h-full object-cover" />
          ) : (
            <span className="text-3xl text-[var(--color-text-muted)]">👤</span>
          )}
        </div>

        <label className="cursor-pointer bg-white border border-[var(--color-border)] hover:border-[var(--color-accent)]/50 rounded-lg px-4 py-2 text-sm text-[var(--color-text-body)] transition-colors duration-200">
          Escolher foto
          <input
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
          />
        </label>

        <input type="hidden" name="avatar_url" value={preview} />
      </div>

      <div className="space-y-3">
        <SubmitButton label="Continuar →" />
        <button
          type="button"
          onClick={onSkip}
          className="w-full text-sm text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] transition-colors duration-200 py-2"
        >
          Pular por agora
        </button>
      </div>
    </form>
  )
}

// ─── Step 3 — First Plan ──────────────────────────────────────────────────────

function Step3() {
  const [state, action] = useActionState(onboardingStep3Action, {} as { error?: string })

  return (
    <form action={action} className="space-y-5">
      {state.error && (
        <div className="bg-[var(--color-danger)]/10 text-[var(--color-danger)] text-sm rounded-lg px-4 py-3">
          {state.error}
        </div>
      )}

      <div className="space-y-1.5">
        <label className="block text-sm font-medium text-[var(--color-text-primary)]">
          Nome do plano <span className="text-[var(--color-danger)]">*</span>
        </label>
        <input
          name="plan_name"
          type="text"
          required
          placeholder="Mensal · Personal Online"
          className="w-full bg-white border border-[var(--color-border)] rounded-lg px-4 py-2.5 text-sm text-[var(--color-text-body)] placeholder:text-[var(--color-text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]/25 focus:border-[var(--color-accent)] transition-all duration-200"
        />
      </div>

      <div className="space-y-1.5">
        <label className="block text-sm font-medium text-[var(--color-text-primary)]">
          Valor (R$) <span className="text-[var(--color-danger)]">*</span>
        </label>
        <div className="relative">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-[var(--color-text-muted)]">
            R$
          </span>
          <input
            name="plan_price"
            type="text"
            required
            placeholder="350,00"
            className="w-full bg-white border border-[var(--color-border)] rounded-lg pl-10 pr-4 py-2.5 text-sm text-[var(--color-text-body)] placeholder:text-[var(--color-text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]/25 focus:border-[var(--color-accent)] transition-all duration-200"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="block text-sm font-medium text-[var(--color-text-primary)]">
          Duração
        </label>
        <select
          name="plan_duration_days"
          defaultValue="30"
          className="w-full bg-white border border-[var(--color-border)] rounded-lg px-4 py-2.5 text-sm text-[var(--color-text-body)] focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]/25 focus:border-[var(--color-accent)] transition-all duration-200"
        >
          <option value="30">Mensal (30 dias)</option>
          <option value="15">Quinzenal (15 dias)</option>
          <option value="7">Semanal (7 dias)</option>
        </select>
      </div>

      <div className="pt-2">
        <SubmitButton label="Concluir configuração →" />
        <p className="text-xs text-[var(--color-text-muted)] text-center mt-3">
          Você pode criar mais planos depois no painel
        </p>
      </div>
    </form>
  )
}

// ─── Wizard Main ──────────────────────────────────────────────────────────────

const STEPS = [
  { number: 1, label: 'Perfil' },
  { number: 2, label: 'Foto' },
  { number: 3, label: 'Plano' },
]

export function OnboardingWizard({ initialData }: OnboardingWizardProps) {
  const [step, setStep] = useState(1)
  const [direction, setDirection] = useState(1)

  const goTo = (next: number) => {
    setDirection(next > step ? 1 : -1)
    setStep(next)
  }

  return (
    <div className="bg-white border border-[var(--color-border)] rounded-xl p-8">
      {/* Progress indicator */}
      <div className="flex items-center justify-between mb-8">
        {STEPS.map((s, i) => (
          <div key={s.number} className="flex items-center">
            <div className="flex flex-col items-center gap-1">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-colors duration-200 ${
                  step > s.number
                    ? 'bg-[var(--color-success)] text-white'
                    : step === s.number
                    ? 'bg-[var(--color-surface-dark)] text-white'
                    : 'bg-[var(--color-surface-muted)] text-[var(--color-text-muted)]'
                }`}
              >
                {step > s.number ? '✓' : s.number}
              </div>
              <span className="text-xs text-[var(--color-text-muted)]">{s.label}</span>
            </div>
            {i < STEPS.length - 1 && (
              <div
                className={`h-px w-16 mx-2 mb-4 transition-colors duration-300 ${
                  step > s.number ? 'bg-[var(--color-success)]' : 'bg-[var(--color-border)]'
                }`}
              />
            )}
          </div>
        ))}
      </div>

      {/* Step title */}
      <div className="mb-6">
        <h2 className="text-lg font-semibold text-[var(--color-text-primary)]">
          {step === 1 && 'Sobre você'}
          {step === 2 && 'Foto de perfil'}
          {step === 3 && 'Seu primeiro plano'}
        </h2>
        <p className="text-sm text-[var(--color-text-muted)] mt-0.5">
          {step === 1 && 'Como seus alunos vão te conhecer'}
          {step === 2 && 'Opcional — adicione depois se preferir'}
          {step === 3 && 'Crie o plano padrão para seus alunos'}
        </p>
      </div>

      {/* Step content with animation */}
      <AnimatePresence mode="wait" custom={direction}>
        <motion.div
          key={step}
          custom={direction}
          variants={stepVariants}
          initial="initial"
          animate="animate"
          exit="exit"
        >
          {step === 1 && (
            <Step1
              initialData={initialData}
              onSuccess={() => goTo(2)}
            />
          )}
          {step === 2 && (
            <Step2
              initialData={initialData}
              onSuccess={() => goTo(3)}
              onSkip={() => goTo(3)}
            />
          )}
          {step === 3 && <Step3 />}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
