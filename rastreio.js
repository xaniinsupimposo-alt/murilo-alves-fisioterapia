/* Rastreio discreto de abertura e permanencia para previas */
(function () {
  var cfg = window.__RASTREIO__ || {};
  var slug = cfg.slug || document.documentElement.getAttribute("data-slug") || location.pathname.replace(/^\/|\/$/g, "") || "previa";
  var topic = cfg.topic || "rafael-previas-6120c22ee01737d7";
  var params = new URLSearchParams(location.search);
  var code = (params.get("c") || "sem-codigo").trim() || "sem-codigo";
  if (code.toLowerCase() === "teste") return;

  var endpoint = "https://ntfy.sh/" + encodeURIComponent(topic);
  var isMobile = /Mobi|Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || window.innerWidth < 768;
  var device = isMobile ? "mobile" : "desktop";
  var ref = document.referrer ? document.referrer.replace(/^https?:\/\//, "").slice(0, 80) : "direto";
  var startTs = Date.now();
  var maxScroll = 0;
  var exitSent = false;

  function updateScroll() {
    var doc = document.documentElement;
    var scrollable = Math.max(1, doc.scrollHeight - window.innerHeight);
    var pct = Math.min(100, Math.max(0, Math.round((window.scrollY / scrollable) * 100)));
    if (pct > maxScroll) maxScroll = pct;
  }

  window.addEventListener("scroll", updateScroll, { passive: true });
  updateScroll();

  try {
    fetch(endpoint, {
      method: "POST",
      mode: "cors",
      keepalive: true,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
      body: "ABRIU " + slug + " c=" + code + " | " + device + " | " + ref
    }).catch(function () {});
  } catch (e) {}

  function sendExit() {
    if (exitSent) return;
    exitSent = true;
    updateScroll();
    var secs = Math.max(1, Math.round((Date.now() - startTs) / 1000));
    var msg = "SAIU " + slug + " c=" + code + " | " + secs + "s | scroll " + maxScroll + "%";
    try {
      if (navigator.sendBeacon) {
        navigator.sendBeacon(endpoint, new Blob([msg], { type: "text/plain; charset=utf-8" }));
      } else {
        fetch(endpoint, { method: "POST", keepalive: true, body: msg }).catch(function () {});
      }
    } catch (e) {}
  }

  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState === "hidden") sendExit();
  });
  window.addEventListener("pagehide", sendExit);
})();
