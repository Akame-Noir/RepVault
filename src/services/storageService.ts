import { ExerciseCatalogItem, RepVaultBackup, UserProfile, WorkoutPlan } from '../types/workout'

const KEYS = {
  PROFILE: 'repvault_v1_profile',
  PLANS: 'repvault_v1_plans',
  CUSTOM_EXERCISES: 'repvault_v1_custom_exercises',
} as const

export const DEFAULT_PROFILE: UserProfile = {
  fullName: 'Atleta RepVault',
  weightKg: null,
  heightCm: null,
  goal: 'Hipertrofia e progressão de carga',
  theme: 'dark',
}

export const storageService = {
  getProfile(): UserProfile {
    try {
      const raw = localStorage.getItem(KEYS.PROFILE)
      if (!raw) return DEFAULT_PROFILE
      return { ...DEFAULT_PROFILE, ...JSON.parse(raw) }
    } catch {
      return DEFAULT_PROFILE
    }
  },

  saveProfile(profile: UserProfile): void {
    localStorage.setItem(KEYS.PROFILE, JSON.stringify(profile))
  },

  getPlans(): WorkoutPlan[] {
    try {
      const raw = localStorage.getItem(KEYS.PLANS)
      if (!raw) return []
      const parsed = JSON.parse(raw)
      return Array.isArray(parsed) ? parsed : []
    } catch {
      return []
    }
  },

  savePlans(plans: WorkoutPlan[]): void {
    localStorage.setItem(KEYS.PLANS, JSON.stringify(plans))
  },

  getCustomExercises(): ExerciseCatalogItem[] {
    try {
      const raw = localStorage.getItem(KEYS.CUSTOM_EXERCISES)
      if (!raw) return []
      const parsed = JSON.parse(raw)
      return Array.isArray(parsed) ? parsed : []
    } catch {
      return []
    }
  },

  saveCustomExercises(exercises: ExerciseCatalogItem[]): void {
    localStorage.setItem(KEYS.CUSTOM_EXERCISES, JSON.stringify(exercises))
  },

  exportBackup(): RepVaultBackup {
    return {
      version: '0.1.0',
      exportedAt: new Date().toISOString(),
      profile: this.getProfile(),
      customExercises: this.getCustomExercises(),
      plans: this.getPlans(),
    }
  },

  importBackup(backup: RepVaultBackup): {
    profile: UserProfile
    customExercises: ExerciseCatalogItem[]
    plans: WorkoutPlan[]
  } {
    const profile = { ...DEFAULT_PROFILE, ...(backup.profile || {}) }
    const customExercises = Array.isArray(backup.customExercises) ? backup.customExercises : []
    const plans = Array.isArray(backup.plans) ? backup.plans : []

    this.saveProfile(profile)
    this.saveCustomExercises(customExercises)
    this.savePlans(plans)

    return { profile, customExercises, plans }
  },
}
