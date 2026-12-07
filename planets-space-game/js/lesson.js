/**
 * صفحة عرض المقطع التعليمي واستكشاف الكواكب
 */
window.PlanetsLesson = (function () {
  function render(container, segmentId, student, options, callbacks) {
    const data = window.PLANETS_DATA;
    const seg = data.segments.find((s) => s.id === segmentId) || data.segments[0];
    const selectedPlanetId = options.planetId || data.planets[0].id;
    const activePlanet = data.planets.find((p) => p.id === selectedPlanetId) || data.planets[0];

    if (seg.hasPlanetsExplorer && options.planetId) {
      callbacks.onMarkPlanetExplored(activePlanet.id);
    }

    const rate = student.a11ySettings?.speechRate || 0.95;

    container.innerHTML = `
      <section class="card" aria-labelledby="lesson-heading">
        <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:12px; margin-bottom:18px;">
          <div>
            <span class="visual-cue-pill">المحطة ${seg.order} من ${data.segments.length}</span>
            <h1 id="lesson-heading" style="margin:8px 0 0; color:var(--accent-gold);">${seg.title}</h1>
          </div>
          <div style="display:flex; flex-wrap:wrap; gap:10px;">
            <button type="button" class="btn btn-outline" id="btn-back-map">🗺️ العودة إلى خريطة الكواكب</button>
            <button type="button" class="btn btn-outline" id="btn-next-seg">
              ${seg.order < data.segments.length ? "➡️ الانتقال إلى محطة أخرى" : "📝 الانتقال للاختبار النهائي"}
            </button>
          </div>
        </div>

        <div class="lesson-layout">
          <div>
            <div class="lesson-image-box">
              <img src="${seg.image}" alt="${seg.alt}" id="lesson-main-img" />
            </div>
            <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:8px; margin-top:10px;">
              <span style="font-size:calc(14px * var(--font-scale)); color:var(--text-muted);">${seg.alt}</span>
              <button type="button" class="btn btn-sm btn-outline" id="btn-zoom-img">🔍 تكبير الصورة</button>
            </div>

            ${
              seg.extraImages && seg.extraImages.length
                ? `<div style="display:flex; flex-wrap:wrap; gap:10px; margin-top:12px;">
                    ${seg.extraImages
                      .map(
                        (img, idx) => `
                        <button type="button" class="btn btn-sm btn-outline extra-img-btn" data-src="${img.src}" data-alt="${img.alt}">
                          🖼️ صورة إضافية ${idx + 1}
                        </button>`
                      )
                      .join("")}
                  </div>`
                : ""
            }
          </div>

          <div>
            <div class="audio-controls" aria-label="مشغل التسجيل الصوتي للمقطع">
              <button type="button" class="btn btn-primary" id="btn-play-lesson">▶ تشغيل الشرح الصوتي</button>
              <button type="button" class="btn btn-outline" id="btn-pause-lesson">⏸ إيقاف مؤقت</button>
              <button type="button" class="btn btn-outline" id="btn-restart-lesson">↻ إعادة التشغيل</button>
              <button type="button" class="btn btn-sm btn-outline" id="btn-read-tts">🗣️ قراءة النص</button>
            </div>
            <p id="audio-status-msg" style="margin:8px 0 0; font-size:calc(15px * var(--font-scale)); color:var(--accent-blue);" aria-live="polite">
              النص المكتوب ظاهر بالأسفل بالتزامن مع التسجيل الصوتي الأصلي.
            </p>

            <div class="transcript-box" aria-label="النص المكتوب للدرس">
              ${seg.paragraphs
                .map(
                  (line, i) => `
                  <div class="transcript-line" data-line-index="${i}">
                    <strong>${i + 1}.</strong> ${line}
                  </div>`
                )
                .join("")}
            </div>
          </div>
        </div>

        ${
          seg.hasPlanetsExplorer
            ? `
            <div class="card-subtle" style="margin-top:24px;">
              <h2 style="margin:0 0 10px; color:var(--accent-gold);">🪐 بطاقات الكواكب الثمانية</h2>
              <p style="margin:0 0 14px; color:var(--text-muted);">اضغط على أي كوكب لمشاهدة صورته الحقيقية وقراءة معلوماته:</p>
              <div style="display:flex; flex-wrap:wrap; gap:8px; margin-bottom:16px;">
                ${data.planets
                  .map(
                    (p) => `
                    <button
                      type="button"
                      class="btn btn-sm ${p.id === activePlanet.id ? "btn-gold" : "btn-outline"} planet-tab-btn"
                      data-planet-id="${p.id}"
                    >
                      ${p.order}. ${p.name}
                    </button>`
                  )
                  .join("")}
              </div>

              <div class="lesson-layout" style="background:rgba(7,13,31,0.75); padding:18px; border-radius:16px; border:1px solid var(--space-border);">
                <div class="lesson-image-box">
                  <img src="${activePlanet.image}" alt="${activePlanet.alt}" />
                </div>
                <div>
                  <h3 style="margin:0; font-size:calc(24px * var(--font-scale)); color:var(--accent-gold);">
                    ${activePlanet.order}. ${activePlanet.name} — ${activePlanet.subtitle}
                  </h3>
                  <ul style="margin:14px 0; padding-right:22px; display:flex; flex-direction:column; gap:8px;">
                    ${activePlanet.facts.map((f) => `<li>${f}</li>`).join("")}
                  </ul>
                  <button type="button" class="btn btn-sm btn-primary" id="btn-speak-planet">
                    🔊 استمع لمعلومات ${activePlanet.name}
                  </button>
                </div>
              </div>
            </div>
          `
            : ""
        }

        <div style="margin-top:26px; display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:12px; border-top:1px solid var(--space-border); padding-top:18px;">
          ${
            seg.questions && seg.questions.length > 0
              ? `<div>
                  <strong>هل أنهيت استكشاف هذا المقطع؟</strong>
                  <span style="color:var(--text-muted);"> انتقل الآن إلى الأسئلة القصيرة لجمع النجمة.</span>
                </div>
                <button type="button" class="btn btn-gold" id="btn-start-seg-quiz">
                  ❓ ابدأ أسئلة المقطع (${seg.questions.length} أسئلة)
                </button>`
              : `<div>
                  <strong>أحسنت! وصلت إلى نهاية شرح الدرس.</strong>
                  <span style="color:var(--text-muted);"> يمكنك الآن بدء الاختبار النهائي.</span>
                </div>
                <button type="button" class="btn btn-gold" id="btn-go-final-from-end">
                  📝 ابدأ الاختبار النهائي (20 سؤالًا)
                </button>`
          }
        </div>
      </section>
    `;

    const statusMsg = container.querySelector("#audio-status-msg");
    window.PlanetsAudio.setListener((st) => {
      if (!statusMsg) return;
      if (st.playing && st.mode === "mp3") statusMsg.textContent = "🔊 يتم تشغيل التسجيل الصوتي الأصلي للمقطع...";
      else if (st.playing && st.mode === "tts") statusMsg.textContent = "🗣️ يتم قراءة النص صوتيًا...";
      else if (st.mode === "error") statusMsg.textContent = "⚠️ تعذّر تشغيل ملف الصوت؛ يمكنك استخدام «قراءة النص» أو قراءة الشرح المكتوب.";
      else statusMsg.textContent = "تم إيقاف الصوت. النص المكتوب ظاهر أمامك.";
    });

    container.querySelector("#btn-play-lesson").addEventListener("click", () => {
      window.PlanetsAudio.playFile(seg.lessonAudio, rate);
    });
    container.querySelector("#btn-pause-lesson").addEventListener("click", () => {
      window.PlanetsAudio.togglePauseFile();
    });
    container.querySelector("#btn-restart-lesson").addEventListener("click", () => {
      window.PlanetsAudio.playFile(seg.lessonAudio, rate);
    });
    container.querySelector("#btn-read-tts").addEventListener("click", () => {
      window.PlanetsAudio.speakText(`${seg.title}. ${seg.paragraphs.join(" ")}`, rate);
    });

    container.querySelector("#btn-zoom-img").addEventListener("click", () => {
      const img = container.querySelector("#lesson-main-img");
      showZoomModal(img.src, img.alt);
    });

    container.querySelectorAll(".extra-img-btn").forEach((b) => {
      b.addEventListener("click", () => {
        showZoomModal(b.getAttribute("data-src"), b.getAttribute("data-alt"));
      });
    });

    container.querySelectorAll(".planet-tab-btn").forEach((b) => {
      b.addEventListener("click", () => {
        const pid = b.getAttribute("data-planet-id");
        callbacks.onMarkPlanetExplored(pid);
        render(container, seg.id, student, { planetId: pid }, callbacks);
      });
    });

    container.querySelector("#btn-speak-planet")?.addEventListener("click", () => {
      window.PlanetsAudio.speakText(`${activePlanet.name}. ${activePlanet.subtitle}. ${activePlanet.facts.join(" ")}`, rate);
    });

    container.querySelector("#btn-back-map").addEventListener("click", () => {
      window.PlanetsAudio.stopAll();
      callbacks.onBackToMap();
    });

    container.querySelector("#btn-next-seg").addEventListener("click", () => {
      window.PlanetsAudio.stopAll();
      if (seg.order < data.segments.length) {
        const nextSeg = data.segments[seg.order];
        callbacks.onOpenSegment(nextSeg.id);
      } else {
        callbacks.onOpenFinalExam();
      }
    });

    container.querySelector("#btn-start-seg-quiz")?.addEventListener("click", () => {
      window.PlanetsAudio.stopAll();
      callbacks.onStartQuiz(seg.id);
    });

    container.querySelector("#btn-go-final-from-end")?.addEventListener("click", () => {
      window.PlanetsAudio.stopAll();
      callbacks.onCompleteConclusion();
      callbacks.onOpenFinalExam();
    });
  }

  function showZoomModal(src, alt) {
    const modal = document.createElement("div");
    modal.className = "zoom-modal";
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");
    modal.setAttribute("aria-label", alt || "تكبير الصورة");
    modal.innerHTML = `
      <img src="${src}" alt="${alt || ""}" />
      <p style="margin:0; color:#ffffff; text-align:center;">${alt || ""}</p>
      <button type="button" class="btn btn-gold" id="close-zoom-btn">✕ إغلاق</button>
    `;
    document.body.appendChild(modal);
    const closeBtn = modal.querySelector("#close-zoom-btn");
    closeBtn.focus();
    closeBtn.addEventListener("click", () => modal.remove());
    modal.addEventListener("click", (e) => {
      if (e.target === modal) modal.remove();
    });
  }

  return { render };
})();

