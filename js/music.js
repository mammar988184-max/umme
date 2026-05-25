/* Soft romantic ambient loop — works without an MP3 file */
const RomanceMusic = (function () {
  let ctx = null;
  let master = null;
  let playing = false;
  let intervalId = null;
  const oscillators = [];

  const CHORDS = [
    [261.63, 329.63, 392.0],   // C
    [220.0, 261.63, 329.63],   // Am
    [174.61, 220.0, 261.63],   // F
    [196.0, 246.94, 293.66],   // G
  ];

  function playTone(freq, start, duration, gainValue) {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    g.gain.setValueAtTime(0, start);
    g.gain.linearRampToValueAtTime(gainValue, start + 0.8);
    g.gain.exponentialRampToValueAtTime(0.001, start + duration);
    osc.connect(g);
    g.connect(master);
    osc.start(start);
    osc.stop(start + duration + 0.1);
    oscillators.push(osc);
  }

  function playChord(index) {
    if (!ctx || !playing) return;
    const now = ctx.currentTime;
    const chord = CHORDS[index % CHORDS.length];
    chord.forEach((freq, i) => {
      playTone(freq, now + i * 0.05, 5.5, 0.045);
      playTone(freq * 2, now + 0.1 + i * 0.05, 4, 0.018);
    });
  }

  async function start() {
    if (playing) return true;
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      master = ctx.createGain();
      master.gain.value = 0.35;
      master.connect(ctx.destination);

      if (ctx.state === 'suspended') await ctx.resume();

      playing = true;
      let chordIndex = 0;
      playChord(chordIndex);
      intervalId = setInterval(() => {
        chordIndex = (chordIndex + 1) % CHORDS.length;
        playChord(chordIndex);
      }, 5200);
      return true;
    } catch (e) {
      console.warn('Ambient music failed:', e);
      return false;
    }
  }

  function stop() {
    playing = false;
    if (intervalId) {
      clearInterval(intervalId);
      intervalId = null;
    }
    oscillators.forEach((o) => {
      try { o.stop(); } catch (_) { /* already stopped */ }
    });
    oscillators.length = 0;
    if (ctx) {
      ctx.close().catch(() => {});
      ctx = null;
      master = null;
    }
  }

  function isPlaying() {
    return playing;
  }

  return { start, stop, isPlaying };
})();
