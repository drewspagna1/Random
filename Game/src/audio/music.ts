// src/audio/music.ts

export class MusicEngine {
  private audio: HTMLAudioElement | null = null;

  start(): void {
    if (this.audio) return;
    this.audio = new Audio('/background_music.mp3');
    this.audio.loop = true;
    this.audio.volume = 0.4;
    this.audio.play().catch(() => {
      // Autoplay blocked — will retry on next user gesture
      this.audio = null;
    });
  }

  stop(): void {
    this.audio?.pause();
    this.audio = null;
  }
}
