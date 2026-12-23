export type ThemeMode = 'dark' | 'light'

export type AppTab = 'today' | 'routines' | 'profile'

export interface UserProfile {
  fullName: string
  weightKg: number | null
  heightCm: number | null
  goal: string
  theme: ThemeMode
}

export interface ExerciseCatalogItem {
  id: string
  name: string
  muscleGroup: string
  equipment: string
  defaultSubstituteId?: string
  isCustom?: boolean
}

export interface PlanExercise {
  id: string
  exerciseId: string
  substituteExerciseId?: string
  exerciseOrder: number
  targetSets: number
  targetReps: string
  restSeconds: number
  targetRir: number | null
  notes?: string
}

export interface WorkoutDay {
  id: string
  name: string
  focus: string
  dayOrder: number
  weekday: number | null
  exercises: PlanExercise[]
}

export interface WorkoutPlan {
  id: string
  name: string
  description: string
  isActive: boolean
  createdAt: string
  updatedAt: string
  days: WorkoutDay[]
}

export interface RepVaultBackup {
  version: string
  exportedAt: string
  profile: UserProfile
  customExercises: ExerciseCatalogItem[]
  plans: WorkoutPlan[]
}
