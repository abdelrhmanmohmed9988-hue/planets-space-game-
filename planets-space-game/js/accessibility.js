/**
 * نظام إمكانية الوصول ووسائل الدعم المعتمد
 * يدعم التفعيل التلقائي حسب اختيار الطالب والتعديل الفردي في أي وقت.
 */
window.PlanetsA11y = (function () {
  const PROFILES = [
    {
      id: "reading",
      title: "دعم القراءة والاستيعاب",
      desc: "تقسيم الشرح لفقرات واضحة، إبراز الجمل، وقراءة صوتية مريحة",
      icon: "📖",
      applies: { readingFocus: true, fontScale: 1.1, speechRate: 0.85, alwaysShowTranscript: true }
    },
    {
      id: "visual",
      title: "دعم بصري وتكبير",
      desc: "خط أكبر، تباين ألوان عالٍ، تكبير الصور، وتوافق مع قارئ الشاشة",
      icon: "👁️",
      applies: { fontScale: 1.25, highContrast: true, largeTargets: true, alwaysShowTranscript: true }
    },
    {
      id: "hearing",
      title: "دعم سمعي (نص وإشارات بصرية)",
      desc: "عرض النص المكتوب دائمًا بجانب الصوت مع إشارات بصرية واضحة",
      icon: "💬",
      applies: { alwaysShowTranscript: true, soundEffects: false }
    },
    {
      id: "motor",
      title: "دعم حركي وسهولة التحكم",
      desc: "أزرار كبيرة جدًا بمسافات مريحة وتحكم كامل بلوحة المفاتيح دون سحب",
      icon: "🖐️",
      applies: { largeTargets: true, fontScale: 1.1 }
    },
    {
      id: "autism",
      title: "دعم التركيز وتنظيم الخطوات",
      desc: "واجهة ثابتة وهادئة، بدون حركات مفاجئة أو مؤثرات صوتية مزعجة",
      icon: "🧭",
      applies: { calmMode: true, soundEffects: false, readingFocus: true }
    },
    {
      id: "down_syndrome",
      title: "دعم الخطوات القصيرة والتكرار",
      desc: "خط واضح، أزرار كبيرة مع أيقونات، وسهولة إعادة الاستماع والتدريب",
      icon: "⭐",
      applies: { largeTargets: true, fontScale: 1.15, readingFocus: true, speechRate: 0.85 }
    }
  ];

  const DEFAULT_SETTINGS = {
    fontScale: 1,
    highContrast: false,
    calmMode: false,
    largeTargets: false,
    readingFocus: false,
    soundEffects: true,
    speechRate: 0.95,
    alwaysShowTranscript: true
  };

  function computeFromProfiles(selectedIds) {
    const settings = { ...DEFAULT_SETTINGS };
    (selectedIds || []).forEach((id) => {
      const prof = PROFILES.find((p) => p.id === id);
      if (!prof) return;
      Object.entries(prof.applies).forEach(([key, val]) => {
        if (typeof val === "boolean") {
          if (key === "soundEffects") {
            settings[key] = settings[key] && val;
          } else {
            settings[key] = settings[key] || val;
          }
        } else if (key === "fontScale") {
          settings.fontScale = Math.max(settings.fontScale, val);
        } else if (key === "speechRate") {
          settings.speechRate = Math.min(settings.speechRate, val);
        }
      });
    });
    return settings;
  }

  function applySettings(settings) {
    const s = { ...DEFAULT_SETTINGS, ...(settings || {}) };
    document.documentElement.style.setProperty("--font-scale", String(s.fontScale));
    document.body.classList.toggle("a11y-high-contrast", Boolean(s.highContrast));
    document.body.classList.toggle("a11y-calm", Boolean(s.calmMode));
    document.body.classList.toggle("a11y-large-targets", Boolean(s.largeTargets));
    document.body.classList.toggle("a11y-reading-focus", Boolean(s.readingFocus));
    return s;
  }

  return {
    PROFILES,
    DEFAULT_SETTINGS,
    computeFromProfiles,
    applySettings
  };
})();

