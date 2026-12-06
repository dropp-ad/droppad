(function () {
  "use strict";
  var endpoint = "https://lwbqnvmagcplfheabcqp.supabase.co/rest/v1/rpc/listar_campanhas_ocultas";
  var apikey = "sb_publishable__1jrNtYNIVBoCi-AoZrkBQ_fiWexkIf";
  var chave = "dropp-moderacao-atualizada";
  var ocultas = new Set();
  var requisicao;

  var ultimaConsulta = 0;
  // forcar: o painel acabou de mudar a moderação neste navegador (evento "storage")
  function atualizar(forcar) {
    if (requisicao) return requisicao;
    if (forcar !== true && Date.now() - ultimaConsulta < 30000) return Promise.resolve();
    ultimaConsulta = Date.now();
    requisicao = fetch(endpoint, {
      headers: {apikey: apikey},
      cache: "no-store",
      signal: AbortSignal.timeout(4000)
    }).then(function (resposta) {
      if (!resposta.ok) throw new Error("Moderação indisponível");
      return resposta.json();
    }).then(function (ids) {
      if (!Array.isArray(ids) || ids.some(function (id) { return typeof id !== "string"; })) return;
      var novas = new Set(ids);
      var mudou = novas.size !== ocultas.size || ids.some(function (id) { return !ocultas.has(id); });
      ocultas = novas;
      if (mudou) window.dispatchEvent(new Event("dropp:moderacao"));
    }).catch(function () {
      // A última lista conhecida continua valendo enquanto o serviço estiver fora.
    }).finally(function () { requisicao = null; });
    return requisicao;
  }

  window.droppModeracao = {
    inicio: atualizar(true),
    oculta: function (id) { return ocultas.has(id); },
    idDaPagina: function (url) {
      var m = new URL(url, location.href).pathname.match(/^\/(?:en\/|es\/)?c\/([^/]+)\/?$/);
      return m ? m[1] : "";
    }
  };
  window.addEventListener("storage", function (evento) { if (evento.key === chave) atualizar(true); });
  window.addEventListener("pageshow", function () { atualizar(); });
  document.addEventListener("visibilitychange", function () { if (!document.hidden) atualizar(); });
  setInterval(function () { if (!document.hidden) atualizar(); }, 60000);
})();
