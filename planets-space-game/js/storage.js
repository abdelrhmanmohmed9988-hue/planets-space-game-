/**
 * إدارة حفظ بيانات الطلاب وتقدمهم محليًا (localStorage)
 * مع إمكانية التصدير والاستيراد للمعلم.
 */
window.PlanetsStorage = (function () {
  const STORAGE_KEY = "planets_game_students_v1";
  const ACTIVE_CODE_KEY = "planets_game_active_code_v1";

  function loadAll() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch {
      return {};
    }
  }

  function saveAll(studentsMap) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(studentsMap));
  }

  function generateCode(existingMap) {
    let code = "";
    do {
      const num = Math.floor(1000 + Math.random() * 9000);
      code = `SP-${num}`;
    } while (existingMap[code]);
    return code;
  }

  function createStudent(name, supportProfiles, a11ySettings) {
    const students = loadAll();
    const code = generateCode(students);
    const now = new Date().toISOString();
    const student = {
      code,
      name: name.trim(),
      supportProfiles: Array.isArray(supportProfiles) ? supportProfiles : [],
      a11ySettings: { ...a11ySettings },
      completedSegments: [],
      exploredPlanets: [],
      segmentQuizScores: {},
      stars: 0,
      finalExam: null,
      createdAt: now,
      lastUpdated: now
    };
    students[code] = student;
    saveAll(students);
    localStorage.setItem(ACTIVE_CODE_KEY, code);
    return student;
  }

  function getStudentByCode(code) {
    if (!code) return null;
    const normalized = code.trim().toUpperCase();
    const students = loadAll();
    return students[normalized] || null;
  }

  function setActiveCode(code) {
    if (code) {
      localStorage.setItem(ACTIVE_CODE_KEY, code.trim().toUpperCase());
    } else {
      localStorage.removeItem(ACTIVE_CODE_KEY);
    }
  }

  function getActiveStudent() {
    const code = localStorage.getItem(ACTIVE_CODE_KEY);
    return code ? getStudentByCode(code) : null;
  }

  function updateStudent(code, updater) {
    const students = loadAll();
    const normalized = code.trim().toUpperCase();
    const current = students[normalized];
    if (!current) return null;
    const updated = typeof updater === "function" ? updater({ ...current }) : { ...current, ...updater };
    updated.lastUpdated = new Date().toISOString();
    students[normalized] = updated;
    saveAll(students);
    return updated;
  }

  function recalculateStars(student) {
    const segStars = Array.isArray(student.completedSegments) ? student.completedSegments.length : 0;
    const examBonus = student.finalExam && student.finalExam.passed ? 2 : 0;
    return segStars + examBonus;
  }

  function listStudents() {
    const students = loadAll();
    return Object.values(students).sort((a, b) => (b.lastUpdated || "").localeCompare(a.lastUpdated || ""));
  }

  function exportJson() {
    const students = loadAll();
    return JSON.stringify({ exportedAt: new Date().toISOString(), students }, null, 2);
  }

  function importJson(jsonText) {
    const parsed = JSON.parse(jsonText);
    const incoming = parsed && parsed.students ? parsed.students : parsed;
    if (!incoming || typeof incoming !== "object") {
      throw new Error("ملف البيانات غير صالح.");
    }
    const existing = loadAll();
    const merged = { ...existing, ...incoming };
    saveAll(merged);
    return Object.keys(incoming).length;
  }

  return {
    createStudent,
    getStudentByCode,
    setActiveCode,
    getActiveStudent,
    updateStudent,
    recalculateStars,
    listStudents,
    exportJson,
    importJson
  };
})();

