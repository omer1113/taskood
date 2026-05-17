<script setup>
import { ref, watch } from 'vue'
import { useTasksStore } from '@/stores/tasks'

const props = defineProps({
  modelValue: Boolean,
  editTask: { type: Object, default: null },
})
const emit = defineEmits(['update:modelValue'])

const tasksStore = useTasksStore()

const form = ref(fresh())
function fresh() {
  return { title: '', description: '', difficulty: 3, category: 'home', priority: 'medium' }
}

watch(() => props.editTask, (t) => {
  if (t) form.value = { title: t.title, description: t.description ?? '', difficulty: t.difficulty, category: t.category, priority: t.priority ?? 'medium' }
  else   form.value = fresh()
}, { immediate: true })

const categories = [
  { value: 'home',     label: 'Home'     },
  { value: 'work',     label: 'Work'     },
  { value: 'health',   label: 'Health'   },
  { value: 'errands',  label: 'Errands'  },
  { value: 'creative', label: 'Creative' },
  { value: 'social',   label: 'Social'   },
]

const priorities = [
  { value: 'low',    label: 'Low'    },
  { value: 'medium', label: 'Medium' },
  { value: 'high',   label: 'High'   },
]

function submit() {
  if (!form.value.title.trim()) return
  if (props.editTask) {
    tasksStore.update(props.editTask.id, { ...form.value })
  } else {
    tasksStore.add({ ...form.value })
  }
  emit('update:modelValue', false)
  form.value = fresh()
}

function close() {
  emit('update:modelValue', false)
  form.value = fresh()
}

const diffLabel = (d) => tasksStore.diffMeta[d]?.label ?? d
</script>

<template>
  <v-dialog :model-value="modelValue" @update:model-value="close" max-width="380">
    <v-card class="atd-card" rounded="xl">
      <v-card-title class="atd-title font-fantasy text-gold">
        <v-icon start color="primary">{{ editTask ? 'mdi-pencil' : 'mdi-plus-circle' }}</v-icon>
        {{ editTask ? 'Edit Quest' : 'New Quest' }}
      </v-card-title>

      <v-card-text class="pa-4">
        <v-text-field
          v-model="form.title"
          label="Quest Name" variant="outlined"
          color="primary" density="compact"
          placeholder="What needs to be done?"
          class="mb-3"
        />

        <v-textarea
          v-model="form.description"
          label="Description (optional)" variant="outlined"
          color="primary" density="compact" rows="2"
          class="mb-3"
        />

        <!-- Difficulty slider with mana visual -->
        <div class="atd-diff-row mb-3">
          <label class="atd-label">
            Difficulty:
            <span class="atd-diff-val" :style="{ color: tasksStore.diffMeta[form.difficulty]?.glow }">
              {{ form.difficulty }} — {{ diffLabel(form.difficulty) }}
            </span>
          </label>
          <v-slider
            v-model="form.difficulty"
            :min="1" :max="10" :step="1"
            :color="tasksStore.diffMeta[form.difficulty]?.glow ?? 'primary'"
            track-color="rgba(255,255,255,0.12)"
            thumb-label hide-details
          />
        </div>

        <v-select
          v-model="form.category"
          :items="categories" item-title="label" item-value="value"
          label="Category" variant="outlined" color="primary"
          density="compact" class="mb-3"
        />

        <v-select
          v-model="form.priority"
          :items="priorities" item-title="label" item-value="value"
          label="Priority" variant="outlined" color="primary"
          density="compact"
        />
      </v-card-text>

      <v-card-actions class="pa-4 pt-0">
        <v-btn variant="text" color="secondary" @click="close">Cancel</v-btn>
        <v-spacer />
        <v-btn class="hs-btn-gold" :disabled="!form.title.trim()" @click="submit">
          {{ editTask ? 'Save' : 'Add Quest' }}
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<style scoped>
.atd-card {
  background: linear-gradient(160deg, #1c1030, #14102a) !important;
  border: 1px solid rgba(201,168,76,0.3) !important;
}
.atd-title {
  font-size: 16px !important;
  padding: 16px 16px 0 !important;
}
.atd-label {
  font-size: 12px;
  color: var(--hs-text-dim);
  display: block;
  margin-bottom: 4px;
}
.atd-diff-val {
  font-family: var(--font-fantasy);
  font-weight: 700;
}
.atd-diff-row { padding: 0 2px; }
</style>
