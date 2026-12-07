/**
 * لوحة المعلم البسيطة لمتابعة تقدم الطلاب
 */
window.PlanetsTeacher = (function () {
  function render(container, callbacks) {
    const students = window.PlanetsStorage.listStudents();
    const totalSegments = window.PLANETS_DATA.segments.length;

    container.innerHTML = `
      <section class="card" aria-labelledby="teacher-title">
        <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:12px;">
          <div>
            <h1 id="teacher-title" style="margin:0; color:var(--accent-gold);">👩‍🏫 لوحة المعلم — متابعة تقدم الطلاب</h1>
            <p style="margin:6px 0 0; color:var(--text-muted);">
              عرض أسماء الطلاب ورموزهم، والمحطات والكواكب المكتملة، والنجوم، ونتائج الاختبار النهائي.
            </p>
          </div>
          <div style="display:flex; flex-wrap:wrap; gap:10px;">
            <button type="button" class="btn btn-sm btn-outline" id="btn-export-json">💾 تصدير بيانات الطلاب</button>
            <label class="btn btn-sm btn-outline" style="cursor:pointer;">
              📂 استيراد بيانات
              <input type="file" id="input-import-json" accept=".json" class="hidden" />
            </label>
            <button type="button" class="btn btn-primary" id="btn-teacher-back">⬅️ العودة</button>
          </div>
        </div>

        <p id="teacher-msg" style="margin:12px 0 0; color:var(--accent-blue);" aria-live="polite"></p>

        ${
          students.length === 0
            ? `<div class="card-subtle" style="margin-top:20px; text-align:center;">
                لا يوجد طلاب مسجلون على هذا المتصفح حتى الآن. عند دخول الطالب لأول مرة سيظهر سجله هنا تلقائيًا.
              </div>`
            : `
            <div class="table-wrap">
              <table class="teacher-table">
                <thead>
                  <tr>
                    <th>اسم الطالب</th>
                    <th>رمز الطالب</th>
                    <th>الأجزاء التعليمية المكتملة</th>
                    <th>الكواكب المستكشفة</th>
                    <th>النجوم</th>
                    <th>حالة الاختبار النهائي</th>
                    <th>الدرجة النهائية</th>
                  </tr>
                </thead>
                <tbody>
                  ${students
                    .map((s) => {
                      const segCount = (s.completedSegments || []).length;
                      const planetCount = (s.exploredPlanets || []).length;
                      const examStatus = !s.finalExam
                        ? "لم يبدأ بعد"
                        : s.finalExam.passed
                        ? "✓ ناجح"
                        : "يحتاج لمراجعة";
                      const examScore = s.finalExam ? `${s.finalExam.score} / ${s.finalExam.total}` : "—";
                      return `
                        <tr>
                          <td><strong>${s.name}</strong></td>
                          <td><code>${s.code}</code></td>
                          <td>${segCount} / ${totalSegments}</td>
                          <td>${planetCount} / 8</td>
                          <td>${s.stars || 0} ⭐</td>
                          <td>${examStatus}</td>
                          <td><strong>${examScore}</strong></td>
                        </tr>
                      `;
                    })
                    .join("")}
                </tbody>
              </table>
            </div>
          `
        }
      </section>
    `;

    container.querySelector("#btn-teacher-back").addEventListener("click", callbacks.onBack);

    container.querySelector("#btn-export-json").addEventListener("click", () => {
      const json = window.PlanetsStorage.exportJson();
      const blob = new Blob([json], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `planets-students-backup.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
      container.querySelector("#teacher-msg").textContent = "تم تنزيل نسخة احتياطية من بيانات الطلاب.";
    });

    container.querySelector("#input-import-json").addEventListener("change", (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const count = window.PlanetsStorage.importJson(String(reader.result));
          render(container, callbacks);
          container.querySelector("#teacher-msg").textContent = `تم استيراد بيانات ${count} طالب بنجاح.`;
        } catch (err) {
          container.querySelector("#teacher-msg").textContent = `تعذّر الاستيراد: ${err.message}`;
        }
      };
      reader.readAsText(file);
    });
  }

  return { render };
})();

