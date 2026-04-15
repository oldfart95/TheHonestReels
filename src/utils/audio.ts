import { Howl, Howler } from 'howler';

const simpleTone =
  'data:audio/wav;base64,UklGRlQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YTAAAAAAAP//AAD//wAA//8AAP//AAD//wAA//8AAP//AAD//wAA';

class AudioEngine {
  private click = new Howl({ src: [simpleTone], volume: 0.2 });
  private spin = new Howl({ src: [simpleTone], volume: 0.25, rate: 0.8 });
  private win = new Howl({ src: [simpleTone], volume: 0.35, rate: 1.2 });
  private ambience = new Howl({ src: [simpleTone], volume: 0.08, loop: true, rate: 0.55 });

  setMuted(muted: boolean) {
    Howler.mute(muted);
  }

  playClick(enabled: boolean) {
    if (enabled) this.click.play();
  }

  playSpin(enabled: boolean) {
    if (enabled) this.spin.play();
  }

  playWin(enabled: boolean, tier: 'small' | 'large') {
    if (!enabled) return;
    this.win.rate(tier === 'large' ? 1.4 : 1.1);
    this.win.play();
  }

  setMusic(enabled: boolean) {
    if (enabled) {
      if (!this.ambience.playing()) this.ambience.play();
    } else {
      this.ambience.stop();
    }
  }
}

export const audioEngine = new AudioEngine();
