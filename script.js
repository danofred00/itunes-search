// ── iTunes App Store Search ──────────────────────────────────────────

// ── Filter data (single source of truth) ─────────────────────────────
const FILTERS = {
  filterGenre: {
    defaultLabel: "Tous les genres",
    defaultValue: "",
    options: [
      { value: "6007", label: "Productivité" },
      { value: "6014", label: "Jeux" },
      { value: "6016", label: "Éducation" },
      { value: "6002", label: "Utilitaires" },
      { value: "6005", label: "Réseaux sociaux" },
      { value: "6015", label: "Finance" },
      { value: "6013", label: "Santé & Forme" },
      { value: "6012", label: "Lifestyle" },
      { value: "6008", label: "Photo & Vidéo" },
      { value: "6011", label: "Musique" },
      { value: "6009", label: "Actualités" },
      { value: "6010", label: "Navigation" },
      { value: "6017", label: "Météo" },
      { value: "6020", label: "Développeur" },
      { value: "6023", label: "Alimentation" },
      { value: "6024", label: "Shopping" },
    ],
  },
  filterMinOs: {
    defaultLabel: "Toutes versions",
    defaultValue: "0",
    options: [
      { value: "18", label: "iOS 18+" },
      { value: "17", label: "iOS 17+" },
      { value: "16", label: "iOS 16+" },
      { value: "15", label: "iOS 15+" },
      { value: "14", label: "iOS 14+" },
      { value: "13", label: "iOS 13+" },
      { value: "12", label: "iOS 12+" },
      { value: "11", label: "iOS 11+" },
      { value: "10", label: "iOS 10 et moins" },
    ],
  },
  filterDevice: {
    defaultLabel: "Tous",
    defaultValue: "",
    options: [
      { value: "iPhone", label: "iPhone" },
      { value: "iPad",   label: "iPad" },
      { value: "iPod",   label: "iPod" },
      { value: "Mac",    label: "Mac" },
      { value: "Watch",  label: "Apple Watch" },
    ],
  },
  filterLimit: {
    defaultLabel: "50",
    defaultValue: "50",
    options: [
      { value: "25",  label: "25" },
      { value: "50",  label: "50" },
      { value: "100", label: "100" },
      { value: "200", label: "200" },
    ],
  },
};

// ── Build Bootstrap dropdowns dynamically ────────────────────────────
function buildDropdown(containerId, config) {
  const container = document.getElementById(containerId);
  if (!container) return;

  // Set initial value
  container.dataset.value = config.defaultValue;

  // Toggle button
  const btnId = `${containerId}Btn`;
  const menuId = `${containerId}Menu`;
  const btn = document.createElement("button");
  btn.className = "dropdown-filter-btn dropdown-toggle";
  btn.type = "button";
  btn.id = btnId;
  btn.setAttribute("data-bs-toggle", "dropdown");
  btn.setAttribute("aria-expanded", "false");
  btn.innerHTML = `<span class="dropdown-label">${config.defaultLabel}</span><i class="bi bi-chevron-down"></i>`;

  // Menu
  const menu = document.createElement("ul");
  menu.className = "dropdown-menu dropdown-filter-menu";
  menu.id = menuId;
  menu.setAttribute("aria-labelledby", btnId);

  // Default item
  const allItems = [
    { value: config.defaultValue, label: config.defaultLabel },
    ...config.options,
  ];

  allItems.forEach(({ value, label }) => {
    const li = document.createElement("li");
    const a = document.createElement("a");
    a.className = "dropdown-item" + (value === config.defaultValue ? " active" : "");
    a.href = "#";
    a.dataset.value = value;
    a.textContent = label;

    a.addEventListener("click", (e) => {
      e.preventDefault();
      // Update data-value on container
      container.dataset.value = value;
      // Update button label
      btn.querySelector(".dropdown-label").textContent = label;
      // Toggle active class
      menu.querySelectorAll(".dropdown-item").forEach((item) =>
        item.classList.toggle("active", item.dataset.value === value)
      );
    });

    li.appendChild(a);
    menu.appendChild(li);
  });

  container.appendChild(btn);
  container.appendChild(menu);
}

// Helper to read dropdown value
function getDropdownValue(id) {
  const el = document.getElementById(id);
  return el ? el.dataset.value : "";
}

// Initialize all dropdowns
Object.keys(FILTERS).forEach((id) => buildDropdown(id, FILTERS[id]));

// ── DOM references ───────────────────────────────────────────────────
const searchForm     = document.getElementById("searchForm");
const searchTerm     = document.getElementById("searchTerm");
const btnSearch      = document.getElementById("btnSearch");
const resultsGrid    = document.getElementById("resultsGrid");
const resultsHeader  = document.getElementById("resultsHeader");
const resultCount    = document.getElementById("resultCount");
const loadingSpinner = document.getElementById("loadingSpinner");
const errorMessage   = document.getElementById("errorMessage");
const errorText      = document.getElementById("errorText");
const emptyState     = document.getElementById("emptyState");
const initialState   = document.getElementById("initialState");

// ── iTunes API search ────────────────────────────────────────────────
async function searchApps({ term, genreId, limit }) {
  const params = new URLSearchParams({
    term,
    entity: "software",
    limit: limit || 50,
  });
  if (genreId) params.set("genreId", genreId);

  const url = `https://itunes.apple.com/search?${params.toString()}`;
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Erreur réseau : ${response.status} ${response.statusText}`);
  }

  const data = await response.json();
  return data.results;
}

// ── Client-side filtering ────────────────────────────────────────────
function filterResults(apps, { minOs, device }) {
  return apps.filter((app) => {
    // Filter by minimum OS version
    if (minOs && minOs > 0) {
      const appMinOs = parseFloat(app.minimumOsVersion);
      if (minOs === 10) {
        // "iOS 10 et moins" → keep apps requiring iOS ≤ 10.x
        if (appMinOs >= 11) return false;
      } else {
        // e.g. minOs = 16 → keep apps whose min requirement is ≤ 16
        if (appMinOs > minOs) return false;
      }
    }

    // Filter by target device
    if (device && app.supportedDevices) {
      const hasDevice = app.supportedDevices.some((d) =>
        d.toLowerCase().includes(device.toLowerCase())
      );
      if (!hasDevice) return false;
    }

    return true;
  });
}

// ── Star rating helper ───────────────────────────────────────────────
function renderStars(rating) {
  if (!rating) return '<span class="text-secondary small">N/A</span>';
  const full  = Math.floor(rating);
  const half  = rating - full >= 0.25 && rating - full < 0.75 ? 1 : 0;
  const empty = 5 - full - half;
  let html = '<span class="star-rating">';
  for (let i = 0; i < full;  i++) html += '<i class="bi bi-star-fill"></i>';
  for (let i = 0; i < half;  i++) html += '<i class="bi bi-star-half"></i>';
  for (let i = 0; i < empty; i++) html += '<i class="bi bi-star"></i>';
  html += `</span> <span class="text-secondary small">${rating.toFixed(1)}</span>`;
  return html;
}

// ── Format file size ─────────────────────────────────────────────────
function formatSize(bytes) {
  if (!bytes) return "?";
  const mb = parseInt(bytes) / (1024 * 1024);
  return mb >= 1000
    ? `${(mb / 1024).toFixed(1)} Go`
    : `${mb.toFixed(1)} Mo`;
}

// ── Price label ──────────────────────────────────────────────────────
function priceLabel(price, currency) {
  if (!price || price === 0) return '<span class="badge bg-success">Gratuit</span>';
  return `<span class="badge bg-warning text-dark">${price} ${currency || ""}</span>`;
}

// ── Device badges ────────────────────────────────────────────────────
function deviceBadges(devices) {
  if (!devices || !devices.length) return "";
  const seen = new Set();
  const map = {
    iphone: { label: "iPhone", cls: "text-bg-primary" },
    ipad:   { label: "iPad",   cls: "text-bg-info" },
    ipod:   { label: "iPod",   cls: "text-bg-secondary" },
    mac:    { label: "Mac",    cls: "text-bg-dark" },
    watch:  { label: "Watch",  cls: "text-bg-success" },
  };
  let html = "";
  devices.forEach((d) => {
    const dl = d.toLowerCase();
    for (const [key, val] of Object.entries(map)) {
      if (dl.includes(key) && !seen.has(key)) {
        seen.add(key);
        html += `<span class="badge badge-device ${val.cls} me-1">${val.label}</span>`;
      }
    }
  });
  return html;
}

// ── Render a single app card ─────────────────────────────────────────
function renderAppCard(app) {
  const icon = app.artworkUrl100 || app.artworkUrl60 || "";
  const name = app.trackName || "Sans nom";
  const seller = app.sellerName || app.artistName || "";
  const url = app.trackViewUrl || "#";
  const rating = app.averageUserRating;
  const ratingCount = app.userRatingCount
    ? `(${app.userRatingCount.toLocaleString("fr-FR")})`
    : "";

  return `
    <div class="col-12 col-md-6 col-xl-4">
      <div class="app-card p-3 h-100 d-flex flex-column">
        <div class="d-flex gap-3 align-items-start">
          <img src="${icon}" alt="${name}" class="app-icon flex-shrink-0" loading="lazy" />
          <div class="overflow-hidden">
            <a href="${url}" target="_blank" rel="noopener" class="app-name d-block text-truncate">${name}</a>
            <div class="text-secondary small text-truncate">${seller}</div>
            <div class="mt-1">${priceLabel(app.price, app.currency)}</div>
          </div>
        </div>
        <div class="mt-3 d-flex flex-wrap gap-1">
          ${deviceBadges(app.supportedDevices)}
        </div>
        <div class="mt-auto pt-3 border-top border-secondary border-opacity-25">
          <div class="row g-2 text-center">
            <div class="col-4">
              <div class="meta-label">Note</div>
              <div class="meta-value">${renderStars(rating)} <span class="text-secondary" style="font-size:.7rem">${ratingCount}</span></div>
            </div>
            <div class="col-4">
              <div class="meta-label">iOS min</div>
              <div class="meta-value">${app.minimumOsVersion || "?"}</div>
            </div>
            <div class="col-4">
              <div class="meta-label">Taille</div>
              <div class="meta-value">${formatSize(app.fileSizeBytes)}</div>
            </div>
          </div>
        </div>
      </div>
    </div>`;
}

// ── UI state helpers ─────────────────────────────────────────────────
function showLoading(show) {
  loadingSpinner.classList.toggle("d-none", !show);
  resultsGrid.innerHTML = "";
  resultsHeader.classList.add("d-none");
  emptyState.classList.add("d-none");
  errorMessage.classList.add("d-none");
  initialState.classList.add("d-none");
}

function showError(msg) {
  loadingSpinner.classList.add("d-none");
  errorText.textContent = msg;
  errorMessage.classList.remove("d-none");
}

function showEmpty() {
  loadingSpinner.classList.add("d-none");
  emptyState.classList.remove("d-none");
}

function showResults(apps) {
  loadingSpinner.classList.add("d-none");
  resultsHeader.classList.remove("d-none");
  resultCount.textContent = `${apps.length} app${apps.length > 1 ? "s" : ""} trouvée${apps.length > 1 ? "s" : ""}`;
  resultsGrid.innerHTML = apps.map(renderAppCard).join("");
}

// ── Main search handler ──────────────────────────────────────────────
searchForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const term = searchTerm.value.trim();
  if (!term) return;

  const genreId = getDropdownValue("filterGenre");
  const minOs   = parseFloat(getDropdownValue("filterMinOs"));
  const device  = getDropdownValue("filterDevice");
  const limit   = parseInt(getDropdownValue("filterLimit"));

  showLoading(true);
  btnSearch.disabled = true;
  btnSearch.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Recherche…';

  try {
    const rawResults = await searchApps({ term, genreId, limit });
    const filtered   = filterResults(rawResults, { minOs, device });

    if (filtered.length === 0) {
      showEmpty();
    } else {
      showResults(filtered);
    }
  } catch (err) {
    showError(err.message || "Une erreur inattendue est survenue.");
    console.error(err);
  } finally {
    btnSearch.disabled = false;
    btnSearch.innerHTML = '<i class="bi bi-search me-2"></i>Rechercher';
  }
});

// ── Popular tags quick search ────────────────────────────────────────
document.querySelectorAll(".popular-tag").forEach((tag) => {
  tag.addEventListener("click", () => {
    const term = tag.dataset.term;
    if (term) {
      searchTerm.value = term;
      searchForm.requestSubmit();
    }
  });
});