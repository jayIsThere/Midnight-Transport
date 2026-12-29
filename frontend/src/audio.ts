class SoundEngine {
  private ctx: AudioContext | null = null;
  private osc: OscillatorNode | null = null;
  private gain: GainNode | null = null;
  private muted = false;

  init() {
    if (!this.ctx) {
      this.ctx = new AudioContext();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  playBgm(bgmKey: string) {
    this.init();
    this.stopBgm();
    if (!this.ctx || this.muted) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    if (bgmKey === 'ambient_hum') {
      osc.type = 'sine';
      osc.frequency.value = 60; // 형광등 60Hz 윙 소리
      gain.gain.value = 0.04;
    } else if (bgmKey === 'tension') {
      osc.type = 'sawtooth';
      osc.frequency.value = 48; // 낮고 무거운 긴장감
      gain.gain.value = 0.03;
    } else if (bgmKey === 'glitch') {
      osc.type = 'square';
      osc.frequency.value = 110; // 날카로운 에러음 느낌
      gain.gain.value = 0.025;
    }

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();

    this.osc = osc;
    this.gain = gain;
  }

  stopBgm() {
    if (this.osc) {
      try {
        this.osc.stop();
        this.osc.disconnect();
      } catch {}
      this.osc = null;
    }
  }

  toggleMute(currentBgm?: string) {
    this.muted = !this.muted;
    if (this.muted) {
      this.stopBgm();
    } else if (currentBgm) {
      this.playBgm(currentBgm);
    }
    return this.muted;
  }
}

export const soundEngine = new SoundEngine();
