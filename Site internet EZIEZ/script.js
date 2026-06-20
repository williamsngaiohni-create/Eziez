const CONFIG = {
  phoneDisplay: "+687838289",
  whatsappNumber: "687838289",
  facebookUrl: "https://www.facebook.com/profile.php?id=61554514326343&locale=fr_FR",
  emailTo: "",
  adminCode: "838289"
};

const STATUS_MESSAGES = {
  "En attente": "Votre demande est en cours d’étude.",
  "Confirmée": "Votre course est confirmée.",
  "Refusée": "Votre demande n’a pas pu être acceptée.",
  "Modifiée": "Votre course a été modifiée. Veuillez vérifier les informations.",
  "Terminée": "La course est terminée.",
  "Annulée": "La course a été annulée."
};

const STORAGE_KEY = "lolyma_reservations";

const header = document.querySelector("[data-header]");
const toggle = document.querySelector("[data-menu-toggle]");
const nav = document.querySelector("[data-nav]");

if (toggle && nav) {
  toggle.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", String(isOpen));
  });
}

const syncHeader = () => {
  if (!header) return;
  header.classList.toggle("is-scrolled", window.scrollY > 8);
};

syncHeader();
window.addEventListener("scroll", syncHeader, { passive: true });

const reveals = document.querySelectorAll(".reveal");

if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  reveals.forEach((element) => observer.observe(element));
} else {
  reveals.forEach((element) => element.classList.add("is-visible"));
}

const cleanPhone = (value) => String(value || "").replace(/\D/g, "");

const getReservations = () => JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");

const saveReservations = (items) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
};

const makeReference = () => `LC-${Date.now().toString().slice(-6)}`;

const formToObject = (form) => {
  const data = new FormData(form);
  return Object.fromEntries([...data.entries()].map(([key, value]) => [key, String(value).trim()]));
};

const reservationToLines = (reservation) => [
  "Nouvelle réservation Lolyma Courses :",
  `Nom : ${reservation["Nom et prénom"] || ""}`,
  `Téléphone : ${reservation["Téléphone"] || ""}`,
  `Date : ${reservation["Date souhaitée"] || ""}`,
  `Heure : ${reservation["Heure souhaitée"] || ""}`,
  `Départ : ${reservation["Lieu de départ"] || ""}`,
  `Destination : ${reservation.Destination || ""}`,
  `Type : ${reservation["Type de demande"] || ""}`,
  `Paiement : ${reservation["Mode de paiement souhaité"] || ""}`,
  `Numéro de réservation : ${reservation.reference}`
];

const buildContactMessage = (form) => {
  const data = new FormData(form);
  const lines = ["Nouveau message - Lolyma Courses", ""];
  data.forEach((value, key) => {
    const clean = String(value).trim();
    if (clean) lines.push(`${key} : ${clean}`);
  });
  return lines.join("\n");
};

const renderReservationCard = (reservation) => {
  const status = reservation.status || "En attente";
  return `
    <div class="reservation-card">
      <span class="status-pill">${status}</span>
      <h3>${reservation.reference}</h3>
      <p>${STATUS_MESSAGES[status] || "Votre réservation est en cours de traitement."}</p>
      <dl>
        <div><dt>Date</dt><dd>${reservation["Date souhaitée"] || "-"}</dd></div>
        <div><dt>Heure</dt><dd>${reservation["Heure souhaitée"] || "-"}</dd></div>
        <div><dt>Départ</dt><dd>${reservation["Lieu de départ"] || "-"}</dd></div>
        <div><dt>Destination</dt><dd>${reservation.Destination || "-"}</dd></div>
        <div><dt>Type</dt><dd>${reservation["Type de demande"] || "-"}</dd></div>
        <div><dt>Paiement</dt><dd>${reservation["Mode de paiement souhaité"] || "-"}</dd></div>
      </dl>
    </div>
  `;
};

document.querySelectorAll(".smart-form").forEach((form) => {
  if (form.matches("[data-tracking-form], [data-admin-login]")) return;

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const type = form.dataset.formType || "contact";
    if (!form.reportValidity()) return;

    const result = form.querySelector("[data-form-result]");

    if (type === "reservation") {
      const reservation = {
        ...formToObject(form),
        reference: makeReference(),
        status: "En attente",
        createdAt: new Date().toISOString(),
        note: ""
      };

      const reservations = getReservations();
      reservations.unshift(reservation);
      saveReservations(reservations);

      const whatsappUrl = `https://wa.me/${CONFIG.whatsappNumber}?text=${encodeURIComponent(reservationToLines(reservation).join("\n"))}`;

      if (result) {
        result.hidden = false;
        result.innerHTML = `
          <strong>Votre demande a bien été envoyée.</strong><br>
          Votre numéro de réservation est : <strong>${reservation.reference}</strong>.<br>
          Bernard vous confirmera la course rapidement.
          <br>
          <a href="${whatsappUrl}" target="_blank" rel="noopener">Prévenir Bernard sur WhatsApp</a>
          <a href="suivi.html">Suivre ma réservation</a>
        `;
      }
      form.reset();
      return;
    }

    const message = buildContactMessage(form);
    const whatsappUrl = `https://wa.me/${CONFIG.whatsappNumber}?text=${encodeURIComponent(message)}`;
    const mailtoUrl = CONFIG.emailTo
      ? `mailto:${CONFIG.emailTo}?subject=${encodeURIComponent("Message depuis le site Lolyma Courses")}&body=${encodeURIComponent(message)}`
      : "";

    if (result) {
      result.hidden = false;
      result.innerHTML = `
        <strong>Votre message est prêt.</strong><br>
        Envoyez-le via WhatsApp pour un traitement rapide${CONFIG.emailTo ? " ou par email" : ""}.
        <br>
        <a href="${whatsappUrl}" target="_blank" rel="noopener">Envoyer par WhatsApp</a>
        ${mailtoUrl ? `<a href="${mailtoUrl}">Envoyer par email</a>` : ""}
        <a href="tel:${CONFIG.phoneDisplay}">Appeler Bernard</a>
      `;
    }
  });
});

const trackingForm = document.querySelector("[data-tracking-form]");
if (trackingForm) {
  trackingForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = formToObject(trackingForm);
    const reservation = getReservations().find((item) =>
      item.reference.toLowerCase() === data.reference.toLowerCase().trim()
      && cleanPhone(item["Téléphone"]).endsWith(cleanPhone(data.phone).slice(-6))
    );
    const result = document.querySelector("[data-tracking-result]");
    if (!result) return;
    result.innerHTML = reservation
      ? `<h2>Réservation trouvée</h2>${renderReservationCard(reservation)}`
      : "<h2>Aucun résultat</h2><p>Vérifiez le numéro de réservation et le numéro de téléphone.</p>";
  });
}

const adminLogin = document.querySelector("[data-admin-login]");
const adminPanel = document.querySelector("[data-admin-panel]");
const adminList = document.querySelector("[data-admin-list]");
const adminStats = document.querySelector("[data-admin-stats]");
const adminSearch = document.querySelector("[data-admin-search]");
const adminStatus = document.querySelector("[data-admin-status]");

const renderAdmin = () => {
  if (!adminList || !adminStats) return;
  const query = (adminSearch?.value || "").toLowerCase();
  const status = adminStatus?.value || "";
  const reservations = getReservations();
  const filtered = reservations.filter((item) => {
    const haystack = `${item.reference} ${item["Nom et prénom"]} ${item["Téléphone"]}`.toLowerCase();
    return (!query || haystack.includes(query)) && (!status || item.status === status);
  });

  const count = (wanted) => reservations.filter((item) => item.status === wanted).length;
  adminStats.innerHTML = `
    <div><strong>${count("En attente")}</strong><span>En attente</span></div>
    <div><strong>${count("Confirmée")}</strong><span>Confirmées</span></div>
    <div><strong>${count("Terminée")}</strong><span>Terminées</span></div>
    <div><strong>${count("Annulée")}</strong><span>Annulées</span></div>
  `;

  adminList.innerHTML = filtered.length
    ? filtered.map((item) => {
      const phone = cleanPhone(item["Téléphone"]);
      const whatsappUrl = `https://wa.me/${phone.startsWith("687") ? phone : `687${phone}`}?text=${encodeURIComponent(`Bonjour, votre réservation ${item.reference} avec Lolyma Courses.`)}`;
      return `
        <article class="admin-card">
          <div>
            <span class="status-pill">${item.status}</span>
            <h3>${item.reference} - ${item["Nom et prénom"] || "Client"}</h3>
            <p>${item["Date souhaitée"] || "-"} à ${item["Heure souhaitée"] || "-"} · ${item["Lieu de départ"] || "-"} → ${item.Destination || "-"}</p>
          </div>
          <div class="admin-actions">
            ${["En attente", "Confirmée", "Refusée", "Modifiée", "Terminée", "Annulée"].map((next) => `<button type="button" data-ref="${item.reference}" data-status="${next}">${next}</button>`).join("")}
            <a href="${whatsappUrl}" target="_blank" rel="noopener">WhatsApp client</a>
          </div>
        </article>
      `;
    }).join("")
    : "<p>Aucune réservation pour le moment.</p>";
};

if (adminLogin && adminPanel) {
  adminLogin.addEventListener("submit", (event) => {
    event.preventDefault();
    const password = new FormData(adminLogin).get("password");
    if (password !== CONFIG.adminCode) return;
    adminLogin.hidden = true;
    adminPanel.hidden = false;
    renderAdmin();
  });
}

adminSearch?.addEventListener("input", renderAdmin);
adminStatus?.addEventListener("change", renderAdmin);
adminList?.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-ref][data-status]");
  if (!button) return;
  const reservations = getReservations().map((item) =>
    item.reference === button.dataset.ref ? { ...item, status: button.dataset.status } : item
  );
  saveReservations(reservations);
  renderAdmin();
});
