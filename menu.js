// Slide-out menu (hamburger).
(function () {
  var drawer = document.getElementById("drawer");
  var backdrop = document.getElementById("drawer-backdrop");
  var btn = document.getElementById("menu-btn");
  function setOpen(on) {
    drawer.classList.toggle("open", on);
    drawer.setAttribute("aria-hidden", on ? "false" : "true");
    btn.setAttribute("aria-expanded", on ? "true" : "false");
    backdrop.hidden = !on;
    document.body.classList.toggle("drawer-on", on);
    if (on) document.getElementById("drawer-close").focus();
  }
  btn.addEventListener("click", function () { setOpen(true); });
  backdrop.addEventListener("click", function () { setOpen(false); });
  document.getElementById("drawer-close").addEventListener("click", function () { setOpen(false); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") setOpen(false); });
  drawer.querySelectorAll("a[href^='#']").forEach(function (a) {
    a.addEventListener("click", function () {
      var i = a.getAttribute("data-service");
      var sel = document.querySelector("#quote-form select[name=service]");
      if (i !== null && sel) sel.selectedIndex = +i;
      setOpen(false);
    });
  });
  document.getElementById("drawer-lang").addEventListener("click", function () {
    document.getElementById("lang-toggle").click();
  });
})();
