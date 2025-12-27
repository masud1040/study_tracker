/* =====================================================
   DASHBOARD CORE LOGIC – FINAL
   Study Tracker (Offline)
   Developer: Saiful Alam Masud
===================================================== */

document.addEventListener("DOMContentLoaded", () => {

  /* ================= AUTH ================= */
  requireAuth("user");

  let user = getCurrentUser();
  if (!user.subjects) user.subjects = [];
  if (!user.studyLogs) user.studyLogs = [];

  /* =====================================================
     SUBJECT MANAGEMENT
  ===================================================== */
  const subjectInput = document.getElementById("subjectName");
  const addSubjectBtn = document.getElementById("addSubjectBtn");
  const timerSubject = document.getElementById("timerSubject");

  function saveUser() {
    setCurrentUser(user);
    updateUserInUsers(user);
  }

  function renderSubjects() {
    if (!timerSubject) return;

    timerSubject.innerHTML =
      `<option value="">Select subject</option>`;

    user.subjects.forEach(s => {
      const opt = document.createElement("option");
      opt.value = s.id;
      opt.textContent = `${s.name} (${s.totalMinutes || 0} min)`;
      timerSubject.appendChild(opt);
    });
  }

  if (addSubjectBtn) {
    addSubjectBtn.onclick = () => {
      const name = subjectInput.value.trim();
      if (!name) {
        alert("Enter subject name");
        return;
      }

      user.subjects.push({
        id: Date.now().toString(),
        name,
        totalMinutes: 0
      });

      saveUser();
      subjectInput.value = "";
      renderSubjects();
      renderFocusSubjects();

      alert("Subject added successfully!");
    };
  }

  /* =====================================================
     STUDY TIMER
  ===================================================== */
  const timerDisplay = document.getElementById("timerDisplay");
  const startBtn = document.getElementById("startTimer");
  const pauseBtn = document.getElementById("pauseTimer");
  const endBtn = document.getElementById("endTimer");

  let seconds = Number(localStorage.getItem("timerSeconds")) || 0;
  let activeSubjectId = localStorage.getItem("timerSubjectId");
  let interval = null;

  if (activeSubjectId && timerSubject) {
    timerSubject.value = activeSubjectId;
  }

  function updateTimerUI() {
    const h = String(Math.floor(seconds / 3600)).padStart(2, "0");
    const m = String(Math.floor((seconds % 3600) / 60)).padStart(2, "0");
    const s = String(seconds % 60).padStart(2, "0");
    if (timerDisplay) timerDisplay.textContent = `${h}:${m}:${s}`;
  }

  function persistTimer() {
    localStorage.setItem("timerSeconds", seconds);
    localStorage.setItem("timerSubjectId", timerSubject.value);
  }

  if (startBtn) {
    startBtn.onclick = () => {

      if (user.subjects.length === 0) {
        alert("Please add a subject first");
        return;
      }

      if (!timerSubject.value) {
        alert("Select a subject");
        return;
      }

      if (interval) return;

      persistTimer();

      interval = setInterval(() => {
        seconds++;
        persistTimer();
        updateTimerUI();
      }, 1000);
    };
  }

  if (pauseBtn) {
    pauseBtn.onclick = () => {
      clearInterval(interval);
      interval = null;
      persistTimer();
    };
  }

  if (endBtn) {
    endBtn.onclick = () => {

      clearInterval(interval);
      interval = null;

      const minutes = Math.floor(seconds / 60);
      if (minutes === 0) {
        alert("Study time too short");
        seconds = 0;
        persistTimer();
        updateTimerUI();
        return;
      }

      const subject = user.subjects.find(
        s => s.id === timerSubject.value
      );

      const note =
        prompt("Add note for this session (optional)") || "";

      subject.totalMinutes += minutes;

      user.studyLogs.push({
        date: new Date().toISOString().split("T")[0],
        subjectId: subject.id,
        subjectName: subject.name,
        minutes,
        note
      });

      saveUser();

      seconds = 0;
      localStorage.removeItem("timerSeconds");
      localStorage.removeItem("timerSubjectId");

      updateTimerUI();
      renderSubjects();
      renderTodayDashboard();

      alert("Study session saved!");
    };
  }

  /* =====================================================
     DAILY DASHBOARD (TODAY SUMMARY)
  ===================================================== */
  function renderTodayDashboard() {
    const container = document.getElementById("todayDashboard");
    if (!container) return;

    const today = new Date().toISOString().split("T")[0];
    const logs = user.studyLogs.filter(l => l.date === today);

    container.innerHTML = "";

    if (logs.length === 0) {
      container.innerHTML = "<p>No study sessions today.</p>";
      return;
    }

    let total = 0;

    const card = document.createElement("div");
    card.className = "card";

    let html = `
      <h3>📅 ${today}</h3>
      <table class="study-table">
        <tr>
          <th>Subject</th>
          <th>Minutes</th>
          <th>Note</th>
        </tr>
    `;

    logs.forEach(l => {
      total += l.minutes;
      html += `
        <tr>
          <td>${l.subjectName}</td>
          <td>${l.minutes}</td>
          <td>${l.note || "-"}</td>
        </tr>
      `;
    });

    html += `
      </table>
      <p style="margin-top:10px">
        <strong>Total:</strong> ${total} minutes
      </p>
    `;

    card.innerHTML = html;
    container.appendChild(card);
  }

  /* =====================================================
     PDF EXPORT (TODAY)
  ===================================================== */
  const exportBtn = document.getElementById("exportPdfBtn");

  if (exportBtn) {
    exportBtn.onclick = exportTodayPDF;
  }

  function exportTodayPDF() {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();

    const today = new Date().toISOString().split("T")[0];
    const logs = user.studyLogs.filter(l => l.date === today);

    if (logs.length === 0) {
      alert("No study data today");
      return;
    }

    let y = 20;

    doc.setFontSize(16);
    doc.text("Study Report", 105, y, { align: "center" });

    y += 10;
    doc.setFontSize(11);
    doc.text(`Name: ${user.name}`, 14, y);
    y += 6;
    doc.text(`Email: ${user.email}`, 14, y);
    y += 6;
    doc.text(`Date: ${today}`, 14, y);

    y += 10;

    doc.text("Subject", 14, y);
    doc.text("Minutes", 90, y);
    doc.text("Note", 130, y);
    y += 5;
    doc.line(14, y, 195, y);
    y += 6;

    let total = 0;

    logs.forEach(l => {
      doc.text(l.subjectName, 14, y);
      doc.text(String(l.minutes), 90, y);
      doc.text(l.note || "-", 130, y, { maxWidth: 60 });
      total += l.minutes;
      y += 8;

      if (y > 270) {
        doc.addPage();
        y = 20;
      }
    });

    y += 6;
    doc.line(14, y, 195, y);
    y += 8;

    doc.text(`Total Study Time: ${total} minutes`, 14, y);

    doc.save(`Study_Report_${today}.pdf`);
  }

  /* =====================================================
     POMODORO FOCUS
  ===================================================== */
  const focusDuration = document.getElementById("focusDuration");
  const focusSubject = document.getElementById("focusSubject");
  const focusDisplay = document.getElementById("focusDisplay");
  const focusStart = document.getElementById("focusStart");
  const focusPause = document.getElementById("focusPause");
  const focusStop = document.getElementById("focusStop");

  let focusSeconds = 25 * 60;
  let focusInterval = null;

  function renderFocusSubjects() {
    if (!focusSubject) return;
    focusSubject.innerHTML =
      `<option value="">Select subject</option>`;
    user.subjects.forEach(s => {
      const opt = document.createElement("option");
      opt.value = s.id;
      opt.textContent = s.name;
      focusSubject.appendChild(opt);
    });
  }

  function updateFocusUI() {
    const m = String(Math.floor(focusSeconds / 60)).padStart(2, "0");
    const s = String(focusSeconds % 60).padStart(2, "0");
    if (focusDisplay) focusDisplay.textContent = `${m}:${s}`;
  }

  if (focusDuration) {
    focusDuration.onchange = () => {
      focusSeconds = Number(focusDuration.value) * 60;
      updateFocusUI();
    };
  }

  if (focusStart) {
    focusStart.onclick = () => {
      if (!focusSubject.value) {
        alert("Select subject");
        return;
      }
      if (focusInterval) return;

      focusInterval = setInterval(() => {
        focusSeconds--;
        updateFocusUI();
        if (focusSeconds <= 0) completeFocus();
      }, 1000);
    };
  }

  if (focusPause) {
    focusPause.onclick = () => {
      clearInterval(focusInterval);
      focusInterval = null;
    };
  }

  if (focusStop) {
    focusStop.onclick = () => {
      clearInterval(focusInterval);
      focusInterval = null;
      focusSeconds = Number(focusDuration.value) * 60;
      updateFocusUI();
    };
  }

  function completeFocus() {
    clearInterval(focusInterval);
    focusInterval = null;

    const minutes = Number(focusDuration.value);
    const subject = user.subjects.find(
      s => s.id === focusSubject.value
    );

    subject.totalMinutes += minutes;

    const note =
      prompt("Pomodoro complete! Add note (optional)") || "";

    user.studyLogs.push({
      date: new Date().toISOString().split("T")[0],
      subjectId: subject.id,
      subjectName: subject.name,
      minutes,
      note: `🍅 Pomodoro: ${note}`
    });

    saveUser();

    alert("Pomodoro saved!");

    focusSeconds = Number(focusDuration.value) * 60;
    updateFocusUI();
    renderSubjects();
    renderTodayDashboard();
  }

  /* ================= HEADER ================= */
  const logoutBtn = document.getElementById("logoutBtn");
  if (logoutBtn) logoutBtn.onclick = logout;

  /* ================= INIT ================= */
  renderSubjects();
  renderFocusSubjects();
  updateTimerUI();
  updateFocusUI();
  renderTodayDashboard();

});