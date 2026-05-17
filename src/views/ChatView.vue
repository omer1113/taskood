<script setup>
import { ref, nextTick, watch } from 'vue'
import { useChatStore } from '@/stores/chat'
import { useTirednessStore } from '@/stores/tiredness'

const chat      = useChatStore()
const tiredness = useTirednessStore()
const input     = ref('')
const scrollEl  = ref(null)

async function send() {
  const text = input.value.trim()
  if (!text || chat.loading) return
  input.value = ''
  await chat.send(text)
}

function onKeydown(e) {
  if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send() }
}

watch(() => chat.messages.length, async () => {
  await nextTick()
  if (scrollEl.value) scrollEl.value.scrollTop = scrollEl.value.scrollHeight
}, { flush: 'post' })

const quickPrompts = [
  "What quest should I tackle today?",
  "I'm exhausted, what's the easiest task?",
  "Give me a pep talk!",
  "Summarize my pending quests",
]
</script>

<template>
  <div class="page-content cv">
    <!-- Header -->
    <header class="cv-header">
      <div class="cv-avatar">
        <v-icon color="#c9a84c" size="28">mdi-wizard-hat</v-icon>
      </div>
      <div>
        <h2 class="cv-title font-fantasy text-gold">The Oracle</h2>
        <p class="cv-subtitle text-dim">Powered by Claude AI</p>
      </div>
      <v-btn icon="mdi-refresh" size="small" variant="text" color="secondary"
        style="margin-left:auto" @click="chat.clear()" />
    </header>

    <!-- Fatigue ribbon -->
    <div class="cv-fatigue-ribbon">
      <v-icon size="14" :color="tiredness.color">mdi-lightning-bolt</v-icon>
      <span>Fatigue: <strong :style="{ color: tiredness.color }">{{ tiredness.label }} ({{ tiredness.score }}/100)</strong></span>
    </div>

    <!-- Messages -->
    <div ref="scrollEl" class="cv-messages">
      <div
        v-for="msg in chat.messages"
        :key="msg.id"
        class="cv-msg"
        :class="msg.role"
      >
        <div v-if="msg.role === 'assistant'" class="cv-msg-avatar">
          <v-icon size="16" color="#c9a84c">mdi-wizard-hat</v-icon>
        </div>
        <div class="cv-msg-bubble">
          <p>{{ msg.content }}</p>
          <span class="cv-msg-ts">{{ new Date(msg.ts).toLocaleTimeString([], { hour:'2-digit', minute:'2-digit' }) }}</span>
        </div>
      </div>

      <!-- Typing indicator -->
      <div v-if="chat.loading" class="cv-msg assistant">
        <div class="cv-msg-avatar"><v-icon size="16" color="#c9a84c">mdi-wizard-hat</v-icon></div>
        <div class="cv-msg-bubble cv-typing">
          <span /><span /><span />
        </div>
      </div>

      <!-- Error -->
      <div v-if="chat.error" class="cv-error">
        <v-icon size="14" color="error">mdi-alert</v-icon>
        {{ chat.error }}
      </div>
    </div>

    <!-- Quick prompts -->
    <div class="cv-quick-wrap" v-if="chat.messages.length <= 1">
      <div class="cv-quick-scroll">
        <button
          v-for="p in quickPrompts"
          :key="p"
          class="cv-quick-chip"
          @click="input = p; send()"
        >{{ p }}</button>
      </div>
    </div>

    <!-- Input bar -->
    <div class="cv-input-bar">
      <v-textarea
        v-model="input"
        placeholder="Ask the Oracle…"
        variant="outlined"
        color="primary"
        density="compact"
        rows="1"
        auto-grow
        max-rows="4"
        hide-details
        class="cv-input-field"
        @keydown="onKeydown"
        :disabled="chat.loading"
      />
      <v-btn
        icon="mdi-send"
        :color="input.trim() ? 'primary' : 'secondary'"
        :disabled="!input.trim() || chat.loading"
        variant="tonal"
        size="default"
        class="cv-send-btn"
        @click="send"
      />
    </div>
  </div>
</template>

<style scoped>
.cv {
  display: flex;
  flex-direction: column;
  height: 100dvh;
  padding: 0 0 60px;
}

.cv-header {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 16px 10px;
  border-bottom: 1px solid rgba(201,168,76,0.15);
  flex-shrink: 0;
}
.cv-avatar {
  width: 44px; height: 44px;
  border-radius: 50%;
  background: radial-gradient(circle, #2a1a50, #0a0820);
  border: 1px solid rgba(201,168,76,0.4);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.cv-title { font-size: 18px; }
.cv-subtitle { font-size: 11px; }

.cv-fatigue-ribbon {
  display: flex;
  align-items: center;
  gap: 5px;
  padding: 5px 16px;
  font-size: 12px;
  color: var(--hs-text-dim);
  background: rgba(255,255,255,0.02);
  border-bottom: 1px solid rgba(255,255,255,0.05);
  flex-shrink: 0;
}

.cv-messages {
  flex: 1;
  overflow-y: auto;
  padding: 12px 14px 8px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  scroll-behavior: smooth;
}

.cv-msg {
  display: flex;
  gap: 8px;
  max-width: 88%;
}
.cv-msg.user {
  flex-direction: row-reverse;
  align-self: flex-end;
}
.cv-msg.assistant { align-self: flex-start; }

.cv-msg-avatar {
  width: 28px; height: 28px;
  border-radius: 50%;
  background: rgba(201,168,76,0.1);
  border: 1px solid rgba(201,168,76,0.25);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  align-self: flex-end;
}

.cv-msg-bubble {
  background: rgba(28,16,48,0.9);
  border: 1px solid rgba(201,168,76,0.18);
  border-radius: 16px;
  padding: 10px 13px;
}
.cv-msg.user .cv-msg-bubble {
  background: rgba(106,63,160,0.35);
  border-color: rgba(106,63,160,0.4);
}
.cv-msg-bubble p {
  font-family: var(--font-body);
  font-size: 14px;
  color: #e0cfa0;
  line-height: 1.5;
  white-space: pre-wrap;
}
.cv-msg-ts {
  font-size: 9px;
  color: #5a4a6a;
  display: block;
  text-align: right;
  margin-top: 4px;
}

/* Typing dots */
.cv-typing {
  display: flex !important;
  align-items: center;
  gap: 4px;
  padding: 12px 16px !important;
}
.cv-typing span {
  width: 6px; height: 6px;
  border-radius: 50%;
  background: #c9a84c;
  animation: cvDot 1.2s infinite ease-in-out;
}
.cv-typing span:nth-child(2) { animation-delay: 0.2s; }
.cv-typing span:nth-child(3) { animation-delay: 0.4s; }
@keyframes cvDot {
  0%, 80%, 100% { opacity: 0.2; transform: scale(0.8); }
  40%            { opacity: 1;   transform: scale(1.1); }
}

.cv-error {
  font-size: 12px;
  color: #ef5350;
  display: flex;
  align-items: center;
  gap: 5px;
  background: rgba(239,83,80,0.08);
  border: 1px solid rgba(239,83,80,0.2);
  border-radius: 10px;
  padding: 8px 12px;
}

/* Quick prompts */
.cv-quick-wrap { padding: 0 14px 6px; flex-shrink: 0; }
.cv-quick-scroll { display: flex; gap: 7px; overflow-x: auto; scrollbar-width: none; }
.cv-quick-scroll::-webkit-scrollbar { display: none; }
.cv-quick-chip {
  white-space: nowrap;
  padding: 6px 12px;
  border-radius: 16px;
  border: 1px solid rgba(201,168,76,0.25);
  background: rgba(201,168,76,0.06);
  color: var(--hs-gold);
  font-size: 11.5px;
  font-family: var(--font-body);
  cursor: pointer;
  transition: background 0.15s;
}
.cv-quick-chip:hover { background: rgba(201,168,76,0.14); }

/* Input bar */
.cv-input-bar {
  display: flex;
  align-items: flex-end;
  gap: 8px;
  padding: 8px 12px 10px;
  border-top: 1px solid rgba(201,168,76,0.15);
  background: rgba(10,8,26,0.7);
  backdrop-filter: blur(10px);
  flex-shrink: 0;
}
.cv-input-field { flex: 1; }
.cv-send-btn { flex-shrink: 0; }
</style>
