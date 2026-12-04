"use strict";

const openSources = {
  "uno-banco-do-brasil-launch-night-livestream": "https://livemarketing.com.br/banco-do-brasil-e-fluxo-w7m-lancam-live-commerce-inspirado-em-gta-6",
  "uno-ifood-garanta-tudo-antes-de-dar-play": "https://livemarketing.com.br/ifood-gta-vi-curadoria-gamer-subway-pocah",
};
const sourceLabels = {pt:"Abrir fonte ↗",en:"Open source ↗",es:"Abrir fuente ↗",fr:"Ouvrir la source ↗",de:"Quelle öffnen ↗",it:"Apri fonte ↗"};
const creativeCredits = { "uno-banco-do-brasil-launch-night-livestream": "Live MKT News", "uno-ifood-garanta-tudo-antes-de-dar-play": "Live MKT News" };
const agencyHighlights = {
  "uno-ikea-colombia-sancho-bbdo-teoria-desarmada": "Sancho BBDO",
  "uno-modelo-model0-real-life-has-no-restart": "GUT Mexico City",
  "uno-vivo-the-last-mission-gta-cash-into-reais": "Africa Creative",
};
const creativeVideos = {
  "uno-ikea-colombia-sancho-bbdo-teoria-desarmada": "https://www.youtube.com/watch?v=54w1WR02vUw",
  "uno-modelo-model0-real-life-has-no-restart": "https://d2clgeqocjw7k2.cloudfront.net/6b0029bd5572b52fa08520e2/high.mp4",
  "uno-vivo-the-last-mission-gta-cash-into-reais": "https://www.youtube.com/watch?v=_iVaP7CnJ_c",
  "uno-allianz-direct-grosse-tarif-aktion": "https://vimeo.com/1248126958",
};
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
const preview = document.querySelector("#preview");
const feed = document.querySelector("#preview-feed");
const feedMore = document.querySelector("#feed-more");
const postTemplate = document.querySelector("#feed-post");
const feedBatch = 4;
let feedItems = [];
let nextPost = 0;
const feedObserver = new IntersectionObserver(([entry])=>{
  if (entry.isIntersecting && preview.open) appendPosts();
},{root:preview,rootMargin:"280px"});
feedObserver.observe(feedMore);
feedMore.addEventListener("click",appendPosts);
const previewClose = document.querySelector("#preview-close");
const previewCopy = {
  pt:["Fechar","Ver peça","Imagem vinculada à fonte","Peça pública indisponível para exibição aqui."],
  en:["Close","View creative","Image from the source","Public media is unavailable for viewing here."],
  es:["Cerrar","Ver pieza","Imagen de la fuente","La pieza pública no está disponible aquí."],
  fr:["Fermer","Voir la création","Image de la source","Le média public est indisponible ici."],
  de:["Schließen","Kampagne ansehen","Bild aus der Quelle","Öffentliches Medium hier nicht verfügbar."],
  it:["Chiudi","Vedi la creatività","Immagine dalla fonte","Contenuto pubblico non disponibile qui."],
};
function publicMedia(value) {
  let url;
  try { url = new URL(value); } catch { return {}; }
  if (url.protocol !== "https:") return {};
  const host = url.hostname.replace(/^www\./,"");
  const yt = host === "youtu.be" ? url.pathname.slice(1) :
    ["youtube.com","m.youtube.com","youtube-nocookie.com"].includes(host) ?
      url.searchParams.get("v") || url.pathname.match(/^\/(?:embed|shorts)\/([^/]+)/)?.[1] : "";
  if (yt && /^[\w-]{11}$/.test(yt)) {
    return {embed:"https://www.youtube-nocookie.com/embed/" + yt + "?cc_load_policy=1",
      image:"https://i.ytimg.com/vi/" + yt + "/hqdefault.jpg"};
  }
  const vimeo = ["vimeo.com","player.vimeo.com"].includes(host) && url.pathname.match(/^\/(?:video\/)?(\d+)\/?$/)?.[1];
  if (vimeo) return {embed:"https://player.vimeo.com/video/" + vimeo};
  if (/\.mp4$/i.test(url.pathname)) return {video:url.href};
  if (/\.(?:jpe?g|png|webp|avif|gif)$/i.test(url.pathname)) return {image:url.href};
  return {};
}
function feedPost(item) {
  const labels = previewCopy[lang];
  const post = postTemplate.content.firstElementChild.cloneNode(true);
  const title = item.title || item.brand;
  const previewMedia = post.querySelector(".feed-media");
  const previewSource = post.querySelector(".feed-source");
  post.querySelector(".eyebrow").textContent = item.brand || "GTA VI";
  post.querySelector(".feed-credit").textContent = [agencyHighlights[item.id],item.location,item.date,
    creativeCredits[item.id] || item.source_name].filter(Boolean).join(" · ");
  post.querySelector("h3").textContent = title;
  const story = post.querySelector(".feed-story");
  story.textContent = item.summary || "";
  story.hidden = !item.summary;
  const source = openSources[item.id] || item.source_url;
  try {
    const destination = new URL(source);
    if (destination.protocol === "https:" && !/(^|\.)folha\.uol\.com\.br$/.test(destination.hostname)) {
      previewSource.href = destination.href;
      previewSource.textContent = sourceLabels[lang];
      previewSource.hidden = false;
    }
  } catch {}
  previewMedia.replaceChildren();
  const piece = publicMedia(creativeVideos[item.id] || item.source_url);
  const image = item.thumbnail || thumbs[item.id] || piece.image;
  const unavailable = ()=>previewMedia.replaceChildren(node("p",labels[3]));
  const showImage = ()=>{
    if (!image) { unavailable(); return; }
    const img = node("img","");
    img.alt = title;
    img.loading = "lazy";
    img.referrerPolicy = "no-referrer";
    img.addEventListener("error", unavailable,{once:true});
    img.src = image;
    previewMedia.replaceChildren(img,node("small",labels[2]));
  };
  if (piece.embed) {
    const frame = node("iframe","");
    frame.title = title;
    frame.loading = "lazy";
    frame.allowFullscreen = true;
    frame.src = piece.embed;
    previewMedia.append(frame);
  } else if (piece.video) {
    const video = node("video","");
    video.controls = true;
    video.preload = "none";
    if (image) video.poster = image;
    video.playsInline = true;
    video.src = piece.video;
    video.addEventListener("error",showImage,{once:true});
    previewMedia.append(video);
  } else {
    showImage();
  }
  return post;
}
function appendPosts() {
  const next = feedItems.slice(nextPost,nextPost + feedBatch);
  nextPost += next.length;
  feed.append(...next.map(feedPost));
  feedMore.hidden = nextPost >= feedItems.length;
}
function openFeed(item, ordered) {
  const index = ordered.findIndex(entry=>entry.id === item.id);
  feedItems = [item,...ordered.slice(index + 1)];
  nextPost = 0;
  feed.replaceChildren();
  appendPosts();
  preview.showModal();
  preview.scrollTop = 0;
}
preview.addEventListener("close",()=>{
  feed.replaceChildren();
  feedItems = [];
  feedMore.hidden = true;
});
preview.addEventListener("click",event=>{ if (event.target === preview) preview.close(); });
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
  return thumb;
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
    card.className = "campaign";
    card.append(node("small", item.brand || copy[item.category]),
      node("strong", item.title || item.brand),
      node("p", [copy[item.category], formatLabels[item.type] || item.type, item.location, item.date].filter(Boolean).join(" · ")));
    card.querySelector("small").className = "eyebrow";
    const button = node("button",previewCopy[lang][1]);
    button.type = "button";
    button.className = "preview-button";
    const open = ()=>openFeed(item,matches);
    button.addEventListener("click",open);
    imageFor(card,item.brand || "GTA VI",item.thumbnail).addEventListener("click",open);
    card.append(button);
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
  results.children[limit - step]?.querySelector("button")?.focus();
});
function localize() {
  copy = gtaCopy(lang);
  const labels = translatedFormats[lang]?.split("|") || [];
  formatLabels = lang === "pt" ? portugueseFormats :
    Object.fromEntries(Object.keys(portugueseFormats).map((key,index)=>[key,labels[index] || (key[0].toUpperCase()+key.slice(1))]));
  document.documentElement.lang = lang === "pt" ? "pt-BR" : lang;
  document.querySelectorAll("[data-copy]").forEach(element=>{ element.textContent = copy[element.dataset.copy]; });
  search.placeholder = copy.placeholder;
  previewClose.textContent = previewCopy[lang][0];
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
  entries = data.items.map(item=>{
    const media = publicMedia(creativeVideos[item.id] || item.source_url);
    const thumbnail = thumbs[item.id] || media.image;
    const hasVideo = Boolean(media.embed || media.video);
    const priority = hasVideo ? (agencyHighlights[item.id] ? 3 : 2) : (thumbnail ? 1 : 0);
    return {...item, thumbnail, priority,
      searchText:normalized([item.brand,item.title,item.location,item.type,formatLabels[item.type],
        copy[item.category]].filter(Boolean).join(" "))};
  }).sort((a,b)=>b.priority-a.priority || (b.date || "").localeCompare(a.date || ""));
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
const featuredCards = [...document.querySelectorAll(".featured button")];
for (const card of featuredCards) {
  const brand = card.querySelector("strong").textContent;
  const id = card.dataset.record;
  const fallback = publicMedia(creativeVideos[id] || card.dataset.source).image;
  imageFor(card,brand,fallback);
  images.then(photos=>{
    if (!fallback && photos[id]) {
      card.querySelector(".thumbnail").remove();
      imageFor(card,brand,photos[id]);
    }
  });
  card.addEventListener("click",()=>{
    const entry = entries.find(item=>item.id === id);
    openFeed({...entry,id,title:card.dataset.title,brand,
      source_url:card.dataset.source,thumbnail:card.querySelector("img")?.src},entries);
  });
}
