(function () {
  var KEY = "payroll-theme";
  var LABELS = { auto: "主題：自動", light: "主題：淺色", dark: "主題：深色" };
  var ORDER = ["auto", "light", "dark"];

  function stored() {
    try {
      var value = localStorage.getItem(KEY);
      return ORDER.indexOf(value) >= 0 ? value : "auto";
    } catch (e) {
      return "auto";
    }
  }

  function systemTheme() {
    try {
      if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) return "dark";
      if (window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches) return "light";
    } catch (e) {}
    return "light";
  }

  function apply(mode) {
    document.documentElement.dataset.theme = mode === "auto" ? systemTheme() : mode;
    document.documentElement.dataset.themeMode = mode;
  }

  var mode = stored();
  apply(mode);

  if (window.matchMedia) {
    var media = window.matchMedia("(prefers-color-scheme: dark)");
    var onChange = function () { if (stored() === "auto") apply("auto"); };
    if (media.addEventListener) media.addEventListener("change", onChange);
    else if (media.addListener) media.addListener(onChange);
  }

  function init() {
    var button = document.createElement("button");
    button.type = "button";
    button.className = "theme-toggle";
    button.textContent = LABELS[mode];
    button.setAttribute("aria-label", "切換深淺色模式，目前" + LABELS[mode]);
    button.addEventListener("click", function () {
      mode = ORDER[(ORDER.indexOf(mode) + 1) % ORDER.length];
      try { localStorage.setItem(KEY, mode); } catch (e) {}
      apply(mode);
      button.textContent = LABELS[mode];
      button.setAttribute("aria-label", "切換深淺色模式，目前" + LABELS[mode]);
    });
    document.body.appendChild(button);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
