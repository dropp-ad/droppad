(function () {
  "use strict";
  var SUPABASE_URL = "https://lwbqnvmagcplfheabcqp.supabase.co";
  var SUPABASE_KEY = "sb_publishable__1jrNtYNIVBoCi-AoZrkBQ_fiWexkIf";

  function campanhaDaVisita() {
    var path = location.pathname.match(/^\/(?:en\/|es\/)?c\/([a-z0-9-]+)\/?$/);
    var hash = new URLSearchParams(location.hash.slice(1));
    return path ? path[1] : new URLSearchParams(location.search).get("c") || hash.get("c") || "";
  }

  /* ---------- Contador de acessos (tabela "visits"; só o painel.html lê) ---------- */
  function registrarVisita() {
    if (/[?&]code=/.test(location.search)) return;
    try {
      if (localStorage.getItem("ddrop-ignorar-visitas") === "1") return;
    } catch (e) { /* sem armazenamento local */ }
    try {
      if (sessionStorage.getItem("ddrop-visita")) return; // uma por sessão do navegador
      sessionStorage.setItem("ddrop-visita", "1");
    } catch (e) { /* sem storage: conta mesmo assim */ }
    var vid = "";
    try {
      vid = localStorage.getItem("ddrop-vid") || "";
      if (!/^[a-z0-9]{16}$/.test(vid)) {
        vid = Array.from(crypto.getRandomValues(new Uint8Array(16)), function (b) { return "abcdefghijklmnopqrstuvwxyz0123456789"[b % 36]; }).join("");
        localStorage.setItem("ddrop-vid", vid);
      }
    } catch (e) { vid = "s" + Math.random().toString(36).slice(2, 17); }
    var ref = "";
    try { var r = document.referrer && new URL(document.referrer); if (r && r.host !== location.host) ref = r.host.replace(/^www\./, ""); } catch (e) { /* nada */ }
    var corpo = {
      visitor: vid, path: location.pathname.slice(0, 300), ref: ref.slice(0, 300) || null,
      campaign: campanhaDaVisita().slice(0, 300) || null,
      device: matchMedia("(max-width: 760px)").matches ? "mobile" : "desktop"
    };
    // país, cidade e rede (empresa ou provedor) de quem entra; o IP em si não é guardado
    geoVisita().then(function (g) {
      try {
        if (localStorage.getItem("ddrop-ignorar-visitas") === "1") return;
      } catch (e) { /* sem armazenamento local */ }
      corpo.country = g.cc || null; corpo.country_name = g.pais || null;
      corpo.city = g.cidade || null; corpo.region = g.estado || null; corpo.org = g.org || null;
      return fetch(SUPABASE_URL + "/rest/v1/visits", {
        method: "POST", keepalive: true,
        headers: { apikey: SUPABASE_KEY, "Content-Type": "application/json", Prefer: "return=minimal" },
        body: JSON.stringify(corpo)
      }).then(function (response) {
        if (!response.ok) throw new Error("Falha ao registrar visita");
      });
    }).catch(function () {
      try { sessionStorage.removeItem("ddrop-visita"); } catch (e) { /* sem armazenamento */ }
    });
  }
  function geoVisita() {
    var ctl = window.AbortController ? new AbortController() : null;
    var to = setTimeout(function () { if (ctl) ctl.abort(); }, 3000);
    return fetch("https://get.geojs.io/v1/ip/geo.json", ctl ? { signal: ctl.signal } : {})
      .then(function (r) { return r.json(); })
      .then(function (j) {
        clearTimeout(to);
        var cc = String(j && j.country_code || "").toUpperCase();
        return {
          cc: /^[A-Z]{2}$/.test(cc) ? cc : "", pais: String(j?.country || "").slice(0, 80),
          cidade: String(j?.city || "").slice(0, 120), estado: String(j?.region || "").slice(0, 120),
          org: String(j?.organization_name || j?.organization || "").replace(/^AS\d+\s*/i, "").slice(0, 200)
        };
      })
      .catch(function () { clearTimeout(to); return {}; });
  }
  registrarVisita();
})();
