<template>
  <div class="form-panel">
    <AccordionCard title="Identity" v-model:open="state.openCards.identity">
      <label class="field">
        <span class="label-text">Character name</span>
        <input type="text" maxlength="64" v-model="state.name" />
      </label>
      <label class="field">
        <span class="label-text">Action button text (optional)</span>
        <input type="text" maxlength="32" v-model="state.actionText" />
      </label>
    </AccordionCard>

    <AccordionCard title="Idle sprite" v-model:open="state.openCards.idleSprite">
      <p class="hint">Shown when the character is resting.</p>
      <DropZone
        icon="image"
        main-text="Drop an image or click to browse"
        @files="(f) => acceptImage(f[0]!, state.idle)"
      />
      <div v-if="state.idle.url" class="file-list">
        <div class="image-row">
          <div class="thumb">
            <img :src="state.idle.url" :class="{ pixelated: state.idle.pixelArt }" alt="" />
          </div>
          <span class="name" v-text="state.idle.name"></span>
          <button class="remove" title="Remove" @click="removeIdleImage">&times;</button>
        </div>
      </div>
      <label class="checkline">
        <input type="checkbox" v-model="state.idle.pixelArt" />
        Pixel art (keep pixels sharp, no antialiasing)
      </label>
    </AccordionCard>

    <AccordionCard title="Speaking sprite" v-model:open="state.openCards.speakingSprite">
      <p class="hint">Shown when the sound plays.</p>
      <label class="checkline same-as-idle">
        <input type="checkbox" v-model="state.sameAsIdle" />
        Same image as idle
      </label>
      <DropZone
        icon="image"
        main-text="Drop an image or click to browse"
        :disabled="state.sameAsIdle"
        @files="(f) => acceptImage(f[0]!, state.speaking)"
      />
      <div v-if="state.speaking.url && !state.sameAsIdle" class="file-list">
        <div class="image-row">
          <div class="thumb">
            <img :src="state.speaking.url" :class="{ pixelated: state.speaking.pixelArt }" alt="" />
          </div>
          <span class="name" v-text="state.speaking.name"></span>
          <button class="remove" title="Remove" @click="removeSpeakingImage">&times;</button>
        </div>
      </div>
      <label class="checkline">
        <input type="checkbox" v-model="state.speaking.pixelArt" />
        Pixel art (keep pixels sharp, no antialiasing)
      </label>
    </AccordionCard>

    <AccordionCard title="Sounds" v-model:open="state.openCards.sounds">
      <p class="hint">
        Add one or more audio clips. Weight sets how often each one is picked - clips with a higher
        weight play more often, than with a lower one. Weights are relative and don't need to add up
        to 1 or any particular number.
      </p>
      <DropZone
        icon="audio"
        main-text="Drop audio files or click to browse"
        @files="(f) => addSounds(f)"
      />
      <div v-if="state.sounds.length > 0" class="file-list">
        <template v-for="(sound, i) in state.sounds" :key="sound.name">
          <div class="sound-row">
            <button class="play" title="Preview" @click="previewSound(sound)">&#9658;</button>
            <span class="name" v-text="sound.name"></span>
            <span class="weight-wrap">
              weight
              <input type="number" min="0" step="0.05" v-model.number="sound.weight" />
            </span>
            <button class="remove" title="Remove" @click="removeSound(i)">&times;</button>
          </div>
        </template>
      </div>
    </AccordionCard>

    <AccordionCard title="Pitch variation" v-model:open="state.openCards.pitch">
      <label class="checkline">
        <input type="checkbox" v-model="state.pitchEnabled" />
        Randomize pitch each time a sound plays
      </label>
      <div class="pitch-range" :class="{ disabled: !state.pitchEnabled }">
        <label class="field">
          <span class="label-text">Min</span>
          <input
            type="number"
            min="0.1"
            max="5"
            step="0.01"
            v-model.number="state.pitchMin"
            :disabled="!state.pitchEnabled"
          />
        </label>
        <label class="field">
          <span class="label-text">Max</span>
          <input
            type="number"
            min="0.1"
            max="5"
            step="0.01"
            v-model.number="state.pitchMax"
            :disabled="!state.pitchEnabled"
          />
        </label>
      </div>
    </AccordionCard>

    <AccordionCard title="Export" v-model:open="state.openCards.exportCard">
      <div class="export-bar">
        <label class="field">
          <span class="label-text">File name</span>
          <span class="input-wrap">
            <input type="text" :placeholder="exportPlaceholder" v-model="state.exportFilename" />
            <span class="chara-ext">.chara</span>
          </span>
        </label>
        <button class="btn primary" @click="doExport">Export character</button>
      </div>
    </AccordionCard>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import AccordionCard from "./AccordionCard.vue";
import DropZone from "./DropZone.vue";
import { validFileName } from "../utils";
import { useCharacter } from "../composables/useCharacter";

const {
  state,
  acceptImage,
  addSounds,
  doExport,
  removeIdleImage,
  removeSpeakingImage,
  removeSound,
  previewSound,
} = useCharacter();

const exportPlaceholder = computed(() => validFileName(state.name || "character"));
</script>

<style scoped>
.form-panel {
  overflow: hidden;
}
.form-panel > :not(:last-child) {
  margin-bottom: 24px;
}
.hint {
  color: var(--dim);
  font-size: 12px;
  margin: 0;
  line-height: 1.5;
}
label.field {
  display: block;
}
label.field .label-text {
  display: block;
  font-size: 12px;
  color: var(--dim);
  margin-bottom: 6px;
}
input[type="text"],
input[type="number"] {
  width: 100%;
  background: var(--void);
  border: 1px solid var(--line);
  color: var(--paper);
  padding: 10px 12px;
  border-radius: var(--radius);
  font-family: "Space Grotesk Variable", sans-serif;
  font-size: 14px;
}
input[type="text"]:focus,
input[type="number"]:focus {
  border-color: var(--signal);
}
input[type="text"]::placeholder {
  color: var(--placeholder);
}
.checkline {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: var(--paper);
  cursor: pointer;
}
input[type="checkbox"] {
  width: 16px;
  height: 16px;
  margin: 0;
  cursor: pointer;
  accent-color: var(--signal);
  border-radius: 2px;
}
input[type="checkbox"]:not(:checked) {
  appearance: none;
  background: var(--dim);
  border: none;
}
.file-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.sound-row {
  display: flex;
  align-items: center;
  gap: 10px;
  background: var(--void);
  border: 1px solid var(--line);
  border-radius: var(--radius);
  padding: 8px 10px;
}
.sound-row .name {
  flex: 1;
  font-size: 12px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.sound-row .weight-wrap {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 11px;
  color: var(--dim);
}
.sound-row input[type="number"] {
  width: 64px;
  padding: 6px 8px;
  font-size: 12px;
}
.sound-row button.play {
  background: none;
  border: 1px solid var(--line);
  color: var(--signal);
  width: 26px;
  height: 26px;
  border-radius: var(--radius);
  cursor: pointer;
  flex: none;
  font-size: 11px;
}
.sound-row button.remove {
  background: none;
  border: none;
  color: var(--dim);
  cursor: pointer;
  font-size: 16px;
  line-height: 1;
  flex: none;
}
.sound-row button.remove:hover {
  color: var(--danger);
}
.image-row {
  display: flex;
  align-items: center;
  gap: 10px;
  background: var(--void);
  border: 1px solid var(--line);
  border-radius: var(--radius);
  padding: 8px 10px;
}
.image-row .thumb {
  width: 32px;
  height: 32px;
  flex: none;
  background: var(--checker);
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid var(--line);
  overflow: hidden;
}
.image-row .thumb img {
  max-width: 100%;
  max-height: 100%;
}
.image-row .thumb img.pixelated {
  image-rendering: pixelated;
}
.image-row .name {
  flex: 1;
  font-size: 12px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.image-row button.remove {
  background: none;
  border: none;
  color: var(--dim);
  cursor: pointer;
  font-size: 16px;
  line-height: 1;
  flex: none;
}
.image-row button.remove:hover {
  color: var(--danger);
}
.pitch-range {
  display: flex;
  gap: 12px;
  align-items: center;
}
.pitch-range .field {
  flex: 1;
  margin-bottom: 0;
}
.pitch-range.disabled {
  opacity: 0.4;
  pointer-events: none;
}
.export-bar {
  display: flex;
  gap: 10px;
  align-items: flex-end;
  flex-wrap: wrap;
}
.export-bar .field {
  flex: 1;
  min-width: 180px;
  margin-bottom: 0;
}
.input-wrap {
  position: relative;
}
.chara-ext {
  position: absolute;
  right: 12px;
  top: 50%;
  transform: translateY(-50%);
  color: var(--dim);
  font-size: 13px;
  pointer-events: none;
}
.input-wrap input {
  padding-right: 50px;
}
</style>
