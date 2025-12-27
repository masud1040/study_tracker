function exportDayPDF(date) {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();

  const logs = user.studyLogs.filter(l => l.date === date);
  if (logs.length === 0) return;

  let y = 15;
  let totalMinutes = 0;

  /* ---------- HEADER ---------- */
  doc.setFontSize(18);
  doc.text("Study Report", 105, y, { align: "center" });
  y += 10;

  doc.setFontSize(11);
  doc.text(`Name: ${user.name}`, 14, y);
  y += 6;
  doc.text(`Email: ${user.email}`, 14, y);
  y += 6;
  doc.text(`Date: ${date}`, 14, y);
  y += 10;

  /* ---------- TABLE HEADER ---------- */
  doc.setFontSize(12);
  doc.text("Subject", 14, y);
  doc.text("Study Time", 90, y);
  doc.text("Note", 140, y);
  y += 4;

  doc.line(14, y, 196, y);
  y += 6;

  /* ---------- TABLE ROWS ---------- */
  doc.setFontSize(11);

  logs.forEach(log => {
    totalMinutes += log.minutes;

    doc.text(log.subjectName, 14, y);
    doc.text(`${log.minutes} min`, 90, y);

    const noteText = log.note || "-";
    doc.text(noteText.substring(0, 30), 140, y);

    y += 6;

    if (y > 270) {
      doc.addPage();
      y = 20;
    }
  });

  /* ---------- TOTAL ---------- */
  y += 6;
  doc.line(14, y, 196, y);
  y += 8;

  doc.setFontSize(13);
  doc.text(
    `Total Study Time: ${totalMinutes} minutes`,
    14,
    y
  );

  /* ---------- FOOTER ---------- */
  doc.setFontSize(10);
  doc.text(
    "Developed by Saiful Alam Masud",
    105,
    290,
    { align: "center" }
  );

  /* ---------- SAVE ---------- */
  doc.save(`Study_Report_${date}.pdf`);
}