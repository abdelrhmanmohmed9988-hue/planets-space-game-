/**
 * خريطة الفضاء والكواكب ثنائية الأبعاد
 * لا تفرض ترتيبًا صارمًا، وتُظهر المركبة الفضائية أثناء الانتقال فقط.
 */
window.PlanetsMap = (function () {
  function render(container, student, callbacks) {
    const data = window.PLANETS_DATA;
    const completed = new Set(student.completedSegments || []);
    const exploredPlanets = new Set(student.exploredPlanets || []);
    const totalSegs = data.segments.length;
    const pct = Math.round((completed.size / totalSegs) * 100);

    container.innerHTML = `
      <section class="card" aria-labelledby="map-heading">
        <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:12px;">
          <div>
            <h1 id="map-heading" style="margin:0; color:var(--accent-gold);">خريطة رحلة الفضاء والكواكب</h1>
            <p style="margin:6px 0 0; color:var(--text-muted);">
              اختر أي محطة أو كوكب للبدء أو المراجعة في أي وقت — لا يُشترط ترتيب محدد.
            </p>
          </div>
          <div style="display:flex; flex-wrap:wrap; gap:10px;">
            <button type="button" class="btn btn-gold" id="btn-go-final-exam">
              📝 الاختبار النهائي (20 سؤالًا)
            </button>
            ${
              student.finalExam && student.finalExam.passed
                ? `<button type="button" class="btn btn-success" id="btn-go-cert">🏆 عرض الشهادة PDF</button>`
                : ""
            }
          </div>
        </div>

        <div style="margin-top:16px;">
          <div style="display:flex; justify-content:space-between; font-weight:700;">
            <span>تقدمك في المحطات: ${completed.size} من ${totalSegs}</span>
            <span>⭐ النجوم: ${student.stars || 0}</span>
          </div>
          <div class="progress-track" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100" aria-label="نسبة إكمال المحطات">
            <div class="progress-fill" style="width:${pct}%"></div>
          </div>
        </div>

        <div class="space-map-board" style="margin-top:18px;">
          <div class="orbit-ring" style="width:280px; height:280px;"></div>
          <div class="orbit-ring" style="width:480px; height:480px;"></div>
          <div class="orbit-ring" style="width:680px; height:680px;"></div>

          <h2 style="margin:0 0 8px; font-size:calc(19px * var(--font-scale)); position:relative; z-index:2;">
            محطات الرحلة التعليمية (8 مقاطع)
          </h2>

          <div class="map-stations-grid">
            ${data.segments
              .map((seg) => {
                const isDone = completed.has(seg.id);
                return `
                  <button
                    type="button"
                    class="station-card ${isDone ? "completed" : ""}"
                    data-segment-id="${seg.id}"
                    aria-label="${seg.title}${isDone ? " — مكتمل" : ""}"
                  >
                    <img class="station-thumb" src="${seg.image}" alt="${seg.alt}" />
                    <strong style="font-size:calc(17px * var(--font-scale));">${seg.order}. ${seg.shortTitle}</strong>
                    <span class="station-badge ${isDone ? "done" : ""}">
                      ${isDone ? "⭐ مكتمل" : `${seg.icon} استكشف الآن`}
                    </span>
                  </button>
                `;
              })
              .join("")}
          </div>
        </div>

        <div class="card-subtle" style="margin-top:20px;">
          <h2 style="margin:0 0 6px; font-size:calc(19px * var(--font-scale)); color:var(--accent-blue);">
            🪐 الكواكب الثمانية على الخريطة (اختر كوكبًا لاستكشافه مباشرة)
          </h2>
          <p style="margin:0 0 12px; color:var(--text-muted);">
            تم استكشاف ${exploredPlanets.size} من 8 كواكب.
          </p>
          <div class="planets-strip">
            ${data.planets
              .map((p) => {
                const seen = exploredPlanets.has(p.id);
                return `
                  <button type="button" class="planet-mini-card" data-planet-id="${p.id}" aria-label="كوكب ${p.name} — ${p.subtitle}">
                    <img src="${p.image}" alt="${p.alt}" />
                    <strong>${p.order}. ${p.name}</strong>
                    <span style="font-size:13px; color:${seen ? "#86efac" : "var(--text-muted)"};">
                      ${seen ? "✓ تمت زيارته" : p.subtitle}
                    </span>
                  </button>
                `;
              })
              .join("")}
          </div>
        </div>
      </section>
    `;

    container.querySelectorAll("[data-segment-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        callbacks.onOpenSegment(btn.getAttribute("data-segment-id"));
      });
    });

    container.querySelectorAll("[data-planet-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        callbacks.onOpenPlanet(btn.getAttribute("data-planet-id"));
      });
    });

    container.querySelector("#btn-go-final-exam")?.addEventListener("click", callbacks.onOpenFinalExam);
    container.querySelector("#btn-go-cert")?.addEventListener("click", callbacks.onOpenCertificate);
  }

  function showTransition(targetLabel, calmMode, onComplete) {
    if (calmMode) {
      onComplete();
      return;
    }
    const overlay = document.createElement("div");
    overlay.className = "spacecraft-overlay";
    overlay.setAttribute("role", "status");
    overlay.setAttribute("aria-live", "polite");
    overlay.innerHTML = `
      <div class="spacecraft-track" aria-hidden="true">
        <svg class="spacecraft-svg" viewBox="0 0 96 56" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M16 28C28 16 54 14 78 28C54 42 28 40 16 28Z" fill="#e2e8f0" stroke="#38bdf8" stroke-width="3"/>
          <circle cx="52" cy="28" r="7" fill="#38bdf8"/>
          <path d="M22 18L10 10L18 24Z" fill="#f97316"/>
          <path d="M22 38L10 46L18 32Z" fill="#f97316"/>
          <path d="M6 28H16" stroke="#fbbf24" stroke-width="4" stroke-linecap="round"/>
        </svg>
      </div>
      <h2 style="margin:0; color:var(--accent-gold);">تنطلق المركبة الفضائية نحو: ${targetLabel}</h2>
      <p style="margin:0; color:var(--text-muted);">رحلة ممتعة وآمنة...</p>
    `;
    document.body.appendChild(overlay);
    setTimeout(() => {
      overlay.remove();
      onComplete();
    }, 1350);
  }

  return {
    render,
    showTransition
  };
})();

