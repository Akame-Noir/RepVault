import React, { useEffect, useMemo, useState } from 'react'
import { Calendar, Clock, Dumbbell, Flame, Play, Repeat, ShieldAlert, Sparkles } from 'lucide-react'
import { ExerciseCatalogItem, WorkoutPlan } from '../../types/workout'

interface TodayPreviewPageProps {
  activePlan: WorkoutPlan | null
  catalog: ExerciseCatalogItem[]
  onGoToRoutines: () => void
  onNotify: (msg: string) => void
}

const formatRest = (sec: number) => {
  const m = Math.floor(sec / 60)
  const s = sec % 60
  if (m === 0) return `${s}s`
  return s === 0 ? `${m}min` : `${m}m${s}s`
}

export const TodayPreviewPage: React.FC<TodayPreviewPageProps> = ({
  activePlan,
  catalog,
  onGoToRoutines,
  onNotify,
}) => {
  const todayWeekday = new Date().getDay()

  const defaultDayId = useMemo(() => {
    if (!activePlan || activePlan.days.length === 0) return null
    const matchingWeekday = activePlan.days.find((d) => d.weekday === todayWeekday)
    return matchingWeekday?.id ?? activePlan.days[0].id
  }, [activePlan, todayWeekday])

  const [selectedDayId, setSelectedDayId] = useState<string | null>(defaultDayId)

  useEffect(() => {
    setSelectedDayId(defaultDayId)
  }, [defaultDayId])

  const selectedDay = activePlan?.days.find((d) => d.id === selectedDayId) ?? activePlan?.days[0] ?? null
  const getEx = (id?: string) => catalog.find((c) => c.id === id)

  if (!activePlan) {
    return (
      <div className="space-y-5">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Treino de Hoje
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Ative ou importe uma rotina para visualizar seu treino do dia.
          </p>
        </div>

        <div className="p-8 rounded-3xl bg-white dark:bg-vault-surface border border-slate-200 dark:border-vault-border text-center space-y-4">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-vault-accent/15 text-vault-accent flex items-center justify-center">
            <Flame className="w-7 h-7" />
          </div>
          <div className="space-y-1">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Nenhuma rotina ativa ainda
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
              Vá até a aba <strong>Rotinas</strong> para importar o template PPL + Upper/Lower ou montar a sua ficha.
            </p>
          </div>
          <button
            type="button"
            onClick={onGoToRoutines}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-vault-accent text-white text-sm font-semibold hover:bg-vault-accentHover transition"
          >
            <Dumbbell className="w-4 h-4" />
            Ir para Rotinas
          </button>
        </div>
      </div>
    )
  }

  const totalSets = selectedDay?.exercises.reduce((acc, ex) => acc + ex.targetSets, 0) ?? 0

  return (
    <div className="space-y-5">
      <div className="p-5 rounded-3xl bg-gradient-to-br from-vault-accent/20 via-vault-surface to-vault-cyan/10 border border-vault-accent/30 text-white space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-vault-cyan">
              <Sparkles className="w-3.5 h-3.5" />
              Rotina Ativa · {activePlan.name}
            </span>
            <h1 className="text-2xl font-extrabold tracking-tight mt-1 text-slate-900 dark:text-white">
              {selectedDay ? selectedDay.name : 'Sem dias cadastrados'}
            </h1>
            {selectedDay?.focus && (
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-0.5">
                {selectedDay.focus}
              </p>
            )}
          </div>
        </div>

        <div className="flex gap-1.5 overflow-x-auto pb-1">
          {activePlan.days.map((d) => {
            const active = selectedDay?.id === d.id
            return (
              <button
                key={d.id}
                type="button"
                onClick={() => setSelectedDayId(d.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition ${
                  active
                    ? 'bg-vault-accent text-white shadow-md shadow-vault-accent/30'
                    : 'bg-white/70 dark:bg-vault-card/80 text-slate-700 dark:text-slate-300 hover:bg-white dark:hover:bg-vault-card'
                }`}
              >
                {d.name}
              </button>
            )
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex items-center gap-3 text-xs text-slate-700 dark:text-slate-300">
            <span className="inline-flex items-center gap-1 font-medium">
              <Dumbbell className="w-3.5 h-3.5 text-vault-accent" />
              {selectedDay?.exercises.length ?? 0} exercícios
            </span>
            <span className="inline-flex items-center gap-1 font-medium">
              <Calendar className="w-3.5 h-3.5 text-vault-cyan" />
              {totalSets} séries totais
            </span>
          </div>

          <button
            type="button"
            onClick={() =>
              onNotify('O Modo Treino Ativo (cargas, check de séries e histórico) entra na Sprint 2!')
            }
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-vault-accent text-white text-xs sm:text-sm font-bold hover:bg-vault-accentHover transition shadow-lg shadow-vault-accent/30"
          >
            <Play className="w-4 h-4 fill-current" />
            Iniciar Treino (Sprint 2)
          </button>
        </div>
      </div>

      {selectedDay && selectedDay.exercises.length > 0 ? (
        <div className="space-y-2.5">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Prévia da Ficha do Dia
            </h2>
            <button
              type="button"
              onClick={onGoToRoutines}
              className="text-xs font-semibold text-vault-accent hover:underline"
            >
              Ajustar ficha
            </button>
          </div>

          {selectedDay.exercises.map((item, idx) => {
            const ex = getEx(item.exerciseId)
            const sub = getEx(item.substituteExerciseId)
            return (
              <div
                key={item.id}
                className="p-4 rounded-2xl bg-white dark:bg-vault-surface border border-slate-200 dark:border-vault-border space-y-2"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                      {idx + 1}. {ex?.name ?? 'Exercício'}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {ex?.muscleGroup} · {ex?.equipment}
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-lg bg-vault-accent/15 text-vault-accent text-xs font-bold shrink-0">
                    {item.targetSets} × {item.targetReps}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400 pt-1">
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100 dark:bg-vault-card">
                    <Clock className="w-3 h-3 text-vault-cyan" />
                    Descanso: {formatRest(item.restSeconds)}
                  </span>
                  {item.targetRir !== null && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100 dark:bg-vault-card">
                      <Repeat className="w-3 h-3 text-vault-accent" />
                      RIR {item.targetRir}
                    </span>
                  )}
                  {sub && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100 dark:bg-vault-card">
                      <ShieldAlert className="w-3 h-3 text-amber-400" />
                      Plano B: {sub.name}
                    </span>
                  )}
                </div>

                {item.notes && (
                  <p className="text-xs text-slate-500 dark:text-slate-400 italic pt-1 border-t border-slate-100 dark:border-vault-border">
                    {item.notes}
                  </p>
                )}
              </div>
            )
          })}
        </div>
      ) : (
        <div className="p-6 text-center rounded-2xl border border-dashed border-slate-300 dark:border-vault-border text-sm text-slate-500 dark:text-slate-400">
          Este dia ainda não tem exercícios cadastrados. Edite na aba <strong>Rotinas</strong>.
        </div>
      )}
    </div>
  )
}
