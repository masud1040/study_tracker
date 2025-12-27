/* =====================================================
   AUTH SYSTEM (FINAL – CHROME SAFE)
   Developer: Saiful Alam Masud
===================================================== */

document.addEventListener("DOMContentLoaded", () => {

  /* ================= ELEMENTS ================= */
  const loginBtn = document.getElementById("loginBtn");
  const signupBtn = document.getElementById("signupBtn");

  /* ================= LOGIN ================= */
  if (loginBtn) {
    loginBtn.addEventListener("click", () => {

      const emailInput = document.getElementById("loginEmail");
      const passwordInput = document.getElementById("loginPassword");

      const email = emailInput ? emailInput.value.trim() : "";
      const password = passwordInput ? passwordInput.value.trim() : "";

      if (!email || !password) {
        alert("Enter email and password");
        return;
      }

      /* ===== ADMIN LOGIN ===== */
      if (
        window.ADMIN &&
        email === window.ADMIN.email &&
        password === window.ADMIN.password
      ) {
        setCurrentUser({
          id: "admin",
          name: "Admin",
          email: email,
          role: "admin"
        });

        // Chrome-safe redirect
        window.location.assign("admin.html");
        return;
      }

      /* ===== USER LOGIN ===== */
      const users = getUsers();

      const foundUser = users.find(
        u => u.email === email && u.password === password
      );

      if (!foundUser) {
        alert("Invalid email or password");
        return;
      }

      /* 🔐 SET CURRENT USER (IMPORTANT) */
      setCurrentUser({
        id: foundUser.id,
        name: foundUser.name,
        email: foundUser.email,
        role: "user",
        subjects: foundUser.subjects || [],
        studyLogs: foundUser.studyLogs || []
      });

      // Chrome-safe redirect
      window.location.assign("dashboard.html");
    });
  }

  /* ================= SIGN UP ================= */
  if (signupBtn) {
    signupBtn.addEventListener("click", () => {

      const nameInput = document.getElementById("signupName");
      const emailInput = document.getElementById("signupEmail");
      const passwordInput = document.getElementById("signupPassword");

      const name = nameInput ? nameInput.value.trim() : "";
      const email = emailInput ? emailInput.value.trim() : "";
      const password = passwordInput ? passwordInput.value.trim() : "";

      if (!name || !email || !password) {
        alert("Fill all fields");
        return;
      }

      let users = getUsers();

      if (users.some(u => u.email === email)) {
        alert("Email already registered");
        return;
      }

      const newUser = {
        id: Date.now().toString(),
        name: name,
        email: email,
        password: password,
        subjects: [],
        studyLogs: []
      };

      users.push(newUser);
      saveUsers(users);

      alert("Account created successfully. Please login.");

      // Optional: auto switch to login tab if exists
      const loginTab = document.getElementById("loginTab");
      if (loginTab) loginTab.click();
    });
  }

});