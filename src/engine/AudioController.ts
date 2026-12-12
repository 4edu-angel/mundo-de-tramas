"use client";

/**
 * AudioController — Síntese procedural de efeitos sonoros medievais via Web Audio API.
 * Produz sons sutis e orgânicos de couro, pergaminho, atrito de arraste e fechamento
 * sem depender de arquivos externos e sem reproduzir música automaticamente.
 */
class BookAudioController {
  private ctx: AudioContext | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private enabled = true;
  private dragGain: GainNode | null = null;
  private dragFilter: BiquadFilterNode | null = null;
  private dragSource: AudioBufferSourceNode | null = null;
  private pendingTimers = new Set<number>();

  public setEnabled(enabled: boolean): void {
    this.enabled = enabled;
    if (!enabled) {
      this.clearTimers();
      this.stopDragFriction();
    }
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  private scheduleTimer(fn: () => void, delayMs: number): void {
    if (typeof window === "undefined") return;
    const id = window.setTimeout(() => {
      this.pendingTimers.delete(id);
      fn();
    }, delayMs);
    this.pendingTimers.add(id);
  }

  private clearTimers(): void {
    if (typeof window === "undefined") return;
    for (const id of this.pendingTimers) {
      window.clearTimeout(id);
    }
    this.pendingTimers.clear();
  }

  private ensureContext(): AudioContext | null {
    if (!this.enabled || typeof window === "undefined") return null;

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx || this.ctx.state === "closed") {
      this.ctx = new AudioCtx();
      this.noiseBuffer = null;
    }
    if (this.ctx.state === "suspended") {
      void this.ctx.resume().catch(() => {});
    }

    if (!this.noiseBuffer && this.ctx) {
      const duration = 2.0;
      const sampleRate = this.ctx.sampleRate;
      const length = Math.floor(sampleRate * duration);
      const buffer = this.ctx.createBuffer(1, length, sampleRate);
      const data = buffer.getChannelData(0);

      let b0 = 0;
      let b1 = 0;
      let b2 = 0;
      let b3 = 0;
      let b4 = 0;
      let b5 = 0;
      let b6 = 0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.969 * b2 + white * 0.153852;
        b3 = 0.8665 * b3 + white * 0.3104856;
        b4 = 0.55 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.016898;
        data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.09;
        b6 = white * 0.115926;
      }
      this.noiseBuffer = buffer;
    }

    return this.ctx;
  }

  public playCoverOpen(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.noiseBuffer) return;

    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const oscGain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(92, now);
    osc.frequency.exponentialRampToValueAtTime(52, now + 0.38);
    oscGain.gain.setValueAtTime(0.001, now);
    oscGain.gain.linearRampToValueAtTime(0.08, now + 0.06);
    oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
    osc.connect(oscGain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.48);

    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(420, now);
    filter.frequency.exponentialRampToValueAtTime(980, now + 0.28);
    filter.frequency.exponentialRampToValueAtTime(360, now + 0.65);
    filter.Q.value = 1.4;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.16, now + 0.12);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.7);

    src.connect(filter).connect(gain).connect(ctx.destination);
    src.start(now, Math.random() * 0.8, 0.72);
  }

  public playCoverClose(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.noiseBuffer) return;

    const now = ctx.currentTime;

    const thud = ctx.createOscillator();
    const thudGain = ctx.createGain();
    thud.type = "sine";
    thud.frequency.setValueAtTime(118, now + 0.18);
    thud.frequency.exponentialRampToValueAtTime(38, now + 0.42);
    thudGain.gain.setValueAtTime(0.0001, now);
    thudGain.gain.setValueAtTime(0.0001, now + 0.17);
    thudGain.gain.linearRampToValueAtTime(0.18, now + 0.2);
    thudGain.gain.exponentialRampToValueAtTime(0.001, now + 0.46);
    thud.connect(thudGain).connect(ctx.destination);
    thud.start(now + 0.17);
    thud.stop(now + 0.48);

    const air = ctx.createBufferSource();
    air.buffer = this.noiseBuffer;
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.setValueAtTime(680, now);
    lp.frequency.exponentialRampToValueAtTime(180, now + 0.36);

    const airGain = ctx.createGain();
    airGain.gain.setValueAtTime(0.001, now);
    airGain.gain.linearRampToValueAtTime(0.14, now + 0.16);
    airGain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);

    air.connect(lp).connect(airGain).connect(ctx.destination);
    air.start(now, Math.random() * 0.5, 0.45);
  }

  public playPageFlip(speedFactor = 1.0): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.noiseBuffer) return;

    const now = ctx.currentTime;
    const speed = Math.max(0.5, Math.min(2.2, speedFactor));
    const duration = 0.34 / Math.sqrt(speed);

    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(850 * speed, now);
    bp.frequency.exponentialRampToValueAtTime(
      1950 * Math.min(1.5, speed),
      now + duration * 0.42
    );
    bp.frequency.exponentialRampToValueAtTime(620, now + duration);
    bp.Q.value = 1.6;

    const gain = ctx.createGain();
    const peak = Math.min(0.22, 0.11 * speed);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(peak, now + duration * 0.28);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    src.connect(bp).connect(gain).connect(ctx.destination);
    src.start(now, Math.random() * 1.1, duration + 0.04);

    // Micro-transiente suave de acomodação da folha sobre a pilha ao final da virada
    const settleAt = now + duration * 0.78;
    const settleSrc = ctx.createBufferSource();
    settleSrc.buffer = this.noiseBuffer;

    const settleFilter = ctx.createBiquadFilter();
    settleFilter.type = "bandpass";
    settleFilter.frequency.setValueAtTime(520, settleAt);
    settleFilter.frequency.exponentialRampToValueAtTime(340, settleAt + 0.065);
    settleFilter.Q.value = 1.25;

    const settleGain = ctx.createGain();
    settleGain.gain.setValueAtTime(0.0005, settleAt);
    settleGain.gain.linearRampToValueAtTime(peak * 0.34, settleAt + 0.012);
    settleGain.gain.exponentialRampToValueAtTime(0.0005, settleAt + 0.068);

    settleSrc.connect(settleFilter).connect(settleGain).connect(ctx.destination);
    settleSrc.start(settleAt, Math.random() * 1.4, 0.075);
  }

  public playDiceRoll(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.noiseBuffer) return;

    const now = ctx.currentTime;
    const hitCount = 4 + (Math.random() > 0.45 ? 1 : 0);
    let offset = 0;

    for (let i = 0; i < hitCount; i++) {
      const t = now + offset;
      const decayFactor = 1 - (i / hitCount) * 0.48;

      // Estalo seco de osso/madeira (ruído filtrado por bandpass curto)
      const clickSrc = ctx.createBufferSource();
      clickSrc.buffer = this.noiseBuffer;

      const bp = ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.setValueAtTime(1250 + Math.random() * 1150, t);
      bp.Q.value = 3.2 + Math.random() * 1.8;

      const clickGain = ctx.createGain();
      const clickPeak = (0.11 + Math.random() * 0.05) * decayFactor;
      clickGain.gain.setValueAtTime(0.0008, t);
      clickGain.gain.linearRampToValueAtTime(clickPeak, t + 0.005);
      clickGain.gain.exponentialRampToValueAtTime(0.0008, t + 0.038);

      clickSrc.connect(bp).connect(clickGain).connect(ctx.destination);
      clickSrc.start(t, Math.random() * 1.4, 0.045);

      // Ressonância amadeirada curta do impacto na mesa
      const wood = ctx.createOscillator();
      const woodGain = ctx.createGain();
      wood.type = "triangle";
      const baseFreq = 190 + Math.random() * 110;
      wood.frequency.setValueAtTime(baseFreq, t);
      wood.frequency.exponentialRampToValueAtTime(baseFreq * 0.52, t + 0.042);

      woodGain.gain.setValueAtTime(0.0008, t);
      woodGain.gain.linearRampToValueAtTime(0.052 * decayFactor, t + 0.004);
      woodGain.gain.exponentialRampToValueAtTime(0.0008, t + 0.045);

      wood.connect(woodGain).connect(ctx.destination);
      wood.start(t);
      wood.stop(t + 0.05);

      // Intervalos orgânicos desacelerando ao longo de ~280-320ms
      offset += 0.044 + i * 0.015 + Math.random() * 0.016;
    }

    // Batida grave final na mesa de carvalho
    const settleT = now + Math.min(0.27, offset + 0.008);
    const bounce = ctx.createOscillator();
    const bounceGain = ctx.createGain();
    bounce.type = "sine";
    bounce.frequency.setValueAtTime(132, settleT);
    bounce.frequency.exponentialRampToValueAtTime(56, settleT + 0.06);

    bounceGain.gain.setValueAtTime(0.0008, settleT);
    bounceGain.gain.linearRampToValueAtTime(0.052, settleT + 0.006);
    bounceGain.gain.exponentialRampToValueAtTime(0.0008, settleT + 0.068);

    bounce.connect(bounceGain).connect(ctx.destination);
    bounce.start(settleT);
    bounce.stop(settleT + 0.074);
  }

  public playNoteSaved(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.noiseBuffer) return;

    const now = ctx.currentTime;

    // Toque sutil de pena sobre pergaminho (~34ms)
    const tapSrc = ctx.createBufferSource();
    tapSrc.buffer = this.noiseBuffer;

    const tapFilter = ctx.createBiquadFilter();
    tapFilter.type = "bandpass";
    tapFilter.frequency.setValueAtTime(1680, now);
    tapFilter.Q.value = 2.4;

    const tapGain = ctx.createGain();
    tapGain.gain.setValueAtTime(0.0008, now);
    tapGain.gain.linearRampToValueAtTime(0.052, now + 0.006);
    tapGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.036);

    tapSrc.connect(tapFilter).connect(tapGain).connect(ctx.destination);
    tapSrc.start(now, Math.random() * 1.2, 0.042);

    // Acorde cálido e breve de sino/pergaminho (~160ms)
    const tones = [
      { freq: 587.33, start: now + 0.014, end: now + 0.138, peak: 0.038 },
      { freq: 880.0, start: now + 0.046, end: now + 0.162, peak: 0.028 },
    ];
    for (const tone of tones) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(tone.freq, tone.start);

      gain.gain.setValueAtTime(0.0005, tone.start);
      gain.gain.linearRampToValueAtTime(tone.peak, tone.start + 0.014);
      gain.gain.exponentialRampToValueAtTime(0.0005, tone.end);

      osc.connect(gain).connect(ctx.destination);
      osc.start(tone.start);
      osc.stop(tone.end + 0.01);
    }
  }

  public playRiffle(count: number): void {
    if (!this.enabled) return;
    this.clearTimers();
    const steps = Math.max(2, Math.min(6, count));
    for (let i = 0; i < steps; i++) {
      this.scheduleTimer(() => {
        this.playPageFlip(1.45 + (i % 2) * 0.25);
      }, i * 88);
    }
  }

  public startDragFriction(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.noiseBuffer) return;
    this.stopDragFriction();

    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    src.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 1100;
    filter.Q.value = 2.1;

    const gain = ctx.createGain();
    gain.gain.value = 0.001;

    src.connect(filter).connect(gain).connect(ctx.destination);
    src.start();

    this.dragSource = src;
    this.dragFilter = filter;
    this.dragGain = gain;
  }

  public updateDragFriction(velocity: number): void {
    if (!this.ctx || !this.dragGain || !this.dragFilter || !this.enabled) return;
    const now = this.ctx.currentTime;
    const mag = Math.min(1, Math.abs(velocity) * 0.45);
    const targetGain = mag > 0.02 ? 0.015 + mag * 0.085 : 0.001;
    const targetFreq = 820 + mag * 1400;

    this.dragGain.gain.setTargetAtTime(targetGain, now, 0.04);
    this.dragFilter.frequency.setTargetAtTime(targetFreq, now, 0.04);
  }

  public stopDragFriction(): void {
    const source = this.dragSource;
    const filter = this.dragFilter;
    const gain = this.dragGain;
    this.dragSource = null;
    this.dragFilter = null;
    this.dragGain = null;

    if (!source) return;

    if (this.ctx && this.ctx.state !== "closed") {
      const now = this.ctx.currentTime;
      if (gain) {
        try {
          gain.gain.setTargetAtTime(0.0001, now, 0.03);
        } catch {
          // ignore
        }
      }
      source.onended = () => {
        try {
          source.disconnect();
          filter?.disconnect();
          gain?.disconnect();
        } catch {
          // ignore
        }
      };
      try {
        source.stop(now + 0.09);
      } catch {
        try {
          source.stop();
          source.disconnect();
          filter?.disconnect();
          gain?.disconnect();
        } catch {
          // ignore
        }
      }
    } else {
      try {
        source.stop();
        source.disconnect();
        filter?.disconnect();
        gain?.disconnect();
      } catch {
        // ignore
      }
    }
  }

  public dispose(): void {
    this.clearTimers();
    if (this.dragSource) {
      try {
        this.dragSource.stop();
        this.dragSource.disconnect();
        this.dragFilter?.disconnect();
        this.dragGain?.disconnect();
      } catch {
        // ignore
      }
      this.dragSource = null;
      this.dragFilter = null;
      this.dragGain = null;
    }
    if (this.ctx) {
      void this.ctx.close().catch(() => {});
      this.ctx = null;
    }
    this.noiseBuffer = null;
  }
}

export const AudioController = new BookAudioController();
