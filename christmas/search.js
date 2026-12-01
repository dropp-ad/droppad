const search = document.querySelector('#search');
const campaigns = [...document.querySelectorAll('.campaign')];
const result = document.querySelector('#result');

function normalized(text) {
  return text.normalize('NFD').replace(/\p{Mark}/gu, '').toLowerCase();
}

const searchable = campaigns.map(campaign => normalized(campaign.textContent));
search.addEventListener('input', () => {
  const query = normalized(search.value).trim();
  let visible = 0;
  campaigns.forEach((campaign, index) => {
    campaign.hidden = !searchable[index].includes(query);
    if (!campaign.hidden) visible += 1;
  });
  result.textContent = visible === 1 ? '1 campaign' : `${visible} campaigns`;
});
