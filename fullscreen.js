// Controle próprio dos players que não usam o botão do feed.
(() => {
  const selector = '.media > video[controls], .detalhe-conteudo .media > iframe, .feed-media > :is(video, iframe), .postar-previa > :is(video, iframe)';
  const labels = {
    pt: ['Tela cheia', 'Sair da tela cheia'],
    en: ['Fullscreen', 'Exit fullscreen'],
    es: ['Pantalla completa', 'Salir de pantalla completa']
  };
  let expanded;
  function close() {
    if (!expanded) return;
    const { box, button } = expanded;
    expanded = null;
    box.classList.remove('player-expanded');
    document.documentElement.classList.remove('player-expanded-page');
    button.setAttribute('aria-label', button.dataset.open);
    if (document.fullscreenElement === box) document.exitFullscreen().catch(() => {});
  }
  document.addEventListener('fullscreenchange', () => {
    if (document.fullscreenElement === expanded?.box) expanded.native = true;
    else if (expanded?.native) close();
  });
  window.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || !expanded) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    close();
  }, true);
  document.addEventListener('close', event => {
    if (expanded && event.target.contains(expanded.box)) close();
  }, true);

  function attach(player) {
    const box = player.parentElement;
    if (box.querySelector(':scope > .player-fullscreen')) return;
    if (player.tagName === 'IFRAME') {
      player.allowFullscreen = true;
      if (!/(^|;)\s*fullscreen\b/.test(player.allow)) player.allow = [player.allow, 'fullscreen'].filter(Boolean).join('; ');
    }
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'player-fullscreen';
    const [open, exit] = labels[document.documentElement.lang.slice(0, 2)] || labels.en;
    button.dataset.open = open;
    button.setAttribute('aria-label', open);
    button.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5"/></svg>';
    box.classList.add('player-fullscreen-box');
    button.addEventListener('click', event => {
      event.stopPropagation();
      if (expanded?.box === box) { close(); return; }
      close();
      if (player.webkitSupportsFullscreen && player.webkitEnterFullscreen && !box.requestFullscreen) {
        try { player.webkitEnterFullscreen(); return; } catch { /* Usa o quadro expandido. */ }
      }
      expanded = { box, button, player };
      box.classList.add('player-expanded');
      document.documentElement.classList.add('player-expanded-page');
      button.setAttribute('aria-label', exit);
      if (box.requestFullscreen) box.requestFullscreen().catch(() => {});
    });
    box.append(button);
  }

  document.querySelectorAll(selector).forEach(attach);
  new MutationObserver(records => {
    if (expanded && (!expanded.player.isConnected || !expanded.button.isConnected)) close();
    for (const record of records) for (const node of record.addedNodes) {
      if (node.nodeType !== 1) continue;
      if (node.matches(selector)) attach(node);
      node.querySelectorAll(selector).forEach(attach);
    }
  }).observe(document.body, { childList: true, subtree: true });
})();
