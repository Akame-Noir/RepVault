import React, { useState } from 'react'
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  ChevronDown,
  ChevronUp,
  Clock,
  Plus,
  Repeat,
  ShieldAlert,
  Trash2,
} from 'lucide-react'
import { ExerciseCatalogItem, PlanExercise, WorkoutDay, WorkoutPlan } from '../../types/workout'
import { ExercisePickerModal } from './ExercisePickerModal'

interface RoutineEditorProps {
  plan: WorkoutPlan
  catalog: ExerciseCatalogItem[]
  onBack: () => void
  onUpdatePlan: (updated: WorkoutPlan) => void
  onCreateCustomExercise: (item: Omit<ExerciseCatalogItem, 'id' | 'isCustom'>) => ExerciseCatalogItem
}

const WEEKDAYS = [
  { value: '', label: 'Sem dia fixo' },
  { value: '1', label: 'Segunda' },
  { value: '2', label: 'Terça' },
  { value: '3', label: 'Quarta' },
  { value: '4', label: 'Quinta' },
  { value: '5', label: 'Sexta' },
  { value: '6', label: 'Sábado' },
  { value: '0', label: 'Domingo' },
]

const uid = () =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`

export const RoutineEditor: React.FC<RoutineEditorProps> = ({
  plan,
  catalog,
  onBack,
  onUpdatePlan,
  onCreateCustomExercise,
}) => {
  const [expandedDayId, setExpandedDayId] = useState<string | null>(plan.days[0]?.id ?? null)
  const [pickerDayId, setPickerDayId] = useState<string | null>(null)

  const getExercise = (id?: string) => catalog.find((e) => e.id === id)

  const commitPlan = (patch: Partial<WorkoutPlan>) => {
    onUpdatePlan({
      ...plan,
      ...patch,
      updatedAt: new Date().toISOString(),
    })
  }

  const addDay = () => {
    const newDay: WorkoutDay = {
      id: uid(),
      name: `Dia ${plan.days.length + 1}`,
      focus: 'Grupo muscular / foco do dia',
      dayOrder: plan.days.length,
      weekday: null,
      exercises: [],
    }
    commitPlan({ days: [...plan.days, newDay] })
    setExpandedDayId(newDay.id)
  }

  const updateDay = (dayId: string, patch: Partial<WorkoutDay>) => {
    commitPlan({
      days: plan.days.map((d) => (d.id === dayId ? { ...d, ...patch } : d)),
    })
  }

  const deleteDay = (dayId: string) => {
    if (!window.confirm('Remover este dia da rotina?')) return
    const nextDays = plan.days
      .filter((d) => d.id !== dayId)
      .map((d, idx) => ({ ...d, dayOrder: idx }))
    commitPlan({ days: nextDays })
    if (expandedDayId === dayId) {
      setExpandedDayId(nextDays[0]?.id ?? null)
    }
  }

  const moveDay = (index: number, direction: -1 | 1) => {
    const target = index + direction
    if (target < 0 || target >= plan.days.length) return
    const cloned = [...plan.days]
    const [removed] = cloned.splice(index, 1)
    cloned.splice(target, 0, removed)
    commitPlan({ days: cloned.map((d, i) => ({ ...d, dayOrder: i })) })
  }

  const addExerciseToDay = (dayId: string, exercise: ExerciseCatalogItem) => {
    const targetDay = plan.days.find((d) => d.id === dayId)
    if (!targetDay) return
    const newEx: PlanExercise = {
      id: uid(),
      exerciseId: exercise.id,
      substituteExerciseId: exercise.defaultSubstituteId,
      exerciseOrder: targetDay.exercises.length,
      targetSets: 3,
      targetReps: '8-12',
      restSeconds: 90,
      targetRir: 1,
      notes: '',
    }
    updateDay(dayId, { exercises: [...targetDay.exercises, newEx] })
  }

  const updatePlanExercise = (dayId: string, itemId: string, patch: Partial<PlanExercise>) => {
    const targetDay = plan.days.find((d) => d.id === dayId)
    if (!targetDay) return
    updateDay(dayId, {
      exercises: targetDay.exercises.map((ex) => (ex.id === itemId ? { ...ex, ...patch } : ex)),
    })
  }

  const removePlanExercise = (dayId: string, itemId: string) => {
    const targetDay = plan.days.find((d) => d.id === dayId)
    if (!targetDay) return
    updateDay(dayId, {
      exercises: targetDay.exercises
        .filter((ex) => ex.id !== itemId)
        .map((ex, i) => ({ ...ex, exerciseOrder: i })),
    })
  }

  const movePlanExercise = (dayId: string, index: number, direction: -1 | 1) => {
    const targetDay = plan.days.find((d) => d.id === dayId)
    if (!targetDay) return
    const target = index + direction
    if (target < 0 || target >= targetDay.exercises.length) return
    const cloned = [...targetDay.exercises]
    const [removed] = cloned.splice(index, 1)
    cloned.splice(target, 0, removed)
    updateDay(dayId, {
      exercises: cloned.map((ex, i) => ({ ...ex, exerciseOrder: i })),
    })
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-vault-accent transition"
        >
          <ArrowLeft className="w-4 h-4" />
          Voltar para Rotinas
        </button>
        <span className="text-xs px-2.5 py-1 rounded-full bg-vault-success/15 text-vault-success font-semibold">
          Salvo automaticamente
        </span>
      </div>

      <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-vault-surface border border-slate-200 dark:border-vault-border space-y-3">
        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
            Nome da Rotina
          </label>
          <input
            type="text"
            value={plan.name}
            onChange={(e) => commitPlan({ name: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-vault-card border border-slate-200 dark:border-vault-border text-base font-bold focus:outline-none focus:ring-2 focus:ring-vault-accent"
          />
        </div>
        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
            Descrição / Objetivo
          </label>
          <input
            type="text"
            value={plan.description}
            onChange={(e) => commitPlan({ description: e.target.value })}
            placeholder="Ex.: Divisão 5x foco em progressão de carga"
            className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-vault-card border border-slate-200 dark:border-vault-border text-sm focus:outline-none focus:ring-2 focus:ring-vault-accent"
          />
        </div>
      </div>

      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Dias da Ficha ({plan.days.length})
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Crie quantos dias quiser — sem limite fixo de A, B ou C.
          </p>
        </div>
        <button
          type="button"
          onClick={addDay}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-vault-accent text-white text-xs font-semibold hover:bg-vault-accentHover transition"
        >
          <Plus className="w-4 h-4" />
          Novo Dia
        </button>
      </div>

      {plan.days.length === 0 ? (
        <div className="p-8 text-center rounded-2xl border border-dashed border-slate-300 dark:border-vault-border text-sm text-slate-500 dark:text-slate-400">
          Nenhum dia criado ainda. Clique em <strong>Novo Dia</strong> para montar sua ficha.
        </div>
      ) : (
        <div className="space-y-3">
          {plan.days.map((day, dayIndex) => {
            const isOpen = expandedDayId === day.id
            return (
              <div
                key={day.id}
                className="rounded-2xl bg-white dark:bg-vault-surface border border-slate-200 dark:border-vault-border overflow-hidden"
              >
                <div className="p-4 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setExpandedDayId(isOpen ? null : day.id)}
                    className="flex-1 text-left flex items-center gap-3 min-w-0"
                  >
                    <span className="w-8 h-8 rounded-xl bg-vault-accent/15 text-vault-accent font-bold text-xs flex items-center justify-center shrink-0">
                      {dayIndex + 1}
                    </span>
                    <div className="min-w-0">
                      <div className="font-bold text-sm sm:text-base text-slate-900 dark:text-white truncate">
                        {day.name}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                        {day.exercises.length} exercício(s) · {day.focus || 'Sem foco definido'}
                      </div>
                    </div>
                  </button>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => moveDay(dayIndex, -1)}
                      disabled={dayIndex === 0}
                      title="Subir dia"
                      className="p-1.5 rounded-lg text-slate-400 hover:text-slate-900 dark:hover:text-white disabled:opacity-25"
                    >
                      <ArrowUp className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveDay(dayIndex, 1)}
                      disabled={dayIndex === plan.days.length - 1}
                      title="Descer dia"
                      className="p-1.5 rounded-lg text-slate-400 hover:text-slate-900 dark:hover:text-white disabled:opacity-25"
                    >
                      <ArrowDown className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteDay(day.id)}
                      title="Excluir dia"
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setExpandedDayId(isOpen ? null : day.id)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-slate-900 dark:hover:text-white"
                    >
                      {isOpen ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                    </button>
                  </div>
                </div>

                {isOpen && (
                  <div className="px-4 pb-4 pt-2 border-t border-slate-100 dark:border-vault-border space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      <input
                        type="text"
                        value={day.name}
                        onChange={(e) => updateDay(day.id, { name: e.target.value })}
                        placeholder="Nome do dia (ex.: Empurrar)"
                        className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-vault-card border border-slate-200 dark:border-vault-border text-sm font-medium focus:outline-none focus:ring-2 focus:ring-vault-accent"
                      />
                      <input
                        type="text"
                        value={day.focus}
                        onChange={(e) => updateDay(day.id, { focus: e.target.value })}
                        placeholder="Foco muscular"
                        className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-vault-card border border-slate-200 dark:border-vault-border text-sm focus:outline-none focus:ring-2 focus:ring-vault-accent"
                      />
                      <select
                        value={day.weekday === null ? '' : String(day.weekday)}
                        onChange={(e) =>
                          updateDay(day.id, {
                            weekday: e.target.value === '' ? null : Number(e.target.value),
                          })
                        }
                        className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-vault-card border border-slate-200 dark:border-vault-border text-sm focus:outline-none focus:ring-2 focus:ring-vault-accent"
                      >
                        {WEEKDAYS.map((w) => (
                          <option key={w.label} value={w.value}>
                            {w.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-3">
                      {day.exercises.map((item, exIndex) => {
                        const exData = getExercise(item.exerciseId)
                        return (
                          <div
                            key={item.id}
                            className="p-3.5 rounded-xl bg-slate-50 dark:bg-vault-card border border-slate-200 dark:border-vault-border space-y-3"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <div className="text-sm font-bold text-slate-900 dark:text-white">
                                  {exIndex + 1}. {exData?.name ?? 'Exercício removido'}
                                </div>
                                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                                  {exData?.muscleGroup} · {exData?.equipment}
                                </div>
                              </div>
                              <div className="flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => movePlanExercise(day.id, exIndex, -1)}
                                  disabled={exIndex === 0}
                                  className="p-1 rounded text-slate-400 hover:text-white disabled:opacity-25"
                                >
                                  <ArrowUp className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => movePlanExercise(day.id, exIndex, 1)}
                                  disabled={exIndex === day.exercises.length - 1}
                                  className="p-1 rounded text-slate-400 hover:text-white disabled:opacity-25"
                                >
                                  <ArrowDown className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => removePlanExercise(day.id, item.id)}
                                  className="p-1 rounded text-slate-400 hover:text-rose-500"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>

                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                              <div>
                                <label className="flex items-center gap-1 text-[10px] font-semibold uppercase text-slate-400 mb-1">
                                  Séries
                                </label>
                                <input
                                  type="number"
                                  min={1}
                                  max={15}
                                  value={item.targetSets}
                                  onChange={(e) =>
                                    updatePlanExercise(day.id, item.id, {
                                      targetSets: Math.max(1, Number(e.target.value) || 1),
                                    })
                                  }
                                  className="w-full px-2.5 py-1.5 rounded-lg bg-white dark:bg-vault-surface border border-slate-200 dark:border-vault-border text-sm font-semibold"
                                />
                              </div>

                              <div>
                                <label className="flex items-center gap-1 text-[10px] font-semibold uppercase text-slate-400 mb-1">
                                  <Repeat className="w-3 h-3" /> Reps
                                </label>
                                <input
                                  type="text"
                                  value={item.targetReps}
                                  onChange={(e) =>
                                    updatePlanExercise(day.id, item.id, {
                                      targetReps: e.target.value,
                                    })
                                  }
                                  placeholder="8-10"
                                  className="w-full px-2.5 py-1.5 rounded-lg bg-white dark:bg-vault-surface border border-slate-200 dark:border-vault-border text-sm font-semibold"
                                />
                              </div>

                              <div>
                                <label className="flex items-center gap-1 text-[10px] font-semibold uppercase text-slate-400 mb-1">
                                  <Clock className="w-3 h-3" /> Descanso (s)
                                </label>
                                <input
                                  type="number"
                                  min={0}
                                  step={15}
                                  value={item.restSeconds}
                                  onChange={(e) =>
                                    updatePlanExercise(day.id, item.id, {
                                      restSeconds: Math.max(0, Number(e.target.value) || 0),
                                    })
                                  }
                                  className="w-full px-2.5 py-1.5 rounded-lg bg-white dark:bg-vault-surface border border-slate-200 dark:border-vault-border text-sm font-semibold"
                                />
                              </div>

                              <div>
                                <label className="flex items-center gap-1 text-[10px] font-semibold uppercase text-slate-400 mb-1">
                                  RIR Alvo
                                </label>
                                <select
                                  value={item.targetRir === null ? '' : String(item.targetRir)}
                                  onChange={(e) =>
                                    updatePlanExercise(day.id, item.id, {
                                      targetRir: e.target.value === '' ? null : Number(e.target.value),
                                    })
                                  }
                                  className="w-full px-2.5 py-1.5 rounded-lg bg-white dark:bg-vault-surface border border-slate-200 dark:border-vault-border text-sm font-semibold"
                                >
                                  <option value="">Livre</option>
                                  <option value="0">RIR 0 (Falha)</option>
                                  <option value="1">RIR 1</option>
                                  <option value="2">RIR 2</option>
                                  <option value="3">RIR 3</option>
                                </select>
                              </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                              <div>
                                <label className="flex items-center gap-1 text-[10px] font-semibold uppercase text-slate-400 mb-1">
                                  <ShieldAlert className="w-3 h-3 text-vault-cyan" /> Plano B (Aparelho Ocupado)
                                </label>
                                <select
                                  value={item.substituteExerciseId ?? ''}
                                  onChange={(e) =>
                                    updatePlanExercise(day.id, item.id, {
                                      substituteExerciseId: e.target.value || undefined,
                                    })
                                  }
                                  className="w-full px-2.5 py-1.5 rounded-lg bg-white dark:bg-vault-surface border border-slate-200 dark:border-vault-border text-xs"
                                >
                                  <option value="">Nenhum substituto definido</option>
                                  {catalog
                                    .filter((c) => c.id !== item.exerciseId)
                                    .map((c) => (
                                      <option key={c.id} value={c.id}>
                                        {c.name} ({c.muscleGroup})
                                      </option>
                                    ))}
                                </select>
                              </div>
                              <div>
                                <label className="block text-[10px] font-semibold uppercase text-slate-400 mb-1">
                                  Observação técnica
                                </label>
                                <input
                                  type="text"
                                  value={item.notes ?? ''}
                                  onChange={(e) =>
                                    updatePlanExercise(day.id, item.id, { notes: e.target.value })
                                  }
                                  placeholder="Ex.: Pausa 1s embaixo, banco 30°..."
                                  className="w-full px-2.5 py-1.5 rounded-lg bg-white dark:bg-vault-surface border border-slate-200 dark:border-vault-border text-xs"
                                />
                              </div>
                            </div>
                          </div>
                        )
                      })}
                    </div>

                    <button
                      type="button"
                      onClick={() => setPickerDayId(day.id)}
                      className="w-full py-2.5 rounded-xl border border-dashed border-vault-accent/50 text-vault-accent text-xs font-semibold hover:bg-vault-accent/10 transition flex items-center justify-center gap-1.5"
                    >
                      <Plus className="w-4 h-4" />
                      Adicionar Exercício ao {day.name}
                    </button>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}

      <ExercisePickerModal
        open={Boolean(pickerDayId)}
        catalog={catalog}
        onClose={() => setPickerDayId(null)}
        onSelect={(ex) => {
          if (pickerDayId) addExerciseToDay(pickerDayId, ex)
        }}
        onCreateCustom={onCreateCustomExercise}
      />
    </div>
  )
}
