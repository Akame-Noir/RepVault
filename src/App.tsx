import React, { useEffect, useMemo, useState } from 'react'
import { Dumbbell } from 'lucide-react'
import { BottomNav } from './components/BottomNav'
import { DEFAULT_EXERCISES } from './data/exercisesCatalog'
import { RoutineTemplate } from './data/templates'
import { ProfilePage } from './features/profile/ProfilePage'
import { RoutinesPage } from './features/routines/RoutinesPage'
import { TodayPreviewPage } from './features/today/TodayPreviewPage'
import { storageService } from './services/storageService'
import { AppTab, ExerciseCatalogItem, RepVaultBackup, UserProfile, WorkoutPlan } from './types/workout'

const uid = () =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`

export const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<AppTab>('routines')
  const [profile, setProfile] = useState<UserProfile>(() => storageService.getProfile())
  const [plans, setPlans] = useState<WorkoutPlan[]>(() => storageService.getPlans())
  const [customExercises, setCustomExercises] = useState<ExerciseCatalogItem[]>(() =>
    storageService.getCustomExercises()
  )
  const [toast, setToast] = useState<string | null>(null)

  const catalog = useMemo(
    () => [...customExercises, ...DEFAULT_EXERCISES],
    [customExercises]
  )

  const activePlan = useMemo(
    () => plans.find((p) => p.isActive) ?? plans[0] ?? null,
    [plans]
  )

  useEffect(() => {
    const root = document.documentElement
    if (profile.theme === 'dark') {
      root.classList.add('dark')
    } else {
      root.classList.remove('dark')
    }
    storageService.saveProfile(profile)
  }, [profile])

  useEffect(() => {
    storageService.savePlans(plans)
  }, [plans])

  useEffect(() => {
    storageService.saveCustomExercises(customExercises)
  }, [customExercises])

  const showToast = (message: string) => {
    setToast(message)
    window.setTimeout(() => {
      setToast((curr) => (curr === message ? null : curr))
    }, 3000)
  }

  const handleCreatePlan = (name: string, description: string): WorkoutPlan => {
    const now = new Date().toISOString()
    const shouldBeActive = plans.length === 0
    const created: WorkoutPlan = {
      id: uid(),
      name,
      description,
      isActive: shouldBeActive,
      createdAt: now,
      updatedAt: now,
      days: [],
    }
    setPlans((prev) => [created, ...prev])
    showToast(`Rotina "${name}" criada!`)
    return created
  }

  const handleImportTemplate = (template: RoutineTemplate) => {
    const newPlan = template.buildPlan()
    const hasActive = plans.some((p) => p.isActive)
    newPlan.isActive = !hasActive
    setPlans((prev) => [newPlan, ...prev])
    showToast(`Template "${newPlan.name}" importado!`)
  }

  const handleUpdatePlan = (updated: WorkoutPlan) => {
    setPlans((prev) => prev.map((p) => (p.id === updated.id ? updated : p)))
  }

  const handleSetActivePlan = (planId: string) => {
    setPlans((prev) => prev.map((p) => ({ ...p, isActive: p.id === planId })))
    showToast('Rotina ativa atualizada!')
  }

  const handleDuplicatePlan = (planId: string) => {
    const target = plans.find((p) => p.id === planId)
    if (!target) return
    const now = new Date().toISOString()
    const cloned: WorkoutPlan = {
      ...target,
      id: uid(),
      name: `${target.name} (Cópia)`,
      isActive: false,
      createdAt: now,
      updatedAt: now,
      days: target.days.map((d) => ({
        ...d,
        id: uid(),
        exercises: d.exercises.map((ex) => ({ ...ex, id: uid() })),
      })),
    }
    setPlans((prev) => [cloned, ...prev])
    showToast('Rotina duplicada!')
  }

  const handleDeletePlan = (planId: string) => {
    setPlans((prev) => {
      const remaining = prev.filter((p) => p.id !== planId)
      if (remaining.length > 0 && !remaining.some((p) => p.isActive)) {
        remaining[0] = { ...remaining[0], isActive: true }
      }
      return remaining
    })
    showToast('Rotina removida.')
  }

  const handleCreateCustomExercise = (
    item: Omit<ExerciseCatalogItem, 'id' | 'isCustom'>
  ): ExerciseCatalogItem => {
    const created: ExerciseCatalogItem = {
      ...item,
      id: `custom-${uid()}`,
      isCustom: true,
    }
    setCustomExercises((prev) => [created, ...prev])
    showToast(`Exercício "${created.name}" salvo no catálogo!`)
    return created
  }

  const handleExportBackup = () => {
    const backup = storageService.exportBackup()
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `repvault-backup-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
    showToast('Backup JSON exportado!')
  }

  const handleImportBackup = (backup: RepVaultBackup) => {
    const restored = storageService.importBackup(backup)
    setProfile(restored.profile)
    setCustomExercises(restored.customExercises)
    setPlans(restored.plans)
    showToast('Backup restaurado com sucesso!')
  }

  return (
    <div className="min-h-dvh pb-24">
      <header className="sticky top-0 z-30 border-b border-slate-200 dark:border-vault-border bg-white/85 dark:bg-vault-bg/85 backdrop-blur-xl">
        <div className="max-w-3xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-vault-accent to-vault-cyan flex items-center justify-center text-white shadow-md shadow-vault-accent/30">
              <Dumbbell className="w-4 h-4" />
            </div>
            <div className="leading-none">
              <span className="font-extrabold tracking-tight text-base text-slate-900 dark:text-white">
                Rep<span className="text-vault-accent">Vault</span>
              </span>
              <span className="ml-2 text-[10px] font-bold px-1.5 py-0.5 rounded bg-vault-accent/15 text-vault-accent">
                v0.1 · Sprint 1
              </span>
            </div>
          </div>

          <div className="text-xs font-medium text-slate-500 dark:text-slate-400 truncate max-w-[140px]">
            {profile.fullName}
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-5">
        {activeTab === 'today' && (
          <TodayPreviewPage
            activePlan={activePlan}
            catalog={catalog}
            onGoToRoutines={() => setActiveTab('routines')}
            onNotify={showToast}
          />
        )}

        {activeTab === 'routines' && (
          <RoutinesPage
            plans={plans}
            catalog={catalog}
            onCreatePlan={handleCreatePlan}
            onImportTemplate={handleImportTemplate}
            onUpdatePlan={handleUpdatePlan}
            onSetActivePlan={handleSetActivePlan}
            onDuplicatePlan={handleDuplicatePlan}
            onDeletePlan={handleDeletePlan}
            onCreateCustomExercise={handleCreateCustomExercise}
          />
        )}

        {activeTab === 'profile' && (
          <ProfilePage
            profile={profile}
            onSaveProfile={setProfile}
            onExportBackup={handleExportBackup}
            onImportBackup={handleImportBackup}
            onNotify={showToast}
          />
        )}
      </main>

      {toast && (
        <div className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-semibold shadow-2xl">
          {toast}
        </div>
      )}

      <BottomNav activeTab={activeTab} onChange={setActiveTab} />
    </div>
  )
}

export default App
