/* Rastreio discreto de abertura e permanencia para previas (via ntfy.sh) */
(function () {
  var cfg = window.__RASTREIO__ || {};
  var slug = cfg.slug || document.documentElement.getAttribute("data-slug") || location.pathname.replace(/^\/|\/$/g, "") || "previa";
  var topic = cfg.topic || "rafael-previas-6120c22ee01737d7";
  var params = new URLSearchParams(location.search);
  var code = (params.get("c") || "sem-codigo").trim() || "sem-codigo";
  if (code.toLowerCase() === "teste") return;

  var base = "https://ntfy.sh/" + encodeURIComponent(topic) + "/publish?message=";
  var isMobile = /Mobi|Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || window.innerWidth < 768;
  var device = isMobile ? "mobile" : "desktop";
  var ref = document.referrer ? document.referrer.replace(/^https?:\/\//, "").slice(0, 80) : "direto";
  var startTs = Date.now();
  var maxScroll = 0;
  var exitSent = false;

  function ping(msg) {
    var url = base + encodeURIComponent(msg);
    try {
      fetch(url, { method: "GET", mode: "no-cors", referrerPolicy: "no-referrer", keepalive: true }).catch(function () {});
    } catch (e) {
      var img = new Image(); img.referrerPolicy = 'no-referrer'; img.src = url;
    }
  }

  function updateScroll() {
    var doc = document.documentElement;
    var scrollable = Math.max(1, doc.scrollHeight - window.innerHeight);
    var pct = Math.min(100, Math.max(0, Math.round((window.scrollY / scrollable) * 100)));
    if (pct > maxScroll) maxScroll = pct;
  }

  window.addEventListener("scroll", updateScroll, { passive: true });
  updateScroll();

  ping("ABRIU " + slug + " c=" + code + " | " + device + " | " + ref);

  function sendExit() {
    if (exitSent) return;
    exitSent = true;
    updateScroll();
    var secs = Math.max(1, Math.round((Date.now() - startTs) / 1000));
    ping("SAIU " + slug + " c=" + code + " | " + secs + "s | scroll " + maxScroll + "%");
  }

  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState === "hidden") sendExit();
  });
  window.addEventListener("pagehide", sendExit);
})();
