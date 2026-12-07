/**
 * إنشاء شهادة إتمام احترافية قابلة للطباعة والتنزيل بصيغة PDF
 * تعمل 100% محليًا دون إنترنت ودون مكتبات خارجية.
 */
window.PlanetsCertificate = (function () {
  function drawCertificateCanvas(student) {
    const canvas = document.createElement("canvas");
    canvas.width = 1754;
    canvas.height = 1240;
    const ctx = canvas.getContext("2d");

    // خلفية فضائية أنيقة للشهادة
    const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    grad.addColorStop(0, "#08122b");
    grad.addColorStop(1, "#11224d");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // إطار ذهبي مزدوج
    ctx.strokeStyle = "#fbbf24";
    ctx.lineWidth = 14;
    ctx.strokeRect(42, 42, canvas.width - 84, canvas.height - 84);
    ctx.strokeStyle = "rgba(56, 189, 248, 0.7)";
    ctx.lineWidth = 4;
    ctx.strokeRect(66, 66, canvas.width - 132, canvas.height - 132);

    ctx.textAlign = "center";
    ctx.direction = "rtl";

    // العنوان الرئيسي
    ctx.fillStyle = "#fbbf24";
    ctx.font = "bold 76px Tahoma, Arial, sans-serif";
    ctx.fillText("شهادة إتمام", canvas.width / 2, 200);

    ctx.fillStyle = "#38bdf8";
    ctx.font = "bold 38px Tahoma, Arial, sans-serif";
    ctx.fillText("رحلة في عالم الفضاء • درس الكواكب", canvas.width / 2, 270);

    // خط فاصل
    ctx.strokeStyle = "rgba(251, 191, 36, 0.5)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(420, 315);
    ctx.lineTo(canvas.width - 420, 315);
    ctx.stroke();

    ctx.fillStyle = "#e2e8f0";
    ctx.font = "36px Tahoma, Arial, sans-serif";
    ctx.fillText("تشهد إدارة الرحلة التعليمية بأن الطالب / الطالبة:", canvas.width / 2, 410);

    // اسم الطالب
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 70px Tahoma, Arial, sans-serif";
    ctx.fillText(student.name, canvas.width / 2, 520);

    // تفاصيل الإتمام
    ctx.fillStyle = "#cbd5e1";
    ctx.font = "34px Tahoma, Arial, sans-serif";
    ctx.fillText("قد أتم بنجاح دراسة جميع محتويات درس: الكواكب", canvas.width / 2, 625);

    const score = student.finalExam ? student.finalExam.score : 0;
    const total = student.finalExam ? student.finalExam.total : 20;
    const dateIso = student.finalExam?.date || new Date().toISOString();
    const formattedDate = new Date(dateIso).toLocaleDateString("ar-EG", {
      year: "numeric",
      month: "long",
      day: "numeric"
    });

    // بطاقة الدرجة والتاريخ
    ctx.fillStyle = "rgba(255, 255, 255, 0.07)";
    ctx.fillRect(320, 700, canvas.width - 640, 230);
    ctx.strokeStyle = "#fbbf24";
    ctx.lineWidth = 3;
    ctx.strokeRect(320, 700, canvas.width - 640, 230);

    ctx.fillStyle = "#fbbf24";
    ctx.font = "bold 42px Tahoma, Arial, sans-serif";
    ctx.fillText(`الدرجة النهائية: ${score} من ${total}`, canvas.width / 2, 775);

    ctx.fillStyle = "#f8fafc";
    ctx.font = "34px Tahoma, Arial, sans-serif";
    ctx.fillText(`عدد النجوم المكتسبة: ${student.stars || 0} ⭐`, canvas.width / 2, 845);

    ctx.fillStyle = "#93c5fd";
    ctx.font = "30px Tahoma, Arial, sans-serif";
    ctx.fillText(`تاريخ الإتمام: ${formattedDate}`, canvas.width / 2, 905);

    // تذييل
    ctx.fillStyle = "#94a3b8";
    ctx.font = "28px Tahoma, Arial, sans-serif";
    ctx.fillText(`رمز الطالب: ${student.code} • لعبة الكواكب التعليمية الشاملة`, canvas.width / 2, 1110);

    return canvas;
  }

  /**
   * تحويل صورة JPEG من الـ Canvas إلى ملف PDF قياسي ثنائي (صفحة A4 أفقية)
   * دون الحاجة لأي مكتبة خارجية.
   */
  function canvasToPdfBlob(canvas) {
    const dataUrl = canvas.toDataURL("image/jpeg", 0.94);
    const base64 = dataUrl.split(",")[1];
    const binStr = atob(base64);
    const imgBytes = new Uint8Array(binStr.length);
    for (let i = 0; i < binStr.length; i++) {
      imgBytes[i] = binStr.charCodeAt(i);
    }

    const pageW = 842; // A4 landscape points
    const pageH = 595;
    const enc = new TextEncoder();

    const objects = [];
    const offsets = [];
    let length = 0;
    const chunks = [];

    function pushBytes(arr) {
      chunks.push(arr);
      length += arr.length;
    }
    function pushText(str) {
      pushBytes(enc.encode(str));
    }

    pushText("%PDF-1.4\n");

    // 1: Catalog
    offsets.push(length);
    pushText("1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n");

    // 2: Pages
    offsets.push(length);
    pushText("2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n");

    // 3: Page
    offsets.push(length);
    pushText(
      `3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageW} ${pageH}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>\nendobj\n`
    );

    // 4: Image XObject
    offsets.push(length);
    pushText(
      `4 0 obj\n<< /Type /XObject /Subtype /Image /Width ${canvas.width} /Height ${canvas.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${imgBytes.length} >>\nstream\n`
    );
    pushBytes(imgBytes);
    pushText("\nendstream\nendobj\n");

    // 5: Content stream drawing the image full-page
    const streamCmd = `q\n${pageW} 0 0 ${pageH} 0 0 cm\n/Im0 Do\nQ\n`;
    offsets.push(length);
    pushText(`5 0 obj\n<< /Length ${streamCmd.length} >>\nstream\n${streamCmd}endstream\nendobj\n`);

    const xrefStart = length;
    pushText(`xref\n0 ${offsets.length + 1}\n`);
    pushText("0000000000 65535 f \n");
    offsets.forEach((off) => {
      pushText(String(off).padStart(10, "0") + " 00000 n \n");
    });
    pushText(`trailer\n<< /Size ${offsets.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`);

    void objects;
    return new Blob(chunks, { type: "application/pdf" });
  }

  function render(container, student, callbacks) {
    const canvas = drawCertificateCanvas(student);
    const previewUrl = canvas.toDataURL("image/png");

    container.innerHTML = `
      <section class="card" aria-labelledby="cert-title">
        <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:12px;">
          <div>
            <h1 id="cert-title" style="margin:0; color:var(--accent-gold);">🏆 شهادة إتمام درس الكواكب</h1>
            <p style="margin:6px 0 0; color:var(--text-muted);">يمكنك تنزيل الشهادة بصيغة PDF أو طباعتها مباشرة.</p>
          </div>
          <div style="display:flex; flex-wrap:wrap; gap:10px;">
            <button type="button" class="btn btn-gold" id="btn-download-pdf">📄 تنزيل الشهادة بصيغة PDF</button>
            <button type="button" class="btn btn-outline" id="btn-print-cert">🖨️ طباعة</button>
            <button type="button" class="btn btn-outline" id="btn-cert-map">🗺️ العودة للخريطة</button>
          </div>
        </div>

        <div style="margin-top:20px; text-align:center;">
          <img
            src="${previewUrl}"
            alt="معاينة شهادة إتمام درس الكواكب للطالب ${student.name}"
            style="max-width:100%; border-radius:16px; border:2px solid var(--accent-gold); box-shadow:0 16px 36px rgba(0,0,0,0.5);"
          />
        </div>
      </section>
    `;

    container.querySelector("#btn-download-pdf").addEventListener("click", () => {
      const pdfBlob = canvasToPdfBlob(canvas);
      const url = URL.createObjectURL(pdfBlob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `شهادة-إتمام-الكواكب-${student.code}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
    });

    container.querySelector("#btn-print-cert").addEventListener("click", () => {
      window.print();
    });

    container.querySelector("#btn-cert-map").addEventListener("click", callbacks.onBackToMap);
  }

  return { render };
})();

