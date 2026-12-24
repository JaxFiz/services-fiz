// Slide-out menu (hamburger).
(function () {
  var drawer = document.getElementById("drawer");
  var backdrop = document.getElementById("drawer-backdrop");
  var btn = document.getElementById("menu-btn");
  var page = document.querySelectorAll(".skip-link, .site-header, main, .site-footer");
  function setOpen(on) {
    var wasOpen = drawer.classList.contains("open");
    drawer.classList.toggle("open", on);
    drawer.inert = !on;
    btn.setAttribute("aria-expanded", on ? "true" : "false");
    backdrop.hidden = !on;
    document.body.classList.toggle("drawer-on", on);
    // Keep the keyboard inside the open menu, then hand focus back to the menu button.
    page.forEach(function (el) { el.inert = on; });
    if (on) document.getElementById("drawer-close").focus();
    else if (wasOpen) btn.focus({ preventScroll: true });
  }
  btn.addEventListener("click", function () { setOpen(true); });
  backdrop.addEventListener("click", function () { setOpen(false); });
  document.getElementById("drawer-close").addEventListener("click", function () { setOpen(false); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") setOpen(false); });
  // Close on any link tap (same-page anchors like /services/#spa don't reload the page).
  drawer.querySelectorAll("a[href]").forEach(function (a) {
    a.addEventListener("click", function () {
      setOpen(false);
    });
  });
  // Safari/Chrome restore pages from cache on Back: never come back with the menu open.
  window.addEventListener("pageshow", function () { setOpen(false); });
  document.getElementById("drawer-lang").addEventListener("click", function () {
    document.getElementById("lang-toggle").click();
  });
})();
