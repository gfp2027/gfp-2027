
const client = window.supabaseClient;

if (!client) {
  throw new Error("La connexion Supabase n'est pas disponible.");
}

// Configuration PDF.js
if (window.pdfjsLib) {
  pdfjsLib.GlobalWorkerOptions.workerSrc =
    "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
}

const loginPanel = document.getElementById("loginPanel");
const dashboardPanel = document.getElementById("dashboardPanel");
const abstractsPanel = document.getElementById("abstractsPanel");

const loginForm = document.getElementById("loginForm");
const loginMessage = document.getElementById("loginMessage");
const welcomeMessage = document.getElementById("welcomeMessage");

const uploadMessage = document.getElementById("uploadMessage");
const pdfFiles = document.getElementById("pdfFiles");
const uploadButton = document.getElementById("uploadButton");
const abstractsList = document.getElementById("abstractsList");

let isAdmin = false;

// --------------------------------------------------
// AFFICHAGE
// --------------------------------------------------

function showMessage(element, message, type = "") {
  element.textContent = message;
  element.className = "message " + type;
}

function showLogin() {
  isAdmin = false;
  loginPanel.classList.remove("hidden");
  dashboardPanel.classList.add("hidden");
  abstractsPanel.classList.add("hidden");
}

function showDashboard(email) {
  loginPanel.classList.add("hidden");
  abstractsPanel.classList.add("hidden");
  dashboardPanel.classList.remove("hidden");
  welcomeMessage.textContent = "Connecté en tant que " + email;
}

function showAbstracts() {
  dashboardPanel.classList.add("hidden");
  abstractsPanel.classList.remove("hidden");
  loadAbstracts();
}

// --------------------------------------------------
// VERIFICATION ADMINISTRATEUR
// --------------------------------------------------

async function checkAdmin() {
  const { data, error } = await client.auth.getSession();

  if (error || !data.session) {
    showLogin();
    return;
  }

  const user = data.session.user;

  const { data: admin, error: adminError } = await client
    .from("admins")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (adminError || !admin) {
    await client.auth.signOut();
    showLogin();

    showMessage(
      loginMessage,
      "Ce compte ne possède pas les droits administrateur.",
      "error"
    );

    return;
  }

  isAdmin = true;
  showDashboard(user.email);
}

// --------------------------------------------------
// CONNEXION
// --------------------------------------------------

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;

  const button = document.getElementById("loginButton");

  button.disabled = true;
  button.textContent = "Connexion...";

  showMessage(loginMessage, "");

  const { error } = await client.auth.signInWithPassword({
    email,
    password
  });

  button.disabled = false;
  button.textContent = "Se connecter";

  if (error) {
    showMessage(
      loginMessage,
      "Connexion impossible : " + error.message,
      "error"
    );
    return;
  }

  await checkAdmin();
});

// --------------------------------------------------
// DECONNEXION
// --------------------------------------------------

document.getElementById("logoutButton").addEventListener("click", async () => {
  await client.auth.signOut();
  loginForm.reset();
  showLogin();
  showMessage(loginMessage, "Tu es déconnectée.", "success");
});

document.getElementById("showAbstractsButton").addEventListener(
  "click",
  showAbstracts
);

document.getElementById("backButton").addEventListener("click", () => {
  showDashboard(welcomeMessage.textContent.replace("Connecté en tant que ", ""));
});

document.getElementById("refreshAbstractsButton").addEventListener(
  "click",
  loadAbstracts
);

// --------------------------------------------------
// EXTRACTION DU TEXTE PDF
// --------------------------------------------------

async function extractPdfText(file) {
  if (!window.pdfjsLib) {
    throw new Error("La bibliothèque PDF.js n'a pas été chargée.");
  }

  const buffer = await file.arrayBuffer();

  const pdf = await pdfjsLib.getDocument({
    data: new Uint8Array(buffer)
  }).promise;

  let fullText = "";

  for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber++) {
    const page = await pdf.getPage(pageNumber);
    const content = await page.getTextContent();

    const pageText = content.items
      .map(item => item.str || "")
      .join(" ");

    fullText += "\n\n--- Page " + pageNumber + " ---\n" + pageText;
  }

  return fullText.trim();
}

// --------------------------------------------------
// IMPORT MULTIPLE DES PDF
// --------------------------------------------------

uploadButton.addEventListener("click", uploadPdfs);

async function uploadPdfs() {
  if (!isAdmin) {
    showMessage(uploadMessage, "Accès administrateur requis.", "error");
    return;
  }

  const files = Array.from(pdfFiles.files || []);

  if (files.length === 0) {
    showMessage(uploadMessage, "Sélectionne au moins un fichier PDF.", "error");
    return;
  }

  const invalidFiles = files.filter(file =>
    !file.name.toLowerCase().endsWith(".pdf")
  );

  if (invalidFiles.length > 0) {
    showMessage(
      uploadMessage,
      "Certains fichiers ne sont pas des PDF.",
      "error"
    );
    return;
  }

  uploadButton.disabled = true;
  pdfFiles.disabled = true;

  const progressContainer = document.getElementById("progressContainer");
  const progressBar = document.getElementById("progressBar");

  progressContainer.classList.remove("hidden");

  let successful = 0;
  let failed = 0;

  const errors = [];

  for (let i = 0; i < files.length; i++) {
    const file = files[i];

    showMessage(
      uploadMessage,
      "Traitement de " + (i + 1) + "/" + files.length +
      " : " + file.name
    );

    try {
      // Extraction du texte
      const extractedText = await extractPdfText(file);

      // Nom sécurisé et unique pour le stockage
      const safeName = file.name
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-zA-Z0-9._-]/g, "_");

      const uniqueName = crypto.randomUUID() + "-" + safeName;

      // Envoi du PDF dans Supabase Storage
      const { error: uploadError } = await client.storage
        .from("abstracts")
        .upload(uniqueName, file, {
          contentType: "application/pdf",
          upsert: false
        });

      if (uploadError) {
        throw uploadError;
      }

      // Création de la fiche dans la base de données
      const title = file.name.replace(/\.pdf$/i, "");

      const { error: insertError } = await client
        .from("abstracts")
        .insert({
          title: title,
          original_filename: file.name,
          extracted_text: extractedText,
          pdf_path: uniqueName,
          status: "pending"
        });

      if (insertError) {
        // Suppression du fichier si la fiche n'a pas pu être créée
        await client.storage.from("abstracts").remove([uniqueName]);
        throw insertError;
      }

      successful++;

    } catch (error) {
      failed++;
      errors.push(file.name + " : " + error.message);
    }

    progressBar.style.width =
      Math.round(((i + 1) / files.length) * 100) + "%";
  }

  uploadButton.disabled = false;
  pdfFiles.disabled = false;
  pdfFiles.value = "";

  showMessage(
    uploadMessage,
    successful + " PDF importé(s) avec succès. " +
    failed + " échec(s)." +
    (errors.length ? "\n" + errors.join("\n") : ""),
    failed ? "error" : "success"
  );

  await loadAbstracts();
}

// --------------------------------------------------
// AFFICHAGE DES ABSTRACTS
// --------------------------------------------------

async function loadAbstracts() {
  if (!isAdmin) return;

  abstractsList.textContent = "Chargement...";

  const { data, error } = await client
    .from("abstracts")
    .select("id, title, original_filename, status, created_at, extracted_text")
    .order("created_at", { ascending: false });

  if (error) {
    abstractsList.textContent =
      "Erreur de chargement : " + error.message;
    return;
  }

  if (!data || data.length === 0) {
    abstractsList.textContent = "Aucun abstract importé pour le moment.";
    return;
  }

  abstractsList.replaceChildren();

  data.forEach(abstract => {
    const item = document.createElement("article");
    item.className = "abstract-item";

    const title = document.createElement("h3");
    title.textContent = abstract.title;

    const filename = document.createElement("p");
    filename.textContent =
      "Fichier : " + (abstract.original_filename || "Non renseigné");

    const status = document.createElement("span");
    status.className = "status " + abstract.status;
    status.textContent =
      abstract.status === "approved" ? "Approuvé" :
      abstract.status === "rejected" ? "Refusé" :
      "En attente";

    const date = document.createElement("p");
    date.textContent = "Importé le : " +
      new Date(abstract.created_at).toLocaleDateString("fr-FR");

    const preview = document.createElement("details");
    const summary = document.createElement("summary");
    summary.textContent = "Voir le texte extrait";

    const textPreview = document.createElement("div");
    textPreview.className = "extracted-text";
    textPreview.textContent =
      abstract.extracted_text || "Aucun texte extrait.";

    preview.append(summary, textPreview);

    item.append(title, filename, status, date, preview);

    if (abstract.status !== "approved") {
      const approveButton = document.createElement("button");
      approveButton.textContent = "Approuver";
      approveButton.addEventListener("click", () =>
        updateAbstractStatus(abstract.id, "approved")
      );
      item.appendChild(approveButton);
    }

    if (abstract.status !== "rejected") {
      const rejectButton = document.createElement("button");
      rejectButton.textContent = "Refuser";
      rejectButton.className = "secondary";
      rejectButton.addEventListener("click", () =>
        updateAbstractStatus(abstract.id, "rejected")
      );
      item.appendChild(rejectButton);
    }

    abstractsList.appendChild(item);
  });
}

// --------------------------------------------------
// VALIDATION DES ABSTRACTS
// --------------------------------------------------

async function updateAbstractStatus(id, status) {
  if (!isAdmin) return;

  const { error } = await client
    .from("abstracts")
    .update({ status })
    .eq("id", id);

  if (error) {
    showMessage(
      uploadMessage,
      "Erreur de modification : " + error.message,
      "error"
    );
    return;
  }

  showMessage(
    uploadMessage,
    "Statut de l'abstract mis à jour.",
    "success"
  );

  await loadAbstracts();
}

// --------------------------------------------------
// DEMARRAGE
// --------------------------------------------------

checkAdmin();
