import strikethroughSound from "@/sounds/strikethrough.wav";

let strikeAudio: HTMLAudioElement | null = null;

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
