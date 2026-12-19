let context;
export function unlock() {
  try {
    context ??= new AudioContext();
    if (context.state === 'suspended') context.resume().catch(() => {});
  } catch {}
}
export function ring() {
  unlock();
  let i = 0,
    tones = [];
  function chime() {
    if (!context) return;
    const scale = Math.min(0.21, 0.033 + i++ * 0.032);
    for (const [j, note] of [659, 880, 988, 1318, 988, 880].entries()) {
      const c = context,
        o = c.createOscillator(),
        g = c.createGain(),
        s = c.currentTime + j * 0.173;
      o.frequency.value = note;
      o.connect(g);
      g.connect(c.destination);
      g.gain.setValueAtTime(0.001, s);
      g.gain.exponentialRampToValueAtTime(scale, s + 0.025);
      g.gain.exponentialRampToValueAtTime(0.001, s + 0.53);
      o.start(s);
      o.stop(s + 0.55);
      tones.push(o);
      o.onended = () => {
        tones = tones.filter((t) => t !== o);
      };
    }
    if (document.visibilityState === 'visible' && navigator.userActivation?.hasBeenActive)
      navigator.vibrate?.([180, 90, 180]);
  }
  chime();
  const interval = setInterval(chime, 2850);
  return () => {
    clearInterval(interval);
    tones.forEach((o) => o.stop());
    if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.(0);
  };
}
export class Voice {
  constructor(callbacks, lang) {
    this.cb = callbacks;
    this.lang = lang;
    this.sources = new Set();
    this.generation = 0;
    this.last = 0;
    this.next = 0;
  }
  interrupt() {
    this.generation++;
    this.next = 0;
    this.pending = false;
    this.sources.forEach((b) => b.stop());
    this.sources.clear();
    window.speechSynthesis?.cancel();
    this.cb.talking(false);
  }
  spoke() {
    if (this.muted || this.dead) return;
    this.last = performance.now();
    if (this.sources.size || window.speechSynthesis?.speaking) this.interrupt();
  }
  play(buffer) {
    if (this.dead) return;
    const b = context.createBufferSource();
    b.buffer = buffer;
    b.connect(context.destination);
    const when = Math.max(context.currentTime, this.next);
    this.next = when + buffer.duration;
    b.onended = () => {
      this.sources.delete(b);
      if (!this.dead && !this.sources.size) this.cb.talking(false);
    };
    this.sources.add(b);
    b.start(when);
    this.cb.talking(true);
  }
  async prompt(key, words) {
    this.interrupt();
    const gen = this.generation;
    this.pending = true;
    try {
      unlock();
      const v = window.speechSynthesis
        ?.getVoices()
        .find((x) => x.lang.toLowerCase().startsWith(this.lang ? 'en' : 'ne'));
      let sound = null;
      if (!v) {
        if(key==='read') throw Error('Voice unavailable');
        const response=await fetch('/voice/' + key + this.lang + '.mp3');
        sound = await context.decodeAudioData(await response.arrayBuffer());
      }
      while (this.last && performance.now() - this.last < 1000 && gen === this.generation && !this.dead)
        await new Promise((r) => setTimeout(r, 80));
      if (gen !== this.generation || this.dead) return;
      if (v) {
        const u = new SpeechSynthesisUtterance(words);
        u.voice = v;
        u.lang = v.lang;
        u.rate = 0.91;
        this.cb.talking(true);
        u.onend = u.onerror = () => {
          if (gen === this.generation) this.cb.talking(false);
        };
        speechSynthesis.speak(u);
      } else this.play(sound);
    } catch {
      if (!this.dead) this.cb.warn('sound');
    } finally {
      if (gen === this.generation) this.pending = false;
    }
  }
  async begin(live) {
    try {
      unlock();
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
      });
      if (this.dead) {
        stream.getTracks().forEach((x) => x.stop());
        return;
      }
      this.stream = stream;
      const source = context.createMediaStreamSource(stream),
        a = context.createAnalyser();
      this.source = source;
      this.analyser = a;
      a.fftSize = 1024;
      source.connect(a);
      let buf = new Float32Array(a.fftSize),
        hits = 0;
      this.vad = setInterval(() => {
        if (this.muted) return;
        a.getFloatTimeDomainData(buf);
        let power = 0;
        for (const x of buf) power += x * x;
        hits = Math.sqrt(power / buf.length) > 0.035 ? hits + 1 : 0;
        if (hits >= 3) this.spoke();
      }, 28);
      this.cb.mic(true);
      const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!Recognition) {
        this.cb.warn('recognition');
        return;
      }
      const rec = (this.rec = new Recognition());
      rec.continuous = true;
      rec.interimResults = true;
      rec.lang = this.lang ? 'en-US' : 'ne-NP';
      rec.onspeechstart = () => this.spoke();
      rec.onresult = (e) => {
        if (this.dead || this.muted) return;
        this.spoke();
        let text = '';
        for (let i = e.resultIndex; i < e.results.length; i++) text += e.results[i][0].transcript;
        this.cb.interim(text);
        clearTimeout(this.commit);
        if (e.results[e.results.length - 1].isFinal) {
          this.words = ((this.words || '') + ' ' + text).trim();
          const commit = () => {
            if (this.dead || this.muted) return;
            if (performance.now() - this.last < 1100) {
              this.commit = setTimeout(commit, 150);
              return;
            }
            if (this.words) this.cb.reply(this.words);
            this.words = '';
          };
          this.commit = setTimeout(commit, 1150);
        }
      };
      rec.onerror = (e) => {
        if (!['no-speech', 'aborted'].includes(e.error) && !this.dead) {
          this.failed = true;
          this.cb.warn('recognition');
        }
      };
      rec.onend = () => {
        if (!this.failed && !this.muted && !this.dead) this.restart = setTimeout(() => this.listen(), 350);
      };
      this.listen();
    } catch {
      if (!this.dead) this.cb.warn(live ? 'live' : 'mic');
    }
  }
  listen() {
    if (!this.dead && !this.muted)
      try {
        this.rec?.start();
      } catch {}
  }
  mute(b) {
    this.muted = b;
    this.stream?.getAudioTracks().forEach((s) => (s.enabled = !b));
    if (b) {
      this.rec?.abort();
      clearTimeout(this.commit);
      this.words = '';
      this.cb.interim('');
    } else this.listen();
  }
  stop() {
    this.dead = true;
    this.interrupt();
    clearTimeout(this.commit);
    clearTimeout(this.restart);
    clearInterval(this.vad);
    this.rec?.abort();
    this.source?.disconnect();
    this.node?.disconnect();
    this.stream?.getTracks().forEach((x) => x.stop());
  }
}
