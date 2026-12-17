/* YUKITERRA JAPAN — Phase 52.4 source provenance and freshness panel */
(() => {
  "use strict";
  const params = new URLSearchParams(location.search);
  if (params.get("page") !== "resort") return;
  const $ = (selector, root=document) => root.querySelector(selector);
  const currentId = () => params.get("id") || params.get("resort") || "";
  const validUrl = value => { try { const url = new URL(String(value || "")); return url.protocol === "https:" ? url.href : ""; } catch (_) { return ""; } };
  const dateText = value => {
    if (!value) return "Not recorded";
    const date = new Date(String(value).length === 10 ? value + "T12:00:00" : value);
    return Number.isNaN(date.getTime()) ? "Not recorded" : date.toLocaleDateString("en-GB",{day:"2-digit",month:"short",year:"numeric"});
  };
  const ageDays = value => {
    if (!value) return null;
    const date = new Date(String(value).length === 10 ? value + "T12:00:00" : value);
    if (Number.isNaN(date.getTime())) return null;
    return Math.max(0,Math.floor((Date.now()-date.getTime())/86400000));
  };
  const freshness = value => {
    const age=ageDays(value);
    if(age===null)return {label:"No dated update",tone:"unknown"};
    if(age<=7)return {label:"Reviewed "+age+"d ago",tone:"recent"};
    if(age<=30)return {label:"Reviewed "+age+"d ago",tone:"aging"};
    return {label:"Older · "+age+"d",tone:"stale"};
  };
  function element(tag,className,text){const node=document.createElement(tag);if(className)node.className=className;if(text!==undefined)node.textContent=text;return node;}
  function link(label,url){const href=validUrl(url);if(!href)return null;const a=element("a","p524-source-link",label+" ↗");a.href=href;a.target="_blank";a.rel="noopener noreferrer";return a;}
  function row(container,label,value,meta,url){
    const item=element("article","p524-source-row"),top=element("div","p524-source-row-top");
    top.append(element("span","p524-source-label",label),element("b","p524-source-value",value));
    item.append(top);if(meta)item.append(element("p","p524-source-meta",meta));
    const a=link("Open source",url);if(a)item.append(a);container.append(item);
  }
  function render(resort,operations,season,pricing){
    const shell=$("#profileMount .profile-shell");
    if(!shell||shell.dataset.p524Ready==="true")return;
    const target=$("#profile-sources",shell)||$(".p52-dashboard-grid",shell)||shell;
    const panel=element("section","p524-provenance");panel.id="p524-provenance";panel.setAttribute("aria-labelledby","p524-title");
    const heading=element("div","p524-heading");
    heading.append(element("span","p524-eyebrow","TRANSPARENCY & DATA QUALITY"),element("h3","","Source & freshness record"),
      element("p","","See what this profile is based on, when the guide last reviewed it, and which values still need operator confirmation."));
    panel.append(heading);
    const grid=element("div","p524-source-grid"),stats=resort.mountainStats||{};
    const statSource=stats.source||(resort.profileSources||[]).find(item=>/mountain|ski|resort/i.test(item.label||""))?.url;
    const statsState=resort.statsStatus||"not verified";
    const statSeason=stats.sourceSeason?"Reference period: "+stats.sourceSeason:"Reference period not stated";
    row(grid,"MOUNTAIN STATISTICS",statsState==="verified"?"Verified source set":statsState==="partially verified"?"Partially verified":"Not verified",
      statSeason+" · "+(stats.sourceName||"No dedicated statistics source named"),statSource);
    const op=operations||{};
    const opValue=op.operationState?String(op.operationState).replace(/[-_]/g," "):
      op.feedStatus==="operator-link-only"?"No dated operating observation":"Status not reported";
    const opMeta=op.asOf?"Observation date: "+dateText(op.asOf)+" · "+(op.sourceName||"Source name not recorded"):
      "No dated lift or measured snow observation is stored for this resort. An operator link is provided instead.";
    row(grid,"OPERATING OBSERVATION",opValue,opMeta,op.sourceUrl||op.officialUrl||resort.official);
    const scheduleDate=season?.plannedOpeningDate,scheduleState=season?.operatorState||"not reported";
    const scheduleMeta=(scheduleDate?"Planned opening: "+dateText(scheduleDate)+". ":"")+
      (season?.statusSummary||"No schedule note captured.")+" Checked: "+dateText(season?.scheduleCheckedAt)+". A planned date is not proof of operation.";
    row(grid,"SEASON SCHEDULE",String(scheduleState).replace(/[-_]/g," "),scheduleMeta,season?.statusSourceUrl||season?.scheduleSourceUrl||resort.official);
    const price=pricing||{};
    const adult=price.adultDay!==null&&price.adultDay!==undefined&&price.adultDay!==""&&Number.isFinite(Number(price.adultDay))?Number(price.adultDay):null;
    const priceValue=adult!==null?"Adult day ticket · ¥"+adult.toLocaleString("en-US"):
      price.priceStatus==="source-link-only"?"Price not captured":"No comparable price recorded";
    const priceMeta=(price.ticketLabel||"Ticket price details not recorded")+" · "+(price.season||"Season not specified")+
      " · Reviewed "+dateText(price.reviewedDate)+(price.priceNotes?" · "+price.priceNotes:"");
    row(grid,"TICKET PRICE REFERENCE",priceValue,priceMeta,price.ticketUrl||resort.official);
    panel.append(grid);
    const footer=element("div","p524-footer"),review=freshness(resort.dataReviewed);
    footer.append(element("span","p524-freshness "+review.tone,review.label));
    footer.append(element("p","","Guide data review: "+dateText(resort.dataReviewed)+" · "+
      (resort.profileSources||[]).filter(item=>validUrl(item.url)).length+
      " listed profile sources. Review dates describe this guide's record, not a live operator confirmation."));
    panel.append(footer);
    panel.append(element("p","p524-disclaimer","Source links are provided for independent checking. Operating conditions, planned dates, ticket prices and mountain statistics can change; confirm directly with the operator before travel."));
    target.append(panel);shell.dataset.p524Ready="true";
  }
  async function start(){
    const mount=$("#profileMount"),id=currentId();if(!mount||!id)return;
    try{
      const api=window.CJSnowData;if(!api)return;
      const [resorts,seasonData,operationsData,pricingData]=await Promise.all([api.resorts(),api.season(),api.operations(),api.pricing()]);
      const resort=resorts.find(item=>item.id===id);if(!resort)return;
      const operations=(operationsData.resorts||[]).find(item=>item.id===id)||null;
      const season=(seasonData.records||{})[id]||null,pricing=pricingData[id]||null;
      const attempt=()=>{if($("#profileMount .profile-shell"))render(resort,operations,season,pricing);};
      attempt();
      const observer=new MutationObserver(()=>{attempt();if($("#p524-provenance"))observer.disconnect();});
      observer.observe(mount,{childList:true,subtree:true});window.setTimeout(()=>observer.disconnect(),18000);
    }catch(error){console.warn("Phase 52.4 provenance panel could not be prepared:",error);}
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start,{once:true});else start();
})();
