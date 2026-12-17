/* Phase 42 — Stage 6: consistent destination-page editorial entry system */
(() => {
  "use strict";
  const pages = {
    activities:{kicker:"WINTER EXPERIENCES",title:"Winter activities",description:"Find ways to enjoy the snow beyond the ski run, then discover the resorts that list each experience.",image:"assets/home-slideshow/slide-snowboard.webp"},
    resorts:{kicker:"DESTINATION DISCOVERY",title:"Find your mountain",description:"Explore 37 resort guides across Central Japan. Filter the directory, compare mountain facts and follow each destination to its full profile.",image:"assets/home-slideshow/slide-resort.webp"},
    "snow-report":{kicker:"WEATHER & SNOW",title:"Snow and weather report",description:"Read the selected mountain’s modelled weather and snowfall outlook, with the forecast kept separate from operator-reported conditions.",image:"assets/home-slideshow/slide-ski.webp"},
    "snow-intelligence":{kicker:"REGIONAL MOUNTAIN INTELLIGENCE",title:"Snow intelligence",description:"Compare recent and forecast snowfall, wind and model snow-depth estimates across the resort network.",image:"assets/home-slideshow/slide-snowboard.webp"},
    "live-conditions":{kicker:"MOUNTAIN WEATHER NETWORK",title:"Live mountain conditions",description:"Compare refreshed weather-model readings at resort coordinates and use official resort reports for on-mountain decisions.",image:"assets/home-slideshow/slide-chairlift.webp"},
    "nearby-guide":{kicker:"BEYOND THE SLOPES",title:"Explore around the resort",description:"Discover nearby onsen, accommodation, local food, rentals, transport and parking as part of the mountain journey.",image:"assets/home-slideshow/slide-resort.webp"},
    "trip-budget":{kicker:"TRIP PLANNING",title:"Build your ski trip budget",description:"Bring known ticket references together with your own travel, accommodation, meal and equipment assumptions.",image:"assets/home-slideshow/slide-chairlift.webp"},
    "mountain-notes":{kicker:"FIELD NOTES",title:"Crowd and snow journal",description:"Record your own visit observations and review imported reports. Entries are visitor notes, not verified live resort measurements.",image:"assets/home-slideshow/slide-snow.webp"},
    "crowd-reports":{kicker:"FIELD NOTES",title:"Crowd and snow journal",description:"Record your own visit observations and review imported reports. Entries are visitor notes, not verified live resort measurements.",image:"assets/home-slideshow/slide-snow.webp"},
    "lift-status":{kicker:"OPERATOR INFORMATION",title:"Lift and slope status",description:"Open the resort operator’s own daily information and confirm lift operation, course closures and schedule changes before travelling.",image:"assets/home-slideshow/slide-chairlift.webp"},
    "trail-maps":{kicker:"MOUNTAIN NAVIGATION",title:"Trail maps and mountain scale",description:"Find operator-published trail maps and compare the mountain figures that have been recorded and source-linked in the guide.",image:"assets/home-slideshow/slide-ski.webp"},
    map:{kicker:"GET YOUR BEARINGS",title:"Explore the mountain map",description:"See the resort network across nine prefectures and open a destination guide from its map location.",image:"assets/home-slideshow/slide-resort.webp"},
    compare:{kicker:"MAKE THE CALL",title:"Compare your mountains",description:"Compare selected resorts side by side and review recommendations based on recorded data and your trip priorities.",image:"assets/home-slideshow/slide-ski.webp"},
    webcams:{kicker:"LOOK AT THE MOUNTAIN",title:"Mountain webcams",description:"Browse available camera previews and open the original provider to check whether a feed is currently operating.",image:"assets/home-slideshow/slide-chairlift.webp"},
    "road-cameras":{kicker:"WINTER ACCESS",title:"Winter road cameras",description:"Open official road-camera portals to review relevant roads, snow cover and access information before setting out.",image:"assets/home-slideshow/slide-resort.webp"},
    costs:{kicker:"TICKETS & EQUIPMENT",title:"Lift tickets and trip costs",description:"Compare recorded lift-ticket and rental references. Missing or unverified prices stay clearly marked rather than being estimated.",image:"assets/home-slideshow/slide-chairlift.webp"},
    "trip-planner":{kicker:"PLAN YOUR MOUNTAIN DAY",title:"Plan a ski day",description:"Choose a resort and date, review the available forecast and known ticket reference, then open directions for your journey.",image:"assets/home-slideshow/slide-snowboard.webp"},
    "smart-trip-planner":{kicker:"PERSONALISED DISCOVERY",title:"Smart ski trip planner",description:"Match resorts to your riding preferences, budget and chosen date using available seasonal records and model forecasts.",image:"assets/home-slideshow/slide-ski.webp"},
    "live-resort-conditions":{kicker:"LIVE DATA & OPERATOR REPORTS",title:"Live resort conditions",description:"Review resort-coordinate model weather alongside dated operator-status records, source links and freshness information.",image:"assets/home-slideshow/slide-chairlift.webp"},
    "winter-road-planner":{kicker:"THE JOURNEY TO THE SNOW",title:"Winter road planner",description:"Prepare a winter drive with map directions, official road information and optional travel-cost assumptions.",image:"assets/home-slideshow/slide-resort.webp"},
    "snow-alerts":{kicker:"YOUR MOUNTAIN WATCHLIST",title:"Snow alerts and watchlist",description:"Save resorts and set browser-local snowfall or wind thresholds. Alerts run in this page while it remains open.",image:"assets/home-slideshow/slide-snowboard.webp"},
    "mobile-quality-audit":{kicker:"QUALITY & ACCESSIBILITY",title:"Mobile quality check",description:"Run the guide’s in-browser checks for viewport overflow, accessible names, imagery, touch targets and internal links.",image:"assets/home-slideshow/slide-chairlift.webp"},
    "live-operations":{kicker:"OFFICIAL MOUNTAIN REPORTS",title:"Lift operations and snow reports",description:"Review dated lift-operation and reported snow-depth snapshots where public records are available, then open the original source.",image:"assets/home-slideshow/slide-chairlift.webp"},
    "snow-history":{kicker:"PAST CONDITIONS",title:"Snow history",description:"Explore historical snowfall and model snow-depth reanalysis by resort, with charts, daily records and data export.",image:"assets/home-slideshow/slide-snow.webp"},
    "itinerary-builder":{kicker:"MULTI-DAY JOURNEY",title:"Build a ski itinerary",description:"Plan several ski days across the resort network, add overnight notes and review the known ticket benchmarks.",image:"assets/home-slideshow/slide-resort.webp"},
    "resort-rankings":{kicker:"TRANSPARENT RESORT MATCHING",title:"Find your best-fit mountain",description:"Rank destinations against your riding level, ticket budget, terrain preferences and trip style, with scoring coverage explained.",image:"assets/home-slideshow/slide-ski.webp"},
    checklist:{kicker:"BEFORE YOU LEAVE",title:"Winter trip checklist",description:"Work through practical preparations for tyres, chains, official road information, weather and resort operating status.",image:"assets/home-slideshow/slide-chairlift.webp"},
    favourites:{kicker:"YOUR PERSONAL SHORTLIST",title:"Your saved mountains",description:"Keep the resorts you want to visit together in a browser-local shortlist, then export or import your selections.",image:"assets/home-slideshow/slide-resort.webp"}
  };
  const params=new URLSearchParams(window.location.search);
  const route=params.get("page")||"home";
  if(route==="home"||route==="resort")return;
  const page=pages[route];
  if(!page)return;
  const main=document.querySelector("main");
  if(!main||main.querySelector(".stage6-page-intro"))return;
  const firstSection=Array.from(main.children).find(node=>
    node.tagName==="SECTION"&&node.classList.contains("page-current")
  );
  if(!firstSection)return;
  const ordinal=String(Object.keys(pages).indexOf(route)+1).padStart(2,"0");
  const intro=document.createElement("header");
  intro.className="stage6-page-intro";
  intro.setAttribute("aria-labelledby","stage6PageTitle");
  intro.innerHTML=`
    <div class="stage6-page-intro-media" aria-hidden="true"><img src="${page.image}" alt="" fetchpriority="high" decoding="async"></div>
    <div class="stage6-page-intro-shade" aria-hidden="true"></div>
    <div class="stage6-page-intro-inner">
      <nav class="stage6-breadcrumb" aria-label="Breadcrumb"><a href="./">Home</a><span aria-hidden="true">/</span><span aria-current="page">${page.title}</span></nav>
      <div class="stage6-intro-copy">
        <span class="stage6-kicker">${page.kicker}</span>
        <span class="stage6-ordinal"><span>FIELD GUIDE</span><b>${ordinal}</b></span>
        <h1 id="stage6PageTitle">${page.title}</h1>
        <p>${page.description}</p>
        <nav class="stage6-intro-actions" aria-label="Explore the guide">
          <a class="stage6-action-primary" href="./?page=resorts">Explore resorts <span aria-hidden="true">↗</span></a>
          <a class="stage6-action-secondary" href="./?page=snow-intelligence">Read the snow outlook <span aria-hidden="true">↗</span></a>
          <a class="stage6-action-secondary" href="./?page=trip-planner">Plan a trip <span aria-hidden="true">↗</span></a>
        </nav>
      </div>
      <aside class="stage6-intro-aside" aria-label="Guide coverage">
        <span>THE CENTRAL JAPAN COLLECTION</span>
        <strong>37</strong><b>RESORT GUIDES</b>
        <i aria-hidden="true"></i>
        <div><strong>09</strong><b>PREFECTURES</b></div>
        <small>Toyama · Niigata · Nagano · Yamanashi · Gunma and neighbouring regions</small>
      </aside>
    </div>
    <div class="stage6-intro-foot"><span>TOYAMA CENTRAL SNOW GUIDE</span><span>WINTER / JAPAN</span></div>`;
  intro.dataset.route=route;
  main.insertBefore(intro,firstSection);
  document.body.classList.add("stage6-enabled");
})();
