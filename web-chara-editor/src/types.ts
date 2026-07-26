export interface ImageData {
  blob: Blob | null;
  name: string;
  url: string;
  pixelArt: boolean;
}

export interface SoundEntry {
  blob: Blob | null;
  name: string;
  weight: number;
  url: string;
}

export interface CharaJSON {
  name: string;
  action_text?: string;
  images: {
    idle: { file: string; pixel_art: boolean };
    speaking: { file: string; pixel_art: boolean };
  };
  sounds: string[];
  sound_random_weights?: number[];
  pitch?: [number, number];
}
