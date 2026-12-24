// Sends the quote form to the Services Fiz CRM without leaving the page.
(function () {
  var ENDPOINT = "https://therapeutic-pool-flow-pro.base44.app/functions/submitWebsiteRequest";
  var form = document.getElementById("quote-form");
  var status = document.getElementById("form-status");
  var btn = form.querySelector("button[type=submit]");
  var T = {
    fr: { sending: "Envoi en cours…", ok: "Merci! Votre demande est bien envoyée. Quelqu'un vous contactera d'ici 24 heures, mais nous répondons habituellement en moins d'une heure.", missing: "Veuillez indiquer votre nom et un téléphone ou un courriel.", needPhone: "Ajoutez votre numéro de téléphone pour qu'on puisse vous appeler ou texter.", needEmail: "Ajoutez votre courriel pour qu'on puisse vous écrire.", err: "Oups, l'envoi n'a pas fonctionné. Appelez-nous au 581-710-5494 ou écrivez à info@servicesfiz.com." },
    en: { sending: "Sending…", ok: "Thanks! Your request was sent. Someone will contact you within 24 hours, but we usually reply in under an hour.", missing: "Please enter your name and a phone number or email.", needPhone: "Please add your phone number so we can call or text you.", needEmail: "Please add your email so we can write to you.", err: "Sorry, sending failed. Call us at 581-710-5494 or email info@servicesfiz.com." }
  };
  function t(k) { return T[document.documentElement.lang === "en" ? "en" : "fr"][k]; }
  function show(msg, cls) { status.textContent = msg; status.className = "form-status " + (cls || ""); }

  var pre = new URLSearchParams(location.search).get("service");
  if (pre !== null && form.elements.service.options[+pre]) form.elements.service.selectedIndex = +pre;

  // Texting consent is shown as soon as "Texto" is chosen.
  var smsNote = document.getElementById("sms-note");
  function toggleSmsNote() { smsNote.hidden = form.elements.pref.value !== "sms"; }
  form.addEventListener("change", toggleSmsNote);
  toggleSmsNote();

  // Show the error and move to the field that needs fixing.
  function fail(key, field) {
    show(t(key), "err");
    field.setAttribute("aria-invalid", "true");
    field.setAttribute("aria-describedby", "form-status");
    field.focus();
  }
  form.addEventListener("input", function (e) { e.target.removeAttribute("aria-invalid"); });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var f = form.elements;
    if (!f.name.value.trim() || (!f.phone.value.trim() && !f.email.value.trim())) return fail("missing", f.name.value.trim() ? f.phone : f.name);
    if (ENDPOINT.indexOf("http") !== 0) {
      location.href = "mailto:info@servicesfiz.com?subject=" + encodeURIComponent("Soumission - " + f.name.value) +
        "&body=" + encodeURIComponent([f.name.value, f.phone.value, f.email.value, f.pref.value, f.service.value, f.message.value].join("\n"));
      return;
    }
    if (f.pref.value === "email" && !f.email.value.trim()) return fail("needEmail", f.email);
    if (f.pref.value !== "email" && !f.phone.value.trim()) return fail("needPhone", f.phone);
    btn.disabled = true;
    show(t("sending"));
    fetch(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: f.name.value, phone: f.phone.value, email: f.email.value,
        contact_preference: f.pref.value, service: f.service.value,
        message: f.message.value, website: f.website.value,
        language: document.documentElement.lang
      })
    }).then(function (r) { return r.json().then(function (d) { if (!r.ok || !d.ok) throw new Error(d.error || r.status); }); })
      .then(function () { form.reset(); toggleSmsNote(); form.classList.add("sent"); show(t("ok"), "ok"); })
      .catch(function () { show(t("err"), "err"); })
      .then(function () { btn.disabled = false; });
  });
})();
