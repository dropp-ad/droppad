const search = document.querySelector('#search');
const campaigns = [...document.querySelectorAll('.campaign')];
const result = document.querySelector('#result');

function normalized(text) {
  return text.normalize('NFD').replace(/\p{Mark}/gu, '').toLowerCase();
}

const searchable = campaigns.map(campaign => normalized(campaign.textContent));
function filtrarCampanhas() {
  const query = normalized(search.value).trim();
  let visible = 0;
  campaigns.forEach((campaign, index) => {
    campaign.hidden = campanhaOculta(campaign) || !searchable[index].includes(query);
    if (!campaign.hidden) visible += 1;
  });
  result.textContent = visible === 1 ? '1 campaign' : `${visible} campaigns`;
  for (const link of document.querySelectorAll('.featured a')) link.hidden = campanhaOculta(link);
}
function campanhaOculta(link) {
  return !!window.droppModeracao?.oculta(window.droppModeracao.idDaPagina(link.href));
}
search.addEventListener('input', filtrarCampanhas);
window.addEventListener('dropp:moderacao', filtrarCampanhas);
Promise.resolve(window.droppModeracao?.inicio).then(filtrarCampanhas);

const visited = [...document.querySelectorAll('.featured a, .campaign')].map(link => {
  const id = new URL(link.href).pathname.split('/').filter(Boolean).pop();
  const label = document.createElement('span');
  label.className = 'visited-check';
  label.setAttribute('role', 'img');
  label.setAttribute('aria-label', 'Opened');
  label.textContent = '✅';
  label.hidden = true;
  link.append(label);
  return { key: 'ddrop-natal-visto:' + id, label };
});

function showVisited() {
  try {
    for (const { key, label } of visited) {
      label.hidden = localStorage.getItem(key) !== '1';
    }
  } catch (error) {
    // The collection still works when storage is unavailable.
  }
}

window.addEventListener('pageshow', showVisited);
window.addEventListener('storage', showVisited);
showVisited();
