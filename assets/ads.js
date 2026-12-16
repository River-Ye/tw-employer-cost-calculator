(function () {
  var cfg = window.SITE_CONFIG || {};
  var clientId = (cfg.adsenseClientId || "").trim();
  if (!/^ca-pub-\d+$/.test(clientId)) return; // 未設定發布商 ID 時不載入廣告

  var script = document.createElement("script");
  script.async = true;
  script.src = "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=" + encodeURIComponent(clientId);
  script.crossOrigin = "anonymous";
  document.head.appendChild(script);

  document.querySelectorAll(".ad-slot").forEach(function (slot) {
    var slotId = slot.getAttribute("data-ad-slot") || "";
    if (!slotId) { slot.remove(); return; }
    slot.innerHTML =
      '<div class="ad-label">廣告</div>' +
      '<ins class="adsbygoogle" style="display:block" data-ad-client="' + clientId +
      '" data-ad-slot="' + slotId + '" data-ad-format="auto" data-full-width-responsive="true"></ins>';
    (window.adsbygoogle = window.adsbygoogle || []).push({});
  });
})();
