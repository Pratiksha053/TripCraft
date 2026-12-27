/*
  ============================================================================
  TripCraft - Group Travel Planning & Expense Management System
  File: frontend/script.js
  Purpose: Client-side interactivity, validation, calculations, and REST API
           integration layer ready for our upcoming C++17 + Crow backend.

  How this connects to the C++ Backend (Steps 4–6):
    - On load, the app checks GET http://localhost:8080/api/health
    - If the C++ Crow server is running, it switches to LIVE API mode.
    - Until then, it runs transparently in Frontend Demo Mode using
      browser localStorage so every button and feature works right away.
  ============================================================================
*/

"use strict";

/* --------------------------------------------------------------------------
   1. CONFIGURATION & DEMO SEED DATA
   -------------------------------------------------------------------------- */
const API_BASE_URL = "http://localhost:8080/api";
const STORAGE_KEY = "tripcraft_demo_state_v1";

// Multipliers for Travel Style (used in estimated budget calculations)
const STYLE_MULTIPLIERS = {
  Budget: 0.75,
  Standard: 1.0,
  Premium: 1.5,
};

// Same fare formula we will implement with C++ inheritance & polymorphism
// (Transport base class -> Bus, Train, Flight derived classes)
const TRANSPORT_RATES = {
  Bus:    { baseFare: 250,  perKm: 1.8, taxRate: 0.05 },
  Train:  { baseFare: 400,  perKm: 1.2, taxRate: 0.05 },
  Flight: { baseFare: 1800, perKm: 5.5, taxRate: 0.12 },
};

// 8 curated destinations with approximate 5-day per-person demo estimates
const DEMO_DESTINATIONS = [
  {
    id: 1,
    name: "Goa",
    state: "Goa",
    category: "Beach",
    image: "images/goa.jpg",
    shortDesc: "Golden beaches, Portuguese heritage, water sports, and vibrant coastal cafés ideal for friend groups.",
    fullDesc: "Goa blends sun-kissed beaches in the north and south with charming colonial lanes, spice plantations, forts, and sunset cruises. It's a classic college and family group getaway with options for every budget.",
    estBudget5Days: 12500,
    bestTime: "November – February",
    defaultDistanceKm: 590,
    attractions: ["Palolem Beach", "Fort Aguada", "Baga Beach", "Old Goa Churches", "Dudhsagar Falls"],
    breakdown: { transport: 2800, accommodation: 4200, food: 2500, activities: 2000, other: 1000 },
  },
  {
    id: 2,
    name: "Manali",
    state: "Himachal Pradesh",
    category: "Mountains",
    image: "images/manali.jpg",
    shortDesc: "Snow-dusted Himalayan peaks, pine valleys, cozy cafés, and thrilling mountain adventure sports.",
    fullDesc: "Set beside the Beas River, Manali is a favourite for groups seeking crisp mountain air, Solang Valley adventures, Atal Tunnel road trips, and peaceful walks through Old Manali.",
    estBudget5Days: 14000,
    bestTime: "October – June",
    defaultDistanceKm: 540,
    attractions: ["Solang Valley", "Hadimba Temple", "Old Manali", "Rohtang / Atal Tunnel", "Mall Road"],
    breakdown: { transport: 3400, accommodation: 4800, food: 2400, activities: 2400, other: 1000 },
  },
  {
    id: 3,
    name: "Jaipur",
    state: "Rajasthan",
    category: "Heritage",
    image: "images/jaipur.jpg",
    shortDesc: "The Pink City of grand forts, colourful bazaars, royal palaces, and authentic Rajasthani cuisine.",
    fullDesc: "Jaipur offers unforgettable architecture, bustling handicraft markets, and hilltop sunset views. It's easy to explore together in a few days with rich culture around every corner.",
    estBudget5Days: 10500,
    bestTime: "October – March",
    defaultDistanceKm: 280,
    attractions: ["Hawa Mahal", "Amber Fort", "City Palace", "Jantar Mantar", "Nahargarh Fort"],
    breakdown: { transport: 2000, accommodation: 3600, food: 2200, activities: 1800, other: 900 },
  },
  {
    id: 4,
    name: "Udaipur",
    state: "Rajasthan",
    category: "Heritage",
    image: "images/udaipur.jpg",
    shortDesc: "Romantic lakes, shimmering marble palaces, rooftop dinners, and serene Aravalli hill views.",
    fullDesc: "Often called the City of Lakes, Udaipur is loved for peaceful boat rides on Lake Pichola, sprawling palaces, folk dance evenings, and relaxed group sightseeing.",
    estBudget5Days: 11800,
    bestTime: "September – March",
    defaultDistanceKm: 400,
    attractions: ["Lake Pichola", "City Palace", "Jag Mandir", "Sajjangarh Fort", "Fateh Sagar Lake"],
    breakdown: { transport: 2400, accommodation: 4300, food: 2300, activities: 1900, other: 900 },
  },
  {
    id: 5,
    name: "Kerala",
    state: "Kerala",
    category: "Nature & Spiritual",
    image: "images/kerala.jpg",
    shortDesc: "Emerald backwaters, traditional houseboats, misty tea hills of Munnar, and soothing coastal breezes.",
    fullDesc: "From floating along Alleppey's palm-lined canals to walking through Munnar tea estates, Kerala offers a refreshing mix of calm nature, great seafood, and scenic road trips.",
    estBudget5Days: 15500,
    bestTime: "September – March",
    defaultDistanceKm: 750,
    attractions: ["Alleppey Backwaters", "Munnar Tea Gardens", "Fort Kochi", "Athirappilly Falls", "Varkala Cliff"],
    breakdown: { transport: 3800, accommodation: 5400, food: 2600, activities: 2500, other: 1200 },
  },
  {
    id: 6,
    name: "Rishikesh",
    state: "Uttarakhand",
    category: "Nature & Spiritual",
    image: "images/rishikesh.jpg",
    shortDesc: "White-water rafting on the Ganga, riverside camping, suspension bridges, and peaceful evening aarti.",
    fullDesc: "Known as both the adventure hub and yoga capital of India, Rishikesh is super budget-friendly for student groups wanting rafting, cliff jumping, café hopping, and calm river evenings.",
    estBudget5Days: 8800,
    bestTime: "September – November, February – May",
    defaultDistanceKm: 250,
    attractions: ["Ram Jhula", "Triveni Ghat Aarti", "River Rafting", "Neer Garh Waterfall", "Beatles Ashram"],
    breakdown: { transport: 1600, accommodation: 2800, food: 1800, activities: 1900, other: 700 },
  },
  {
    id: 7,
    name: "Shimla",
    state: "Himachal Pradesh",
    category: "Mountains",
    image: "images/shimla.jpg",
    shortDesc: "Classic colonial hill station with cedar forests, scenic toy train rides, and panoramic Ridge views.",
    fullDesc: "Shimla charms visitors with crisp mountain weather, heritage buildings, cozy bakeries on Mall Road, and easy day excursions to Kufri and Mashobra.",
    estBudget5Days: 11200,
    bestTime: "March – June, December – January",
    defaultDistanceKm: 350,
    attractions: ["The Ridge", "Mall Road", "Jakhoo Temple", "Kufri", "Kalka–Shimla Toy Train"],
    breakdown: { transport: 2500, accommodation: 4000, food: 2200, activities: 1600, other: 900 },
  },
  {
    id: 8,
    name: "Darjeeling",
    state: "West Bengal",
    category: "Mountains",
    image: "images/darjeeling.jpg",
    shortDesc: "Rolling emerald tea plantations, golden sunrise over Kanchenjunga, and iconic Himalayan railway.",
    fullDesc: "Nestled in the Eastern Himalayas, Darjeeling invites groups to sip fresh first-flush tea, watch sunrise at Tiger Hill, and explore monasteries with sweeping mountain backdrops.",
    estBudget5Days: 12000,
    bestTime: "March – May, October – December",
    defaultDistanceKm: 620,
    attractions: ["Tiger Hill Sunrise", "Happy Valley Tea Estate", "Batasia Loop", "Peace Pagoda", "Mall Chowrasta"],
    breakdown: { transport: 3200, accommodation: 4100, food: 2100, activities: 1700, other: 900 },
  },
];

// Pre-loaded demo traveller accounts (no login required for mini project demo)
const DEFAULT_TRAVELLERS = ["Aarav", "Priya", "Rohan", "Sneha", "Kabir"];

// Initial sample state so every page has realistic data on first load
function createInitialState() {
  return {
    travellers: [...DEFAULT_TRAVELLERS],
    trips: [
      {
        id: 1,
        name: "Goa College Getaway",
        destinationId: 1,
        startCity: "Mumbai",
        departureDate: "2027-01-15",
        returnDate: "2027-01-19",
        travellerCount: 4,
        travelStyle: "Standard",
        transportMode: "Train",
        members: ["Aarav", "Priya", "Rohan", "Sneha"],
        budget: {
          transport: 8400,
          accommodation: 16800,
          food: 10000,
          activities: 8000,
          other: 4000,
        },
        itinerary: [
          {
            id: 101,
            day: 1,
            time: "10:00",
            title: "Check-in & Breakfast by the Beach",
            location: "Calangute, North Goa",
            notes: "Freshen up and rent scooters together near the resort.",
          },
          {
            id: 102,
            day: 1,
            time: "16:30",
            title: "Sunset at Fort Aguada",
            location: "Sinquerim Beach",
            notes: "Reach before 5 PM for group photos and lighthouse view.",
          },
          {
            id: 103,
            day: 2,
            time: "09:30",
            title: "Heritage Walk in Old Goa",
            location: "Basilica of Bom Jesus & Fontainhas",
            notes: "Try Goan bebinca at a local bakery.",
          },
          {
            id: 104,
            day: 3,
            time: "11:00",
            title: "Kayaking & Relaxing Afternoon",
            location: "Palolem Beach, South Goa",
            notes: "Keep waterproof phone pouches handy.",
          },
        ],
        expenses: [
          {
            id: 201,
            title: "Group Train Tickets",
            category: "Transport",
            amount: 6400,
            paidBy: "Aarav",
            participants: ["Aarav", "Priya", "Rohan", "Sneha"],
          },
          {
            id: 202,
            title: "Beach Resort Advance",
            category: "Accommodation",
            amount: 12000,
            paidBy: "Priya",
            participants: ["Aarav", "Priya", "Rohan", "Sneha"],
          },
          {
            id: 203,
            title: "Scooter Rentals (2 Days)",
            category: "Transport",
            amount: 1800,
            paidBy: "Rohan",
            participants: ["Aarav", "Rohan", "Sneha"],
          },
          {
            id: 204,
            title: "Beach Shack Seafood Dinner",
            category: "Food",
            amount: 2600,
            paidBy: "Sneha",
            participants: ["Aarav", "Priya", "Rohan", "Sneha"],
          },
        ],
      },
    ],
    contactMessages: [],
    nextId: 500,
  };
}

/* --------------------------------------------------------------------------
   2. APPLICATION STATE & STORAGE
   -------------------------------------------------------------------------- */
let appState = loadState();
let backendLive = false;        // Becomes true once C++ Crow server responds
let activeTripId = appState.trips[0]?.id ?? null;
let selectedDestCategory = "All";

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed.trips) && Array.isArray(parsed.travellers)) {
        return parsed;
      }
    }
  } catch (err) {
    console.warn("Could not load saved demo state, using defaults.", err);
  }
  return createInitialState();
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
  } catch (err) {
    console.warn("Could not save state to localStorage.", err);
  }
}

function generateId() {
  appState.nextId = (appState.nextId || 500) + 1;
  return appState.nextId;
}

// Check if the C++17 Crow backend is running on localhost:8080
async function checkBackendHealth() {
  const pill = document.getElementById("backendStatusPill");
  const text = document.getElementById("backendStatusText");
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 1400);
    const res = await fetch(`${API_BASE_URL}/health`, { signal: controller.signal });
    clearTimeout(timer);
    if (res.ok) {
      backendLive = true;
      pill.classList.add("live");
      text.textContent = "Connected to C++17 Crow Backend & SQLite Database";
      return;
    }
  } catch (_) {
    // Expected during Step 2 (before MSYS2 + C++ backend are built)
  }
  backendLive = false;
  pill.classList.remove("live");
  text.textContent = "Frontend Demo Mode — saved in browser (C++ backend not connected yet)";
}

/* --------------------------------------------------------------------------
   3. HELPER FUNCTIONS (Formatting, Validation, Math)
   -------------------------------------------------------------------------- */
function formatINR(amount) {
  const num = Number(amount) || 0;
  return "₹" + num.toLocaleString("en-IN", { maximumFractionDigits: 2 });
}

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function getDestinationById(id) {
  return DEMO_DESTINATIONS.find((d) => d.id === Number(id)) || DEMO_DESTINATIONS[0];
}

function getTripById(id) {
  return appState.trips.find((t) => t.id === Number(id)) || null;
}

function getTripDurationDays(departureDate, returnDate) {
  if (!departureDate || !returnDate) return 5;
  const start = new Date(departureDate);
  const end = new Date(returnDate);
  const diffMs = end - start;
  if (Number.isNaN(diffMs) || diffMs < 0) return 0;
  return Math.floor(diffMs / (1000 * 60 * 60 * 24)) + 1;
}

function formatDateNice(dateStr) {
  if (!dateStr) return "—";
  const d = new Date(dateStr + "T00:00:00");
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

// Mirrors our upcoming C++ polymorphic Transport::calculateFare() method
function estimateTransportFare(mode, distanceKm, travellers, roundTrip = true) {
  const rate = TRANSPORT_RATES[mode] || TRANSPORT_RATES.Train;
  const oneWayPerPerson = (rate.baseFare + distanceKm * rate.perKm) * (1 + rate.taxRate);
  const total = oneWayPerPerson * (roundTrip ? 2 : 1) * Math.max(1, travellers);
  return Math.round(total);
}

// Smart demo budget estimator scaled by destination, days, travellers & style
function calculateEstimatedBudget(destId, days, travellers, style, transportMode) {
  const dest = getDestinationById(destId);
  const mult = STYLE_MULTIPLIERS[style] || 1.0;
  const dayFactor = Math.max(1, days) / 5;
  const count = Math.max(1, travellers);

  const transport = estimateTransportFare(transportMode || "Train", dest.defaultDistanceKm, count, true);
  const accommodation = Math.round(dest.breakdown.accommodation * dayFactor * mult * count);
  const food = Math.round(dest.breakdown.food * dayFactor * mult * count);
  const activities = Math.round(dest.breakdown.activities * dayFactor * mult * count);
  const other = Math.round(dest.breakdown.other * dayFactor * mult * count);

  return { transport, accommodation, food, activities, other };
}

function getBudgetTotal(budget) {
  if (!budget) return 0;
  return (
    (Number(budget.transport) || 0) +
    (Number(budget.accommodation) || 0) +
    (Number(budget.food) || 0) +
    (Number(budget.activities) || 0) +
    (Number(budget.other) || 0)
  );
}

function showToast(message, type = "info") {
  const container = document.getElementById("toastContainer");
  const toast = document.createElement("div");
  toast.className = `toast ${type}`;
  toast.textContent = message;
  container.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = "0";
    setTimeout(() => toast.remove(), 220);
  }, 3000);
}

function handleImgError(imgEl, label) {
  const fallback = document.createElement("div");
  fallback.className = "img-fallback";
  fallback.textContent = label || "TripCraft";
  imgEl.replaceWith(fallback);
}

/* --------------------------------------------------------------------------
   4. NAVIGATION (Instant single-page view switching)
   -------------------------------------------------------------------------- */
function navigateTo(pageName) {
  const targetSection = document.getElementById(`page-${pageName}`);
  if (!targetSection) return;

  // Toggle visible section
  document.querySelectorAll(".page").forEach((sec) => sec.classList.remove("active"));
  targetSection.classList.add("active");

  // Highlight active navbar button
  document.querySelectorAll(".nav-link").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.page === pageName);
  });

  // Close mobile menu after clicking a link
  const navLinks = document.getElementById("navLinks");
  const navToggle = document.getElementById("navToggle");
  navLinks.classList.remove("open");
  navToggle.setAttribute("aria-expanded", "false");

  // Refresh data for the page we are opening
  if (pageName === "home") renderHomeStats();
  if (pageName === "destinations") renderDestinations();
  if (pageName === "plan") updatePlanPreview();
  if (pageName === "itinerary") { syncTripDropdowns(); renderItineraryPage(); }
  if (pageName === "budget") { syncTripDropdowns(); renderBudgetPage(); }
  if (pageName === "expenses") { syncTripDropdowns(); renderExpensePage(); }
  if (pageName === "trips") renderMyTrips();
  if (pageName === "contact") renderContactInfo();

  window.scrollTo({ top: 0, behavior: "smooth" });
}

/* --------------------------------------------------------------------------
   5. MODAL SYSTEM (Reusable for Destination Details, Trip Overview, Delete)
   -------------------------------------------------------------------------- */
function openModal(htmlContent) {
  const backdrop = document.getElementById("modalBackdrop");
  const body = document.getElementById("modalBody");
  body.innerHTML = htmlContent;
  backdrop.classList.remove("hidden");
  document.body.style.overflow = "hidden";
}

function closeModal() {
  document.getElementById("modalBackdrop").classList.add("hidden");
  document.body.style.overflow = "";
}

/* --------------------------------------------------------------------------
   6. PAGE A & B: HOME & DESTINATIONS
   -------------------------------------------------------------------------- */
function renderHomeStats() {
  document.getElementById("homeStatDestinations").textContent = DEMO_DESTINATIONS.length;
  document.getElementById("homeStatTrips").textContent = appState.trips.length;
  document.getElementById("homeStatTravellers").textContent = appState.travellers.length;
}

function buildDestinationCardHtml(dest) {
  const chips = dest.attractions.slice(0, 3).map((a) => `<span>${escapeHtml(a)}</span>`).join("");
  return `
    <article class="dest-card">
      <div class="dest-img-wrap">
        <img src="${escapeHtml(dest.image)}" alt="${escapeHtml(dest.name)}, ${escapeHtml(dest.state)}"
             loading="lazy" onerror="handleImgError(this, '${escapeHtml(dest.name)}')" />
        <span class="dest-tag">${escapeHtml(dest.category)}</span>
        <span class="dest-est-badge">5 Days · Est.</span>
      </div>
      <div class="dest-body">
        <h3>${escapeHtml(dest.name)}</h3>
        <p>${escapeHtml(dest.shortDesc)}</p>
        <div class="dest-attractions">${chips}</div>
        <div class="dest-footer">
          <div class="dest-price">
            <small>Est. / person</small>
            <strong>${formatINR(dest.estBudget5Days)}</strong>
          </div>
          <button type="button" class="btn btn-sm btn-navy" data-view-dest="${dest.id}">View Details</button>
        </div>
      </div>
    </article>
  `;
}

function renderDestinations() {
  // Home page shows first 4 popular destinations
  const popularGrid = document.getElementById("popularDestinationsGrid");
  popularGrid.innerHTML = DEMO_DESTINATIONS.slice(0, 4).map(buildDestinationCardHtml).join("");

  // Explore Destinations page applies search + category filter
  const query = (document.getElementById("destinationSearch").value || "").trim().toLowerCase();
  const filtered = DEMO_DESTINATIONS.filter((d) => {
    const matchesCat = selectedDestCategory === "All" || d.category === selectedDestCategory;
    const hay = `${d.name} ${d.state} ${d.shortDesc} ${d.attractions.join(" ")}`.toLowerCase();
    const matchesQuery = !query || hay.includes(query);
    return matchesCat && matchesQuery;
  });

  const allGrid = document.getElementById("allDestinationsGrid");
  if (!filtered.length) {
    allGrid.innerHTML = `
      <div class="empty-state">
        <h3>No matching destinations found</h3>
        <p>Try clearing your search or selecting "All" categories.</p>
        <button type="button" class="btn btn-outline" id="resetDestFilterBtn">Show All Destinations</button>
      </div>`;
    document.getElementById("resetDestFilterBtn").addEventListener("click", () => {
      document.getElementById("destinationSearch").value = "";
      selectedDestCategory = "All";
      document.querySelectorAll("#destinationFilters .chip").forEach((c) => {
        c.classList.toggle("active", c.dataset.category === "All");
      });
      renderDestinations();
    });
    return;
  }

  allGrid.innerHTML = filtered.map(buildDestinationCardHtml).join("");
}

function openDestinationModal(destId) {
  const dest = getDestinationById(destId);
  const b = dest.breakdown;
  const attractionsHtml = dest.attractions.map((a) => `<span class="badge badge-sky">${escapeHtml(a)}</span>`).join(" ");

  openModal(`
    <div class="modal-hero">
      <img src="${escapeHtml(dest.image)}" alt="${escapeHtml(dest.name)}"
           onerror="handleImgError(this, '${escapeHtml(dest.name)}')" />
      <div class="modal-hero-overlay">
        <span class="badge badge-orange">${escapeHtml(dest.category)} · ${escapeHtml(dest.state)}</span>
        <h2 id="modalTitle">${escapeHtml(dest.name)}</h2>
      </div>
    </div>
    <div class="modal-content">
      <p>${escapeHtml(dest.fullDesc)}</p>
      <p class="small muted mt-md"><strong>Best time to visit:</strong> ${escapeHtml(dest.bestTime)}</p>

      <h3 class="mt-md">Estimated 5-Day Budget per Person</h3>
      <div class="modal-breakdown">
        <div class="modal-stat"><span>Transport</span><strong>${formatINR(b.transport)}</strong></div>
        <div class="modal-stat"><span>Accommodation</span><strong>${formatINR(b.accommodation)}</strong></div>
        <div class="modal-stat"><span>Food &amp; Dining</span><strong>${formatINR(b.food)}</strong></div>
        <div class="modal-stat"><span>Activities</span><strong>${formatINR(b.activities)}</strong></div>
        <div class="modal-stat"><span>Other</span><strong>${formatINR(b.other)}</strong></div>
        <div class="modal-stat" style="background: var(--navy); color: #fff;">
          <span>Est. Total</span><strong>${formatINR(dest.estBudget5Days)}</strong>
        </div>
      </div>
      <p class="disclaimer-tiny">*Approximate demo estimate only — actual travel prices vary by season and booking timing.</p>

      <h3 class="mt-md">Top Attractions</h3>
      <div style="display:flex; flex-wrap:wrap; gap:8px; margin-top:8px;">${attractionsHtml}</div>

      <div class="form-actions mt-lg">
        <button type="button" class="btn btn-accent btn-lg" id="planFromModalBtn">Plan a Trip to ${escapeHtml(dest.name)}</button>
        <button type="button" class="btn btn-outline" onclick="closeModal()">Close</button>
      </div>
    </div>
  `);

  document.getElementById("planFromModalBtn").addEventListener("click", () => {
    closeModal();
    resetTripForm();
    document.getElementById("tripDestination").value = String(dest.id);
    document.getElementById("tripName").value = `${dest.name} Group Trip`;
    updatePlanPreview();
    navigateTo("plan");
  });
}

/* --------------------------------------------------------------------------
   7. PAGE C: PLAN A TRIP (Create & Edit Trips)
   -------------------------------------------------------------------------- */
function populateDestinationSelect() {
  const select = document.getElementById("tripDestination");
  select.innerHTML = DEMO_DESTINATIONS.map(
    (d) => `<option value="${d.id}">${escapeHtml(d.name)} (${escapeHtml(d.state)}) — Est. ${formatINR(d.estBudget5Days)}/person</option>`
  ).join("");
}

function renderTravellerPicker(selectedNames = null) {
  const picker = document.getElementById("tripTravellerPicker");
  const checkedSet = new Set(selectedNames || appState.travellers.slice(0, 4));

  picker.innerHTML = appState.travellers.map((name) => {
    const isChecked = checkedSet.has(name);
    return `
      <label class="check-pill ${isChecked ? "checked" : ""}">
        <input type="checkbox" value="${escapeHtml(name)}" ${isChecked ? "checked" : ""} />
        <span>${escapeHtml(name)}</span>
      </label>
    `;
  }).join("");

  picker.querySelectorAll("input[type='checkbox']").forEach((cb) => {
    cb.addEventListener("change", () => {
      cb.closest(".check-pill").classList.toggle("checked", cb.checked);
      const checkedCount = picker.querySelectorAll("input:checked").length;
      if (checkedCount > 0) {
        document.getElementById("tripTravellerCount").value = checkedCount;
      }
      updatePlanPreview();
    });
  });
}

function setDefaultTripDates() {
  const dep = document.getElementById("tripDeparture");
  const ret = document.getElementById("tripReturn");
  if (!dep.value) {
    const d1 = new Date();
    d1.setDate(d1.getDate() + 20);
    const d2 = new Date(d1);
    d2.setDate(d1.getDate() + 4);
    dep.value = d1.toISOString().split("T")[0];
    ret.value = d2.toISOString().split("T")[0];
  }
}

function getSelectedTravelStyle() {
  const checked = document.querySelector("input[name='travelStyle']:checked");
  return checked ? checked.value : "Standard";
}

function updatePlanPreview() {
  const destId = Number(document.getElementById("tripDestination").value || 1);
  const dest = getDestinationById(destId);
  const style = getSelectedTravelStyle();
  const mode = document.getElementById("tripTransport").value || "Train";
  const count = Math.max(1, Number(document.getElementById("tripTravellerCount").value) || 1);
  const days = getTripDurationDays(
    document.getElementById("tripDeparture").value,
    document.getElementById("tripReturn").value
  );

  const img = document.getElementById("previewDestImg");
  img.src = dest.image;
  img.alt = dest.name;
  document.getElementById("previewDestName").textContent = dest.name;
  document.getElementById("previewStyleBadge").textContent = style;
  document.getElementById("previewDuration").textContent = days > 0 ? `${days} Day${days === 1 ? "" : "s"}` : "Invalid dates";
  document.getElementById("previewTravellers").textContent = `${count} ${count === 1 ? "Person" : "People"}`;
  document.getElementById("previewTransport").textContent = mode;

  const est = calculateEstimatedBudget(destId, days > 0 ? days : 5, count, style, mode);
  const total = getBudgetTotal(est);
  document.getElementById("previewPerPerson").textContent = formatINR(Math.round(total / count));
  document.getElementById("previewTotalBudget").textContent = formatINR(total);
}

function clearFormErrors(formId) {
  const form = document.getElementById(formId);
  form.querySelectorAll(".error-msg").forEach((el) => (el.textContent = ""));
  form.querySelectorAll(".invalid").forEach((el) => el.classList.remove("invalid"));
}

function setFieldError(inputId, msg) {
  const input = document.getElementById(inputId);
  const err = document.getElementById(`err-${inputId}`);
  if (input) input.classList.add("invalid");
  if (err) err.textContent = msg;
}

function resetTripForm() {
  document.getElementById("tripForm").reset();
  document.getElementById("editTripId").value = "";
  document.getElementById("tripFormTitle").textContent = "Create New Trip";
  document.getElementById("saveTripBtn").textContent = "Save Trip";
  document.getElementById("cancelEditTripBtn").classList.add("hidden");
  clearFormErrors("tripForm");
  setDefaultTripDates();
  renderTravellerPicker();
  updatePlanPreview();
}

function loadTripIntoEditForm(tripId) {
  const trip = getTripById(tripId);
  if (!trip) return;

  clearFormErrors("tripForm");
  document.getElementById("editTripId").value = String(trip.id);
  document.getElementById("tripName").value = trip.name;
  document.getElementById("tripDestination").value = String(trip.destinationId);
  document.getElementById("tripStartCity").value = trip.startCity;
  document.getElementById("tripDeparture").value = trip.departureDate;
  document.getElementById("tripReturn").value = trip.returnDate;
  document.getElementById("tripTravellerCount").value = String(trip.travellerCount);
  document.getElementById("tripTransport").value = trip.transportMode || "Train";

  const styleRadio = document.querySelector(`input[name='travelStyle'][value='${trip.travelStyle}']`);
  if (styleRadio) styleRadio.checked = true;

  // Ensure any custom members are present in global traveller picker
  trip.members.forEach((m) => {
    if (!appState.travellers.includes(m)) appState.travellers.push(m);
  });
  renderTravellerPicker(trip.members);

  document.getElementById("tripFormTitle").textContent = `Edit Trip: ${trip.name}`;
  document.getElementById("saveTripBtn").textContent = "Update Trip";
  document.getElementById("cancelEditTripBtn").classList.remove("hidden");

  updatePlanPreview();
  navigateTo("plan");
}

function handleTripSubmit(e) {
  e.preventDefault();
  clearFormErrors("tripForm");

  const name = document.getElementById("tripName").value.trim();
  const destinationId = Number(document.getElementById("tripDestination").value);
  const startCity = document.getElementById("tripStartCity").value.trim();
  const departureDate = document.getElementById("tripDeparture").value;
  const returnDate = document.getElementById("tripReturn").value;
  const travellerCount = Number(document.getElementById("tripTravellerCount").value);
  const travelStyle = getSelectedTravelStyle();
  const transportMode = document.getElementById("tripTransport").value;

  let valid = true;
  if (name.length < 3) {
    setFieldError("tripName", "Please enter a trip name (at least 3 characters).");
    valid = false;
  }
  if (!startCity) {
    setFieldError("tripStartCity", "Please enter your starting city.");
    valid = false;
  }
  if (!departureDate) {
    setFieldError("tripDeparture", "Select a departure date.");
    valid = false;
  }
  if (!returnDate) {
    setFieldError("tripReturn", "Select a return date.");
    valid = false;
  } else if (departureDate && returnDate < departureDate) {
    setFieldError("tripReturn", "Return date cannot be before departure date.");
    valid = false;
  }
  if (!Number.isInteger(travellerCount) || travellerCount < 1 || travellerCount > 30) {
    setFieldError("tripTravellerCount", "Enter a valid number of travellers (1–30).");
    valid = false;
  }

  if (!valid) {
    showToast("Please fix the highlighted form errors.", "error");
    return;
  }

  // Gather selected members (or auto-generate placeholders if count exceeds selected)
  const selectedMembers = Array.from(
    document.querySelectorAll("#tripTravellerPicker input:checked")
  ).map((cb) => cb.value);

  const members = [...selectedMembers];
  while (members.length < travellerCount) {
    const candidate = `Traveller ${members.length + 1}`;
    if (!members.includes(candidate)) members.push(candidate);
  }

  const days = getTripDurationDays(departureDate, returnDate);
  const editId = document.getElementById("editTripId").value;

  if (editId) {
    const existing = getTripById(Number(editId));
    if (existing) {
      existing.name = name;
      existing.destinationId = destinationId;
      existing.startCity = startCity;
      existing.departureDate = departureDate;
      existing.returnDate = returnDate;
      existing.travellerCount = travellerCount;
      existing.travelStyle = travelStyle;
      existing.transportMode = transportMode;
      existing.members = members;
      activeTripId = existing.id;
      saveState();
      showToast(`Trip "${name}" updated!`, "success");
    }
  } else {
    const newTrip = {
      id: generateId(),
      name,
      destinationId,
      startCity,
      departureDate,
      returnDate,
      travellerCount,
      travelStyle,
      transportMode,
      members,
      budget: calculateEstimatedBudget(destinationId, days, travellerCount, travelStyle, transportMode),
      itinerary: [],
      expenses: [],
    };
    appState.trips.unshift(newTrip);
    activeTripId = newTrip.id;
    saveState();
    showToast(`Trip "${name}" created & saved!`, "success");
  }

  resetTripForm();
  syncTripDropdowns();
  renderHomeStats();
  navigateTo("trips");
}

/* --------------------------------------------------------------------------
   8. SHARED TRIP DROPDOWN SYNC (Itinerary, Budget, Expenses)
   -------------------------------------------------------------------------- */
function syncTripDropdowns() {
  if (!appState.trips.length) {
    activeTripId = null;
  } else if (!getTripById(activeTripId)) {
    activeTripId = appState.trips[0].id;
  }

  const selectIds = ["itineraryTripSelect", "budgetTripSelect", "expenseTripSelect"];
  selectIds.forEach((id) => {
    const sel = document.getElementById(id);
    if (!appState.trips.length) {
      sel.innerHTML = `<option value="">No trips created yet</option>`;
      sel.disabled = true;
    } else {
      sel.disabled = false;
      sel.innerHTML = appState.trips.map((t) => {
        const dest = getDestinationById(t.destinationId);
        return `<option value="${t.id}" ${t.id === activeTripId ? "selected" : ""}>${escapeHtml(t.name)} — ${escapeHtml(dest.name)}</option>`;
      }).join("");
    }
  });
}

function renderNoTripMessage(containerId) {
  document.getElementById(containerId).innerHTML = `
    <div class="empty-state">
      <h3>No Trips Available Yet</h3>
      <p>Create your first group trip to start planning itineraries, budgets, and expenses.</p>
      <button type="button" class="btn btn-accent" data-goto="plan">Plan Your First Trip</button>
    </div>`;
}

/* --------------------------------------------------------------------------
   9. PAGE D: ITINERARY PLANNER
   -------------------------------------------------------------------------- */
function renderItineraryPage() {
  const trip = getTripById(activeTripId);
  const metaEl = document.getElementById("itineraryTripMeta");
  const boardEl = document.getElementById("itineraryBoard");

  if (!trip) {
    metaEl.innerHTML = "";
    renderNoTripMessage("itineraryBoard");
    return;
  }

  const dest = getDestinationById(trip.destinationId);
  const days = getTripDurationDays(trip.departureDate, trip.returnDate);
  metaEl.innerHTML = `
    <span class="badge badge-sky">${escapeHtml(dest.name)}</span>
    <span class="badge badge-navy">${days} Day${days === 1 ? "" : "s"}</span>
    <span class="badge badge-orange">${trip.itinerary.length} Activities</span>
  `;
  document.getElementById("actDay").max = Math.max(days, 30);

  if (!trip.itinerary.length) {
    boardEl.innerHTML = `
      <div class="empty-state">
        <h3>Your itinerary for "${escapeHtml(trip.name)}" is empty</h3>
        <p>Use the form on the left to add Day 1 sightseeing, meals, or travel activities.</p>
      </div>`;
    return;
  }

  // Group activities by day number and sort chronologically
  const groups = new Map();
  trip.itinerary.forEach((act) => {
    const dayKey = Number(act.day) || 1;
    if (!groups.has(dayKey)) groups.set(dayKey, []);
    groups.get(dayKey).push(act);
  });

  const sortedDays = Array.from(groups.keys()).sort((a, b) => a - b);
  boardEl.innerHTML = sortedDays.map((day) => {
    const items = groups.get(day).sort((a, b) => (a.time || "").localeCompare(b.time || ""));
    const itemsHtml = items.map((item) => `
      <div class="activity-item">
        <div class="activity-time">${escapeHtml(item.time || "--:--")}</div>
        <div class="activity-body">
          <h4>${escapeHtml(item.title)}</h4>
          <div class="activity-loc">📍 ${escapeHtml(item.location)}</div>
          ${item.notes ? `<p class="activity-notes">${escapeHtml(item.notes)}</p>` : ""}
        </div>
        <div class="activity-actions">
          <button type="button" class="btn btn-sm btn-outline" data-edit-act="${item.id}">Edit</button>
          <button type="button" class="btn btn-sm btn-danger-soft" data-del-act="${item.id}">Delete</button>
        </div>
      </div>
    `).join("");

    return `
      <div class="day-group">
        <div class="day-group-header">
          <span class="day-badge">Day ${day}</span>
          <span class="muted small">${items.length} ${items.length === 1 ? "activity" : "activities"}</span>
        </div>
        ${itemsHtml}
      </div>
    `;
  }).join("");
}

function resetActivityForm() {
  document.getElementById("itineraryForm").reset();
  document.getElementById("editActivityId").value = "";
  document.getElementById("actDay").value = "1";
  document.getElementById("actTime").value = "09:30";
  document.getElementById("itineraryFormTitle").textContent = "Add Activity";
  document.getElementById("saveActivityBtn").textContent = "Add to Itinerary";
  document.getElementById("cancelEditActivityBtn").classList.add("hidden");
  clearFormErrors("itineraryForm");
}

function handleActivitySubmit(e) {
  e.preventDefault();
  const trip = getTripById(activeTripId);
  if (!trip) {
    showToast("Please create or select a trip first.", "warn");
    return;
  }

  clearFormErrors("itineraryForm");
  const day = Math.max(1, Number(document.getElementById("actDay").value) || 1);
  const time = document.getElementById("actTime").value || "09:00";
  const title = document.getElementById("actTitle").value.trim();
  const location = document.getElementById("actLocation").value.trim();
  const notes = document.getElementById("actNotes").value.trim();

  let valid = true;
  if (!title) { setFieldError("actTitle", "Please enter an activity title."); valid = false; }
  if (!location) { setFieldError("actLocation", "Please enter a place or location."); valid = false; }
  if (!valid) return;

  const editId = document.getElementById("editActivityId").value;
  if (editId) {
    const item = trip.itinerary.find((a) => a.id === Number(editId));
    if (item) {
      item.day = day;
      item.time = time;
      item.title = title;
      item.location = location;
      item.notes = notes;
      showToast("Activity updated!", "success");
    }
  } else {
    trip.itinerary.push({ id: generateId(), day, time, title, location, notes });
    showToast(`Added "${title}" to Day ${day}!`, "success");
  }

  saveState();
  resetActivityForm();
  renderItineraryPage();
}

/* --------------------------------------------------------------------------
   10. PAGE E: BUDGET PLANNER
   -------------------------------------------------------------------------- */
function renderBudgetPage() {
  const trip = getTripById(activeTripId);
  if (!trip) {
    document.getElementById("budgetTotalValue").textContent = "₹0";
    document.getElementById("budgetPerPersonValue").textContent = "₹0";
    document.getElementById("budgetDailyValue").textContent = "₹0";
    document.getElementById("budgetChartBars").innerHTML = `<p class="muted">Create a trip first to plan its budget.</p>`;
    document.getElementById("budgetCompareBox").innerHTML = "";
    return;
  }

  const dest = getDestinationById(trip.destinationId);
  document.getElementById("calcTransportMode").value = trip.transportMode || "Train";
  document.getElementById("calcDistanceKm").value = dest.defaultDistanceKm;

  document.getElementById("budTransport").value = trip.budget.transport || 0;
  document.getElementById("budAccommodation").value = trip.budget.accommodation || 0;
  document.getElementById("budFood").value = trip.budget.food || 0;
  document.getElementById("budActivities").value = trip.budget.activities || 0;
  document.getElementById("budOther").value = trip.budget.other || 0;

  refreshBudgetVisuals();
}

function refreshBudgetVisuals() {
  const trip = getTripById(activeTripId);
  if (!trip) return;

  const current = {
    transport: Math.max(0, Number(document.getElementById("budTransport").value) || 0),
    accommodation: Math.max(0, Number(document.getElementById("budAccommodation").value) || 0),
    food: Math.max(0, Number(document.getElementById("budFood").value) || 0),
    activities: Math.max(0, Number(document.getElementById("budActivities").value) || 0),
    other: Math.max(0, Number(document.getElementById("budOther").value) || 0),
  };

  const total = getBudgetTotal(current);
  const count = Math.max(1, trip.travellerCount);
  const days = Math.max(1, getTripDurationDays(trip.departureDate, trip.returnDate));

  document.getElementById("budgetTotalValue").textContent = formatINR(total);
  document.getElementById("budgetTravellersNote").textContent = `For ${count} ${count === 1 ? "traveller" : "travellers"}`;
  document.getElementById("budgetPerPersonValue").textContent = formatINR(Math.round(total / count));
  document.getElementById("budgetDailyValue").textContent = formatINR(Math.round(total / days));
  document.getElementById("budgetDaysNote").textContent = `Across ${days} ${days === 1 ? "day" : "days"}`;

  const categories = [
    { label: "Transportation", value: current.transport, color: "#123B5D" },
    { label: "Accommodation", value: current.accommodation, color: "#56B4D3" },
    { label: "Food & Dining", value: current.food, color: "#FF9F43" },
    { label: "Activities", value: current.activities, color: "#1E9E63" },
    { label: "Other Expenses", value: current.other, color: "#7B8D98" },
  ];

  document.getElementById("budgetChartBars").innerHTML = categories.map((cat) => {
    const pct = total > 0 ? Math.round((cat.value / total) * 100) : 0;
    return `
      <div>
        <div class="bar-item-head">
          <span>${cat.label}</span>
          <strong>${formatINR(cat.value)} (${pct}%)</strong>
        </div>
        <div class="bar-track">
          <div class="bar-fill" style="width:${pct}%; background:${cat.color};"></div>
        </div>
      </div>
    `;
  }).join("");

  // Compare Estimated Budget vs Actual Expenses Logged
  const actualSpent = trip.expenses.reduce((sum, e) => sum + (Number(e.amount) || 0), 0);
  const diff = total - actualSpent;
  document.getElementById("budgetCompareBox").innerHTML = `
    <div style="display:flex; justify-content:space-between; gap:12px; flex-wrap:wrap; font-size:0.9rem;">
      <div><span class="muted">Actual Logged Expenses:</span> <strong>${formatINR(actualSpent)}</strong></div>
      <div>
        <span class="muted">${diff >= 0 ? "Remaining Estimate:" : "Over Estimate By:"}</span>
        <strong style="color:${diff >= 0 ? "var(--success)" : "var(--danger)"};">${formatINR(Math.abs(diff))}</strong>
      </div>
    </div>
  `;
}

/* --------------------------------------------------------------------------
   11. PAGE F: EXPENSE SPLITTER (Equal Splitting & Settlement Algorithm)
   -------------------------------------------------------------------------- */
function renderExpensePage() {
  const trip = getTripById(activeTripId);
  const tableBody = document.getElementById("expenseTableBody");

  if (!trip) {
    document.getElementById("expTotalSpent").textContent = "₹0";
    document.getElementById("expCount").textContent = "0";
    document.getElementById("expAvgPerson").textContent = "₹0";
    document.getElementById("expLargest").textContent = "₹0";
    document.getElementById("expPaidBy").innerHTML = "";
    document.getElementById("expParticipantsGrid").innerHTML = "";
    document.getElementById("expenseBalancesList").innerHTML = `<p class="muted">Create a trip first to split expenses.</p>`;
    document.getElementById("settlementSuggestions").innerHTML = "";
    tableBody.innerHTML = `<tr><td colspan="7" class="muted" style="text-align:center; padding:24px;">No trip selected.</td></tr>`;
    return;
  }

  // Ensure every member mentioned in expenses is in the dropdown list
  const memberSet = new Set(trip.members);
  trip.expenses.forEach((ex) => {
    memberSet.add(ex.paidBy);
    ex.participants.forEach((p) => memberSet.add(p));
  });
  const members = Array.from(memberSet);

  // Populate "Who Paid?" select
  const paidBySel = document.getElementById("expPaidBy");
  const prevPaidBy = paidBySel.value;
  paidBySel.innerHTML = members.map((m) => `<option value="${escapeHtml(m)}">${escapeHtml(m)}</option>`).join("");
  if (members.includes(prevPaidBy)) paidBySel.value = prevPaidBy;

  // Populate participating checkboxes (only rebuild if editing state isn't overriding)
  renderExpenseParticipants(members, members);
  updateExpenseSharePreview();

  // Compute KPIs
  const totalSpent = trip.expenses.reduce((s, e) => s + Number(e.amount), 0);
  const largest = trip.expenses.reduce((max, e) => Math.max(max, Number(e.amount)), 0);
  document.getElementById("expTotalSpent").textContent = formatINR(totalSpent);
  document.getElementById("expCount").textContent = trip.expenses.length;
  document.getElementById("expAvgPerson").textContent = formatINR(members.length ? Math.round(totalSpent / members.length) : 0);
  document.getElementById("expLargest").textContent = formatINR(largest);
  document.getElementById("expHistoryCountLabel").textContent = `${trip.expenses.length} ${trip.expenses.length === 1 ? "expense" : "expenses"}`;

  // Calculate Paid, Share, and Net Balance per traveller
  const paidMap = {};
  const shareMap = {};
  members.forEach((m) => { paidMap[m] = 0; shareMap[m] = 0; });

  trip.expenses.forEach((ex) => {
    const amt = Number(ex.amount) || 0;
    paidMap[ex.paidBy] = (paidMap[ex.paidBy] || 0) + amt;
    const count = ex.participants.length || 1;
    const each = amt / count;
    ex.participants.forEach((p) => {
      shareMap[p] = (shareMap[p] || 0) + each;
    });
  });

  const balances = members.map((name) => ({
    name,
    paid: paidMap[name] || 0,
    share: shareMap[name] || 0,
    net: (paidMap[name] || 0) - (shareMap[name] || 0),
  }));

  // Render balances list
  document.getElementById("expenseBalancesList").innerHTML = balances.map((b) => {
    const cls = b.net > 0.5 ? "pos" : b.net < -0.5 ? "neg" : "zero";
    const statusText = b.net > 0.5 ? "Gets back" : b.net < -0.5 ? "Owes group" : "All settled";
    const initials = b.name.slice(0, 2).toUpperCase();
    return `
      <div class="balance-row">
        <div class="balance-person">
          <span class="avatar">${escapeHtml(initials)}</span>
          <div>
            <strong>${escapeHtml(b.name)}</strong>
            <small>Paid ${formatINR(b.paid)} · Share ${formatINR(b.share)}</small>
          </div>
        </div>
        <div class="balance-amt ${cls}">
          ${b.net > 0.5 ? "+" : b.net < -0.5 ? "-" : ""}${formatINR(Math.abs(b.net))}
          <small>${statusText}</small>
        </div>
      </div>
    `;
  }).join("");

  // Compute greedy minimum settlements ("Who owes whom")
  const debtors = balances.filter((b) => b.net < -0.5).map((b) => ({ name: b.name, amount: -b.net })).sort((a, b) => b.amount - a.amount);
  const creditors = balances.filter((b) => b.net > 0.5).map((b) => ({ name: b.name, amount: b.net })).sort((a, b) => b.amount - a.amount);

  const settlements = [];
  let i = 0, j = 0;
  while (i < debtors.length && j < creditors.length) {
    const pay = Math.min(debtors[i].amount, creditors[j].amount);
    if (pay > 0.5) {
      settlements.push({ from: debtors[i].name, to: creditors[j].name, amount: pay });
    }
    debtors[i].amount -= pay;
    creditors[j].amount -= pay;
    if (debtors[i].amount < 0.5) i++;
    if (creditors[j].amount < 0.5) j++;
  }

  const settleBox = document.getElementById("settlementSuggestions");
  if (!settlements.length) {
    settleBox.innerHTML = `<div class="settlement-item" style="background:var(--success-soft); border-left-color:var(--success);">🎉 Everyone is completely settled up!</div>`;
  } else {
    settleBox.innerHTML = settlements.map((s) => `
      <div class="settlement-item">
        <span><strong>${escapeHtml(s.from)}</strong> owes <strong>${escapeHtml(s.to)}</strong></span>
        <strong>${formatINR(s.amount)}</strong>
      </div>
    `).join("");
  }

  // Render expense history table
  if (!trip.expenses.length) {
    tableBody.innerHTML = `<tr><td colspan="7" class="muted" style="text-align:center; padding:24px;">No expenses logged yet. Add your first shared bill above!</td></tr>`;
    return;
  }

  tableBody.innerHTML = trip.expenses.map((ex) => {
    const share = ex.participants.length ? ex.amount / ex.participants.length : 0;
    return `
      <tr>
        <td><strong>${escapeHtml(ex.title)}</strong></td>
        <td><span class="badge badge-sky">${escapeHtml(ex.category)}</span></td>
        <td><strong>${formatINR(ex.amount)}</strong></td>
        <td>${escapeHtml(ex.paidBy)}</td>
        <td class="small muted">${ex.participants.map(escapeHtml).join(", ")}</td>
        <td>${formatINR(share)}</td>
        <td>
          <div style="display:flex; gap:6px;">
            <button type="button" class="btn btn-sm btn-outline" data-edit-exp="${ex.id}">Edit</button>
            <button type="button" class="btn btn-sm btn-danger-soft" data-del-exp="${ex.id}">Delete</button>
          </div>
        </td>
      </tr>
    `;
  }).join("");
}

function renderExpenseParticipants(allMembers, selectedList) {
  const grid = document.getElementById("expParticipantsGrid");
  const selectedSet = new Set(selectedList);
  grid.innerHTML = allMembers.map((name) => {
    const checked = selectedSet.has(name);
    return `
      <label class="check-pill ${checked ? "checked" : ""}">
        <input type="checkbox" value="${escapeHtml(name)}" ${checked ? "checked" : ""} />
        <span>${escapeHtml(name)}</span>
      </label>
    `;
  }).join("");

  grid.querySelectorAll("input[type='checkbox']").forEach((cb) => {
    cb.addEventListener("change", () => {
      cb.closest(".check-pill").classList.toggle("checked", cb.checked);
      updateExpenseSharePreview();
    });
  });
}

function updateExpenseSharePreview() {
  const amt = Number(document.getElementById("expAmount").value) || 0;
  const selectedCount = document.querySelectorAll("#expParticipantsGrid input:checked").length;
  const preview = document.getElementById("expSharePreview");

  if (amt > 0 && selectedCount > 0) {
    preview.textContent = `Each person's equal share: ${formatINR(amt / selectedCount)} (${selectedCount} ${selectedCount === 1 ? "person" : "people"})`;
  } else {
    preview.textContent = "Enter an amount and select participants to preview each person's equal share.";
  }
}

function resetExpenseForm() {
  document.getElementById("expenseForm").reset();
  document.getElementById("editExpenseId").value = "";
  document.getElementById("expenseFormTitle").textContent = "Add Expense";
  document.getElementById("saveExpenseBtn").textContent = "Add & Split Expense";
  document.getElementById("cancelEditExpenseBtn").classList.add("hidden");
  clearFormErrors("expenseForm");
  renderExpensePage();
}

function handleExpenseSubmit(e) {
  e.preventDefault();
  const trip = getTripById(activeTripId);
  if (!trip) {
    showToast("Please create or select a trip first.", "warn");
    return;
  }

  clearFormErrors("expenseForm");
  const title = document.getElementById("expTitle").value.trim();
  const amount = Number(document.getElementById("expAmount").value);
  const category = document.getElementById("expCategory").value;
  const paidBy = document.getElementById("expPaidBy").value;
  const participants = Array.from(
    document.querySelectorAll("#expParticipantsGrid input:checked")
  ).map((cb) => cb.value);

  let valid = true;
  if (!title) { setFieldError("expTitle", "Please enter an expense title."); valid = false; }
  if (!Number.isFinite(amount) || amount <= 0) { setFieldError("expAmount", "Enter a valid amount greater than 0."); valid = false; }
  if (!participants.length) {
    document.getElementById("err-expParticipants").textContent = "Select at least one participating traveller.";
    valid = false;
  }
  if (!valid) return;

  const editId = document.getElementById("editExpenseId").value;
  if (editId) {
    const ex = trip.expenses.find((x) => x.id === Number(editId));
    if (ex) {
      ex.title = title;
      ex.amount = Math.round(amount * 100) / 100;
      ex.category = category;
      ex.paidBy = paidBy;
      ex.participants = participants;
      showToast("Expense updated & balances recalculated!", "success");
    }
  } else {
    trip.expenses.unshift({
      id: generateId(),
      title,
      category,
      amount: Math.round(amount * 100) / 100,
      paidBy,
      participants,
    });
    showToast(`Added "${title}" (${formatINR(amount)})!`, "success");
  }

  saveState();
  resetExpenseForm();
}

/* --------------------------------------------------------------------------
   12. PAGE G: MY TRIPS
   -------------------------------------------------------------------------- */
function renderMyTrips() {
  const grid = document.getElementById("myTripsGrid");
  const query = (document.getElementById("tripSearch").value || "").trim().toLowerCase();

  const filtered = appState.trips.filter((t) => {
    const dest = getDestinationById(t.destinationId);
    const hay = `${t.name} ${dest.name} ${dest.state} ${t.startCity}`.toLowerCase();
    return !query || hay.includes(query);
  });

  if (!filtered.length) {
    grid.innerHTML = `
      <div class="empty-state">
        <h3>${appState.trips.length ? "No trips match your search" : "No saved trips yet"}</h3>
        <p>${appState.trips.length ? "Try another keyword." : "Click below to plan your first group adventure with TripCraft."}</p>
        <button type="button" class="btn btn-accent" data-goto="plan">+ Plan a Trip</button>
      </div>`;
    return;
  }

  grid.innerHTML = filtered.map((t) => {
    const dest = getDestinationById(t.destinationId);
    const days = getTripDurationDays(t.departureDate, t.returnDate);
    const totalBudget = getBudgetTotal(t.budget);
    const spent = t.expenses.reduce((s, e) => s + Number(e.amount), 0);

    return `
      <article class="trip-card">
        <div class="trip-card-banner">
          <img src="${escapeHtml(dest.image)}" alt="${escapeHtml(dest.name)}"
               onerror="handleImgError(this, '${escapeHtml(dest.name)}')" />
          <div class="trip-card-banner-overlay">
            <span class="badge badge-orange" style="align-self:flex-start;">${escapeHtml(t.travelStyle)}</span>
            <div>
              <h3>${escapeHtml(t.name)}</h3>
              <small>${escapeHtml(t.startCity)} → ${escapeHtml(dest.name)} · ${days} Days</small>
            </div>
          </div>
        </div>
        <div class="trip-card-body">
          <div class="trip-meta-grid">
            <div class="trip-meta-item">
              <small>Dates</small>
              <strong>${formatDateNice(t.departureDate)}</strong>
            </div>
            <div class="trip-meta-item">
              <small>Travellers</small>
              <strong>${t.travellerCount} ${t.travellerCount === 1 ? "Person" : "People"}</strong>
            </div>
            <div class="trip-meta-item">
              <small>Est. Budget</small>
              <strong>${formatINR(totalBudget)}</strong>
            </div>
            <div class="trip-meta-item">
              <small>Expenses Logged</small>
              <strong>${formatINR(spent)}</strong>
            </div>
          </div>
          <div class="trip-card-actions">
            <button type="button" class="btn btn-sm btn-navy" data-view-trip="${t.id}">View</button>
            <button type="button" class="btn btn-sm btn-outline" data-edit-trip="${t.id}">Edit</button>
            <button type="button" class="btn btn-sm btn-danger-soft" data-del-trip="${t.id}">Delete</button>
          </div>
        </div>
      </article>
    `;
  }).join("");
}

function openTripOverviewModal(tripId) {
  const trip = getTripById(tripId);
  if (!trip) return;
  const dest = getDestinationById(trip.destinationId);
  const days = getTripDurationDays(trip.departureDate, trip.returnDate);
  const totalBudget = getBudgetTotal(trip.budget);
  const spent = trip.expenses.reduce((s, e) => s + Number(e.amount), 0);

  openModal(`
    <div class="modal-hero">
      <img src="${escapeHtml(dest.image)}" alt="${escapeHtml(dest.name)}"
           onerror="handleImgError(this, '${escapeHtml(dest.name)}')" />
      <div class="modal-hero-overlay">
        <span class="badge badge-orange">${escapeHtml(trip.travelStyle)} · ${escapeHtml(trip.transportMode)}</span>
        <h2 id="modalTitle">${escapeHtml(trip.name)}</h2>
      </div>
    </div>
    <div class="modal-content">
      <div class="modal-breakdown">
        <div class="modal-stat"><span>Route</span><strong>${escapeHtml(trip.startCity)} → ${escapeHtml(dest.name)}</strong></div>
        <div class="modal-stat"><span>Duration</span><strong>${days} Days</strong></div>
        <div class="modal-stat"><span>Departure</span><strong>${formatDateNice(trip.departureDate)}</strong></div>
        <div class="modal-stat"><span>Return</span><strong>${formatDateNice(trip.returnDate)}</strong></div>
        <div class="modal-stat"><span>Est. Budget</span><strong>${formatINR(totalBudget)}</strong></div>
        <div class="modal-stat"><span>Spent So Far</span><strong>${formatINR(spent)}</strong></div>
      </div>
      <p class="small"><strong>Group Members (${trip.members.length}):</strong> ${trip.members.map(escapeHtml).join(", ")}</p>
      <p class="small muted" style="margin-top:6px;">Itinerary activities: ${trip.itinerary.length} · Expenses logged: ${trip.expenses.length}</p>

      <div class="form-actions mt-lg">
        <button type="button" class="btn btn-navy btn-sm" id="modalOpenItinerary">Open Itinerary</button>
        <button type="button" class="btn btn-secondary btn-sm" id="modalOpenBudget">Open Budget</button>
        <button type="button" class="btn btn-accent btn-sm" id="modalOpenExpenses">Split Expenses</button>
      </div>
    </div>
  `);

  document.getElementById("modalOpenItinerary").addEventListener("click", () => {
    activeTripId = trip.id; closeModal(); navigateTo("itinerary");
  });
  document.getElementById("modalOpenBudget").addEventListener("click", () => {
    activeTripId = trip.id; closeModal(); navigateTo("budget");
  });
  document.getElementById("modalOpenExpenses").addEventListener("click", () => {
    activeTripId = trip.id; closeModal(); navigateTo("expenses");
  });
}

function openDeleteTripModal(tripId) {
  const trip = getTripById(tripId);
  if (!trip) return;
  openModal(`
    <div class="modal-content">
      <h2 id="modalTitle">Delete Trip?</h2>
      <p class="mt-md">Are you sure you want to delete <strong>${escapeHtml(trip.name)}</strong> along with its itinerary and expense records? This cannot be undone.</p>
      <div class="form-actions mt-lg">
        <button type="button" class="btn btn-danger-soft" id="confirmDeleteTripBtn">Yes, Delete Trip</button>
        <button type="button" class="btn btn-outline" onclick="closeModal()">Cancel</button>
      </div>
    </div>
  `);

  document.getElementById("confirmDeleteTripBtn").addEventListener("click", () => {
    appState.trips = appState.trips.filter((t) => t.id !== tripId);
    if (activeTripId === tripId) activeTripId = appState.trips[0]?.id ?? null;
    saveState();
    closeModal();
    renderMyTrips();
    renderHomeStats();
    syncTripDropdowns();
    showToast(`Deleted "${trip.name}".`, "warn");
  });
}

/* --------------------------------------------------------------------------
   13. PAGE I: CONTACT US
   -------------------------------------------------------------------------- */
function renderContactInfo() {
  const msgs = appState.contactMessages || [];
  document.getElementById("contactCountLabel").textContent =
    `${msgs.length} ${msgs.length === 1 ? "message" : "messages"} submitted in this browser`;

  const box = document.getElementById("recentMessagesBox");
  if (!msgs.length) {
    box.innerHTML = "";
    return;
  }
  box.innerHTML = `<h4 style="margin-top:12px;">Recent Saved Messages</h4>` +
    msgs.slice(0, 3).map((m) => `
      <div class="mini-msg-item">
        <strong>${escapeHtml(m.name)}</strong> <span class="muted">(${escapeHtml(m.email)})</span>
        <p>${escapeHtml(m.message)}</p>
      </div>
    `).join("");
}

function handleContactSubmit(e) {
  e.preventDefault();
  clearFormErrors("contactForm");
  document.getElementById("contactSuccess").classList.add("hidden");

  const name = document.getElementById("contactName").value.trim();
  const email = document.getElementById("contactEmail").value.trim();
  const message = document.getElementById("contactMessage").value.trim();

  let valid = true;
  if (name.length < 2) { setFieldError("contactName", "Please enter your name."); valid = false; }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setFieldError("contactEmail", "Please enter a valid email address."); valid = false; }
  if (message.length < 10) { setFieldError("contactMessage", "Message should be at least 10 characters."); valid = false; }
  if (!valid) return;

  appState.contactMessages.unshift({
    id: generateId(),
    name,
    email,
    message,
    createdAt: new Date().toISOString(),
  });
  saveState();

  document.getElementById("contactForm").reset();
  document.getElementById("contactSuccess").classList.remove("hidden");
  renderContactInfo();
  showToast("Message saved! Thanks for contacting TripCraft.", "success");
}

/* --------------------------------------------------------------------------
   14. EVENT LISTENERS & APP INITIALIZATION
   -------------------------------------------------------------------------- */
function bindEvents() {
  // Navigation bar + data-goto buttons anywhere in the document
  document.addEventListener("click", (e) => {
    const gotoEl = e.target.closest("[data-page], [data-goto]");
    if (gotoEl) {
      e.preventDefault();
      navigateTo(gotoEl.dataset.page || gotoEl.dataset.goto);
      return;
    }

    // Destination View Details button
    const viewDestBtn = e.target.closest("[data-view-dest]");
    if (viewDestBtn) {
      openDestinationModal(Number(viewDestBtn.dataset.viewDest));
      return;
    }

    // Itinerary Edit / Delete
    const editActBtn = e.target.closest("[data-edit-act]");
    if (editActBtn) {
      const trip = getTripById(activeTripId);
      const item = trip?.itinerary.find((a) => a.id === Number(editActBtn.dataset.editAct));
      if (item) {
        document.getElementById("editActivityId").value = String(item.id);
        document.getElementById("actDay").value = item.day;
        document.getElementById("actTime").value = item.time;
        document.getElementById("actTitle").value = item.title;
        document.getElementById("actLocation").value = item.location;
        document.getElementById("actNotes").value = item.notes || "";
        document.getElementById("itineraryFormTitle").textContent = "Edit Activity";
        document.getElementById("saveActivityBtn").textContent = "Update Activity";
        document.getElementById("cancelEditActivityBtn").classList.remove("hidden");
        window.scrollTo({ top: 180, behavior: "smooth" });
      }
      return;
    }

    const delActBtn = e.target.closest("[data-del-act]");
    if (delActBtn) {
      const trip = getTripById(activeTripId);
      if (trip) {
        trip.itinerary = trip.itinerary.filter((a) => a.id !== Number(delActBtn.dataset.delAct));
        saveState();
        renderItineraryPage();
        showToast("Activity deleted.", "warn");
      }
      return;
    }

    // Expense Edit / Delete
    const editExpBtn = e.target.closest("[data-edit-exp]");
    if (editExpBtn) {
      const trip = getTripById(activeTripId);
      const ex = trip?.expenses.find((x) => x.id === Number(editExpBtn.dataset.editExp));
      if (ex) {
        document.getElementById("editExpenseId").value = String(ex.id);
        document.getElementById("expTitle").value = ex.title;
        document.getElementById("expAmount").value = ex.amount;
        document.getElementById("expCategory").value = ex.category;
        document.getElementById("expPaidBy").value = ex.paidBy;
        const memberSet = Array.from(new Set([...trip.members, ...ex.participants, ex.paidBy]));
        renderExpenseParticipants(memberSet, ex.participants);
        updateExpenseSharePreview();
        document.getElementById("expenseFormTitle").textContent = "Edit Expense";
        document.getElementById("saveExpenseBtn").textContent = "Update Expense";
        document.getElementById("cancelEditExpenseBtn").classList.remove("hidden");
        window.scrollTo({ top: 180, behavior: "smooth" });
      }
      return;
    }

    const delExpBtn = e.target.closest("[data-del-exp]");
    if (delExpBtn) {
      const trip = getTripById(activeTripId);
      if (trip) {
        trip.expenses = trip.expenses.filter((x) => x.id !== Number(delExpBtn.dataset.delExp));
        saveState();
        renderExpensePage();
        showToast("Expense removed and balances updated.", "warn");
      }
      return;
    }

    // My Trips actions
    const viewTripBtn = e.target.closest("[data-view-trip]");
    if (viewTripBtn) { openTripOverviewModal(Number(viewTripBtn.dataset.viewTrip)); return; }

    const editTripBtn = e.target.closest("[data-edit-trip]");
    if (editTripBtn) { loadTripIntoEditForm(Number(editTripBtn.dataset.editTrip)); return; }

    const delTripBtn = e.target.closest("[data-del-trip]");
    if (delTripBtn) { openDeleteTripModal(Number(delTripBtn.dataset.delTrip)); return; }
  });

  // Mobile hamburger toggle
  const navToggle = document.getElementById("navToggle");
  navToggle.addEventListener("click", () => {
    const isOpen = document.getElementById("navLinks").classList.toggle("open");
    navToggle.setAttribute("aria-expanded", String(isOpen));
  });

  // Modal close handlers
  document.getElementById("modalCloseBtn").addEventListener("click", closeModal);
  document.getElementById("modalBackdrop").addEventListener("click", (e) => {
    if (e.target.id === "modalBackdrop") closeModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeModal();
  });

  // Destinations search & filter chips
  document.getElementById("destinationSearch").addEventListener("input", renderDestinations);
  document.querySelectorAll("#destinationFilters .chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      selectedDestCategory = chip.dataset.category;
      document.querySelectorAll("#destinationFilters .chip").forEach((c) => c.classList.remove("active"));
      chip.classList.add("active");
      renderDestinations();
    });
  });

  // Plan a Trip form events
  document.getElementById("tripForm").addEventListener("submit", handleTripSubmit);
  document.getElementById("cancelEditTripBtn").addEventListener("click", resetTripForm);
  document.getElementById("resetTripFormBtn").addEventListener("click", () => setTimeout(resetTripForm, 0));
  ["tripDestination", "tripDeparture", "tripReturn", "tripTravellerCount", "tripTransport"].forEach((id) => {
    document.getElementById(id).addEventListener("input", updatePlanPreview);
    document.getElementById(id).addEventListener("change", updatePlanPreview);
  });
  document.querySelectorAll("input[name='travelStyle']").forEach((r) => r.addEventListener("change", updatePlanPreview));

  // Add custom traveller friend
  document.getElementById("addTravellerBtn").addEventListener("click", () => {
    const input = document.getElementById("newTravellerName");
    const name = input.value.trim();
    if (!name) return;
    if (appState.travellers.some((t) => t.toLowerCase() === name.toLowerCase())) {
      showToast(`"${name}" is already in the list.`, "warn");
      return;
    }
    const currentlyChecked = Array.from(document.querySelectorAll("#tripTravellerPicker input:checked")).map((c) => c.value);
    appState.travellers.push(name);
    currentlyChecked.push(name);
    saveState();
    renderTravellerPicker(currentlyChecked);
    document.getElementById("tripTravellerCount").value = currentlyChecked.length;
    input.value = "";
    updatePlanPreview();
    renderHomeStats();
    showToast(`Added ${name} to travellers!`, "success");
  });

  // Trip selectors across Itinerary, Budget, Expenses stay synced
  document.getElementById("itineraryTripSelect").addEventListener("change", (e) => {
    activeTripId = Number(e.target.value);
    resetActivityForm();
    renderItineraryPage();
  });
  document.getElementById("budgetTripSelect").addEventListener("change", (e) => {
    activeTripId = Number(e.target.value);
    renderBudgetPage();
  });
  document.getElementById("expenseTripSelect").addEventListener("change", (e) => {
    activeTripId = Number(e.target.value);
    resetExpenseForm();
  });

  // Itinerary form
  document.getElementById("itineraryForm").addEventListener("submit", handleActivitySubmit);
  document.getElementById("cancelEditActivityBtn").addEventListener("click", resetActivityForm);

  // Budget form & estimators
  document.querySelectorAll(".budget-input").forEach((inp) => inp.addEventListener("input", refreshBudgetVisuals));
  document.getElementById("applyTransportCalcBtn").addEventListener("click", () => {
    const trip = getTripById(activeTripId);
    if (!trip) return;
    const mode = document.getElementById("calcTransportMode").value;
    const km = Math.max(50, Number(document.getElementById("calcDistanceKm").value) || 500);
    const estFare = estimateTransportFare(mode, km, trip.travellerCount, true);
    document.getElementById("budTransport").value = estFare;
    trip.transportMode = mode;
    refreshBudgetVisuals();
    showToast(`Updated transport using ${mode} round-trip estimate: ${formatINR(estFare)}`, "info");
  });

  document.getElementById("autoFillBudgetBtn").addEventListener("click", () => {
    const trip = getTripById(activeTripId);
    if (!trip) return;
    const days = getTripDurationDays(trip.departureDate, trip.returnDate);
    const est = calculateEstimatedBudget(trip.destinationId, days, trip.travellerCount, trip.travelStyle, trip.transportMode);
    document.getElementById("budTransport").value = est.transport;
    document.getElementById("budAccommodation").value = est.accommodation;
    document.getElementById("budFood").value = est.food;
    document.getElementById("budActivities").value = est.activities;
    document.getElementById("budOther").value = est.other;
    refreshBudgetVisuals();
    showToast("Auto-filled estimated budget values!", "success");
  });

  document.getElementById("budgetForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const trip = getTripById(activeTripId);
    if (!trip) { showToast("Create a trip first.", "warn"); return; }
    trip.budget = {
      transport: Math.max(0, Number(document.getElementById("budTransport").value) || 0),
      accommodation: Math.max(0, Number(document.getElementById("budAccommodation").value) || 0),
      food: Math.max(0, Number(document.getElementById("budFood").value) || 0),
      activities: Math.max(0, Number(document.getElementById("budActivities").value) || 0),
      other: Math.max(0, Number(document.getElementById("budOther").value) || 0),
    };
    saveState();
    refreshBudgetVisuals();
    showToast(`Saved budget for "${trip.name}"!`, "success");
  });

  // Expense form & participant helpers
  document.getElementById("expenseForm").addEventListener("submit", handleExpenseSubmit);
  document.getElementById("cancelEditExpenseBtn").addEventListener("click", resetExpenseForm);
  document.getElementById("expAmount").addEventListener("input", updateExpenseSharePreview);
  document.getElementById("selectAllParticipants").addEventListener("click", () => {
    document.querySelectorAll("#expParticipantsGrid input").forEach((cb) => {
      cb.checked = true;
      cb.closest(".check-pill").classList.add("checked");
    });
    updateExpenseSharePreview();
  });
  document.getElementById("clearAllParticipants").addEventListener("click", () => {
    document.querySelectorAll("#expParticipantsGrid input").forEach((cb) => {
      cb.checked = false;
      cb.closest(".check-pill").classList.remove("checked");
    });
    updateExpenseSharePreview();
  });

  // My Trips search
  document.getElementById("tripSearch").addEventListener("input", renderMyTrips);

  // Contact form
  document.getElementById("contactForm").addEventListener("submit", handleContactSubmit);
}

// Run when DOM is ready
document.addEventListener("DOMContentLoaded", () => {
  populateDestinationSelect();
  setDefaultTripDates();
  renderTravellerPicker();
  renderHomeStats();
  renderDestinations();
  updatePlanPreview();
  syncTripDropdowns();
  renderMyTrips();
  renderContactInfo();
  bindEvents();
  checkBackendHealth();
});
