import strikethroughSound from "@/sounds/strikethrough.wav";
import wolfHowlSound from "@/sounds/wolf-howl.mp3";

let strikeAudio: HTMLAudioElement | null = null;
let wolfHowlAudio: HTMLAudioElement | null = null;

/** Plays the task strike-through sound using one shared audio element. */
export const playStrikeSound = () => {
  try {
    strikeAudio ??= new Audio(strikethroughSound);
    strikeAudio.currentTime = 0;
    void strikeAudio.play().catch(() => undefined);
  } catch {
    // Audio is optional; ignore playback failures.
  }
};

/** Plays the Full Moon Wolf howl clip (public domain U.S. Fish & Wildlife Service). */
export const playWolfHowlSound = () => {
  try {
    wolfHowlAudio ??= new Audio(wolfHowlSound);
    wolfHowlAudio.volume = 0.65;
    wolfHowlAudio.currentTime = 0;
    void wolfHowlAudio.play().catch(() => undefined);
  } catch {
    // Audio is optional; ignore playback failures.
  }
};
