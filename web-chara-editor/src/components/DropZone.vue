<template>
  <div
    class="dz"
    :class="{ drag: dragging }"
    :style="{
      opacity: disabled ? 0.4 : 1,
      pointerEvents: disabled ? 'none' : 'auto',
    }"
    tabindex="0"
    role="button"
    :aria-label="mainText || 'Upload ' + icon + ' file'"
    @click="onClick"
    @drop.prevent="onDrop"
    @dragover.prevent="dragging = true"
    @dragenter="dragging = true"
    @dragleave="dragging = false"
  >
    <div class="dz-icon" aria-hidden="true">
      <IconImage v-if="icon === 'image'" />
      <IconAudio v-else />
    </div>
    <div class="dz-title" v-if="mainText" v-text="mainText"></div>
    <div class="dz-sub" v-if="subText" v-text="subText"></div>
    <input
      type="file"
      ref="inputRef"
      :accept="accept"
      :multiple="multiple"
      @change="onFileChange"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from "vue";
import IconImage from "./icons/IconImage.vue";
import IconAudio from "./icons/IconAudio.vue";

const props = withDefaults(
  defineProps<{
    mainText?: string;
    subText?: string;
    icon: "image" | "audio";
    disabled?: boolean;
  }>(),
  {
    disabled: false,
  },
);

const emit = defineEmits<{
  (e: "files", files: FileList): void;
}>();

const dragging = ref(false);
const inputRef = ref<HTMLInputElement>();

const accept = computed(() => (props.icon === "image" ? "image/*" : "audio/*"));
const multiple = computed(() => props.icon === "audio");

function onClick() {
  if (props.disabled) return;
  inputRef.value?.click();
}

function onDrop(e: DragEvent) {
  if (props.disabled) return;
  dragging.value = false;
  const files = e.dataTransfer?.files;
  if (files?.length) emit("files", files);
}

function onFileChange(e: Event) {
  const input = e.target as HTMLInputElement;
  if (input.files?.length) emit("files", input.files);
  input.value = "";
}
</script>

<style scoped>
.dz {
  border: 1.5px dashed var(--line);
  border-radius: var(--radius);
  padding: 18px;
  text-align: center;
  cursor: pointer;
  transition:
    border-color 0.15s ease,
    background 0.15s ease;
  position: relative;
}
.dz:hover,
.dz.drag {
  border-color: var(--signal);
  background: rgba(var(--signal-rgb), 0.05);
}
.dz .dz-title {
  font-size: 13px;
  font-weight: 600;
}
.dz .dz-sub {
  font-size: 11px;
  color: var(--dim);
  margin-top: 4px;
}
.dz input[type="file"] {
  display: none;
}
.dz-icon {
  margin: 0 auto 10px;
  color: var(--dim);
  width: 28px;
  transition: color 0.15s ease;
}
.dz.drag .dz-icon,
.dz:hover .dz-icon {
  color: var(--signal);
}
</style>
