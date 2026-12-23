import React, { useRef, useState } from 'react'
import { Database, Download, Moon, Save, Sun, Upload } from 'lucide-react'
import { RepVaultBackup, UserProfile } from '../../types/workout'

interface ProfilePageProps {
  profile: UserProfile
  onSaveProfile: (profile: UserProfile) => void
  onExportBackup: () => void
  onImportBackup: (backup: RepVaultBackup) => void
  onNotify: (msg: string) => void
}

export const ProfilePage: React.FC<ProfilePageProps> = ({
  profile,
  onSaveProfile,
  onExportBackup,
  onImportBackup,
  onNotify,
}) => {
  const [fullName, setFullName] = useState(profile.fullName)
  const [weightKg, setWeightKg] = useState(profile.weightKg?.toString() ?? '')
  const [heightCm, setHeightCm] = useState(profile.heightCm?.toString() ?? '')
  const [goal, setGoal] = useState(profile.goal)
  const fileRef = useRef<HTMLInputElement>(null)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSaveProfile({
      ...profile,
      fullName: fullName.trim() || 'Atleta RepVault',
      weightKg: weightKg ? Number(weightKg.replace(',', '.')) : null,
      heightCm: heightCm ? Math.round(Number(heightCm)) : null,
      goal: goal.trim(),
    })
    onNotify('Perfil atualizado!')
  }

  const toggleTheme = () => {
    onSaveProfile({
      ...profile,
      theme: profile.theme === 'dark' ? 'light' : 'dark',
    })
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as RepVaultBackup
        onImportBackup(parsed)
        setFullName(parsed.profile?.fullName ?? fullName)
        setWeightKg(parsed.profile?.weightKg?.toString() ?? '')
        setHeightCm(parsed.profile?.heightCm?.toString() ?? '')
        setGoal(parsed.profile?.goal ?? '')
      } catch {
        onNotify('Arquivo JSON inválido.')
      }
    }
    reader.readAsText(file)
    e.target.value = ''
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          Perfil & Preferências
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
          Seus dados base, tema e backup local enquanto preparamos o Supabase.
        </p>
      </div>

      <div className="p-4 rounded-2xl bg-vault-accent/10 border border-vault-accent/25 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-vault-accent/20 text-vault-accent">
            <Database className="w-5 h-5" />
          </div>
          <div>
            <div className="text-sm font-bold text-slate-900 dark:text-white">
              Armazenamento Local (Sprint 1)
            </div>
            <div className="text-xs text-slate-600 dark:text-slate-300">
              Estrutura pronta para plugar o banco PostgreSQL / Supabase na etapa de nuvem.
            </div>
          </div>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="p-5 rounded-2xl bg-white dark:bg-vault-surface border border-slate-200 dark:border-vault-border space-y-4"
      >
        <div>
          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
            Nome
          </label>
          <input
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-vault-card border border-slate-200 dark:border-vault-border text-sm focus:outline-none focus:ring-2 focus:ring-vault-accent"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
              Peso (kg)
            </label>
            <input
              type="number"
              step="0.1"
              value={weightKg}
              onChange={(e) => setWeightKg(e.target.value)}
              placeholder="Ex.: 72.5"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-vault-card border border-slate-200 dark:border-vault-border text-sm focus:outline-none focus:ring-2 focus:ring-vault-accent"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
              Altura (cm)
            </label>
            <input
              type="number"
              value={heightCm}
              onChange={(e) => setHeightCm(e.target.value)}
              placeholder="Ex.: 174"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-vault-card border border-slate-200 dark:border-vault-border text-sm focus:outline-none focus:ring-2 focus:ring-vault-accent"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
            Objetivo
          </label>
          <input
            type="text"
            value={goal}
            onChange={(e) => setGoal(e.target.value)}
            placeholder="Ex.: Ganho de massa magra e força"
            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-vault-card border border-slate-200 dark:border-vault-border text-sm focus:outline-none focus:ring-2 focus:ring-vault-accent"
          />
        </div>

        <button
          type="submit"
          className="w-full py-2.5 rounded-xl bg-vault-accent text-white text-sm font-semibold hover:bg-vault-accentHover transition inline-flex items-center justify-center gap-2"
        >
          <Save className="w-4 h-4" />
          Salvar Perfil
        </button>
      </form>

      <div className="p-5 rounded-2xl bg-white dark:bg-vault-surface border border-slate-200 dark:border-vault-border space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-sm font-bold text-slate-900 dark:text-white">Aparência</div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              Modo escuro recomendado para uso na academia
            </div>
          </div>
          <button
            type="button"
            onClick={toggleTheme}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-vault-card border border-slate-200 dark:border-vault-border text-xs font-semibold"
          >
            {profile.theme === 'dark' ? (
              <>
                <Moon className="w-4 h-4 text-vault-accent" />
                Escuro
              </>
            ) : (
              <>
                <Sun className="w-4 h-4 text-amber-500" />
                Claro
              </>
            )}
          </button>
        </div>

        <div className="pt-3 border-t border-slate-100 dark:border-vault-border flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onExportBackup}
            className="flex-1 inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-vault-card border border-slate-200 dark:border-vault-border text-xs font-semibold hover:border-vault-accent transition"
          >
            <Download className="w-4 h-4" />
            Exportar Backup JSON
          </button>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="flex-1 inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-vault-card border border-slate-200 dark:border-vault-border text-xs font-semibold hover:border-vault-accent transition"
          >
            <Upload className="w-4 h-4" />
            Importar Backup JSON
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json"
            onChange={handleFileChange}
            className="hidden"
          />
        </div>
      </div>
    </div>
  )
}
