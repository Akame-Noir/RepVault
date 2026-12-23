import React, { useMemo, useState } from 'react'
import { Plus, Search } from 'lucide-react'
import { Modal } from '../../components/Modal'
import { MUSCLE_GROUPS } from '../../data/exercisesCatalog'
import { ExerciseCatalogItem } from '../../types/workout'

interface ExercisePickerModalProps {
  open: boolean
  catalog: ExerciseCatalogItem[]
  onClose: () => void
  onSelect: (exercise: ExerciseCatalogItem) => void
  onCreateCustom: (item: Omit<ExerciseCatalogItem, 'id' | 'isCustom'>) => ExerciseCatalogItem
}

export const ExercisePickerModal: React.FC<ExercisePickerModalProps> = ({
  open,
  catalog,
  onClose,
  onSelect,
  onCreateCustom,
}) => {
  const [search, setSearch] = useState('')
  const [selectedMuscle, setSelectedMuscle] = useState<string>('Todos')
  const [showCustomForm, setShowCustomForm] = useState(false)
  const [customName, setCustomName] = useState('')
  const [customMuscle, setCustomMuscle] = useState<string>(MUSCLE_GROUPS[0])
  const [customEquipment, setCustomEquipment] = useState('Máquina')

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return catalog.filter((ex) => {
      const matchMuscle = selectedMuscle === 'Todos' || ex.muscleGroup === selectedMuscle
      const matchSearch =
        !q ||
        ex.name.toLowerCase().includes(q) ||
        ex.muscleGroup.toLowerCase().includes(q) ||
        ex.equipment.toLowerCase().includes(q)
      return matchMuscle && matchSearch
    })
  }, [catalog, search, selectedMuscle])

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault()
    if (!customName.trim()) return
    const created = onCreateCustom({
      name: customName.trim(),
      muscleGroup: customMuscle,
      equipment: customEquipment.trim() || 'Livre',
    })
    setCustomName('')
    setShowCustomForm(false)
    onSelect(created)
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Adicionar Exercício"
      subtitle="Escolha no catálogo ou cadastre um exercício personalizado"
      maxWidthClass="max-w-xl"
    >
      <div className="space-y-4">
        {!showCustomForm ? (
          <>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Buscar exercício, músculo ou aparelho..."
                  className="w-full pl-10 pr-3 py-2.5 rounded-xl bg-slate-100 dark:bg-vault-card border border-slate-200 dark:border-vault-border text-sm focus:outline-none focus:ring-2 focus:ring-vault-accent"
                />
              </div>
              <button
                type="button"
                onClick={() => setShowCustomForm(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-vault-accent text-white text-xs font-semibold hover:bg-vault-accentHover transition shrink-0"
              >
                <Plus className="w-4 h-4" />
                Novo
              </button>
            </div>

            <div className="flex gap-1.5 overflow-x-auto pb-1">
              {['Todos', ...MUSCLE_GROUPS].map((group) => (
                <button
                  key={group}
                  type="button"
                  onClick={() => setSelectedMuscle(group)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition ${
                    selectedMuscle === group
                      ? 'bg-vault-accent text-white'
                      : 'bg-slate-100 dark:bg-vault-card text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-vault-border'
                  }`}
                >
                  {group}
                </button>
              ))}
            </div>

            <div className="max-h-72 overflow-y-auto space-y-2 pr-1">
              {filtered.length === 0 ? (
                <div className="text-center py-8 text-sm text-slate-500 dark:text-slate-400">
                  Nenhum exercício encontrado. Clique em <strong>Novo</strong> para cadastrar.
                </div>
              ) : (
                filtered.map((ex) => (
                  <button
                    key={ex.id}
                    type="button"
                    onClick={() => {
                      onSelect(ex)
                      onClose()
                    }}
                    className="w-full text-left p-3 rounded-xl bg-slate-50 dark:bg-vault-card border border-slate-200 dark:border-vault-border hover:border-vault-accent transition flex items-center justify-between gap-3"
                  >
                    <div>
                      <div className="font-semibold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                        {ex.name}
                        {ex.isCustom && (
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-vault-cyan/15 text-vault-cyan font-semibold">
                            Custom
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        {ex.muscleGroup} · {ex.equipment}
                      </div>
                    </div>
                    <span className="text-xs font-semibold text-vault-accent shrink-0">
                      + Incluir
                    </span>
                  </button>
                ))
              )}
            </div>
          </>
        ) : (
          <form onSubmit={handleCreate} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                Nome do exercício
              </label>
              <input
                type="text"
                required
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                placeholder="Ex.: Supino Declinado Articulado"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-vault-card border border-slate-200 dark:border-vault-border text-sm focus:outline-none focus:ring-2 focus:ring-vault-accent"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  Grupo muscular
                </label>
                <select
                  value={customMuscle}
                  onChange={(e) => setCustomMuscle(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-100 dark:bg-vault-card border border-slate-200 dark:border-vault-border text-sm focus:outline-none focus:ring-2 focus:ring-vault-accent"
                >
                  {MUSCLE_GROUPS.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  Equipamento
                </label>
                <input
                  type="text"
                  value={customEquipment}
                  onChange={(e) => setCustomEquipment(e.target.value)}
                  placeholder="Ex.: Máquina, Polia..."
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-100 dark:bg-vault-card border border-slate-200 dark:border-vault-border text-sm focus:outline-none focus:ring-2 focus:ring-vault-accent"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowCustomForm(false)}
                className="px-4 py-2 rounded-xl text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-vault-card"
              >
                Voltar
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-vault-accent text-white text-sm font-semibold hover:bg-vault-accentHover transition"
              >
                Salvar e Adicionar
              </button>
            </div>
          </form>
        )}
      </div>
    </Modal>
  )
}
