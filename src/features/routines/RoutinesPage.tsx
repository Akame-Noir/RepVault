import React, { useState } from 'react'
import { CheckCircle2, Copy, Dumbbell, Edit3, Plus, Sparkles, Trash2 } from 'lucide-react'
import { Modal } from '../../components/Modal'
import { ROUTINE_TEMPLATES, RoutineTemplate } from '../../data/templates'
import { ExerciseCatalogItem, WorkoutPlan } from '../../types/workout'
import { RoutineEditor } from './RoutineEditor'

interface RoutinesPageProps {
  plans: WorkoutPlan[]
  catalog: ExerciseCatalogItem[]
  onCreatePlan: (name: string, description: string) => WorkoutPlan
  onImportTemplate: (template: RoutineTemplate) => void
  onUpdatePlan: (plan: WorkoutPlan) => void
  onSetActivePlan: (planId: string) => void
  onDuplicatePlan: (planId: string) => void
  onDeletePlan: (planId: string) => void
  onCreateCustomExercise: (item: Omit<ExerciseCatalogItem, 'id' | 'isCustom'>) => ExerciseCatalogItem
}

export const RoutinesPage: React.FC<RoutinesPageProps> = ({
  plans,
  catalog,
  onCreatePlan,
  onImportTemplate,
  onUpdatePlan,
  onSetActivePlan,
  onDuplicatePlan,
  onDeletePlan,
  onCreateCustomExercise,
}) => {
  const [editingPlanId, setEditingPlanId] = useState<string | null>(null)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [showTemplatesModal, setShowTemplatesModal] = useState(false)
  const [newName, setNewName] = useState('')
  const [newDesc, setNewDesc] = useState('')

  const editingPlan = plans.find((p) => p.id === editingPlanId) ?? null

  if (editingPlan) {
    return (
      <RoutineEditor
        plan={editingPlan}
        catalog={catalog}
        onBack={() => setEditingPlanId(null)}
        onUpdatePlan={onUpdatePlan}
        onCreateCustomExercise={onCreateCustomExercise}
      />
    )
  }

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newName.trim()) return
    const created = onCreatePlan(newName.trim(), newDesc.trim())
    setNewName('')
    setNewDesc('')
    setShowCreateModal(false)
    setEditingPlanId(created.id)
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Minhas Rotinas
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Fichas 100% flexíveis com séries, reps, descanso, RIR e substitutos.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowTemplatesModal(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-slate-200/80 dark:bg-vault-card text-slate-900 dark:text-white border border-slate-300 dark:border-vault-border text-xs font-semibold hover:border-vault-accent transition"
          >
            <Sparkles className="w-4 h-4 text-vault-cyan" />
            Templates
          </button>
          <button
            type="button"
            onClick={() => setShowCreateModal(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-vault-accent text-white text-xs font-semibold hover:bg-vault-accentHover transition shadow-lg shadow-vault-accent/25"
          >
            <Plus className="w-4 h-4" />
            Nova Rotina
          </button>
        </div>
      </div>

      {plans.length === 0 ? (
        <div className="p-8 rounded-3xl bg-white dark:bg-vault-surface border border-slate-200 dark:border-vault-border text-center space-y-4">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-vault-accent/15 text-vault-accent flex items-center justify-center">
            <Dumbbell className="w-7 h-7" />
          </div>
          <div className="space-y-1">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Nenhuma ficha cadastrada ainda
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
              Importe um template pronto em 1 clique (como o <strong>PPL + Upper/Lower 5x</strong>) ou monte sua própria divisão do zero.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setShowTemplatesModal(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-vault-accent text-white text-sm font-semibold hover:bg-vault-accentHover transition"
            >
              <Sparkles className="w-4 h-4" />
              Importar Template Pronto
            </button>
            <button
              type="button"
              onClick={() => setShowCreateModal(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-vault-card border border-slate-200 dark:border-vault-border text-sm font-semibold"
            >
              <Plus className="w-4 h-4" />
              Criar do Zero
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3.5">
          {plans.map((plan) => {
            const totalExercises = plan.days.reduce((acc, d) => acc + d.exercises.length, 0)
            return (
              <div
                key={plan.id}
                className={`p-4 sm:p-5 rounded-2xl bg-white dark:bg-vault-surface border transition ${
                  plan.isActive
                    ? 'border-vault-accent shadow-lg shadow-vault-accent/10'
                    : 'border-slate-200 dark:border-vault-border'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                        {plan.name}
                      </h3>
                      {plan.isActive && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-vault-success/15 text-vault-success">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Ativa
                        </span>
                      )}
                    </div>
                    {plan.description && (
                      <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
                        {plan.description}
                      </p>
                    )}
                    <div className="flex flex-wrap gap-2 mt-3">
                      <span className="text-xs px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-vault-card text-slate-700 dark:text-slate-300 font-medium">
                        {plan.days.length} dia(s)
                      </span>
                      <span className="text-xs px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-vault-card text-slate-700 dark:text-slate-300 font-medium">
                        {totalExercises} exercício(s)
                      </span>
                    </div>
                  </div>
                </div>

                {plan.days.length > 0 && (
                  <div className="flex gap-1.5 overflow-x-auto mt-3.5 pb-1">
                    {plan.days.map((d) => (
                      <span
                        key={d.id}
                        className="text-[11px] px-2.5 py-1 rounded-lg bg-vault-accent/10 text-vault-accent font-medium whitespace-nowrap"
                      >
                        {d.name}
                      </span>
                    ))}
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2 mt-4 pt-3.5 border-t border-slate-100 dark:border-vault-border">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingPlanId(plan.id)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-vault-accent text-white text-xs font-semibold hover:bg-vault-accentHover transition"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      Editar Ficha
                    </button>
                    {!plan.isActive && (
                      <button
                        type="button"
                        onClick={() => onSetActivePlan(plan.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 dark:bg-vault-card text-slate-700 dark:text-slate-200 text-xs font-semibold hover:text-vault-success transition"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Definir Ativa
                      </button>
                    )}
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onDuplicatePlan(plan.id)}
                      title="Duplicar rotina"
                      className="p-2 rounded-xl text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-vault-card transition"
                    >
                      <Copy className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (window.confirm(`Excluir a rotina "${plan.name}"?`)) {
                          onDeletePlan(plan.id)
                        }
                      }}
                      title="Excluir rotina"
                      className="p-2 rounded-xl text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 transition"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      <Modal
        open={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title="Criar Nova Rotina"
        subtitle="Depois você adiciona quantos dias e exercícios quiser"
      >
        <form onSubmit={handleCreateSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
              Nome da Rotina
            </label>
            <input
              type="text"
              required
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Ex.: Meu Treino PPL 5x"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-vault-card border border-slate-200 dark:border-vault-border text-sm focus:outline-none focus:ring-2 focus:ring-vault-accent"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
              Descrição (opcional)
            </label>
            <input
              type="text"
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
              placeholder="Ex.: Foco em hipertrofia e progressão de carga"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-vault-card border border-slate-200 dark:border-vault-border text-sm focus:outline-none focus:ring-2 focus:ring-vault-accent"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setShowCreateModal(false)}
              className="px-4 py-2 rounded-xl text-sm font-medium text-slate-600 dark:text-slate-300"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-vault-accent text-white text-sm font-semibold hover:bg-vault-accentHover transition"
            >
              Criar e Montar Dias
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        open={showTemplatesModal}
        onClose={() => setShowTemplatesModal(false)}
        title="Templates Prontos"
        subtitle="Importe em 1 clique e edite do seu jeito"
        maxWidthClass="max-w-xl"
      >
        <div className="space-y-3">
          {ROUTINE_TEMPLATES.map((tpl) => (
            <div
              key={tpl.id}
              className="p-4 rounded-2xl bg-slate-50 dark:bg-vault-card border border-slate-200 dark:border-vault-border space-y-2.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-vault-accent/15 text-vault-accent">
                  {tpl.badge}
                </span>
                <span className="text-xs text-slate-500 dark:text-slate-400">{tpl.frequency}</span>
              </div>
              <h4 className="text-base font-bold text-slate-900 dark:text-white">{tpl.name}</h4>
              <p className="text-xs text-slate-500 dark:text-slate-400">{tpl.description}</p>
              <button
                type="button"
                onClick={() => {
                  onImportTemplate(tpl)
                  setShowTemplatesModal(false)
                }}
                className="w-full py-2.5 rounded-xl bg-vault-accent text-white text-xs font-semibold hover:bg-vault-accentHover transition"
              >
                Importar esta Rotina
              </button>
            </div>
          ))}
        </div>
      </Modal>
    </div>
  )
}
