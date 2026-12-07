/**
 * المنسق الرئيسي للعبة «رحلة في عالم الفضاء — الكواكب»
 */
(function () {
  const mainEl = document.getElementById("app-main");
  const topActionsEl = document.getElementById("top-actions");
  const drawerRoot = document.getElementById("a11y-drawer-root");

  let activeStudent = window.PlanetsStorage.getActiveStudent();
  let currentView = activeStudent ? "map" : "login";
  let draftSupportProfiles = [];
  let draftA11ySettings = { ...window.PlanetsA11y.DEFAULT_SETTINGS };

  function getEffectiveA11y() {
    return activeStudent ? activeStudent.a11ySettings : draftA11ySettings;
  }

  function applyCurrentA11y() {
    window.PlanetsA11y.applySettings(getEffectiveA11y());
  }

  function renderTopBar() {
    if (!activeStudent) {
      topActionsEl.innerHTML = `
        <button type="button" class="btn btn-sm btn-outline" id="top-a11y-btn">⚙️ إعدادات الدعم</button>
        <button type="button" class="btn btn-sm btn-outline" id="top-teacher-btn">👩‍🏫 لوحة المعلم</button>
      `;
    } else {
      topActionsEl.innerHTML = `
        <span class="student-pill" title="رمز الدخول الخاص بك">
          👤 ${activeStudent.name} • <code style="color:var(--accent-gold);">${activeStudent.code}</code>
        </span>
        <span class="student-pill stars-badge">⭐ ${activeStudent.stars || 0}</span>
        <button type="button" class="btn btn-sm btn-outline" id="top-map-btn">🗺️ الخريطة</button>
        <button type="button" class="btn btn-sm btn-outline" id="top-a11y-btn">⚙️ إعدادات الدعم</button>
        <button type="button" class="btn btn-sm btn-outline" id="top-teacher-btn">👩‍🏫 لوحة المعلم</button>
        <button type="button" class="btn btn-sm btn-outline" id="top-logout-btn">🚪 خروج</button>
      `;
    }

    document.getElementById("top-a11y-btn")?.addEventListener("click", openA11yDrawer);
    document.getElementById("top-teacher-btn")?.addEventListener("click", () => {
      window.PlanetsAudio.stopAll();
      currentView = "teacher";
      render();
    });
    document.getElementById("top-map-btn")?.addEventListener("click", () => {
      window.PlanetsAudio.stopAll();
      currentView = "map";
      render();
    });
    document.getElementById("top-logout-btn")?.addEventListener("click", () => {
      window.PlanetsAudio.stopAll();
      window.PlanetsStorage.setActiveCode(null);
      activeStudent = null;
      currentView = "login";
      render();
    });
  }

  function renderLogin() {
    const savedStudents = window.PlanetsStorage.listStudents();

    mainEl.innerHTML = `
      <div style="display:grid; grid-template-columns: 1.25fr 0.95fr; gap:20px; align-items:start;" class="login-grid">
        <section class="card" aria-labelledby="login-title">
          <h1 id="login-title" style="margin:0; color:var(--accent-gold);">🚀 مرحبًا بك في رحلة الفضاء والكواكب</h1>
          <p style="margin:8px 0 18px; color:var(--text-muted);">
            اكتب اسمك واختر نوع الدعم الذي يناسبك لتبدأ استكشاف الكواكب والأقمار.
          </p>

          <form id="new-student-form">
            <label for="student-name-input" class="field-label">1. اسم الطالب:</label>
            <input
              id="student-name-input"
              type="text"
              class="text-input"
              placeholder="اكتب اسمك هنا..."
              required
              autocomplete="name"
            />

            <div style="margin-top:20px;">
              <span class="field-label">2. اختر نوع الدعم الذي تحتاجه (يمكنك اختيار أكثر من خيار أو تعديله لاحقًا):</span>
              <div class="support-grid">
                ${window.PlanetsA11y.PROFILES.map((p) => {
                  const selected = draftSupportProfiles.includes(p.id);
                  return `
                    <button
                      type="button"
                      class="support-option ${selected ? "active" : ""}"
                      data-profile-id="${p.id}"
                      aria-pressed="${selected}"
                    >
                      <span style="font-size:26px;" aria-hidden="true">${p.icon}</span>
                      <span>
                        <span class="support-option-title">${p.title}</span>
                        <span class="support-option-desc">${p.desc}</span>
                      </span>
                    </button>
                  `;
                }).join("")}
              </div>
            </div>

            <div style="display:flex; flex-wrap:wrap; gap:12px; margin-top:22px;">
              <button type="submit" class="btn btn-gold">🚀 ابدأ الرحلة التعليمية</button>
              <button type="button" class="btn btn-outline" id="login-customize-a11y">⚙️ تخصيص وسائل الدعم يدويًا</button>
            </div>
          </form>
        </section>

        <section class="card" aria-labelledby="return-title">
          <h2 id="return-title" style="margin:0; color:var(--accent-blue);">🔑 هل لديك رمز دخول سابق؟</h2>
          <p style="margin:8px 0 16px; color:var(--text-muted);">
            أدخل رمز الطالب الخاص بك (مثل: <code>SP-1234</code>) لاستكمال رحلتك من حيث توقفت.
          </p>

          <form id="return-student-form">
            <label for="student-code-input" class="field-label">رمز الدخول:</label>
            <input
              id="student-code-input"
              type="text"
              class="text-input"
              placeholder="SP-0000"
              style="text-align:center; letter-spacing:2px; font-weight:800;"
              required
            />
            <p id="return-error" style="color:var(--accent-rose); margin:8px 0 0;" aria-live="polite"></p>
            <button type="submit" class="btn btn-primary" style="width:100%; margin-top:14px;">
              🔓 دخول بالرمز
            </button>
          </form>

          ${
            savedStudents.length > 0
              ? `
              <div class="card-subtle" style="margin-top:20px;">
                <strong style="display:block; margin-bottom:8px; color:var(--accent-gold);">
                  رموز الطلاب المسجلين على هذا الجهاز (لاستعادة الرمز):
                </strong>
                <div style="display:flex; flex-direction:column; gap:8px;">
                  ${savedStudents
                    .slice(0, 5)
                    .map(
                      (s) => `
                      <button type="button" class="btn btn-sm btn-outline quick-code-btn" data-code="${s.code}" style="justify-content:space-between;">
                        <span>👤 ${s.name}</span>
                        <code style="color:var(--accent-gold);">${s.code}</code>
                      </button>
                    `
                    )
                    .join("")}
                </div>
              </div>
            `
              : ""
          }
        </section>
      </div>
    `;

    mainEl.querySelectorAll("[data-profile-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const pid = btn.getAttribute("data-profile-id");
        if (draftSupportProfiles.includes(pid)) {
          draftSupportProfiles = draftSupportProfiles.filter((x) => x !== pid);
        } else {
          draftSupportProfiles = [...draftSupportProfiles, pid];
        }
        draftA11ySettings = window.PlanetsA11y.computeFromProfiles(draftSupportProfiles);
        applyCurrentA11y();
        renderLogin();
      });
    });

    mainEl.querySelector("#login-customize-a11y").addEventListener("click", openA11yDrawer);

    mainEl.querySelector("#new-student-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const nameInput = mainEl.querySelector("#student-name-input");
      const name = nameInput.value.trim();
      if (!name) return;
      activeStudent = window.PlanetsStorage.createStudent(name, draftSupportProfiles, draftA11ySettings);
      applyCurrentA11y();
      showCodeCreatedBanner(activeStudent, () => {
        currentView = "map";
        render();
      });
    });

    mainEl.querySelector("#return-student-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const code = mainEl.querySelector("#student-code-input").value.trim();
      const found = window.PlanetsStorage.getStudentByCode(code);
      if (!found) {
        mainEl.querySelector("#return-error").textContent = "لم يتم العثور على طالب بهذا الرمز على هذا الجهاز. تأكد من الرمز وحاول مرة أخرى.";
        return;
      }
      window.PlanetsStorage.setActiveCode(found.code);
      activeStudent = found;
      applyCurrentA11y();
      currentView = "map";
      render();
    });

    mainEl.querySelectorAll(".quick-code-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const found = window.PlanetsStorage.getStudentByCode(btn.getAttribute("data-code"));
        if (!found) return;
        window.PlanetsStorage.setActiveCode(found.code);
        activeStudent = found;
        applyCurrentA11y();
        currentView = "map";
        render();
      });
    });
  }

  function showCodeCreatedBanner(student, onContinue) {
    renderTopBar();
    mainEl.innerHTML = `
      <section class="card" style="text-align:center; max-width:660px; margin:20px auto;" aria-labelledby="code-banner-title">
        <div style="font-size:48px;">🎫 ⭐</div>
        <h1 id="code-banner-title" style="color:var(--accent-gold); margin:10px 0;">
          أهلًا بك يا ${student.name}!
        </h1>
        <p style="font-size:calc(19px * var(--font-scale));">
          تم إنشاء رمز الدخول الخاص بك تلقائيًا. احتفظ به للعودة في أي وقت:
        </p>
        <div style="margin:18px auto; padding:18px 28px; display:inline-block; border-radius:18px; background:#091026; border:3px solid var(--accent-gold);">
          <code style="font-size:calc(36px * var(--font-scale)); font-weight:900; color:var(--accent-gold); letter-spacing:3px;">
            ${student.code}
          </code>
        </div>
        <div style="margin-top:16px;">
          <button type="button" class="btn btn-gold" id="btn-enter-map">🗺️ انتقل إلى خريطة الكواكب</button>
        </div>
      </section>
    `;
    mainEl.querySelector("#btn-enter-map").addEventListener("click", onContinue);
  }

  function openSegmentWithShip(segmentId, planetId = null) {
    const seg = window.PLANETS_DATA.segments.find((s) => s.id === segmentId);
    const label = planetId
      ? window.PLANETS_DATA.planets.find((p) => p.id === planetId)?.name || seg?.shortTitle
      : seg?.shortTitle || "المحطة";
    const calm = Boolean(getEffectiveA11y().calmMode);
    window.PlanetsMap.showTransition(label, calm, () => {
      currentView = { type: "lesson", segmentId, planetId };
      render();
    });
  }

  function openA11yDrawer() {
    const s = { ...getEffectiveA11y() };
    drawerRoot.innerHTML = `
      <div class="drawer-backdrop" id="drawer-backdrop" role="dialog" aria-modal="true" aria-label="إعدادات إمكانية الوصول والدعم">
        <div class="drawer-panel">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:10px; margin-bottom:16px;">
            <h2 style="margin:0; color:var(--accent-gold);">⚙️ إعدادات الدعم وإمكانية الوصول</h2>
            <button type="button" class="btn btn-sm btn-outline" id="close-drawer-btn">✕ إغلاق</button>
          </div>

          <p style="color:var(--text-muted); margin-top:0;">
            يمكنك تعديل أي وسيلة دعم في أي وقت بما يناسب راحتك.
          </p>

          <div style="display:flex; flex-direction:column; gap:14px;">
            <div class="card-subtle">
              <label class="field-label">حجم الخط: ${Math.round(s.fontScale * 100)}%</label>
              <div style="display:flex; gap:10px;">
                <button type="button" class="btn btn-sm btn-outline" id="a11y-font-dec">أ− تصغير</button>
                <button type="button" class="btn btn-sm btn-outline" id="a11y-font-reset">عادي</button>
                <button type="button" class="btn btn-sm btn-outline" id="a11y-font-inc">أ+ تكبير</button>
              </div>
            </div>

            <label class="support-option ${s.highContrast ? "active" : ""}" style="cursor:pointer;">
              <input type="checkbox" id="chk-contrast" ${s.highContrast ? "checked" : ""} />
              <span>
                <span class="support-option-title">تباين ألوان عالٍ</span>
                <span class="support-option-desc">خلفية داكنة جدًا وإطارات صفراء واضحة</span>
              </span>
            </label>

            <label class="support-option ${s.calmMode ? "active" : ""}" style="cursor:pointer;">
              <input type="checkbox" id="chk-calm" ${s.calmMode ? "checked" : ""} />
              <span>
                <span class="support-option-title">وضع الهدوء البصري (تقليل الحركة)</span>
                <span class="support-option-desc">إيقاف حركة المركبة والنجوم والمؤثرات</span>
              </span>
            </label>

            <label class="support-option ${s.largeTargets ? "active" : ""}" style="cursor:pointer;">
              <input type="checkbox" id="chk-large" ${s.largeTargets ? "checked" : ""} />
              <span>
                <span class="support-option-title">أزرار كبيرة ومسافات أوسع</span>
                <span class="support-option-desc">يسهّل الضغط لضعاف التحكم الحركي</span>
              </span>
            </label>

            <label class="support-option ${s.readingFocus ? "active" : ""}" style="cursor:pointer;">
              <input type="checkbox" id="chk-reading" ${s.readingFocus ? "checked" : ""} />
              <span>
                <span class="support-option-title">إبراز خطوات القراءة</span>
                <span class="support-option-desc">تباعد أكبر للسطور وتحديد كل جملة</span>
              </span>
            </label>

            <label class="support-option ${s.soundEffects ? "active" : ""}" style="cursor:pointer;">
              <input type="checkbox" id="chk-sound-fx" ${s.soundEffects ? "checked" : ""} />
              <span>
                <span class="support-option-title">مؤثرات صوتية لطيفة للإجابات</span>
                <span class="support-option-desc">تشغيل نغمة خفيفة عند الإجابة الصحيحة أو الخاطئة</span>
              </span>
            </label>

            <div class="card-subtle">
              <label for="sel-speech-rate" class="field-label">سرعة القراءة الصوتية:</label>
              <select id="sel-speech-rate" class="text-input">
                <option value="0.8" ${s.speechRate <= 0.82 ? "selected" : ""}>بطيئة ومريحة (0.8x)</option>
                <option value="0.95" ${s.speechRate > 0.82 && s.speechRate <= 1 ? "selected" : ""}>متوسطة (0.95x)</option>
                <option value="1.1" ${s.speechRate > 1 ? "selected" : ""}>سريعة (1.1x)</option>
              </select>
            </div>
          </div>
        </div>
      </div>
    `;

    function savePatch(patch) {
      if (activeStudent) {
        activeStudent = window.PlanetsStorage.updateStudent(activeStudent.code, (st) => ({
          ...st,
          a11ySettings: { ...st.a11ySettings, ...patch }
        }));
      } else {
        draftA11ySettings = { ...draftA11ySettings, ...patch };
      }
      applyCurrentA11y();
    }

    drawerRoot.querySelector("#close-drawer-btn").addEventListener("click", () => {
      drawerRoot.innerHTML = "";
    });
    drawerRoot.querySelector("#drawer-backdrop").addEventListener("click", (e) => {
      if (e.target.id === "drawer-backdrop") drawerRoot.innerHTML = "";
    });

    drawerRoot.querySelector("#a11y-font-dec").addEventListener("click", () => {
      const next = Math.max(0.9, +(getEffectiveA11y().fontScale - 0.1).toFixed(2));
      savePatch({ fontScale: next });
      openA11yDrawer();
    });
    drawerRoot.querySelector("#a11y-font-reset").addEventListener("click", () => {
      savePatch({ fontScale: 1 });
      openA11yDrawer();
    });
    drawerRoot.querySelector("#a11y-font-inc").addEventListener("click", () => {
      const next = Math.min(1.45, +(getEffectiveA11y().fontScale + 0.1).toFixed(2));
      savePatch({ fontScale: next });
      openA11yDrawer();
    });

    drawerRoot.querySelector("#chk-contrast").addEventListener("change", (e) => savePatch({ highContrast: e.target.checked }));
    drawerRoot.querySelector("#chk-calm").addEventListener("change", (e) => savePatch({ calmMode: e.target.checked }));
    drawerRoot.querySelector("#chk-large").addEventListener("change", (e) => savePatch({ largeTargets: e.target.checked }));
    drawerRoot.querySelector("#chk-reading").addEventListener("change", (e) => savePatch({ readingFocus: e.target.checked }));
    drawerRoot.querySelector("#chk-sound-fx").addEventListener("change", (e) => savePatch({ soundEffects: e.target.checked }));
    drawerRoot.querySelector("#sel-speech-rate").addEventListener("change", (e) => savePatch({ speechRate: Number(e.target.value) }));
  }

  function render() {
    applyCurrentA11y();
    renderTopBar();

    if (currentView === "teacher") {
      window.PlanetsTeacher.render(mainEl, {
        onBack: () => {
          currentView = activeStudent ? "map" : "login";
          render();
        }
      });
      return;
    }

    if (!activeStudent || currentView === "login") {
      renderLogin();
      return;
    }

    if (currentView === "map") {
      window.PlanetsMap.render(mainEl, activeStudent, {
        onOpenSegment: (segId) => openSegmentWithShip(segId),
        onOpenPlanet: (planetId) => openSegmentWithShip("seg-3", planetId),
        onOpenFinalExam: () => {
          window.PlanetsAudio.stopAll();
          currentView = "final-exam";
          render();
        },
        onOpenCertificate: () => {
          window.PlanetsAudio.stopAll();
          currentView = "certificate";
          render();
        }
      });
      return;
    }

    if (typeof currentView === "object" && currentView.type === "lesson") {
      window.PlanetsLesson.render(
        mainEl,
        currentView.segmentId,
        activeStudent,
        { planetId: currentView.planetId },
        {
          onBackToMap: () => {
            currentView = "map";
            render();
          },
          onOpenSegment: (segId) => openSegmentWithShip(segId),
          onOpenFinalExam: () => {
            currentView = "final-exam";
            render();
          },
          onStartQuiz: (segId) => {
            currentView = { type: "quiz", segmentId: segId };
            render();
          },
          onMarkPlanetExplored: (planetId) => {
            activeStudent = window.PlanetsStorage.updateStudent(activeStudent.code, (st) => {
              const set = new Set(st.exploredPlanets || []);
              set.add(planetId);
              return { ...st, exploredPlanets: [...set] };
            });
            renderTopBar();
          },
          onCompleteConclusion: () => {
            activeStudent = window.PlanetsStorage.updateStudent(activeStudent.code, (st) => {
              const set = new Set(st.completedSegments || []);
              set.add("seg-8");
              const updated = { ...st, completedSegments: [...set] };
              updated.stars = window.PlanetsStorage.recalculateStars(updated);
              return updated;
            });
            renderTopBar();
          }
        }
      );
      return;
    }

    if (typeof currentView === "object" && currentView.type === "quiz") {
      window.PlanetsQuiz.renderSegmentQuiz(mainEl, currentView.segmentId, activeStudent, {
        onBackToMap: () => {
          currentView = "map";
          render();
        },
        onBackToLesson: (segId) => {
          currentView = { type: "lesson", segmentId: segId };
          render();
        },
        onOpenSegment: (segId) => openSegmentWithShip(segId),
        onOpenFinalExam: () => {
          currentView = "final-exam";
          render();
        },
        onCompleteSegment: (segId, score, total) => {
          activeStudent = window.PlanetsStorage.updateStudent(activeStudent.code, (st) => {
            const set = new Set(st.completedSegments || []);
            set.add(segId);
            const scores = { ...(st.segmentQuizScores || {}), [segId]: `${score}/${total}` };
            const updated = { ...st, completedSegments: [...set], segmentQuizScores: scores };
            updated.stars = window.PlanetsStorage.recalculateStars(updated);
            return updated;
          });
          renderTopBar();
        }
      });
      return;
    }

    if (currentView === "final-exam") {
      window.PlanetsQuiz.renderFinalExam(mainEl, activeStudent, {
        onBackToMap: () => {
          currentView = "map";
          render();
        },
        onOpenSegment: (segId) => openSegmentWithShip(segId),
        onOpenCertificate: () => {
          currentView = "certificate";
          render();
        },
        onSaveFinalExam: (examResult) => {
          activeStudent = window.PlanetsStorage.updateStudent(activeStudent.code, (st) => {
            const updated = { ...st, finalExam: examResult };
            updated.stars = window.PlanetsStorage.recalculateStars(updated);
            return updated;
          });
          renderTopBar();
        }
      });
      return;
    }

    if (currentView === "certificate") {
      window.PlanetsCertificate.render(mainEl, activeStudent, {
        onBackToMap: () => {
          currentView = "map";
          render();
        }
      });
    }
  }

  // دعم اختصارات لوحة المفاتيح 1، 2، 3 للأسئلة
  window.addEventListener("keydown", (e) => {
    if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA")) return;
    if (e.key === "1" || e.key === "2" || e.key === "3") {
      const btn = mainEl.querySelector(`[data-opt="${Number(e.key) - 1}"]`);
      if (btn && !btn.disabled) {
        e.preventDefault();
        btn.click();
      }
    }
  });

  render();
})();

