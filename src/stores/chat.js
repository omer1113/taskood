import { defineStore } from 'pinia'
import { ref } from 'vue'
import api from '@/services/api'
import { useTirednessStore } from './tiredness'
import { useTasksStore } from './tasks'

export const useChatStore = defineStore('chat', () => {
  const messages  = ref([greeting()])
  const loading   = ref(false)
  const error     = ref(null)

  function greeting() {
    return {
      id: 'init',
      role: 'assistant',
      content: "Hail, hero! I am Taskmaster — your guide through the realm of daily quests. Tell me of your weariness, or ask which quest awaits you this eve.",
      ts: Date.now()
    }
  }

  async function send(text) {
    if (!text.trim()) return
    error.value = null

    const userMsg = { id: Date.now().toString(), role: 'user', content: text.trim(), ts: Date.now() }
    messages.value.push(userMsg)
    loading.value = true

    const tiredness = useTirednessStore()
    const tasks     = useTasksStore()

    const context = {
      tiredness: tiredness.score,
      weather: tiredness.weather
        ? { description: tiredness.weather.description, temp: tiredness.weather.temp, humidity: tiredness.weather.humidity }
        : null,
      timeAway: tiredness.timeAway,
      steps: tiredness.steps || null,
      heartRate: tiredness.heartRate || null,
      tasks: tasks.pending.slice(0, 10).map(t => ({ title: t.title, description: t.description, difficulty: t.difficulty }))
    }

    // Only send role+content to the API (strip ui-only fields)
    const apiMessages = messages.value
      .filter(m => m.role === 'user' || m.role === 'assistant')
      .map(m => ({ role: m.role, content: m.content }))

    try {
      const { data } = await api.post('/api/chat', { messages: apiMessages, context })
      messages.value.push({
        id: Date.now().toString() + '_ai',
        role: 'assistant',
        content: data.content,
        ts: Date.now()
      })
    } catch (err) {
      error.value = err.response?.data?.error ?? 'The oracle is unavailable. Check your API key and backend.'
    } finally {
      loading.value = false
    }
  }

  function clear() {
    messages.value = [greeting()]
    error.value = null
  }

  return { messages, loading, error, send, clear }
})
