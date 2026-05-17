import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

const STORAGE_KEY = 'taskood_tasks'

function makeId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2)
}

const CATEGORY_META = {
  home:     { icon: 'mdi-home',           color: '#ff8a65', gradient: 'linear-gradient(135deg,#3e1f0d,#7b3a1e)' },
  work:     { icon: 'mdi-briefcase',      color: '#64b5f6', gradient: 'linear-gradient(135deg,#0d1f3e,#1a3a7b)' },
  health:   { icon: 'mdi-heart-pulse',    color: '#81c784', gradient: 'linear-gradient(135deg,#0d3e1a,#1a7b35)' },
  errands:  { icon: 'mdi-shopping',       color: '#ffd54f', gradient: 'linear-gradient(135deg,#3e350d,#7b6a1a)' },
  creative: { icon: 'mdi-palette',        color: '#ce93d8', gradient: 'linear-gradient(135deg,#2d0d3e,#5a1a7b)' },
  social:   { icon: 'mdi-account-group',  color: '#f48fb1', gradient: 'linear-gradient(135deg,#3e0d2a,#7b1a55)' },
}

// Difficulty → Hearthstone mana-style label + glow color
const DIFF_META = [
  null,
  { label: 'Trivial',    glow: '#81c784', rarity: 'common'    },
  { label: 'Easy',       glow: '#4fc3f7', rarity: 'common'    },
  { label: 'Simple',     glow: '#4dd0e1', rarity: 'rare'      },
  { label: 'Moderate',   glow: '#7986cb', rarity: 'rare'      },
  { label: 'Challenging',glow: '#9575cd', rarity: 'epic'      },
  { label: 'Hard',       glow: '#ba68c8', rarity: 'epic'      },
  { label: 'Intense',    glow: '#f06292', rarity: 'epic'      },
  { label: 'Grueling',   glow: '#ef5350', rarity: 'legendary' },
  { label: 'Heroic',     glow: '#ff7043', rarity: 'legendary' },
  { label: 'Legendary',  glow: '#ffd740', rarity: 'legendary' },
]

export const useTasksStore = defineStore('tasks', () => {
  const tasks = ref(load())

  function load() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) ?? defaultTasks()
    } catch {
      return defaultTasks()
    }
  }

  function save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks.value))
  }

  function defaultTasks() {
    return [
      { id: makeId(), title: 'Do the dishes', description: 'Clean up the kitchen sink', difficulty: 2, category: 'home',     completed: false, priority: 'medium', createdAt: Date.now() },
      { id: makeId(), title: 'Quick workout', description: '15-minute stretching or light exercise', difficulty: 5, category: 'health', completed: false, priority: 'high', createdAt: Date.now() },
      { id: makeId(), title: 'Reply to emails', description: 'Check inbox and respond to anything urgent', difficulty: 3, category: 'work', completed: false, priority: 'medium', createdAt: Date.now() },
      { id: makeId(), title: 'Grocery run', description: 'Pick up essentials from the store', difficulty: 4, category: 'errands', completed: false, priority: 'low', createdAt: Date.now() },
      { id: makeId(), title: 'Read a chapter', description: 'Wind down with a book', difficulty: 1, category: 'creative', completed: false, priority: 'low', createdAt: Date.now() },
    ]
  }

  const pending = computed(() => tasks.value.filter(t => !t.completed))
  const completed = computed(() => tasks.value.filter(t => t.completed))

  function add(task) {
    tasks.value.unshift({ id: makeId(), completed: false, createdAt: Date.now(), ...task })
    save()
  }

  function toggle(id) {
    const t = tasks.value.find(t => t.id === id)
    if (t) { t.completed = !t.completed; t.completedAt = t.completed ? Date.now() : null }
    save()
  }

  function remove(id) {
    tasks.value = tasks.value.filter(t => t.id !== id)
    save()
  }

  function update(id, patch) {
    const t = tasks.value.find(t => t.id === id)
    if (t) Object.assign(t, patch)
    save()
  }

  function bestTaskForTiredness(tiredness) {
    const maxDiff = Math.max(1, Math.ceil(10 * (1 - tiredness / 100)))
    const eligible = pending.value.filter(t => t.difficulty <= maxDiff)
    if (!eligible.length) return pending.value[0] ?? null
    return eligible.reduce((best, t) =>
      (t.difficulty > best.difficulty || (t.difficulty === best.difficulty && t.priority === 'high'))
        ? t : best, eligible[0])
  }

  return {
    tasks, pending, completed,
    add, toggle, remove, update,
    bestTaskForTiredness,
    categoryMeta: CATEGORY_META,
    diffMeta: DIFF_META,
  }
})
