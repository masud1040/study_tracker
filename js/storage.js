/* =====================================================
   STORAGE CORE (FINAL – CHROME SAFE)
   Developer: Saiful Alam Masud
===================================================== */

/* 🔐 ADMIN CREDENTIALS (GLOBAL) */
window.ADMIN = {
  email: "masud@gmail.com",
  password: "104067"
};

/* ================= USERS ================= */
window.getUsers = function () {
  return JSON.parse(localStorage.getItem("users")) || [];
};

window.saveUsers = function (users) {
  localStorage.setItem("users", JSON.stringify(users));
};

/* ================= CURRENT USER ================= */
window.setCurrentUser = function (user) {
  localStorage.setItem("currentUser", JSON.stringify(user));
};

window.getCurrentUser = function () {
  return JSON.parse(localStorage.getItem("currentUser"));
};

/* ================= UPDATE USER IN USERS[] ================= */
window.updateUserInUsers = function (updatedUser) {
  const users = getUsers();
  const index = users.findIndex(u => u.id === updatedUser.id);

  if (index !== -1) {
    users[index] = {
      id: updatedUser.id,
      name: updatedUser.name,
      email: updatedUser.email,
      password: users[index].password, // keep password
      subjects: updatedUser.subjects || [],
      studyLogs: updatedUser.studyLogs || []
    };
    saveUsers(users);
  }
};

/* ================= AUTH GUARD ================= */
window.requireAuth = function (role) {
  const user = getCurrentUser();
  if (!user || (role && user.role !== role)) {
    window.location.replace("index.html");
  }
};

/* ================= LOGOUT ================= */
window.logout = function () {
  localStorage.removeItem("currentUser");
  window.location.replace("index.html");
};