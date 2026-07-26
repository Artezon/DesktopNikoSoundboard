import { reactive, onUnmounted } from "vue";
import JSZip from "jszip";
import type { ImageData, SoundEntry, CharaJSON } from "../types";
import { mimeFor, validFileName, revokeUrl } from "../utils";
import { useToast } from "./useToast";

function emptyImageData(): ImageData {
  return { blob: null, name: "", url: "", pixelArt: false };
}

function soundEntryData(blob: Blob, name: string): SoundEntry {
  return { blob, name, weight: 1, url: URL.createObjectURL(blob) };
}

const state = reactive({
  name: "",
  actionText: "",
  idle: emptyImageData(),
  speaking: emptyImageData(),
  sameAsIdle: false,
  sounds: [] as SoundEntry[],
  pitchEnabled: false,
  pitchMin: 0.95,
  pitchMax: 1.05,
  exportFilename: "",
  openCards: {
    identity: true,
    idleSprite: true,
    speakingSprite: true,
    sounds: true,
    pitch: true,
    exportCard: true,
  },
});

const { showToast } = useToast();
const activeAudio = reactive(new Set<HTMLAudioElement>());

export function useCharacter() {
  onUnmounted(() => {
    revokeUrl(state.idle.url);
    revokeUrl(state.speaking.url);
    state.sounds.forEach((s) => revokeUrl(s.url));
  });

  function acceptImage(file: File, target: ImageData) {
    if (!file.type.startsWith("image/")) {
      showToast("That's not an image file", true);
      return;
    }
    revokeUrl(target.url);
    target.blob = file;
    target.name = file.name;
    target.url = URL.createObjectURL(file);
  }

  function addSounds(files: FileList | File[]) {
    let added = 0;
    Array.from(files).forEach((file) => {
      if (!file.type.startsWith("audio/")) return;
      state.sounds.push(soundEntryData(file, file.name));
      added++;
    });
    if (!added) showToast("No audio files found in that drop", true);
  }

  function addAudioToNowPlaying(audio: HTMLAudioElement) {
    activeAudio.add(audio);
    const dec = () => activeAudio.delete(audio);
    audio.addEventListener("ended", dec);
    audio.addEventListener("error", dec);
  }

  function stopAllAudio() {
    activeAudio.forEach((a) => {
      a.pause();
      a.currentTime = 0;
    });
    activeAudio.clear();
  }

  function buildCharJson(): CharaJSON {
    const speakingSrc = state.sameAsIdle ? state.idle : state.speaking;
    const weights = state.sounds.map((s) => Number(s.weight) || 0);
    return {
      name: state.name.trim(),
      ...(state.actionText ? { action_text: state.actionText } : {}),
      images: {
        idle: {
          file: state.idle.name || "idle.png",
          pixel_art: state.idle.pixelArt,
        },
        speaking: {
          file: speakingSrc.name || state.idle.name || "idle.png",
          pixel_art: speakingSrc.pixelArt,
        },
      },
      sounds: state.sounds.map((s) => s.name),
      ...(weights.length > 0 && new Set(weights).size > 1 ? { sound_random_weights: weights } : {}),
      ...(state.pitchEnabled
        ? { pitch: [state.pitchMin, state.pitchMax] as [number, number] }
        : {}),
    };
  }

  async function doExport() {
    const name = state.name.trim();
    if (!name) {
      showToast("Enter a character name first", true);
      return;
    }
    if (!state.idle.blob) {
      showToast("Add an idle sprite first", true);
      return;
    }
    if (!state.sameAsIdle && !state.speaking.blob) {
      showToast("Add a speaking sprite first", true);
      return;
    }
    if (state.sounds.length === 0) {
      showToast("Add at least one sound first", true);
      return;
    }
    if (state.pitchEnabled) {
      if (
        state.pitchMin < 0.1 ||
        state.pitchMax < 0.1 ||
        state.pitchMin > 5 ||
        state.pitchMax > 5
      ) {
        showToast("Pitch must be between 0.1 and 5", true);
        return;
      }
    }
    if (state.sounds.some((s) => Number(s.weight) < 0)) {
      showToast("Sound weights cannot be negative", true);
      return;
    }
    state.name = name;
    const json = buildCharJson();
    const zip = new JSZip();
    zip.file("char.json", JSON.stringify(json, null, 4));
    if (state.idle.blob) zip.file(state.idle.name || "idle.png", state.idle.blob);
    const speakingSrc = state.sameAsIdle ? state.idle : state.speaking;
    if (!state.sameAsIdle && speakingSrc.blob && speakingSrc.name !== state.idle.name) {
      zip.file(speakingSrc.name, speakingSrc.blob);
    }
    state.sounds.forEach((s) => {
      if (s.blob) zip.file(s.name, s.blob);
    });
    try {
      const blob = await zip.generateAsync({
        type: "blob",
        compression: "DEFLATE",
        compressionOptions: { level: 9 },
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      const filename = validFileName(state.exportFilename || state.name || "character") + ".chara";
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      revokeUrl(url);
      showToast("Exported " + filename);
    } catch {
      showToast("Export failed", true);
    }
  }

  async function doImport(file: File) {
    try {
      const zip = await JSZip.loadAsync(file);
      const jsonFile = zip.file("char.json");
      if (!jsonFile) throw new Error("no char.json in archive");
      const json: CharaJSON = JSON.parse(await jsonFile.async("string"));

      revokeUrl(state.idle.url);
      revokeUrl(state.speaking.url);
      state.sounds.forEach((s) => revokeUrl(s.url));
      Object.assign(state, {
        name: (json.name || "").trim(),
        actionText: json.action_text || "",
        idle: emptyImageData(),
        speaking: emptyImageData(),
        sameAsIdle: false,
        sounds: [],
        pitchEnabled: false,
        pitchMin: 0.95,
        pitchMax: 1.05,
        exportFilename: "",
      });

      if (json.images?.idle) {
        const p = json.images.idle.file;
        const zf = zip.file(p);
        if (zf) {
          const buf = await zf.async("arraybuffer");
          acceptImage(new File([buf], p, { type: mimeFor(p) }), state.idle);
        }
        state.idle.pixelArt = json.images.idle.pixel_art ?? false;
      }
      if (json.images?.speaking) {
        const p = json.images.speaking.file;
        const same = json.images.idle && p === json.images.idle.file;
        state.sameAsIdle = same;
        if (!same) {
          const zf = zip.file(p);
          if (zf) {
            const buf = await zf.async("arraybuffer");
            acceptImage(new File([buf], p, { type: mimeFor(p) }), state.speaking);
          }
          state.speaking.pixelArt = json.images.speaking.pixel_art ?? false;
        }
      }
      const sounds = json.sounds || [];
      const weights = json.sound_random_weights || sounds.map(() => 1);
      for (let i = 0; i < sounds.length; i++) {
        const p = sounds[i];
        if (p == null) continue;
        const zf = zip.file(p);
        if (!zf) continue;
        const buf = await zf.async("arraybuffer");
        const entry = soundEntryData(new Blob([buf], { type: mimeFor(p) }), p);
        const weight = weights[i];
        entry.weight = weight != null ? weight : 1;
        state.sounds.push(entry);
      }
      if (json.pitch && json.pitch.length === 2) {
        state.pitchEnabled = true;
        state.pitchMin = json.pitch[0];
        state.pitchMax = json.pitch[1];
      }
      showToast("Loaded " + (state.name || file.name));
    } catch (err) {
      console.error(err);
      showToast("Character file read failed. The file may be corrupted or invalid", true);
    }
  }

  function fullReset() {
    revokeUrl(state.idle.url);
    revokeUrl(state.speaking.url);
    state.sounds.forEach((s) => revokeUrl(s.url));
    Object.assign(state, {
      name: "",
      actionText: "",
      idle: emptyImageData(),
      speaking: emptyImageData(),
      sameAsIdle: false,
      sounds: [],
      pitchEnabled: false,
      pitchMin: 0.95,
      pitchMax: 1.05,
      exportFilename: "",
    });
  }

  function removeIdleImage() {
    revokeUrl(state.idle.url);
    state.idle = emptyImageData();
  }

  function removeSpeakingImage() {
    revokeUrl(state.speaking.url);
    state.speaking = emptyImageData();
  }

  function removeSound(index: number) {
    const s = state.sounds[index];
    if (s) revokeUrl(s.url);
    state.sounds.splice(index, 1);
  }

  function previewSound(sound: SoundEntry) {
    try {
      const audio = new Audio(sound.url);
      addAudioToNowPlaying(audio);
      audio.play().catch(() => showToast("Couldn't play that file", true));
    } catch {}
  }

  function newCharacter() {
    fullReset();
    showToast("Started a new character");
  }

  return {
    state,
    acceptImage,
    addSounds,
    doExport,
    doImport,
    fullReset,
    removeIdleImage,
    removeSpeakingImage,
    removeSound,
    previewSound,
    addAudioToNowPlaying,
    stopAllAudio,
    activeAudio,
    newCharacter,
  };
}
