<script setup lang="ts">
import { ref } from "vue";

const emit = defineEmits<{
  (e: "new"): void;
  (e: "import-file", file: File): void;
}>();

const importInput = ref<HTMLInputElement>();

function clickImportInput() {
  importInput.value?.click();
}

function onImportFileChange(e: Event) {
  const input = e.target as HTMLInputElement;
  const file = input.files?.[0];
  if (!file) return;
  emit("import-file", file);
  input.value = "";
}
</script>

<template>
  <header>
    <div class="brand">
      <div class="mark" aria-hidden="true"></div>
      <div>
        <svg
          viewBox="0 0 245 13"
          class="pixel heading-svg"
          aria-label="CHARACTER EDITOR"
          role="heading"
          aria-level="1"
          xmlns="http://www.w3.org/2000/svg"
        >
          <text x="0" y="15" fill="var(--paper)" font-size="15">CHARACTER EDITOR</text>
        </svg>
        <p>Build a desktop companion</p>
      </div>
    </div>
    <div class="actions">
      <button class="btn ghost" @click="$emit('new')">New character</button>
      <button class="btn ghost" @click="clickImportInput">Load from file</button>
      <input
        type="file"
        ref="importInput"
        accept=".chara"
        class="import-input"
        @change="onImportFileChange"
      />
    </div>
  </header>
</template>

<style scoped>
header {
  margin: 0 24px 24px;
  padding: 20px;
  border: 1px solid var(--line);
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
  top: 24px;
  z-index: 10;
  background: rgba(var(--panel-rgb), 0.5);
  background-image: var(--bg-glow);
}
header .brand {
  display: flex;
  align-items: center;
  gap: 14px;
}
header .brand .mark {
  width: 34px;
  height: 34px;
  background: var(--signal);
  flex: none;
  image-rendering: pixelated;
  clip-path: polygon(0 0, 100% 0, 100% 70%, 70% 70%, 70% 100%, 30% 100%, 30% 70%, 0 70%);
}
header .heading-svg {
  display: block;
  width: 100%;
  max-width: 260px;
  height: auto;
}
header p {
  margin: 5px 0 -4px;
  color: var(--dim);
  font-size: 13px;
}
header .actions {
  display: flex;
  gap: 10px;
  align-items: center;
}
.import-input {
  display: none;
}
@media (min-width: 860px) {
  header {
    position: sticky;
    backdrop-filter: blur(15px);
  }
}
</style>
