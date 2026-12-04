"use strict";

const dataUrl = "https://www.gta6brands.com/data/snapshots/2026-12-04/tracker.json";
let lang = browserLang;
let copy = gtaCopy(lang);
let thumbs = {};
const portugueseFormats = {
  "social post":"Post em rede social", promotion:"Promoção", digital:"Digital", stunt:"Ação especial",
  "food and drink":"Comida e bebida", event:"Evento", video:"Vídeo", product:"Produto", retail:"Varejo",
  "outdoor ad":"Mídia exterior", "media campaign":"Campanha de mídia", streaming:"Streaming",
  music:"Música", installation:"Instalação", "platform partnership":"Parceria de plataforma",
  "sports partnership":"Parceria esportiva", merch:"Merchandising", mural:"Mural", tv:"TV",
};
const translatedFormats = {
  es:"Publicación social|Promoción|Digital|Acción especial|Comida y bebida|Evento|Vídeo|Producto|Comercio|Publicidad exterior|Campaña de medios|Streaming|Música|Instalación|Alianza de plataforma|Alianza deportiva|Merchandising|Mural|TV",
  fr:"Publication sociale|Promotion|Numérique|Opération spéciale|Alimentation et boissons|Événement|Vidéo|Produit|Commerce|Affichage|Campagne média|Streaming|Musique|Installation|Partenariat de plateforme|Partenariat sportif|Produits dérivés|Fresque|TV",
  de:"Social-Media-Post|Werbeaktion|Digital|Sonderaktion|Essen und Getränke|Veranstaltung|Video|Produkt|Einzelhandel|Außenwerbung|Medienkampagne|Streaming|Musik|Installation|Plattformpartnerschaft|Sportpartnerschaft|Merchandising|Wandbild|TV",
  it:"Post sui social|Promozione|Digitale|Iniziativa speciale|Cibo e bevande|Evento|Video|Prodotto|Commercio|Pubblicità esterna|Campagna media|Streaming|Musica|Installazione|Partnership di piattaforma|Partnership sportiva|Merchandising|Murale|TV",
};
let formatLabels = {};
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
function imageFor(card, brand, url) {
  const thumb = node("div", "");
  thumb.className = "thumbnail";
  const label = node("span",brand);
  thumb.append(label);
  if (url) {
    const image = node("img","");
    image.alt = "";
    image.loading = "lazy";
    image.decoding = "async";
    image.referrerPolicy = "no-referrer";
    image.addEventListener("error",()=>image.remove(),{once:true});
    image.src = url;
    thumb.append(image);
  }
  card.prepend(thumb);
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
    card.append(node("small", item.brand || copy[item.category]),
      node("strong", item.title || item.brand),
      node("p", [copy[item.category], formatLabels[item.type] || item.type, item.location, item.date].filter(Boolean).join(" · ")));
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
    imageFor(card,item.brand || "GTA VI",thumbs[item.id]);
    return card;
  });
  results.replaceChildren(...cards);
  more.hidden = matches.length <= limit;
  status.textContent = matches.length ?
    copy.showing.replace("{shown}",cards.length).replace("{total}",matches.length) : copy.empty;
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
function localize() {
  copy = gtaCopy(lang);
  const labels = translatedFormats[lang]?.split("|") || [];
  formatLabels = lang === "pt" ? portugueseFormats :
    Object.fromEntries(Object.keys(portugueseFormats).map((key,index)=>[key,labels[index] || (key[0].toUpperCase()+key.slice(1))]));
  document.documentElement.lang = lang === "pt" ? "pt-BR" : lang;
  document.querySelectorAll("[data-copy]").forEach(element=>{ element.textContent = copy[element.dataset.copy]; });
  search.placeholder = copy.placeholder;
  for (const select of [category,format,market]) select.options[0].textContent = copy.all;
}
localize();
status.textContent = copy.loading;
const region = visitorLanguage().then(value=>{ lang = value; localize(); });
const images = fetch("miniaturas.json",{signal:AbortSignal.timeout(6000)}).then(response=>response.json()).catch(()=>({}));
const tracker = fetch(dataUrl,{signal:AbortSignal.timeout(15000)}).then(response=>{
  if (!response.ok) throw new Error();
  return response.json();
});
Promise.all([tracker,images,region]).then(([data,photos])=>{
  if (!Array.isArray(data.items)) throw new Error();
  thumbs = photos;
  entries = data.items.map(item=>({...item, searchText:normalized([
    item.brand,item.title,item.location,item.type,formatLabels[item.type],copy[item.category],
  ].filter(Boolean).join(" "))})).sort((a,b)=>(b.date || "").localeCompare(a.date || ""));
  options(category, entries.map(item=>item.category), copy);
  options(format, entries.map(item=>item.type), formatLabels);
  options(market, entries.map(item=>item.location));
  loaded = true;
  render();
}).catch(async ()=>{
  await region;
  status.textContent = copy.unavailable;
  const source = node("a",copy.source);
  source.href = "https://www.gta6brands.com/tracker/";
  status.append(source);
});
const featuredImages = [
  "https://i.ytimg.com/vi/54w1WR02vUw/hqdefault.jpg",
  null,
  null,
];
document.querySelectorAll(".featured a").forEach((card,index)=>{
  imageFor(card,card.querySelector("small").textContent,featuredImages[index]);
});
images.then(photos=>{
  for (const [index,match] of [[1,/modelo/],[2,/specsavers/]]) {
    const url = Object.entries(photos).find(([id])=>match.test(id))?.[1];
    const card = document.querySelectorAll(".featured a")[index];
    if (url && card) {
      card.querySelector(".thumbnail").remove();
      imageFor(card,card.querySelector("small").textContent,url);
    }
  }
});
