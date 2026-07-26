<script setup lang="ts">
import { computed } from "vue";
import { useCharacter } from "../composables/useCharacter";
import { pickWeighted, randBetween } from "../utils";
import IconAudio from "./icons/IconAudio.vue";

const { state, addAudioToNowPlaying, stopAllAudio, activeAudio } = useCharacter();

function testSpeak() {
  if (!state.sounds.length) return;
  const chosen = pickWeighted(state.sounds);
  if (!chosen) return;
  try {
    const audio = new Audio(chosen.url);
    if (state.pitchEnabled) {
      audio.preservesPitch = false;
      audio.playbackRate = randBetween(state.pitchMin, state.pitchMax);
    }
    addAudioToNowPlaying(audio);
    audio.play().catch(() => {});
  } catch {}
}

const stageImageUrl = computed(() => {
  return activeAudio.size > 0
    ? state.sameAsIdle
      ? state.idle.url
      : state.speaking.url
    : state.idle.url;
});

const stagePixelArt = computed(() => {
  return activeAudio.size > 0
    ? state.sameAsIdle
      ? state.idle.pixelArt
      : state.speaking.pixelArt
    : state.idle.pixelArt;
});

const stageEmptyText = computed(() => {
  return activeAudio.size > 0
    ? state.sameAsIdle
      ? "Upload an idle sprite to see it here"
      : "Upload a speaking sprite to see it here"
    : "Upload an idle sprite to see it here";
});

const hasIdleImage = computed(() => !!state.idle.url);
const hasSpeakingImage = computed(() => !!state.speaking.url);
const stageNameText = computed(() => (state.name || "CHARACTER NAME").toUpperCase());
const stageActionText = computed(() => state.actionText);
</script>

<template>
  <div class="stage-col">
    <div class="stage-name pixel" v-text="stageNameText"></div>
    <div class="stage">
      <img
        v-if="
          activeAudio.size > 0 ? (state.sameAsIdle ? hasIdleImage : hasSpeakingImage) : hasIdleImage
        "
        :src="stageImageUrl"
        :class="{ pixelated: stagePixelArt }"
      />
      <div v-else class="empty-hint" v-text="stageEmptyText"></div>
    </div>
    <button class="btn primary" @click="testSpeak">
      <IconAudio height="1.5em" v-if="!stageActionText.trim()" />
      <span v-else>{{ stageActionText }}</span>
    </button>
    <button class="btn" @click="stopAllAudio">Stop all audio</button>
    <footer>
      Made by
      <strong
        ><a href="https://github.com/Artezon" target="_blank" rel="noopener">Artezon</a></strong
      >
      with ❤️ for using with
      <strong
        ><a href="https://github.com/Artezon/DesktopNikoSoundboard" target="_blank" rel="noopener"
          >this app</a
        ></strong
      >
    </footer>
  </div>
</template>

<style scoped>
.stage-col {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 20px;
  width: 100%;
  border-bottom: 1px solid var(--line);
}
.stage {
  background: var(--checker);
  border: 1px solid var(--line);
  border-radius: var(--radius);
  aspect-ratio: 1/1;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  overflow: hidden;
  width: 100%;
  max-width: 500px;
}
.stage img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}
.stage img.pixelated {
  image-rendering: pixelated;
}
.stage .empty-hint {
  color: var(--dim);
  font-size: 12px;
  text-align: center;
  padding: 20px;
  line-height: 1.6;
}
.stage-name {
  text-align: center;
  font-size: 14px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  max-width: 100%;
  flex-shrink: 0;
}
.btn {
  display: inline-flex;
  align-items: center;
  max-width: 100%;
  height: 3em;
}
.btn > span {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
footer {
  text-align: center;
  padding: 0;
  color: var(--dim);
  font-size: 12px;
}
footer a {
  color: inherit;
}
footer strong {
  color: var(--paper);
  font-weight: normal;
}
@media (min-width: 860px) {
  .stage-col {
    position: sticky;
    top: 128px;
    width: 360px;
    text-align: left;
    border-bottom: none;
    padding-right: 0 !important;
    max-height: calc(100vh - 128px);
    overflow-y: auto;
  }
}
</style>
