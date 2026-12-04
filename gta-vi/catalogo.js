"use strict";

const dataUrl = "https://www.gta6brands.com/data/snapshots/2026-12-04/tracker.json";
const categories = { unofficial:"Ação não oficial", official:"Parceria ou ação oficial", ingame:"Marca fictícia do jogo" };
const formats = {
  "social post":"Post em rede social", promotion:"Promoção", digital:"Digital", stunt:"Ação especial",
  "food and drink":"Comida e bebida", event:"Evento", video:"Vídeo", product:"Produto", retail:"Varejo",
  "outdoor ad":"Mídia exterior", "media campaign":"Campanha de mídia", streaming:"Streaming",
  music:"Música", installation:"Instalação", "platform partnership":"Parceria de plataforma",
  "sports partnership":"Parceria esportiva", merch:"Merchandising", mural:"Mural", tv:"TV",
};
const search = document.querySelector("#search");
const category = document.querySelector("#category");
const format = document.querySelector("#format");
const market = document.querySelector("#market");
const results = document.querySelector("#results");
const status = document.querySelector("#status");
const more = document.querySelector("#more");
const step = 48;
let entries = [];
let limit = step;
let loaded = false;

function normalized(text) {
  return text.normalize("NFD").replace(/\p{M}/gu, "").toLocaleLowerCase("pt-BR");
}
function options(select, values, labels = {}) {
  for (const value of [...new Set(values.filter(Boolean))].sort((a,b)=>
    (labels[a] || a).localeCompare(labels[b] || b,"pt-BR"))) {
    select.add(new Option(labels[value] || value,value));
  }
}
function node(tag, text) {
  const element = document.createElement(tag);
  element.textContent = text;
  return element;
}
function render() {
  if (!loaded) return;
  const words = normalized(search.value).trim().split(/\s+/).filter(Boolean);
  const matches = entries.filter(item =>
    (!category.value || item.category === category.value) &&
    (!format.value || item.type === format.value) &&
    (!market.value || item.location === market.value) &&
    words.every(word=>item.searchText.includes(word)));
  const cards = matches.slice(0,limit).map(item=>{
    const card = document.createElement("article");
    card.append(node("small", item.brand || categories[item.category]),
      node("strong", item.title || item.brand),
      node("p", [categories[item.category], formats[item.type] || item.type, item.location, item.date].filter(Boolean).join(" · ")));
    try {
      const url = new URL(item.source_url);
      if (["https:","http:"].includes(url.protocol)) {
        const link = node("a", (item.source_name || "Fonte") + " ↗");
        link.href = url.href;
        link.target = "_blank";
        link.rel = "noopener";
        card.append(link);
      }
    } catch { /* Há registros sem link de fonte utilizável. */ }
    return card;
  });
  results.replaceChildren(...cards);
  more.hidden = matches.length <= limit;
  status.textContent = matches.length ?
    `Exibindo ${cards.length} de ${matches.length} registros.` : "Nenhum registro corresponde aos filtros.";
}

for (const field of [search,category,format,market]) field.addEventListener("input",()=>{
  limit = step;
  render();
});
more.addEventListener("click",()=>{
  limit += step;
  render();
  results.children[limit - step]?.querySelector("a")?.focus();
});
fetch(dataUrl,{signal:AbortSignal.timeout(15000)}).then(response=>{
  if (!response.ok) throw new Error("Catálogo indisponível");
  return response.json();
}).then(data=>{
  if (!Array.isArray(data.items)) throw new Error("Formato inesperado");
  entries = data.items.map(item=>({...item, searchText:normalized([
    item.brand,item.title,item.location,item.type,formats[item.type],categories[item.category],
  ].filter(Boolean).join(" "))})).sort((a,b)=>(b.date || "").localeCompare(a.date || ""));
  options(category, entries.map(item=>item.category), categories);
  options(format, entries.map(item=>item.type), formats);
  options(market, entries.map(item=>item.location));
  loaded = true;
  render();
}).catch(()=>{
  status.textContent = "O catálogo está indisponível. ";
  const source = node("a","Abrir a lista na fonte");
  source.href = "https://www.gta6brands.com/tracker/";
  status.append(source);
});
