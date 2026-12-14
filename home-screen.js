// Home Screen web app (scripts/home-screen/). When the site runs from a Home
// Screen icon, register the offline copy (sw.js, next to this file) and check
// for a newer one. In an ordinary browser tab, nothing is registered or stored.
// The site does not advertise an app, so the browser's own install banner is
// suppressed; the browser menu still offers "Add to Home Screen".
(function () {
  addEventListener("beforeinstallprompt", function (event) { event.preventDefault(); });
  if (!("serviceWorker" in navigator)) return;
  var standalone = navigator.standalone === true || matchMedia("(display-mode: standalone)").matches;
  if (!standalone) return;
  var worker = new URL("sw.js", document.currentScript.src).href;
  function register() {
    navigator.serviceWorker.register(worker)
      .then(function (registration) { return registration.update(); })
      .catch(function () {});
  }
  if (document.readyState === "complete") register();
  else addEventListener("load", register);
})();
