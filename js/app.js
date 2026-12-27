
/* =========================================================
   GFP 2027 — Application du congrès
   Données de démonstration : à remplacer par les données
   définitives du comité d'organisation.
   ========================================================= */

const DEMO_MODE = true;

// ---------------------------------------------------------
// DONNÉES DE DÉMONSTRATION
// ---------------------------------------------------------

const programme = [
  {
    date: "2027-11-22",
    jour: "Lundi 22 novembre",
    sessions: [
      {
        heureDebut: "09:00",
        heureFin: "09:30",
        titre: "Accueil des participants",
        type: "pause"
      },
      {
        heureDebut: "09:30",
        heureFin: "10:00",
        titre: "Ouverture du congrès",
        intervenant: "Comité d'organisation",
        type: "conference"
      },
      {
        heureDebut: "10:00",
        heureFin: "10:45",
        titre: "Présentation de démonstration",
        intervenant: "Intervenant à confirmer",
        type: "conference"
      },
      {
        heureDebut: "10:45",
        heureFin: "11:15",
        titre: "Pause café",
        type: "pause"
      }
    ]
  },
  {
    date: "2027-11-23",
    jour: "Mardi 23 novembre",
    sessions: [
      {
        heureDebut: "09:00",
        heureFin: "09:45",
        titre: "Présentation de démonstration",
        intervenant: "Intervenant à confirmer",
        type: "conference"
      }
    ]
  },
  {
    date: "2027-11-24",
    jour: "Mercredi 24 novembre",
    sessions: [
      {
        heureDebut: "09:00",
        heureFin: "09:45",
        titre: "Présentation de démonstration",
        intervenant: "Intervenant à confirmer",
        type: "conference"
      }
    ]
  },
  {
    date: "2027-11-25",
    jour: "Jeudi 25 novembre",
    sessions: [
      {
        heureDebut: "09:00",
        heureFin: "09:45",
        titre: "Présentation de démonstration",
        intervenant: "Intervenant à confirmer",
        type: "conference"
      }
    ]
  },
  {
    date: "2027-11-26",
    jour: "Vendredi 26 novembre",
    sessions: [
      {
        heureDebut: "09:00",
        heureFin: "09:45",
        titre: "Présentation de démonstration",
        intervenant: "Intervenant à confirmer",
        type: "conference"
      }
    ]
  }
];

// Ces résumés sont fictifs : ils servent uniquement à tester
// l'affichage. Ils ne représentent pas des communications réelles.
const abstracts = [
  {
    id: 1,
    titre: "Exemple de résumé — Polymères biosourcés",
    auteurs: "Auteur à confirmer",
    laboratoire: "Laboratoire à confirmer",
    motsCles: ["polymères", "biosourcé"],
    texte: "Ceci est un résumé fictif destiné à tester l'affichage de l'application. Il sera remplacé par le texte original soumis par les auteurs."
  },
  {
    id: 2,
    titre: "Exemple de résumé — Matériaux polymères",
    auteurs: "Auteur à confirmer",
    laboratoire: "Laboratoire à confirmer",
    motsCles: ["matériaux", "polymères"],
    texte: "Ceci est un second résumé fictif. Le contenu définitif sera affiché exactement comme il aura été soumis, sans traduction ni correction automatique."
  }
];

const news = [
  {
    date: "27 décembre 2026",
    titre: "Bienvenue sur l'application GFP 2027",
    texte: "Cette application accompagnera les participants pendant le congrès. Les informations seront actualisées progressivement.",
    important: false
  }
];

const activities = [
  {
    titre: "Activité à venir",
    date: "Date à confirmer",
    description: "Les activités proposées pendant le congrès seront présentées ici."
  }
];

// ---------------------------------------------------------
// OUTILS
// ---------------------------------------------------------

const $ = (selector) => document.querySelector(selector);

function escapeHTML(value = "") {
  return String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[char]);
}

function getFavorites() {
  try {
    return JSON.parse(localStorage.getItem("gfp2027-favorites") || "[]");
  } catch {
    return [];
  }
}

function saveFavorites(favorites) {
  localStorage.setItem("gfp2027-favorites", JSON.stringify(favorites));
}

function formatDate(dateString) {
  return new Date(`${dateString}T12:00:00`).toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long"
  });
}

function getCurrentTime() {
  const simulated = $("#simulationTime")?.value;

  if (simulated) {
    return new Date(simulated);
  }

  return new Date();
}

// ---------------------------------------------------------
// NAVIGATION
// ---------------------------------------------------------

function showPage(pageId) {
  document.querySelectorAll(".page").forEach((page) => {
    page.classList.toggle("active", page.id === pageId);
  });

  document.querySelectorAll(".nav-item").forEach((button) => {
    button.classList.toggle("active", button.dataset.page === pageId);
  });

  window.scrollTo({ top: 0, behavior: "smooth" });
}

document.querySelectorAll("[data-page]").forEach((button) => {
  button.addEventListener("click", () => {
    showPage(button.dataset.page);
  });
});

// ---------------------------------------------------------
// PROGRAMME
// ---------------------------------------------------------

function renderProgramme() {
  const container = $("#programmeContent");
  if (!container) return;

  container.innerHTML = programme.map((day) => `
    <section class="programme-day">
      <h3>${escapeHTML(day.jour)}</h3>
      <div class="programme-list">
        ${day.sessions.map((session) => `
          <article class="programme-item">
            <div class="programme-time">
              ${escapeHTML(session.heureDebut)} – ${escapeHTML(session.heureFin)}
            </div>
            <div class="programme-details">
              <h4>${escapeHTML(session.titre)}</h4>
              ${session.intervenant ? `<p>${escapeHTML(session.intervenant)}</p>` : ""}
              <span class="programme-type">${session.type === "pause" ? "Pause" : "Conférence"}</span>
            </div>
          </article>
        `).join("")}
      </div>
    </section>
  `).join("");

  renderCurrentPresentation();
}

function renderCurrentPresentation() {
  const container = $("#currentPresentation");
  if (!container) return;

  const now = getCurrentTime();
  const today = now.toLocaleDateString("en-CA", { timeZone: "Europe/Paris" });
  const time = now.toLocaleTimeString("fr-FR", {
    timeZone: "Europe/Paris",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false
  });

  const allSessions = programme
    .flatMap(day => day.sessions.map(session => ({
      ...session,
      date: day.date,
      jour: day.jour
    })))
    .sort((a, b) => `${a.date}T${a.heureDebut}`.localeCompare(`${b.date}T${b.heureDebut}`));

  const current = allSessions.find(session =>
    session.date === today &&
    time >= session.heureDebut &&
    time < session.heureFin
  );

  const next = allSessions.find(session =>
    `${session.date}T${session.heureDebut}` > `${today}T${time}`
  );

  if (current) {
    container.innerHTML = `
      <p class="section-eyebrow">EN CE MOMENT</p>
      <h3>${escapeHTML(current.titre)}</h3>
      <p>${escapeHTML(current.jour)} · ${escapeHTML(current.heureDebut)} – ${escapeHTML(current.heureFin)}</p>
      ${current.intervenant ? `<p>${escapeHTML(current.intervenant)}</p>` : ""}
    `;
  } else if (next) {
    container.innerHTML = `
      <p class="section-eyebrow">À SUIVRE</p>
      <h3>${escapeHTML(next.titre)}</h3>
      <p>${escapeHTML(next.jour)} · ${escapeHTML(next.heureDebut)} – ${escapeHTML(next.heureFin)}</p>
      ${next.intervenant ? `<p>${escapeHTML(next.intervenant)}</p>` : ""}
    `;
  } else {
    container.innerHTML = `
      <p class="section-eyebrow">PROGRAMME</p>
      <h3>Aucune présentation en cours</h3>
      <p>Consultez le programme complet pour découvrir les communications.</p>
    `;
  }
}

// ---------------------------------------------------------
// RÉSUMÉS
// ---------------------------------------------------------

function renderAbstracts(search = "") {
  const container = $("#abstractsContent");
  if (!container) return;

  const query = search.trim().toLocaleLowerCase("fr");
  const filtered = abstracts.filter(item => {
    const searchable = [
      item.titre,
      item.auteurs,
      item.laboratoire,
      ...(item.motsCles || []),
      item.texte
    ].join(" ").toLocaleLowerCase("fr");

    return searchable.includes(query);
  });

  if (!filtered.length) {
    container.innerHTML = "<p>Aucun résumé ne correspond à cette recherche.</p>";
    return;
  }

  const favorites = getFavorites();

  container.innerHTML = filtered.map(item => `
    <article class="abstract-card">
      <div class="abstract-card-header">
        <h3>${escapeHTML(item.titre)}</h3>
        <button class="favorite-button" data-favorite="${item.id}" aria-label="Ajouter aux favoris">
          ${favorites.includes(item.id) ? "★" : "☆"}
        </button>
      </div>
      <p class="abstract-authors">${escapeHTML(item.auteurs)}</p>
      <p>${escapeHTML(item.laboratoire)}</p>
      <div class="abstract-keywords">
        ${(item.motsCles || []).map(keyword => `<span>${escapeHTML(keyword)}</span>`).join("")}
      </div>
      <details>
        <summary>Lire le résumé</summary>
        <p class="abstract-text">${escapeHTML(item.texte)}</p>
      </details>
    </article>
  `).join("");

  container.querySelectorAll("[data-favorite]").forEach(button => {
    button.addEventListener("click", () => {
      const id = Number(button.dataset.favorite);
      const updated = getFavorites();
      const index = updated.indexOf(id);

      if (index >= 0) updated.splice(index, 1);
      else updated.push(id);

      saveFavorites(updated);
      renderAbstracts($("#abstractSearch")?.value || "");
    });
  });
}

$("#abstractSearch")?.addEventListener("input", event => {
  renderAbstracts(event.target.value);
});

// ---------------------------------------------------------
// ACTUALITÉS
// ---------------------------------------------------------

function renderNews() {
  const container = $("#newsContent");
  if (!container) return;

  container.innerHTML = news.map(item => `
    <article class="news-card">
      <p class="news-date">${escapeHTML(item.date)}</p>
      <h3>${escapeHTML(item.titre)}</h3>
      <p>${escapeHTML(item.texte)}</p>
      ${item.important ? "<span class='news-important'>Information importante</span>" : ""}
    </article>
  `).join("");

  const latest = $("#latestNews");
  if (latest && news.length) {
    latest.innerHTML = `
      <p class="news-date">${escapeHTML(news[0].date)}</p>
      <h3>${escapeHTML(news[0].titre)}</h3>
      <p>${escapeHTML(news[0].texte)}</p>
    `;
  }
}

// ---------------------------------------------------------
// ACTIVITÉS
// ---------------------------------------------------------

function renderActivities() {
  const container = $("#activitiesContent");
  if (!container) return;

  container.innerHTML = activities.map(item => `
    <article class="activity-card">
      <h3>${escapeHTML(item.titre)}</h3>
      <p class="activity-date">${escapeHTML(item.date)}</p>
      <p>${escapeHTML(item.description)}</p>
    </article>
  `).join("");
}

// ---------------------------------------------------------
// MODE DE TEST DE L'HORLOGE
// ---------------------------------------------------------

function addSimulationControl() {
  if (!DEMO_MODE || $("#simulationTime")) return;

  const programmePage = $("#programmePage");
  if (!programmePage) return;

  const control = document.createElement("div");
  control.className = "simulation-control";
  control.innerHTML = `
    <label for="simulationTime">Mode test — simuler la date et l'heure</label>
    <input id="simulationTime" type="datetime-local">
    <button id="resetSimulation" type="button">Revenir à l'heure réelle</button>
    <p>Ce réglage sert uniquement à tester l'affichage du programme.</p>
  `;

  programmePage.insertBefore(control, programmePage.children[1] || null);

  $("#simulationTime").addEventListener("input", renderCurrentPresentation);

  $("#resetSimulation").addEventListener("click", () => {
    $("#simulationTime").value = "";
    renderCurrentPresentation();
  });
}

// ---------------------------------------------------------
// INITIALISATION
// ---------------------------------------------------------

function initApp() {
  renderProgramme();
  renderAbstracts();
  renderNews();
  renderActivities();
  addSimulationControl();

  // Actualise la présentation en cours chaque minute.
  setInterval(renderCurrentPresentation, 60000);

  showPage("homePage");
}

document.addEventListener("DOMContentLoaded", initApp);
