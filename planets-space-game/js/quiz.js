/**
 * إدارة أسئلة المقاطع والاختبار النهائي والتغذية الراجعة
 */
window.PlanetsQuiz = (function () {
  const LETTERS = ["أ", "ب", "ج"];

  function renderSegmentQuiz(container, segmentId, student, callbacks) {
    const data = window.PLANETS_DATA;
    const seg = data.segments.find((s) => s.id === segmentId);
    if (!seg || !seg.questions || !seg.questions.length) {
      callbacks.onBackToMap();
      return;
    }

    let qIdx = 0;
    const answers = Array(seg.questions.length).fill(null);
    let autoTimer = null;

    function clearTimer() {
      if (autoTimer) {
        clearTimeout(autoTimer);
        autoTimer = null;
      }
    }

    function draw() {
      clearTimer();
      const qObj = seg.questions[qIdx];
      const chosen = answers[qIdx];
      const isAnswered = chosen !== null;
      const isCorrect = isAnswered && chosen === qObj.correct;
      const rate = student.a11ySettings?.speechRate || 0.95;

      container.innerHTML = `
        <section class="card" aria-labelledby="quiz-heading">
          <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:10px;">
            <div>
              <span class="visual-cue-pill">أسئلة ${seg.shortTitle}</span>
              <h1 id="quiz-heading" style="margin:8px 0 0; color:var(--accent-gold);">
                السؤال ${qIdx + 1} من ${seg.questions.length}
              </h1>
            </div>
            <div style="display:flex; flex-wrap:wrap; gap:10px;">
              <button type="button" class="btn btn-outline" id="btn-back-lesson">📖 العودة لشرح المقطع</button>
              <button type="button" class="btn btn-outline" id="btn-back-map-q">🗺️ خريطة الكواكب</button>
            </div>
          </div>

          <div class="progress-track" role="progressbar" aria-valuenow="${qIdx + 1}" aria-valuemin="1" aria-valuemax="${seg.questions.length}">
            <div class="progress-fill" style="width:${((qIdx + 1) / seg.questions.length) * 100}%"></div>
          </div>

          <div class="audio-controls" style="margin-top:12px;">
            ${
              seg.quizAudio
                ? `<button type="button" class="btn btn-sm btn-primary" id="btn-play-quiz-mp3">🔊 تشغيل تسجيل الأسئلة الأصلي</button>
                   <button type="button" class="btn btn-sm btn-outline" id="btn-stop-quiz-audio">⏹ إيقاف</button>`
                : ""
            }
            <button type="button" class="btn btn-sm btn-outline" id="btn-speak-current-q">🗣️ قراءة هذا السؤال</button>
          </div>

          <h2 style="margin:20px 0 10px; font-size:calc(22px * var(--font-scale));">${qObj.q}</h2>

          <div class="quiz-options">
            ${qObj.options
              .map((opt, i) => {
                let cls = "btn quiz-option-btn";
                if (isAnswered) {
                  if (i === qObj.correct) cls += " correct";
                  else if (i === chosen) cls += " wrong";
                }
                return `
                  <button type="button" class="${cls}" data-opt="${i}" ${isAnswered ? "disabled" : ""}>
                    <span style="min-width:34px; display:inline-block; color:var(--accent-gold);">${LETTERS[i]})</span>
                    <span>${opt}</span>
                  </button>
                `;
              })
              .join("")}
          </div>

          ${
            isAnswered
              ? `
              <div class="feedback-banner ${isCorrect ? "ok" : "bad"}" role="status" aria-live="polite">
                ${
                  isCorrect
                    ? `<div class="sparkle-burst" aria-hidden="true">⭐ ✨ 🌟</div>
                       <h3 style="margin:6px 0; color:#86efac;">✓ أحسنت! إجابة صحيحة</h3>
                       <p style="margin:0;">سيتم الانتقال تلقائيًا للخطوة التالية خلال لحظات...</p>`
                    : `<h3 style="margin:6px 0; color:#fecdd3;">معلومة مهمة: هذه الإجابة غير صحيحة</h3>
                       <p style="margin:4px 0;"><strong>الإجابة الصحيحة هي:</strong> ${LETTERS[qObj.correct]}) ${qObj.options[qObj.correct]}</p>
                       <p style="margin:4px 0; color:var(--text-muted);">${qObj.explanation}</p>`
                }
                <div style="margin-top:14px;">
                  <button type="button" class="btn btn-gold" id="btn-next-seg-q">
                    ${qIdx < seg.questions.length - 1 ? "السؤال التالي ⬅️" : "إنهاء أسئلة المقطع ⭐"}
                  </button>
                </div>
              </div>
            `
              : ""
          }
        </section>
      `;

      container.querySelector("#btn-back-lesson").addEventListener("click", () => {
        clearTimer();
        window.PlanetsAudio.stopAll();
        callbacks.onBackToLesson(seg.id);
      });
      container.querySelector("#btn-back-map-q").addEventListener("click", () => {
        clearTimer();
        window.PlanetsAudio.stopAll();
        callbacks.onBackToMap();
      });

      container.querySelector("#btn-play-quiz-mp3")?.addEventListener("click", () => {
        window.PlanetsAudio.playFile(seg.quizAudio, rate);
      });
      container.querySelector("#btn-stop-quiz-audio")?.addEventListener("click", () => {
        window.PlanetsAudio.stopAll();
      });
      container.querySelector("#btn-speak-current-q").addEventListener("click", () => {
        const text = `${qObj.q}. أ: ${qObj.options[0]}. ب: ${qObj.options[1]}. ج: ${qObj.options[2]}.`;
        window.PlanetsAudio.speakText(text, rate);
      });

      container.querySelectorAll("[data-opt]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const optIdx = Number(btn.getAttribute("data-opt"));
          answers[qIdx] = optIdx;
          const ok = optIdx === qObj.correct;
          const allowSound = student.a11ySettings?.soundEffects !== false && !student.a11ySettings?.calmMode;
          window.PlanetsAudio.playChime(ok ? "ok" : "bad", allowSound);
          draw();
          if (ok) {
            autoTimer = setTimeout(() => {
              advance();
            }, 1700);
          }
        });
      });

      container.querySelector("#btn-next-seg-q")?.addEventListener("click", () => {
        clearTimer();
        advance();
      });
    }

    function advance() {
      if (qIdx < seg.questions.length - 1) {
        qIdx++;
        draw();
      } else {
        const score = answers.filter((a, i) => a === seg.questions[i].correct).length;
        window.PlanetsAudio.stopAll();
        callbacks.onCompleteSegment(seg.id, score, seg.questions.length);
        showSegmentSummary(score);
      }
    }

    function showSegmentSummary(score) {
      container.innerHTML = `
        <section class="card" style="text-align:center;" aria-labelledby="seg-done-title">
          <div class="sparkle-burst" style="justify-content:center; font-size:44px;">⭐ 🌟 ⭐</div>
          <h1 id="seg-done-title" style="color:var(--accent-gold); margin:10px 0;">
            أحسنت يا ${student.name}! حصلت على نجمة ${seg.shortTitle}
          </h1>
          <p style="font-size:calc(20px * var(--font-scale));">
            نتيجتك في أسئلة المقطع: <strong>${score} من ${seg.questions.length}</strong>
          </p>
          ${
            seg.quizTransition
              ? `<p class="card-subtle" style="max-width:680px; margin:16px auto;">${seg.quizTransition}</p>`
              : ""
          }
          <div style="display:flex; flex-wrap:wrap; justify-content:center; gap:12px; margin-top:20px;">
            <button type="button" class="btn btn-outline" id="btn-sum-map">🗺️ العودة إلى خريطة الكواكب</button>
            ${
              seg.order < data.segments.length
                ? `<button type="button" class="btn btn-gold" id="btn-sum-next">➡️ الانتقال إلى المحطة التالية</button>`
                : `<button type="button" class="btn btn-gold" id="btn-sum-exam">📝 الانتقال إلى الاختبار النهائي</button>`
            }
          </div>
        </section>
      `;
      container.querySelector("#btn-sum-map").addEventListener("click", callbacks.onBackToMap);
      container.querySelector("#btn-sum-next")?.addEventListener("click", () => {
        callbacks.onOpenSegment(data.segments[seg.order].id);
      });
      container.querySelector("#btn-sum-exam")?.addEventListener("click", callbacks.onOpenFinalExam);
    }

    draw();
  }

  function renderFinalExam(container, student, callbacks) {
    const exam = window.PLANETS_DATA.finalExam;
    const total = exam.questions.length;
    let qIdx = 0;
    const answers = Array(total).fill(null);
    let showResult = false;
    let autoTimer = null;

    function clearTimer() {
      if (autoTimer) {
        clearTimeout(autoTimer);
        autoTimer = null;
      }
    }

    function draw() {
      clearTimer();
      const rate = student.a11ySettings?.speechRate || 0.95;

      if (showResult) {
        drawResults();
        return;
      }

      const qObj = exam.questions[qIdx];
      const chosen = answers[qIdx];
      const isAnswered = chosen !== null;
      const isCorrect = isAnswered && chosen === qObj.correct;
      const answeredCount = answers.filter((a) => a !== null).length;

      container.innerHTML = `
        <section class="card" aria-labelledby="final-exam-title">
          <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:10px;">
            <div>
              <span class="visual-cue-pill">الاختبار النهائي الشامل</span>
              <h1 id="final-exam-title" style="margin:8px 0 0; color:var(--accent-gold);">
                السؤال ${qIdx + 1} من ${total}
              </h1>
            </div>
            <div style="display:flex; flex-wrap:wrap; gap:10px;">
              <button type="button" class="btn btn-sm btn-outline" id="btn-exam-intro">🔊 استمع لمقدمة الاختبار</button>
              <button type="button" class="btn btn-sm btn-outline" id="btn-exam-map">🗺️ العودة للخريطة</button>
            </div>
          </div>

          <div style="margin-top:12px;">
            <div style="display:flex; justify-content:space-between; font-size:calc(15px * var(--font-scale));">
              <span>أجبت عن ${answeredCount} من ${total}</span>
              <span>مفاتيح 1 و2 و3 للإجابة</span>
            </div>
            <div class="progress-track" role="progressbar" aria-valuenow="${qIdx + 1}" aria-valuemin="1" aria-valuemax="${total}">
              <div class="progress-fill" style="width:${((qIdx + 1) / total) * 100}%"></div>
            </div>
          </div>

          <div class="lesson-layout" style="margin-top:16px;">
            <div class="lesson-image-box">
              <img src="${qObj.image}" alt="${qObj.alt}" />
            </div>

            <div>
              <button type="button" class="btn btn-sm btn-primary" id="btn-speak-exam-q" style="margin-bottom:12px;">
                🗣️ استمع للسؤال والخيارات
              </button>
              <h2 style="margin:0 0 12px; font-size:calc(22px * var(--font-scale));">${qObj.q}</h2>

              <div class="quiz-options">
                ${qObj.options
                  .map((opt, i) => {
                    let cls = "btn quiz-option-btn";
                    if (isAnswered) {
                      if (i === qObj.correct) cls += " correct";
                      else if (i === chosen) cls += " wrong";
                    }
                    return `
                      <button type="button" class="${cls}" data-opt="${i}" ${isAnswered ? "disabled" : ""}>
                        <span style="min-width:34px; display:inline-block; color:var(--accent-gold);">${LETTERS[i]})</span>
                        <span>${opt}</span>
                      </button>
                    `;
                  })
                  .join("")}
              </div>

              ${
                isAnswered
                  ? `
                  <div class="feedback-banner ${isCorrect ? "ok" : "bad"}" role="status" aria-live="polite">
                    ${
                      isCorrect
                        ? `<div class="sparkle-burst" aria-hidden="true">⭐ ✨</div>
                           <strong>✓ إجابة صحيحة! أحسنت.</strong>`
                        : `<strong>الإجابة الصحيحة هي: ${LETTERS[qObj.correct]}) ${qObj.options[qObj.correct]}</strong>
                           <p style="margin:6px 0 0; color:var(--text-muted);">${qObj.explanation}</p>`
                    }
                  </div>
                `
                  : ""
              }

              <div style="display:flex; flex-wrap:wrap; justify-content:space-between; gap:10px; margin-top:18px;">
                <button type="button" class="btn btn-outline" id="btn-prev-exam" ${qIdx === 0 ? "disabled" : ""}>
                  ➡️ السؤال السابق
                </button>
                ${
                  qIdx < total - 1
                    ? `<button type="button" class="btn btn-primary" id="btn-next-exam">السؤال التالي ⬅️</button>`
                    : `<button type="button" class="btn btn-gold" id="btn-finish-exam">🏁 عرض النتيجة النهائية</button>`
                }
              </div>
            </div>
          </div>
        </section>
      `;

      container.querySelector("#btn-exam-intro").addEventListener("click", () => {
        window.PlanetsAudio.speakText(exam.introText, rate);
      });
      container.querySelector("#btn-exam-map").addEventListener("click", () => {
        clearTimer();
        window.PlanetsAudio.stopAll();
        callbacks.onBackToMap();
      });
      container.querySelector("#btn-speak-exam-q").addEventListener("click", () => {
        window.PlanetsAudio.speakText(
          `السؤال ${qIdx + 1}: ${qObj.q}. أ: ${qObj.options[0]}. ب: ${qObj.options[1]}. ج: ${qObj.options[2]}.`,
          rate
        );
      });

      container.querySelectorAll("[data-opt]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const optIdx = Number(btn.getAttribute("data-opt"));
          answers[qIdx] = optIdx;
          const ok = optIdx === qObj.correct;
          const allowSound = student.a11ySettings?.soundEffects !== false && !student.a11ySettings?.calmMode;
          window.PlanetsAudio.playChime(ok ? "ok" : "bad", allowSound);
          draw();
          if (ok && qIdx < total - 1) {
            autoTimer = setTimeout(() => {
              qIdx++;
              draw();
            }, 1500);
          }
        });
      });

      container.querySelector("#btn-prev-exam")?.addEventListener("click", () => {
        clearTimer();
        if (qIdx > 0) {
          qIdx--;
          draw();
        }
      });
      container.querySelector("#btn-next-exam")?.addEventListener("click", () => {
        clearTimer();
        if (qIdx < total - 1) {
          qIdx++;
          draw();
        }
      });
      container.querySelector("#btn-finish-exam")?.addEventListener("click", () => {
        clearTimer();
        const score = answers.filter((a, i) => a === exam.questions[i].correct).length;
        const passed = score >= exam.passingScore;
        callbacks.onSaveFinalExam({
          score,
          total,
          passed,
          answers,
          date: new Date().toISOString()
        });
        showResult = true;
        draw();
      });
    }

    function drawResults() {
      const score = answers.filter((a, i) => a === exam.questions[i].correct).length;
      const passed = score >= exam.passingScore;
      const wrongIndexes = exam.questions
        .map((q, i) => (answers[i] === q.correct ? -1 : i))
        .filter((i) => i !== -1);
      const reviewSegmentIds = [...new Set(wrongIndexes.map((i) => exam.questions[i].reviewSegmentId))];

      container.innerHTML = `
        <section class="card" aria-labelledby="exam-result-title">
          <div style="text-align:center;">
            <div style="font-size:46px;">${passed ? "🏆 ⭐ 🎉" : "🌟 📖 🚀"}</div>
            <h1 id="exam-result-title" style="color:var(--accent-gold); margin:8px 0;">
              ${passed ? `مبارك يا ${student.name}! أتممت الاختبار بنجاح` : `محاولة جيدة يا ${student.name}! يمكنك المراجعة وإعادة الاختبار`}
            </h1>
            <p style="font-size:calc(24px * var(--font-scale)); margin:8px 0;">
              الدرجة النهائية: <strong>${score} من ${total}</strong>
            </p>
            <p style="color:var(--text-muted); max-width:680px; margin:0 auto;">
              ${
                passed
                  ? "لقد أتممت درس الكواكب بنجاح. يمكنك الآن عرض وتنزيل شهادة الإتمام الخاصة بك بصيغة PDF."
                  : `للحصول على شهادة الإتمام تحتاج إلى ${exam.passingScore} إجابات صحيحة على الأقل. راجع المقاطع المقترحة بالأسفل ثم أعد الاختبار بكل هدوء.`
              }
            </p>

            <div style="display:flex; flex-wrap:wrap; justify-content:center; gap:12px; margin-top:20px;">
              ${passed ? `<button type="button" class="btn btn-gold" id="btn-open-cert">🏆 عرض وتنزيل الشهادة PDF</button>` : ""}
              <button type="button" class="btn btn-primary" id="btn-retry-exam">↻ إعادة الاختبار</button>
              <button type="button" class="btn btn-outline" id="btn-res-map">🗺️ العودة إلى خريطة الكواكب</button>
            </div>
          </div>

          ${
            !passed && reviewSegmentIds.length
              ? `
              <div class="card-subtle" style="margin-top:22px;">
                <h2 style="margin:0 0 10px; color:var(--accent-blue);">📚 مقاطع مقترحة للمراجعة قبل إعادة الاختبار:</h2>
                <div style="display:flex; flex-wrap:wrap; gap:10px;">
                  ${reviewSegmentIds
                    .map((segId) => {
                      const s = window.PLANETS_DATA.segments.find((x) => x.id === segId);
                      return s
                        ? `<button type="button" class="btn btn-sm btn-outline review-seg-btn" data-seg="${s.id}">📖 مراجعة: ${s.shortTitle}</button>`
                        : "";
                    })
                    .join("")}
                </div>
              </div>
            `
              : ""
          }

          <div style="margin-top:26px;">
            <h2 style="color:var(--accent-gold);">مراجعة جميع الأسئلة (20 سؤالًا)</h2>
            <div style="display:flex; flex-direction:column; gap:12px;">
              ${exam.questions
                .map((q, i) => {
                  const ok = answers[i] === q.correct;
                  const userAnsText = answers[i] !== null ? `${LETTERS[answers[i]]}) ${q.options[answers[i]]}` : "لم تتم الإجابة";
                  return `
                    <div class="card-subtle" style="border-color:${ok ? "var(--accent-green)" : "var(--accent-rose)"};">
                      <div style="display:flex; justify-content:space-between; gap:10px; flex-wrap:wrap;">
                        <strong>${i + 1}. ${q.q}</strong>
                        <span style="color:${ok ? "#86efac" : "#fecdd3"}; font-weight:800;">
                          ${ok ? "✓ إجابة صحيحة" : "✗ تحتاج لمراجعة"}
                        </span>
                      </div>
                      <p style="margin:6px 0 0; color:var(--text-muted);">إجابتك: ${userAnsText}</p>
                      <p style="margin:4px 0 0;"><strong>الإجابة الصحيحة:</strong> ${LETTERS[q.correct]}) ${q.options[q.correct]}</p>
                      <p style="margin:4px 0 0; color:var(--accent-blue);">${q.explanation}</p>
                    </div>
                  `;
                })
                .join("")}
            </div>
          </div>
        </section>
      `;

      container.querySelector("#btn-open-cert")?.addEventListener("click", callbacks.onOpenCertificate);
      container.querySelector("#btn-retry-exam").addEventListener("click", () => {
        qIdx = 0;
        answers.fill(null);
        showResult = false;
        draw();
      });
      container.querySelector("#btn-res-map").addEventListener("click", callbacks.onBackToMap);
      container.querySelectorAll(".review-seg-btn").forEach((b) => {
        b.addEventListener("click", () => {
          callbacks.onOpenSegment(b.getAttribute("data-seg"));
        });
      });
    }

    draw();
  }

  return {
    renderSegmentQuiz,
    renderFinalExam
  };
})();

