/* OrbitAudio – native Web Audio synthesizer. Note and transport times are in
   AudioContext seconds. render() takes one cycle of {track,pitch,time,strength}
   events, with time relative to the loop start, and returns a stereo WAV Blob. */
(() => {
  'use strict';

  const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
  const clip = Float32Array.from({length:8193}, (_, i) => .975 * Math.tanh(5.8 * (i / 4096 - 1)));
  const soundbanks = new WeakMap();

  // The impulse and noise have a fixed seed so export recreates the live room.
  function sounds(ctx) {
    if (soundbanks.has(ctx)) return soundbanks.get(ctx);
    let seed = 17389;
    const noise = () => (seed = Math.imul(1664525, seed) + 1013904223 >>> 0) / 2147483648 - 1;
    const rate = ctx.sampleRate;
    const ir = ctx.createBuffer(2, Math.ceil(rate * 2.55), rate);
    for (let c = 0; c < 2; ++c) {
      const data = ir.getChannelData(c);
      let energy = 0, damp = 0;
      for (let i = Math.round(.018 * rate); i < data.length; ++i) {
        const t = i / rate - .018;
        damp += (.57 / (1 + 2.4 * t)) * (noise() - damp);
        const s = damp * Math.min(1, t * 40) * Math.exp(-2.52 * t);
        data[i] = s;
        energy += s * s;
      }
      const scale = .72 / Math.sqrt(energy);
      for (let i = 0; i < data.length; ++i) data[i] *= scale;
    }
    const white = ctx.createBuffer(1, rate, rate);
    const samples = white.getChannelData(0);
    for (let i = 0; i < samples.length; ++i) samples[i] = noise();
    const wave = partials => ctx.createPeriodicWave(new Float32Array(partials.length),
      new Float32Array(partials), {disableNormalization:true});
    const bank = {
      ir, white,
      bass: wave([0, 1, .34, .18, .105, .077, .05, .039, .02]),
      pluck: wave([0, 1, .43, .24, .16, .1, .056, .025, .011]),
      pad: wave([0, 1, .4, .27, .17, .11, .08, .055, .04, .02, .016])
    };
    soundbanks.set(ctx, bank);
    return bank;
  }

  function gain(ctx, destination, value = 1) {
    const node = ctx.createGain();
    node.gain.value = value;
    node.connect(destination);
    return node;
  }

  function filter(ctx, destination, type, freq, q = -3) {
    const node = ctx.createBiquadFilter();
    node.type = type;
    node.frequency.value = Math.min(ctx.sampleRate * .47, freq);
    node.Q.value = q;
    node.connect(destination);
    return node;
  }

  function pan(ctx, destination, pos) {
    const node = ctx.createStereoPanner();
    node.pan.value = pos;
    node.connect(destination);
    return node;
  }

  function bus(ctx, level, linear = false) {
    const bank = sounds(ctx);
    const master = gain(ctx, ctx.destination, level);
    const gate = gain(ctx, master);
    let end = gate;
    if (!linear) {
      end = ctx.createWaveShaper();
      end.curve = clip;
      end.connect(gate);
    }
    const main = filter(ctx, gain(ctx, end, .25), 'highpass', 19, -1);
    const room = ctx.createConvolver();
    room.normalize = false;
    room.buffer = bank.ir;
    room.connect(main);
    const wet = filter(ctx, room, 'highpass', 245);
    const echo = ctx.createGain();
    echo.channelCount = 1;
    echo.channelCountMode = 'explicit';
    for (const [time, pos, amount] of [[.296,-.55,1],[.447,.65,.69],[.743,.24,.31]]) {
      const delay = ctx.createDelay(1);
      delay.delayTime.value = time;
      echo.connect(delay);
      const tap = pan(ctx, main, pos);
      tap.connect(gain(ctx, wet, .32));
      delay.connect(gain(ctx, tap, amount));
    }
    const send = filter(ctx, filter(ctx, echo, 'lowpass', 3100), 'highpass', 290);
    const tracks = [[.018,0],[.245,.19],[.355,.174],[.32,.07],[.09,0]].map(([reverb, repeats]) => {
      const input = gain(ctx, main);
      input.connect(gain(ctx, wet, reverb));
      if (repeats) input.connect(gain(ctx, send, repeats));
      return input;
    });
    return {ctx, bank, tracks, master, gate, active:new Set()};
  }

  // Each partial gets its own attack and exponential decay. A final short
  // linear fade reaches true zero before the source is retired.
  function play(b, track, pitch, time, strength = 1) {
    if (!b.tracks[track] || !Number.isFinite(pitch) || !(strength > 0)) return;
    const {ctx,bank,active} = b;
    const f = 440 * 2 ** ((clamp(pitch, 0, 127) - 69) / 12);
    const v = Math.min(strength, 1.4);
    const out = b.tracks[track];
    const tone = (dest, wave, hz, peak, attack, decay, end, bends) => {
      const env = gain(ctx, dest, 0);
      const src = hz ? ctx.createOscillator() : ctx.createBufferSource();
      if (hz) {
        if (typeof wave === 'string') src.type = wave;
        else src.setPeriodicWave(wave);
        src.frequency.setValueAtTime(hz, time);
        if (bends) for (const [dt, target] of bends)
          src.frequency.exponentialRampToValueAtTime(target, time + dt);
      } else src.buffer = bank.white;
      const a = peak * v;
      env.gain.setValueAtTime(0, time);
      env.gain.linearRampToValueAtTime(a, time + attack);
      for (const [dt, scale] of decay)
        env.gain.exponentialRampToValueAtTime(a * scale, time + dt);
      env.gain.linearRampToValueAtTime(0, time + end);
      src.connect(env);
      active.add(src);
      src.onended = () => { active.delete(src); src.disconnect(); };
      src.start(time);
      src.stop(time + end + .003);
    };
    const lp = (dest, points) => {
      const node = filter(ctx, dest, 'lowpass', points[0][1], 1);
      for (const [dt, freq] of points) {
        const val = Math.min(freq, .46 * ctx.sampleRate);
        if (dt === 0) node.frequency.setValueAtTime(val, time);
        else node.frequency.exponentialRampToValueAtTime(val, time + dt);
      }
      return node;
    };
    const sprinkle = (dest, type, freq, peak, end, q = -2) =>
      tone(filter(ctx,dest,type,freq,q), null, 0, peak, .0015, [[end * .91,.005]], end);

    switch (track) {
      case 0: {
        const body = lp(pan(ctx, out, 0), [[0, f * 14], [.117, f * 4.2], [.41, f * 2.15]]);
        tone(body, bank.bass, f * 1.042, .389, .008,
          [[.1,.82],[.24,.6],[.48,.103],[.66,.003]], .68, [[.04,f]]);
        break;
      }
      case 1: {
        const place = pan(ctx, out, -.16 + .18 * Math.sin(pitch));
        const string = lp(place, [[0,f * 10], [.098,f * 3], [.52,f * 1.42]]);
        tone(string, bank.pluck, f * 1.009, .239, .004,
          [[.123,.49],[.45,.112],[1.13,.002]], 1.17, [[.038,f]]);
        tone(place, 'sine', f * 2.008, .045, .006, [[.14,.24],[.47,.003]], .49);
        sprinkle(place, 'bandpass', 2380, .047, .033, 1.3);
        break;
      }
      case 2: {
        // A near-unison pair beats gently under the inharmonic mallet attack.
        const l = pan(ctx, out, -.22), r = pan(ctx, out, .46);
        tone(l, 'sine', f, .122, .008, [[.29,.53],[1.5,.09],[2.61,.002]], 2.66);
        tone(r, 'sine', f * 1.0033, .076, .013, [[.24,.51],[1.7,.025],[2.44,.002]], 2.49);
        tone(r, 'sine', f * 2.006, .055, .004, [[.24,.22],[1.13,.002]], 1.17);
        tone(l, 'sine', f * 3.968, .021, .002, [[.063,.24],[.44,.002]], .46);
        tone(r, 'sine', f * 5.42, .01, .002, [[.21,.001]], .23);
        break;
      }
      case 3: {
        for (const [detune, pos] of [[-.0053,-.78],[.0007,0],[.0045,.78]]) {
          const body = lp(pan(ctx, out, pos), [[0,460],[.31,Math.max(980,f * 7)],[1.96,520]]);
          tone(body, bank.pad, f * (1 + detune), .073, .212 + detune * 10,
            [[.68,.78],[1.44,.255],[2.33,.033],[3.14,.0015]], 3.2,
            [[1.12,f * (1 + detune * .63)],[2.6,f * (1 + detune * 1.3)]]);
        }
        break;
      }
      case 4:
        if (pitch === 36) {
          tone(pan(ctx, out, 0), 'sine', 164, .65, .003,
            [[.09,.81],[.192,.34],[.424,.002]], .45, [[.045,56],[.177,46],[.38,41]]);
          sprinkle(out, 'lowpass', 2900, .25, .022);
        } else if (pitch === 38) {
          const snare = pan(ctx, out, -.105);
          tone(snare, 'sine', 242, .245, .0022,
            [[.084,.26],[.158,.004]], .17, [[.034,175],[.14,157]]);
          sprinkle(snare,'bandpass', 2800, .49, .27, .92);
          sprinkle(snare,'highpass', 5700, .135, .17);
        } else if (pitch === 37) {
          const rim = pan(ctx, out, -.31);
          tone(rim, 'triangle', 539, .25, .0015, [[.096,.002]], .1);
          tone(rim, 'sine', 1630, .101, .0015, [[.058,.002]], .066);
          sprinkle(rim,'bandpass', 2400, .24, .078, .85);
        } else {
          const hat = pan(ctx, out, pitch === 46 ? -.38 : .32);
          const end = pitch === 46 ? .38 : .096;
          sprinkle(hat, 'highpass', 7650, .157, end);
          sprinkle(hat, 'bandpass', 9900, .115, end * .82, 4.4);
        }
        break;
    }
  }

  function wav(audio, level, frames) {
    const bytes = new ArrayBuffer(44 + frames * 4);
    const view = new DataView(bytes);
    const str = (at,s) => { for (let i = 0; i < s.length; ++i) view.setUint8(at+i, s.charCodeAt(i)); };
    const u16 = (at,n) => view.setUint16(at,n,true);
    const u32 = (at,n) => view.setUint32(at,n,true);
    str(0,'RIFF'); u32(4,bytes.byteLength - 8); str(8,'WAVEfmt ');
    u32(16,16); u16(20,1); u16(22,2); u32(24,audio.sampleRate);
    u32(28,audio.sampleRate * 4); u16(32,4); u16(34,16);
    str(36,'data'); u32(40,frames * 4);
    for (let c = 0; c < 2; ++c) {
      const x = audio.getChannelData(c);
      // Sum all overlapping releases before the master's nonlinear stage.
      // This uses consecutive samples from the same oscillators across the seam.
      for (let i = frames; i < x.length; ++i) x[i % frames] += x[i];
      for (let i = 0; i < frames; ++i) {
        const sample = .975 * Math.tanh(5.8 * clamp(x[i], -1, 1)) * level;
        view.setInt16(44 + i * 4 + c * 2, Math.round(sample * 32767), true);
      }
    }
    return new Blob([bytes], {type:'audio/wav'});
  }

  window.OrbitAudio = class OrbitAudio {
    constructor() { this.level = .72; this.ctx = this.live = null; }

    async unlock() {
      if (!this.ctx || this.ctx.state === 'closed') {
        const Context = window.AudioContext || window.webkitAudioContext;
        this.ctx = new Context({latencyHint:'interactive'});
        this.live = null;
      }
      if (this.ctx.state !== 'running') await this.ctx.resume();
      if (!this.live) this.live = bus(this.ctx, this.level);
    }

    now() { return this.ctx ? this.ctx.currentTime : 0; }

    volume(value) {
      if (Number.isFinite(value)) {
        this.level = clamp(value, 0, 1);
        if (this.live) this.live.master.gain.setTargetAtTime(this.level, this.now(), .009);
      }
      return this.level;
    }

    note(track, pitch, when = this.now(), strength = 1) {
      if (!this.ctx || this.ctx.state === 'closed') return;
      if (!this.live) this.live = bus(this.ctx, this.level);
      this.live.tracks[track].gain.setTargetAtTime(1, Math.max(this.now(), when - .005), .001);
      play(this.live, track, pitch, Math.max(this.now(), when), strength);
    }

    cutTrack(index) {
      const track = this.live?.tracks[index];
      if (track) {
        track.gain.cancelScheduledValues(this.now());
        track.gain.setTargetAtTime(0, this.now(), .007);
      }
    }

    stop() {
      const old = this.live;
      if (!old) return;
      this.live = null;
      const t = this.now();
      old.gate.gain.setValueAtTime(1, t);
      old.gate.gain.linearRampToValueAtTime(0, t + .006);
      for (const src of old.active) src.stop(t + .007);
      setTimeout(() => old.master.disconnect(), 65);
    }

    async render(events, durationSeconds) {
      const rate = 44100;
      const frames = Math.round(durationSeconds * rate);
      if (!Number.isSafeInteger(frames) || frames < 1) throw new RangeError('Invalid loop duration');
      // 3.2 s longest note + .743 s last echo + 2.55 s room impulse.
      const tail = rate * 7, level = this.level;
      const Offline = window.OfflineAudioContext || window.webkitOfflineAudioContext;
      const ctx = new Offline(2, frames + tail, rate);
      const mix = bus(ctx, 1, true);
      if (level > 0) for (const event of events) {
        if (!(event.time >= 0 && event.time < durationSeconds)) continue;
        const at = Math.min(frames - 1, Math.round(event.time * rate));
        play(mix, event.track, event.pitch, at / rate, event.strength);
      }
      return wav(await ctx.startRendering(), level, frames);
    }
  };
})();
