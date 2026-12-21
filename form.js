// Sends the quote form to the Services Fiz CRM without leaving the page.
(function () {
  var ENDPOINT = "https://therapeutic-pool-flow-pro.base44.app/functions/submitWebsiteRequest";
  var form = document.getElementById("quote-form");
  var status = document.getElementById("form-status");
  var btn = form.querySelector("button[type=submit]");
  var T = {
    fr: { sending: "Envoi en cours…", ok: "Merci! Votre demande est envoyée. Nous vous répondons rapidement.", missing: "Veuillez indiquer votre nom et un téléphone ou courriel.", err: "Oups, l'envoi n'a pas fonctionné. Appelez-nous au 581-710-5494 ou écrivez à info@servicesfiz.com." },
    en: { sending: "Sending…", ok: "Thanks! Your request was sent. We'll get back to you quickly.", missing: "Please enter your name and a phone number or email.", err: "Sorry, sending failed. Call us at 581-710-5494 or email info@servicesfiz.com." }
  };
  function t(k) { return T[document.documentElement.lang === "en" ? "en" : "fr"][k]; }
  function show(msg, cls) { status.textContent = msg; status.className = "form-status " + (cls || ""); }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var f = form.elements;
    if (!f.name.value.trim() || !f.contact.value.trim()) return show(t("missing"), "err");
    if (ENDPOINT.indexOf("http") !== 0) {
      location.href = "mailto:info@servicesfiz.com?subject=" + encodeURIComponent("Soumission - " + f.name.value) +
        "&body=" + encodeURIComponent([f.name.value, f.contact.value, f.service.value, f.message.value].join("\n"));
      return;
    }
    btn.disabled = true;
    show(t("sending"));
    fetch(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: f.name.value, contact: f.contact.value, service: f.service.value,
        message: f.message.value, website: f.website.value,
        language: document.documentElement.lang
      })
    }).then(function (r) { return r.json().then(function (d) { if (!r.ok || !d.ok) throw new Error(d.error || r.status); }); })
      .then(function () { form.reset(); form.classList.add("sent"); show(t("ok"), "ok"); })
      .catch(function () { show(t("err"), "err"); })
      .then(function () { btn.disabled = false; });
  });
})();
