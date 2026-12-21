// French is the default text in index.html. English is shown when the
// visitor's device is set to English, or when they press the EN button.
var EN = {
  m_now: "Right now", m_book: "Book your 2027 opening", m_services: "Our services", m_more: "More",
  m_photos: "Before and after photos", m_reviews: "Client reviews", m_hours: "7 a.m. to 8 p.m., 7 days a week in season", m_call: "Call",
  st_area: "Québec City and Lévis", st_book: "Book your opening",
  hero_badge: "2027 season: now booking",
  hero_proof: "100% recommended by our clients",
  p1_t: "Local business", p1: "Serving Québec City and Lévis",
  p2_t: "7 days a week", p2: "Available all summer long",
  p3_t: "Fast quotes", p3: "We get back to you quickly",
  nav_services: "Services", nav_photos: "Photos", nav_quote: "Get a quote",
  hero_title: "Crystal-clear pools and spas, without the hassle.",
  hero_text: "Pool and spa openings, closings and maintenance in Québec City and Lévis. Book now for next season.",
  hero_cta: "Book your spring opening", hero_call: "Call",
  services_title: "Our services",
  services_lead: "Everything your pool or spa needs, from the first swim to the last.",
  s1_title: "Pool opening", s1_text: "Cover removal, equipment start-up, cleaning and water balancing so you're ready to swim.",
  s2_title: "Pool closing", s2_text: "Winterizing lines and equipment, water treatment and cover installation.",
  s3_title: "Weekly maintenance", s3_text: "Vacuuming, skimming, filter care and water testing on a regular schedule.",
  s4_title: "Spa care", s4_text: "Draining, cleaning, filter changes and water treatment for spas and hot tubs.",
  s5_title: "Green pool cleanup", s5_text: "Algae treatment to bring a neglected pool back to clear water.",
  gallery_title: "Our work", gallery_lead: "A few of the pools and spas we take care of.",
  g1: "Spring opening", g2: "Weekly maintenance", g3: "Ready to swim",
  g4: "Balanced water all summer", g5: "On the job", g6: "Bottom cleaning",
  ba_lead: "From green to crystal clear: real results at our clients' homes.",
  g_close: "Pool closed for the winter",
  gc1: "Closing: water level lowered", gc2: "Ladder removed and stored", gc3: "Equipment winterized and covered",
  before: "Before", after: "After",
  nav_reviews: "Reviews", reviews_title: "What our clients say",
  reviews_lead: "100% recommended on Facebook (reviews in French).", reviews_link: "See all reviews",
  contact_title: "Get in touch",
  contact_lead: "Spots for next season fill up fast. Ask for your free quote.",
  c_phone: "Phone:", c_email: "Email:", c_area: "Service area:", c_area_val: "Québec City and Lévis",
  c_hours: "Hours:", c_hours_val: "7 a.m. to 8 p.m., 7 days a week in season (closed in winter)",
  f_name: "Name", f_phone: "Phone", f_email: "Email", f_pref: "How would you like us to contact you?", f_pref_call: "Call", f_pref_sms: "Text (SMS)", f_pref_email: "Email", f_service: "Service needed", f_other: "Other",
  f_message: "Message", f_send: "Send request",
  footer: "Pool and spa services in Québec City and Lévis",
  f_nav: "Navigation", f_contact_h: "Contact us", see_services: "All services →", see_work: "See our work", see_reviews: "Read the reviews",
  home_ba_kicker: "Before / after", home_ba_title: "From green water to crystal clear", home_rev_note: "5 reviews, 100% recommended on Facebook",
  nf_title: "Oops, this page can't be found.", nf_text: "The link may be broken or the page has moved. Here's where to go:", nf_home: "Back to home",
  ask_quote: "Request a quote", cta_title: "Ready for the 2027 season?", cta_text: "Spring spots go fast. Book your opening now."
};
var FR = {};
document.querySelectorAll("[data-i18n]").forEach(function (el) {
  FR[el.dataset.i18n] = el.textContent;
});
var meta = {
  fr: { title: document.title, toggle: "EN", label: "Switch to English" },
  en: { title: document.documentElement.getAttribute("data-title-en") || "Services Fiz | Pool & Spa Services in Québec City and Lévis", toggle: "FR", label: "Passer au français" }
};

function setLang(lang) {
  var dict = lang === "en" ? EN : FR;
  document.querySelectorAll("[data-i18n]").forEach(function (el) {
    var text = dict[el.dataset.i18n];
    if (text) el.textContent = text;
  });
  document.documentElement.lang = lang;
  document.title = meta[lang].title;
  var btn = document.getElementById("lang-toggle");
  btn.textContent = meta[lang].toggle;
  btn.setAttribute("aria-label", meta[lang].label);
  var dl = document.getElementById("drawer-lang");
  if (dl) dl.textContent = lang === "en" ? "Français" : "English";
  currentLang = lang;
  if (typeof updateStatus === "function") updateStatus();
}

// Live open/closed line. Season dates are month-day, inclusive.
var SEASON = { start: [4, 1], end: [10, 31] };
var HOURS = { open: 7, close: 20 };
var MONTHS = {
  fr: ["janvier","février","mars","avril","mai","juin","juillet","août","septembre","octobre","novembre","décembre"],
  en: ["January","February","March","April","May","June","July","August","September","October","November","December"]
};
function quebecNow() {
  var parts = {};
  new Intl.DateTimeFormat("en-CA", { timeZone: "America/Toronto", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", hourCycle: "h23" })
    .formatToParts(new Date()).forEach(function (p) { parts[p.type] = +p.value; });
  return parts;
}
function updateStatus() {
  var n = quebecNow(), md = n.month * 100 + n.day;
  var inSeason = md >= SEASON.start[0] * 100 + SEASON.start[1] && md <= SEASON.end[0] * 100 + SEASON.end[1];
  var fr = currentLang !== "en", text, open = false;
  if (!inSeason) {
    var m = MONTHS[fr ? "fr" : "en"][SEASON.start[0] - 1];
    text = fr ? "Fermé pour l'hiver · Ouverture en " + m : "Closed for the winter · Opening in " + m;
  } else if (n.hour >= HOURS.open && n.hour < HOURS.close) {
    open = true;
    text = fr ? "Ouvert · Ferme à " + HOURS.close + " h" : "Open · Closes at " + (HOURS.close - 12) + " p.m.";
  } else {
    var tomorrow = n.hour >= HOURS.close;
    text = fr ? "Fermé · Ouvre " + (tomorrow ? "demain" : "aujourd'hui") + " à " + HOURS.open + " h"
              : "Closed · Opens " + (tomorrow ? "tomorrow" : "today") + " at " + HOURS.open + " a.m.";
  }
  document.querySelectorAll(".status-now").forEach(function (el) {
    el.classList.toggle("open", open);
    el.querySelector(".status-text").textContent = text;
  });
}
setInterval(updateStatus, 60000);

var saved = null;
try { saved = localStorage.getItem("lang"); } catch (e) {}
var deviceLang = (navigator.language || "fr").toLowerCase();
var currentLang = "fr";
setLang(saved || (deviceLang.indexOf("en") === 0 ? "en" : "fr"));

document.getElementById("lang-toggle").addEventListener("click", function () {
  var next = currentLang === "fr" ? "en" : "fr";
  setLang(next);
  try { localStorage.setItem("lang", next); } catch (e) {}
});

document.getElementById("year").textContent = new Date().getFullYear();
