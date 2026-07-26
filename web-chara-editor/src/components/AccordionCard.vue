<template>
  <section class="card">
    <button
      type="button"
      class="card-summary"
      :aria-expanded="open"
      :aria-controls="uid"
      @click="toggle"
    >
      <span>{{ title }}</span>
      <svg class="chevron" :class="{ open }" viewBox="0 0 24 24" aria-hidden="true">
        <polyline
          points="6 15 12 9 18 15"
          fill="none"
          stroke="currentColor"
          stroke-width="2.5"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </svg>
    </button>
    <transition
      name="accordion"
      @enter="onEnter"
      @after-enter="onAfterEnter"
      @enter-cancelled="onAfterEnter"
      @leave="onLeave"
      @after-leave="onAfterLeave"
      @leave-cancelled="onAfterLeave"
    >
      <div class="card-body-wrap" :id="uid" v-if="open">
        <div class="card-body">
          <slot />
        </div>
      </div>
    </transition>
  </section>
</template>

<script setup lang="ts">
const props = defineProps<{
  title: string;
  open: boolean;
}>();

const emit = defineEmits<{
  (e: "update:open", value: boolean): void;
}>();

const uid = `accordion-${Math.random().toString(36).slice(2, 9)}`;

function toggle() {
  emit("update:open", !props.open);
}

function onEnter(el: Element) {
  const e = el as HTMLElement;
  e.style.overflow = "hidden";
  e.style.height = "0px";
  e.style.opacity = "0";
  requestAnimationFrame(() => {
    e.style.transition = "height 0.22s ease, opacity 0.18s ease";
    e.style.height = e.scrollHeight + "px";
    e.style.opacity = "1";
  });
}

function onAfterEnter(el: Element) {
  const e = el as HTMLElement;
  e.style.height = "";
  e.style.opacity = "";
  e.style.overflow = "";
  e.style.transition = "";
}

function onLeave(el: Element) {
  const e = el as HTMLElement;
  e.style.overflow = "hidden";
  e.style.height = e.scrollHeight + "px";
  e.style.opacity = "1";
  requestAnimationFrame(() => {
    e.style.transition = "height 0.22s ease, opacity 0.18s ease";
    e.style.height = "0px";
    e.style.opacity = "0";
  });
}

function onAfterLeave(el: Element) {
  const e = el as HTMLElement;
  e.style.height = "";
  e.style.opacity = "";
  e.style.overflow = "";
  e.style.transition = "";
}
</script>

<style scoped>
.card {
  background: transparent;
  border: 1px solid var(--line);
  border-radius: 10px;
  overflow: hidden;
}
.card-summary {
  width: 100%;
  background: rgba(var(--paper-rgb), 0.09);
  border: none;
  padding: 16px 18px;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 10px;
  font-weight: 600;
  font-size: 14px;
  font-family: inherit;
  color: var(--paper);
  user-select: none;
  text-align: left;
  transition: background 0.15s ease;
}
.card-summary:hover {
  background: rgba(var(--paper-rgb), 0.14);
}
.chevron {
  width: 16px;
  height: 16px;
  margin-left: auto;
  flex: none;
  color: var(--dim);
  transition: transform 0.25s ease;
}
.chevron.open {
  transform: rotate(180deg);
}
.card-body-wrap {
  background: rgba(var(--paper-rgb), 0.03);
}
.card-body {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 18px;
}
</style>
