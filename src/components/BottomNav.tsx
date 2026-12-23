import React from 'react'
import { Dumbbell, Flame, User } from 'lucide-react'
import { AppTab } from '../types/workout'

interface BottomNavProps {
  activeTab: AppTab
  onChange: (tab: AppTab) => void
}

const NAV_ITEMS: { id: AppTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'today', label: 'Hoje', icon: Flame },
  { id: 'routines', label: 'Rotinas', icon: Dumbbell },
  { id: 'profile', label: 'Perfil', icon: User },
]

export const BottomNav: React.FC<BottomNavProps> = ({ activeTab, onChange }) => {
  return (
    <nav className="fixed bottom-0 inset-x-0 z-40 border-t border-slate-200 dark:border-vault-border bg-white/90 dark:bg-vault-surface/90 backdrop-blur-xl">
      <div className="max-w-3xl mx-auto grid grid-cols-3 h-16 px-2">
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
          const isActive = activeTab === id
          return (
            <button
              key={id}
              type="button"
              onClick={() => onChange(id)}
              className={`flex flex-col items-center justify-center gap-1 rounded-xl transition ${
                isActive
                  ? 'text-vault-accent font-semibold'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              <div
                className={`px-4 py-1 rounded-full transition ${
                  isActive ? 'bg-vault-accent/15' : 'bg-transparent'
                }`}
              >
                <Icon className="w-5 h-5" />
              </div>
              <span className="text-[11px] tracking-wide">{label}</span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}
