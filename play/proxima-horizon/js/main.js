/* PROXIMA HORIZON - main.js : boot */
(function () {
  "use strict";
  function start() {
    window.UI.boot();
    if (location.search.indexOf("smoke") >= 0 && window.UI.smokeTest) window.UI.smokeTest();
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }
})();
