"use strict";
const copyKeys = "edition heading subtitle explore catalog search category format market more film campaign credit placeholder all loading empty unavailable source showing unofficial official ingame".split(" ");
const copyRows = {
  pt:"Especial · 2026|As marcas que entraram no jogo|Mais de 533 registros de campanhas, ativações e marcas fictícias.|Explorar o catálogo ↓|Catálogo|Buscar|Tipo de participação|Formato|Mercado ou local|Mostrar mais|Ver filme ↗|Ver campanha ↗|Dados: GTA 6 Brands · edição de 4 de dezembro de 2026 ↗|Marca, campanha ou mercado|Todos|Carregando catálogo…|Nenhum registro corresponde aos filtros.|O catálogo está indisponível. |Abrir a lista na fonte|Exibindo {shown} de {total} registros.|Ação não oficial|Parceria ou ação oficial|Marca fictícia do jogo",
  en:"Special · 2026|The brands that joined the game|More than 533 records of campaigns, activations and fictional brands.|Explore the catalogue ↓|Catalogue|Search|Participation|Format|Market or location|Show more|Watch film ↗|View campaign ↗|Data: GTA 6 Brands · 4 December 2026 edition ↗|Brand, campaign or market|All|Loading catalogue…|No records match these filters.|The catalogue is unavailable. |Open the original catalogue|Showing {shown} of {total} records.|Unofficial activation|Official partnership or activation|Fictional in-game brand",
  es:"Especial · 2026|Las marcas que entraron en el juego|Más de 533 registros de campañas, activaciones y marcas ficticias.|Explorar el catálogo ↓|Catálogo|Buscar|Tipo de participación|Formato|Mercado o lugar|Mostrar más|Ver vídeo ↗|Ver campaña ↗|Datos: GTA 6 Brands · edición del 4 de diciembre de 2026 ↗|Marca, campaña o mercado|Todos|Cargando catálogo…|Ningún registro coincide con los filtros.|El catálogo no está disponible. |Abrir el catálogo original|Mostrando {shown} de {total} registros.|Acción no oficial|Colaboración o acción oficial|Marca ficticia del juego",
  fr:"Spécial · 2026|Les marques qui sont entrées dans le jeu|Plus de 533 références de campagnes, d’activations et de marques fictives.|Explorer le catalogue ↓|Catalogue|Rechercher|Participation|Format|Marché ou lieu|Afficher plus|Voir le film ↗|Voir la campagne ↗|Données : GTA 6 Brands · édition du 4 décembre 2026 ↗|Marque, campagne ou marché|Tous|Chargement du catalogue…|Aucun résultat pour ces filtres.|Le catalogue est indisponible. |Ouvrir le catalogue original|{shown} résultats sur {total}.|Activation non officielle|Partenariat ou activation officielle|Marque fictive du jeu",
  de:"Spezial · 2026|Die Marken, die mitspielten|Mehr als 533 Einträge zu Kampagnen, Aktionen und fiktiven Marken.|Katalog entdecken ↓|Katalog|Suchen|Art der Beteiligung|Format|Markt oder Ort|Mehr anzeigen|Film ansehen ↗|Kampagne ansehen ↗|Daten: GTA 6 Brands · Ausgabe vom 4. Dezember 2026 ↗|Marke, Kampagne oder Markt|Alle|Katalog wird geladen…|Keine Einträge für diese Filter.|Der Katalog ist nicht verfügbar. |Originalkatalog öffnen|{shown} von {total} Einträgen.|Inoffizielle Aktion|Offizielle Partnerschaft oder Aktion|Fiktive Marke im Spiel",
  it:"Speciale · 2026|I marchi che sono entrati in gioco|Più di 533 schede di campagne, attivazioni e marchi immaginari.|Esplora il catalogo ↓|Catalogo|Cerca|Tipo di partecipazione|Formato|Mercato o luogo|Mostra di più|Guarda il film ↗|Vedi la campagna ↗|Dati: GTA 6 Brands · edizione del 4 dicembre 2026 ↗|Marchio, campagna o mercato|Tutti|Caricamento del catalogo…|Nessuna scheda corrisponde ai filtri.|Il catalogo non è disponibile. |Apri il catalogo originale|{shown} di {total} schede.|Attivazione non ufficiale|Collaborazione o attivazione ufficiale|Marchio immaginario del gioco",
};
const countries = Object.fromEntries(Object.entries({
  pt:"BR PT AO MZ CV GW ST TL", es:"ES MX AR CO CL PE EC UY PY BO VE CR PA GT DO PR SV HN NI CU GQ",
  fr:"FR MC LU SN CI BF BJ TG NE ML GN CD CG GA HT", de:"DE AT LI", it:"IT SM VA",
  en:"US GB IE AU NZ ZA NG KE GH JM",
}).flatMap(([lang, codes])=>codes.split(" ").map(code=>[code,lang])));
const browserLang = (navigator.languages || [navigator.language]).map(lang=>lang?.slice(0,2)).find(lang=>copyRows[lang]) || "en";
async function visitorLanguage() {
  try {
    let country = sessionStorage.getItem("ddrop-cc");
    if (!country) {
      const response = await fetch("https://api.country.is/", {signal:AbortSignal.timeout(1800)});
      country = (await response.json()).country;
      if (/^[A-Z]{2}$/.test(country)) sessionStorage.setItem("ddrop-cc",country);
    }
    return countries[country] || browserLang;
  } catch { return browserLang; }
}
function gtaCopy(lang) {
  return Object.fromEntries(copyRows[lang].split("|").map((value,index)=>[copyKeys[index],value]));
}
