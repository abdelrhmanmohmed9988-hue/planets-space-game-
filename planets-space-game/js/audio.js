/**
 * نظام الصوت الموحّد:
 * - يشغّل ملفات MP3 الأصلية للمقاطع والأسئلة.
 * - يوفر قراءة صوتية عبر المتصفح للاختبار النهائي أو النصوص الفردية.
 * - يشغّل مؤثرات صوتية لطيفة واختيارية عند الإجابات.
 */
window.PlanetsAudio = (function () {
  let currentAudio = null;
  let onStateChange = null;

  function setListener(fn) {
    onStateChange = fn;
  }

  function notify(state) {
    if (typeof onStateChange === "function") {
      onStateChange(state);
    }
  }

  function stopAll() {
    if (currentAudio) {
      try {
        currentAudio.pause();
        currentAudio.currentTime = 0;
      } catch {
        // تجاهل خطأ الإيقاف
      }
      currentAudio = null;
    }
    try {
      window.speechSynthesis?.cancel();
    } catch {
      // المتصفح لا يدعم النطق
    }
    notify({ playing: false, mode: null });
  }

  function playFile(src, rate = 1) {
    stopAll();
    if (!src) return;
    const audio = new Audio(src);
    audio.playbackRate = rate;
    currentAudio = audio;
    audio.onplay = () => notify({ playing: true, mode: "mp3", src });
    audio.onpause = () => notify({ playing: false, mode: "mp3", src });
    audio.onended = () => notify({ playing: false, mode: null });
    audio.onerror = () => notify({ playing: false, mode: "error", src });
    audio.play().catch(() => {
      notify({ playing: false, mode: "blocked", src });
    });
  }

  function togglePauseFile() {
    if (!currentAudio) return false;
    if (currentAudio.paused) {
      currentAudio.play().catch(() => {});
      return true;
    }
    currentAudio.pause();
    return false;
  }

  function speakText(text, rate = 0.95) {
    stopAll();
    if (!("speechSynthesis" in window) || !text) {
      notify({ playing: false, mode: "unavailable" });
      return;
    }
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = "ar-EG";
    utter.rate = rate;
    utter.pitch = 1;
    utter.onstart = () => notify({ playing: true, mode: "tts" });
    utter.onend = () => notify({ playing: false, mode: null });
    utter.onerror = () => notify({ playing: false, mode: null });
    window.speechSynthesis.speak(utter);
  }

  function playChime(kind, enabled) {
    if (!enabled) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      const ctx = new Ctx();
      const freqs = kind === "ok" ? [523.25, 659.25, 783.99] : [329.63, 277.18];
      freqs.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.value = freq;
        const start = ctx.currentTime + idx * 0.12;
        gain.gain.setValueAtTime(0.001, start);
        gain.gain.exponentialRampToValueAtTime(0.12, start + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.28);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.3);
      });
      setTimeout(() => {
        try { ctx.close(); } catch {}
      }, 900);
    } catch {
      // تجاهل إذا تعذر تشغيل الصوت
    }
  }

  return {
    setListener,
    stopAll,
    playFile,
    togglePauseFile,
    speakText,
    playChime
  };
})();

