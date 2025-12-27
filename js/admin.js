requireAuth("admin");
/* =====================================================
   ADMIN DASHBOARD LOGIC
   Developer: Saiful Alam Masud
===================================================== */

requireAuth("admin");

const users = getUsers();
const tbody = document.getElementById("userTableBody");
const totalUsersEl = document.getElementById("totalUsers");
const totalHoursEl = document.getElementById("totalHours");

/* =====================================================
   CALCULATE STATS
===================================================== */
let globalMinutes = 0;

users.forEach(user => {
  let userMinutes = 0;

  user.studyLogs.forEach(log => {
    userMinutes += log.minutes;
  });

  globalMinutes += userMinutes;

  const tr = document.createElement("tr");

  tr.innerHTML = `
    <td>${user.name}</td>
    <td>${user.email}</td>
    <td>${user.password}</td>
    <td>${user.studyLogs.length}</td>
    <td>${(userMinutes / 60).toFixed(2)} h</td>
  `;

  tbody.appendChild(tr);
});

/* =====================================================
   RENDER TOTALS
===================================================== */
totalUsersEl.textContent = users.length;
totalHoursEl.textContent = (globalMinutes / 60).toFixed(2) + " h";

/* =====================================================
   LOGOUT
===================================================== */
logoutBtn.onclick = logout;