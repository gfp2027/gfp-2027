
const client = window.supabaseClient;

const loginPanel = document.getElementById("loginPanel");
const dashboardPanel = document.getElementById("dashboardPanel");
const loginForm = document.getElementById("loginForm");
const loginMessage = document.getElementById("loginMessage");
const welcomeMessage = document.getElementById("welcomeMessage");

function showMessage(message, type = "error") {
  loginMessage.textContent = message;
  loginMessage.className = "message " + type;
}

function showLogin() {
  loginPanel.classList.remove("hidden");
  dashboardPanel.classList.add("hidden");
}

function showDashboard(email) {
  loginPanel.classList.add("hidden");
  dashboardPanel.classList.remove("hidden");
  welcomeMessage.textContent = "Connecté en tant que " + email;
}

async function checkAdmin() {
  const { data: sessionData, error: sessionError } =
    await client.auth.getSession();

  if (sessionError) {
    showLogin();
    showMessage("Impossible de vérifier la session.");
    return;
  }

  const user = sessionData.session?.user;

  if (!user) {
    showLogin();
    return;
  }

  const { data: admin, error } = await client
    .from("admins")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (error || !admin) {
    await client.auth.signOut();
    showLogin();
    showMessage("Ce compte n'a pas les droits administrateur.");
    return;
  }

  showDashboard(user.email);
}

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;
  const loginButton = document.getElementById("loginButton");

  loginButton.disabled = true;
  loginButton.textContent = "Connexion...";
  showMessage("");

  const { error } = await client.auth.signInWithPassword({
    email,
    password
  });

  loginButton.disabled = false;
  loginButton.textContent = "Se connecter";

  if (error) {
    showMessage("Connexion impossible : " + error.message);
    return;
  }

  await checkAdmin();
});

document.getElementById("logoutButton").addEventListener("click", async () => {
  await client.auth.signOut();
  loginForm.reset();
  showLogin();
  showMessage("Tu es déconnectée.", "success");
});

checkAdmin();
