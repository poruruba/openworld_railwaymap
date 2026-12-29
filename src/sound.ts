/**
 * The sound of running, made as it goes (no recordings): the rumble of wheels, the knock of rail joints, the
 * whine of the motors and the rush of air. In a tunnel it is louder and rings.
 */
const KEY = 'railway.sound';
const JOINT = 25; // metres of rail between joints
const WHEELS = 2.1; // metres between the axles of a bogie

export class Sound {
  on = localStorage.getItem(KEY) !== 'off';
  private ctx: AudioContext | null = null;
  private noise!: AudioBuffer;
  private out!: GainNode;
  private echo!: GainNode;
  private rumble!: { gain: GainNode; tone: BiquadFilterNode };
  private air!: GainNode;
  private rain!: GainNode;
  private motor!: { gain: GainNode; a: OscillatorNode; b: OscillatorNode };
  private run = 0;

  /** A browser lets sound start only once the user has done something: call this then. */
  wake() {
    if (this.ctx) return void (this.on && this.ctx.resume());
    if (!this.on) return;
    const ctx = (this.ctx = new AudioContext());
    this.noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const data = this.noise.getChannelData(0);
    for (let i = 0, last = 0; i < data.length; i++) data[i] = last = (last + (Math.random() * 2 - 1) * 0.25) / 1.04; // soft, weighted low
    this.out = ctx.createGain();
    this.out.connect(ctx.destination);
    // a short echo, heard only when it is let through
    const delay = ctx.createDelay(1), back = ctx.createGain();
    delay.delayTime.value = 0.09;
    back.gain.value = 0.45;
    this.echo = ctx.createGain();
    this.echo.gain.value = 0;
    this.echo.connect(delay);
    delay.connect(back).connect(delay);
    delay.connect(this.out);

    const loop = (type: BiquadFilterType, frequency: number) => {
      const source = ctx.createBufferSource(), tone = ctx.createBiquadFilter(), gain = ctx.createGain();
      source.buffer = this.noise;
      source.loop = true;
      tone.type = type;
      tone.frequency.value = frequency;
      gain.gain.value = 0;
      source.connect(tone).connect(gain);
      gain.connect(this.out);
      gain.connect(this.echo);
      source.start(0, Math.random());
      return { gain, tone };
    };
    this.rumble = loop('lowpass', 200);
    this.air = loop('highpass', 1800).gain;
    this.rain = loop('bandpass', 2600).gain;
    const gain = ctx.createGain(), soft = ctx.createBiquadFilter();
    gain.gain.value = 0;
    soft.type = 'lowpass';
    soft.frequency.value = 900;
    const [a, b] = [ctx.createOscillator(), ctx.createOscillator()];
    for (const o of [a, b]) {
      o.type = 'sawtooth';
      o.connect(soft);
      o.start();
    }
    soft.connect(gain);
    gain.connect(this.out);
    gain.connect(this.echo);
    this.motor = { gain, a, b };
  }

  toggle() {
    this.on = !this.on;
    localStorage.setItem(KEY, this.on ? 'on' : 'off');
    if (this.on) this.wake();
    else void this.ctx?.suspend();
  }

  pause(away: boolean) {
    if (away) void this.ctx?.suspend();
    else if (this.on) void this.ctx?.resume();
  }

  /** `speed` in m/s, `notch` as the handle stands, `rain` from 0 (none) to 1. */
  update(dt: number, speed: number, notch: number, tunnel: boolean, rain: number) {
    const ctx = this.ctx;
    if (!ctx || !this.on) return;
    const now = ctx.currentTime, fast = Math.min(1, speed / 45), set = (p: AudioParam, v: number) => p.setTargetAtTime(v, now, 0.12);
    set(this.rumble.gain.gain, speed < 0.3 ? 0 : (0.15 + fast * 0.75) * (tunnel ? 1.7 : 1));
    set(this.rumble.tone.frequency, 120 + speed * 14);
    set(this.air.gain, fast * fast * (tunnel ? 0.5 : 0.22));
    set(this.echo.gain, tunnel ? 0.8 : 0);
    set(this.rain.gain, tunnel ? 0 : rain * 0.2);
    // the motors sing while they pull, and again while they hold the train back
    set(this.motor.gain.gain, speed < 0.3 || !notch ? 0 : 0.028 * Math.min(1, Math.abs(notch) / 4));
    set(this.motor.a.frequency, 70 + speed * 13);
    set(this.motor.b.frequency, (70 + speed * 13) * 1.51);

    this.run += speed * dt;
    if (this.run < JOINT) return;
    this.run %= JOINT;
    const gap = WHEELS / Math.max(speed, 3);
    for (const [at, strength] of [[0, 1], [gap, 0.75]]) this.knock(now + at, strength * (0.25 + fast * 0.35));
  }

  private knock(at: number, strength: number) {
    const ctx = this.ctx!, source = ctx.createBufferSource(), tone = ctx.createBiquadFilter(), gain = ctx.createGain();
    source.buffer = this.noise;
    tone.type = 'bandpass';
    tone.frequency.value = 420;
    tone.Q.value = 1.2;
    gain.gain.setValueAtTime(strength * 3, at);
    gain.gain.exponentialRampToValueAtTime(0.001, at + 0.09);
    source.connect(tone).connect(gain);
    gain.connect(this.out);
    gain.connect(this.echo);
    source.start(at, Math.random(), 0.1);
  }
}
