/* Phase 41 — MapLibre 3D terrain and community-mapped piste explorer */
(() => {
  "use strict";
  const VERSION="6.22.0";
  const JS_URL="https://unpkg.com/maplibre-gl@"+VERSION+"/dist/maplibre-gl.js";
  const CSS_URL="https://unpkg.com/maplibre-gl@"+VERSION+"/dist/maplibre-gl.css";
  const OVERPASS=["https://overpass-api.de/api/interpreter","https://overpass.kumi.systems/api/interpreter"];
  const CACHE_PREFIX="p41-osm-v1:",CACHE_TTL=12*60*60*1000,DEFAULT_ID="iox-arosa";
  const $=id=>document.getElementById(id);
  const empty=()=>({type:"FeatureCollection",features:[]});
  const state={resorts:[],current:null,map:null,mapPromise:null,libraryPromise:null,dataPromise:null,ready:false,terrainAvailable:false,started:false,initialised:false,requestId:0,featureToken:0,network:empty(),leafletMap:null,leafletMarker:null,leafletBase:null,leafletNetwork:null,leafletSelection:null,renderFailureReason:null,topoAvailable:false};
  function requestedResortId(){
    const params=new URLSearchParams(window.location.search);
    const requested=params.get("resort")||params.get("id")||"";
    return requested&&state.resorts.some(row=>row.id===requested)?requested:DEFAULT_ID;
  }

  function setText(id,value){const node=$(id);if(node)node.textContent=String(value==null?"":value);}
  function setStatus(value,tone){const node=$("p41DataStatus");if(node){node.textContent=value;node.dataset.tone=tone||"normal";}}
  function setLoading(active,title,message){const node=$("p41MapLoading");if(!node)return;node.hidden=!active;if(title)setText("p41LoadingTitle",title);if(message)setText("p41LoadingMessage",message);}
  function setRenderMode(mode,detail){
    const badge=$("p41MapModeBadge");
    if(badge)badge.dataset.mode=mode;
    setText("p41RenderModeLabel",mode==="3d"?"3D TERRAIN ACTIVE":mode==="2d-dem-unavailable"?"2D MAP · DEM UNAVAILABLE":mode==="fallback"?"2D TOPOGRAPHIC FALLBACK":"MAP INITIALISING");
    setText("p41MapScaleNote",mode==="3d"?"Real DEM elevation surface · approximate model · not a navigation-grade survey":
      mode==="fallback"?"Flat topographic map · no 3D terrain or DEM elevation profile":
      mode==="2d-dem-unavailable"?"2D basemap · DEM relief could not be enabled":"Map loading");
    const retry=$("p41Retry3D");if(retry)retry.hidden=mode==="3d"||mode==="loading";
    if(detail&&mode==="fallback")setText("p41LoadingMessage",detail);
  }
  function setTerrainControls(terrainAvailable,contoursAvailable){
    const terrain=$("p41TerrainToggle"),hillshade=$("p41HillshadeToggle"),contours=$("p41ContoursToggle"),exaggeration=$("p41Exaggeration");
    if(terrain){terrain.disabled=!terrainAvailable;if(!terrainAvailable)terrain.checked=false;}
    if(hillshade){hillshade.disabled=!terrainAvailable;if(!terrainAvailable)hillshade.checked=false;}
    if(exaggeration){exaggeration.disabled=!terrainAvailable;}
    if(contours){contours.disabled=!contoursAvailable;if(!contoursAvailable)contours.checked=false;}
  }

  function loadMapLibre(){
    if(window.maplibregl)return Promise.resolve(window.maplibregl);
    if(state.libraryPromise)return state.libraryPromise;
    state.libraryPromise=new Promise((resolve,reject)=>{
      if(!document.querySelector('link[data-p41-maplibre]')){
        const css=document.createElement("link");css.rel="stylesheet";css.href=CSS_URL;css.dataset.p41Maplibre="true";document.head.appendChild(css);
      }
      const script=document.createElement("script");script.src=JS_URL;script.async=true;script.dataset.p41Maplibre="true";
      script.onload=()=>window.maplibregl?resolve(window.maplibregl):reject(new Error("MapLibre did not expose its browser API."));
      script.onerror=()=>reject(new Error("MapLibre CDN could not be reached."));
      document.head.appendChild(script);
    }).catch(error=>{state.libraryPromise=null;throw error;});
    return state.libraryPromise;
  }

  async function loadResorts(){
    if(state.resorts.length)return state.resorts;
    if(state.dataPromise)return state.dataPromise;
    state.dataPromise=fetch("./data/resorts.json",{headers:{Accept:"application/json"}})
      .then(response=>{if(!response.ok)throw new Error("Resort directory HTTP "+response.status);return response.json();})
      .then(rows=>{
        if(!Array.isArray(rows))throw new Error("Resort directory has an unexpected format.");
        state.resorts=rows.filter(row=>Number.isFinite(Number(row.lat))&&Number.isFinite(Number(row.lng)));
        populateResorts(requestedResortId());
        return state.resorts;
      }).finally(()=>{state.dataPromise=null;});
    return state.dataPromise;
  }

  function populateResorts(selectedId){
    const region=$("p41RegionSelect"),select=$("p41ResortSelect");
    if(!region||!select)return;
    const priority=["Toyama","Niigata","Yamanashi","Gunma"],filter=region.value;
    const rows=state.resorts.filter(row=>!filter||row.prefecture===filter).sort((a,b)=>{
      const ai=priority.indexOf(a.prefecture),bi=priority.indexOf(b.prefecture);
      return (ai<0?9:ai)-(bi<0?9:bi)||a.prefecture.localeCompare(b.prefecture)||a.name.localeCompare(b.name);
    });
    select.innerHTML="";
    rows.forEach(row=>{const option=document.createElement("option");option.value=row.id;option.textContent=row.name+" · "+row.prefecture;select.appendChild(option);});
    select.value=rows.some(row=>row.id===selectedId)?selectedId:(rows[0]?.id||"");
  }

  function makeStyle(){
    const osm='<a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap contributors</a>';
    const carto=osm+' · <a href="https://carto.com/attributions" target="_blank" rel="noopener">© CARTO</a>';
    return {
      version:8,
      glyphs:"https://demotiles.maplibre.org/font/{fontstack}/{range}.pbf",
      sources:{
        "p41-winter":{type:"raster",tiles:["https://basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}.png"],tileSize:256,maxzoom:20,attribution:carto}
      },
      layers:[
        {id:"p41-background",type:"background",paint:{"background-color":"#d9e3e8"}},
        {id:"p41-base-winter",type:"raster",source:"p41-winter",layout:{visibility:"visible"}}
      ]
    };
  }

  // Add optional map sources only after the basic raster map is running.
  // A DEM, hillshade or contour service failure must never prevent the basemap from opening.
  function addOptionalMapSources(){
    const map=state.map;
    const osm='<a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap contributors</a>';
    const carto=osm+' · <a href="https://carto.com/attributions" target="_blank" rel="noopener">© CARTO</a>';
    const topo=osm+' · <a href="https://opentopomap.org/" target="_blank" rel="noopener">OpenTopoMap (CC-BY-SA)</a>';
    const dem='<a href="https://registry.opendata.aws/terrain-tiles/" target="_blank" rel="noopener">Mapzen / AWS Terrain Tiles</a> · <a href="https://github.com/tilezen/joerd/blob/master/docs/attribution.md" target="_blank" rel="noopener">terrain data credits</a>';

    try{
      map.addSource("p41-dark",{type:"raster",tiles:["https://basemaps.cartocdn.com/dark_all/{z}/{x}/{y}.png"],tileSize:256,maxzoom:20,attribution:carto});
      map.addLayer({id:"p41-base-dark",type:"raster",source:"p41-dark",layout:{visibility:"none"}});
    }catch(error){console.warn("[Phase 41] Dark basemap unavailable:",error);}

    try{
      map.addSource("p41-classic",{type:"raster",tiles:["https://tile.openstreetmap.org/{z}/{x}/{y}.png"],tileSize:256,maxzoom:19,attribution:osm});
      map.addLayer({id:"p41-base-classic",type:"raster",source:"p41-classic",layout:{visibility:"none"}});
    }catch(error){console.warn("[Phase 41] Classic basemap unavailable:",error);}

    try{
      map.addSource("p41-topo",{type:"raster",tiles:["https://a.tile.opentopomap.org/{z}/{x}/{y}.png","https://b.tile.opentopomap.org/{z}/{x}/{y}.png","https://c.tile.opentopomap.org/{z}/{x}/{y}.png"],tileSize:256,maxzoom:17,attribution:topo});
      map.addLayer({id:"p41-topo-overlay",type:"raster",source:"p41-topo",layout:{visibility:"visible"},paint:{"raster-opacity":0.42}});
      state.topoAvailable=true;
    }catch(error){state.topoAvailable=false;console.warn("[Phase 41] Topographic overlay unavailable:",error);}

    state.terrainAvailable=false;
    try{
      map.addSource("p41-dem",{type:"raster-dem",tiles:["https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png"],encoding:"terrarium",tileSize:256,maxzoom:15,attribution:dem});
      map.addLayer({id:"p41-hillshade",type:"hillshade",source:"p41-dem",layout:{visibility:"visible"},paint:{"hillshade-exaggeration":0.42,"hillshade-shadow-color":"#354451","hillshade-highlight-color":"#f8fbfc","hillshade-accent-color":"#81929a","hillshade-illumination-direction":315}});
      map.setTerrain({source:"p41-dem",exaggeration:Number($("p41Exaggeration")?.value||1.3)});
      state.terrainAvailable=true;
    }catch(error){
      state.terrainAvailable=false;
      console.warn("[Phase 41] 3D DEM terrain unavailable; keeping the topographic basemap:",error);
      setStatus("Topographic map loaded, but 3D elevation could not be enabled: "+(error.message||"DEM terrain error")+".","warning");
    }
  }

  function addGeoLayers(){
    const map=state.map;
    map.addSource("p41-network",{type:"geojson",data:empty(),lineMetrics:true});
    map.addSource("p41-resort-point",{type:"geojson",data:empty()});
    map.addSource("p41-trail-endpoints",{type:"geojson",data:empty()});
    map.addLayer({id:"p41-boundary-fill",type:"fill",source:"p41-network",filter:["==",["get","kind"],"boundary"],paint:{"fill-color":"#b6c9bf","fill-opacity":0.12}});
    map.addLayer({id:"p41-boundary-line",type:"line",source:"p41-network",filter:["==",["get","kind"],"boundary"],paint:{"line-color":"#73938d","line-width":2,"line-dasharray":[3,2]}});
    map.addLayer({id:"p41-lifts",type:"line",source:"p41-network",filter:["==",["get","kind"],"lift"],layout:{"line-cap":"round","line-join":"round"},paint:{"line-color":"#e2a94a","line-width":["interpolate",["linear"],["zoom"],9,1.5,15,3.4],"line-dasharray":[2,1],"line-opacity":0.96}});
    [["beginner","#32a66c"],["intermediate","#347fd1"],["advanced","#dc5148"],["expert","#161a20"],["unclassified","#7d8991"]].forEach(([difficulty,color])=>{
      const filter=["all",["==",["get","kind"],"trail"],["==",["get","difficulty"],difficulty]];
      map.addLayer({id:"p41-casing-"+difficulty,type:"line",source:"p41-network",filter:filter,layout:{"line-cap":"round","line-join":"round"},paint:{"line-color":"#fff","line-width":["interpolate",["linear"],["zoom"],10,3,15,7]}});
      map.addLayer({id:"p41-piste-"+difficulty,type:"line",source:"p41-network",filter:filter,layout:{"line-cap":"round","line-join":"round"},paint:{"line-color":color,"line-width":["interpolate",["linear"],["zoom"],10,1.7,15,4.5],"line-opacity":0.98,"line-dasharray":difficulty==="unclassified"?[1.5,1.5]:[1,0.15]}});
    });
    map.addLayer({id:"p41-selected",type:"line",source:"p41-network",filter:["==",["get","osmId"],""],layout:{"line-cap":"round","line-join":"round"},paint:{"line-color":"#ffd36c","line-width":7}});
    map.addLayer({id:"p41-stations",type:"circle",source:"p41-network",filter:["==",["get","kind"],"station"],paint:{"circle-radius":6,"circle-color":"#f7f8f6","circle-stroke-color":"#283d4b","circle-stroke-width":2}});
    map.addLayer({id:"p41-trail-start",type:"circle",source:"p41-trail-endpoints",filter:["==",["get","role"],"start"],paint:{"circle-radius":7,"circle-color":"#28a36b","circle-stroke-color":"#fff","circle-stroke-width":2.5}});
    map.addLayer({id:"p41-trail-finish",type:"circle",source:"p41-trail-endpoints",filter:["==",["get","role"],"finish"],paint:{"circle-radius":7,"circle-color":"#d94e48","circle-stroke-color":"#fff","circle-stroke-width":2.5}});
    map.addLayer({id:"p41-peaks",type:"circle",source:"p41-network",filter:["==",["get","kind"],"peak"],paint:{"circle-radius":5,"circle-color":"#d5e4e6","circle-stroke-color":"#415d69","circle-stroke-width":1.5}});
    map.addLayer({id:"p41-peak-labels",type:"symbol",source:"p41-network",filter:["==",["get","kind"],"peak"],layout:{"text-field":["coalesce",["get","name"],"Peak"],"text-size":11,"text-offset":[0,1],"text-anchor":"top"},paint:{"text-color":"#2c4755","text-halo-color":"#fff","text-halo-width":1.5}});
    map.addLayer({id:"p41-facilities",type:"circle",source:"p41-network",filter:["==",["get","kind"],"facility"],paint:{"circle-radius":5,"circle-color":"#f0d2a0","circle-stroke-color":"#7c5732","circle-stroke-width":1.5}});
    map.addLayer({id:"p41-resort-marker",type:"circle",source:"p41-resort-point",paint:{"circle-radius":["interpolate",["linear"],["zoom"],8,5,15,9],"circle-color":"#15394c","circle-stroke-color":"#fff","circle-stroke-width":2.5}});
    map.addLayer({id:"p41-resort-label",type:"symbol",source:"p41-resort-point",layout:{"text-field":["get","name"],"text-size":12,"text-offset":[0,1.2],"text-anchor":"top"},paint:{"text-color":"#15394c","text-halo-color":"#fff","text-halo-width":2}});
    const clickable=["p41-lifts","p41-piste-beginner","p41-piste-intermediate","p41-piste-advanced","p41-piste-expert","p41-piste-unclassified","p41-stations","p41-peaks","p41-facilities","p41-boundary-line"];
    map.on("click",event=>{const layers=clickable.filter(id=>map.getLayer(id));const hits=map.queryRenderedFeatures(event.point,{layers:layers});if(hits.length)selectFeature(hits[0]);});
    clickable.forEach(id=>{map.on("mouseenter",id,()=>map.getCanvas().style.cursor="pointer");map.on("mouseleave",id,()=>map.getCanvas().style.cursor="");});
  }

  function showLayer(id,visible){if(state.map&&state.map.getLayer(id))state.map.setLayoutProperty(id,"visibility",visible?"visible":"none");}
  function renderLeafletNetwork(){
    if(!state.leafletMap||!window.L)return;
    if(state.leafletNetwork){state.leafletMap.removeLayer(state.leafletNetwork);state.leafletNetwork=null;}
    const check=id=>!!($(id)&&$(id).checked);
    const features=(state.network.features||[]).filter(feature=>{
      const kind=feature.properties.kind;
      if(kind==="trail"){
        if(!check("p41TrailsToggle"))return false;
        const toggle="p41"+String(feature.properties.difficulty||"unclassified").charAt(0).toUpperCase()+String(feature.properties.difficulty||"unclassified").slice(1)+"Toggle";
        return check(toggle);
      }
      if(kind==="lift")return check("p41LiftsToggle");
      if(kind==="station")return check("p41StationsToggle");
      if(kind==="peak")return check("p41PeaksToggle");
      if(kind==="facility")return check("p41FacilitiesToggle");
      if(kind==="boundary")return check("p41BoundariesToggle");
      return false;
    });
    const collection={type:"FeatureCollection",features:features};
    state.leafletNetwork=window.L.geoJSON(collection,{
      style:feature=>{
        const p=feature.properties||{};
        if(p.kind==="trail"){
          const colors={beginner:"#32a66c",intermediate:"#347fd1",advanced:"#dc5148",expert:"#161a20",unclassified:"#7d8991"};
          return {color:colors[p.difficulty]||colors.unclassified,weight:5,opacity:.96,lineCap:"round",lineJoin:"round"};
        }
        if(p.kind==="lift")return {color:"#e2a94a",weight:3,dashArray:"7 6",opacity:.96};
        if(p.kind==="boundary")return {color:"#73938d",weight:2,dashArray:"4 4",fillColor:"#b6c9bf",fillOpacity:.12};
        return {color:"#496b78",weight:2};
      },
      pointToLayer:(feature,latlng)=>{
        const kind=feature.properties?.kind;
        const color=kind==="peak"?"#d5e4e6":kind==="station"?"#f7f8f6":"#f0d2a0";
        return window.L.circleMarker(latlng,{radius:kind==="peak"?5:6,color:"#344f5e",weight:2,fillColor:color,fillOpacity:.95});
      },
      onEachFeature:(feature,layer)=>layer.on("click",()=>selectFeature(feature))
    }).addTo(state.leafletMap);
  }
  function applyControls(){
    const check=id=>!!($(id)&&$(id).checked);
    if(state.leafletMap&&!state.map){renderLeafletNetwork();return;}
    if(!state.ready||!state.map)return;
    if(state.terrainAvailable){
      if(check("p41TerrainToggle"))state.map.setTerrain({source:"p41-dem",exaggeration:Number($("p41Exaggeration")?.value||1.3)});
      else state.map.setTerrain(null);
    }
    showLayer("p41-hillshade",state.terrainAvailable&&check("p41HillshadeToggle"));
    showLayer("p41-topo-overlay",check("p41ContoursToggle"));
    const trails=check("p41TrailsToggle");
    ["beginner","intermediate","advanced","expert","unclassified"].forEach(kind=>{
      const toggle="p41"+kind.charAt(0).toUpperCase()+kind.slice(1)+"Toggle",on=trails&&check(toggle);
      showLayer("p41-piste-"+kind,on);showLayer("p41-casing-"+kind,on);
    });
    showLayer("p41-selected",trails);showLayer("p41-trail-start",trails);showLayer("p41-trail-finish",trails);
    showLayer("p41-lifts",check("p41LiftsToggle"));showLayer("p41-stations",check("p41StationsToggle"));
    showLayer("p41-peaks",check("p41PeaksToggle"));showLayer("p41-peak-labels",check("p41PeaksToggle"));
    showLayer("p41-facilities",check("p41FacilitiesToggle"));showLayer("p41-boundary-fill",check("p41BoundariesToggle"));showLayer("p41-boundary-line",check("p41BoundariesToggle"));
  }
  function applyStyle(name){
    if(state.leafletMap&&!state.map&&window.L){
      if(state.leafletBase)state.leafletMap.removeLayer(state.leafletBase);
      const urls={
        winter:"https://basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}.png",
        dark:"https://basemaps.cartocdn.com/dark_all/{z}/{x}/{y}.png",
        classic:"https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      };
      state.leafletBase=window.L.tileLayer(urls[name]||urls.winter,{maxZoom:name==="classic"?19:20,attribution:name==="classic"?"© OpenStreetMap contributors":"© CARTO"}).addTo(state.leafletMap);
      return;
    }
    if(!state.ready)return;
    showLayer("p41-base-winter",name==="winter");showLayer("p41-base-dark",name==="dark");showLayer("p41-base-classic",name==="classic");
    if(name==="winter"&&$("p41ContoursToggle"))$("p41ContoursToggle").checked=true;
    if(name==="dark"&&$("p41ContoursToggle"))$("p41ContoursToggle").checked=false;
    applyControls();
  }

  function resetCamera(){if(!state.current)return;if(state.map)state.map.easeTo({center:[Number(state.current.lng),Number(state.current.lat)],zoom:13.2,pitch:58,bearing:-18,duration:1000,essential:true});else if(state.leafletMap)state.leafletMap.setView([Number(state.current.lat),Number(state.current.lng)],13,{animate:true});}

  function mountLeafletFallback(reason){
    if(!window.L)return false;
    const container=$("p41Map");if(!container)return false;
    try{
      if(state.map){try{state.map.remove();}catch(_){}state.map=null;}
      container.innerHTML="";
      container.classList.remove("maplibregl-map");
      container.style.position="";
      const resort=state.current||state.resorts.find(row=>row.id===DEFAULT_ID)||state.resorts[0];
      const center=resort?[Number(resort.lat),Number(resort.lng)]:[36.533,136.827];
      state.leafletMap=window.L.map(container,{scrollWheelZoom:true,zoomControl:true}).setView(center,13);
      state.leafletBase=window.L.tileLayer("https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png",{
        maxZoom:17,
        attribution:'© OpenStreetMap contributors · OpenTopoMap'
      }).addTo(state.leafletMap);
      if(resort)state.leafletMarker=window.L.marker(center).addTo(state.leafletMap).bindPopup(resort.name);
      state.leafletSelection=window.L.layerGroup().addTo(state.leafletMap);
      state.ready=false;state.terrainAvailable=false;state.renderFailureReason=reason||"MapLibre could not initialise.";
      setTerrainControls(false,false);setRenderMode("fallback",state.renderFailureReason);
      setLoading(false);
      const webglFailure=/webgl|gpu|graphics context/i.test(state.renderFailureReason);
      setStatus((webglFailure?"3D WebGL2 initialisation failed: ":"3D map initialisation failed: ")+state.renderFailureReason+". Showing the 2D topographic fallback. Update the browser or graphics driver and enable hardware acceleration to retry 3D rendering.","warning");
      setTimeout(()=>state.leafletMap&&state.leafletMap.invalidateSize(),180);
      return true;
    }catch(error){
      console.error("[Phase 41] Topographic fallback also failed:",error);
      state.leafletMap=null;return false;
    }
  }

  function loadMap(){
    if(state.map)return Promise.resolve(state.map);
    if(state.leafletMap)return Promise.resolve(null);
    if(state.mapPromise)return state.mapPromise;
    state.mapPromise=loadMapLibre().then(lib=>{
      state.map=new lib.Map({
        container:$("p41Map"),style:makeStyle(),center:[136.827,36.533],zoom:13.2,pitch:58,bearing:-18,
        minZoom:5,maxZoom:18,maxPitch:85,renderWorldCopies:false,dragRotate:true,
        touchZoomRotate:true,touchPitch:true,cooperativeGestures:false,attributionControl:{compact:false},
        canvasContextAttributes:{antialias:true}
      });
      state.map.on("error",event=>{
        const message=event?.error?.message||event?.message||"Unknown MapLibre tile/style error";
        console.warn("[Phase 41] MapLibre runtime error:",message,event);
        if(/terrain|dem|tile|glyph|source/i.test(message))setStatus("Map is running with a map-data warning: "+message,"warning");
      });
      try{state.map.addControl(new lib.NavigationControl({showCompass:true,showZoom:true,visualizePitch:true}),"top-right");}catch(error){console.warn("[Phase 41] Navigation control unavailable:",error);}
      try{state.map.addControl(new lib.FullscreenControl(),"top-right");}catch(error){console.warn("[Phase 41] Fullscreen control unavailable:",error);}
      try{state.map.addControl(new lib.ScaleControl({maxWidth:120,unit:"metric"}),"bottom-left");}catch(error){console.warn("[Phase 41] Scale control unavailable:",error);}
      return new Promise((resolve,reject)=>{
        const timeout=setTimeout(()=>reject(new Error("The basic map style did not finish loading. Check basemap connectivity and WebGL2 support.")),30000);
        state.map.once("load",()=>{
          clearTimeout(timeout);
          try{
            state.ready=true;state.renderFailureReason=null;
            addOptionalMapSources();
            setTerrainControls(state.terrainAvailable,state.topoAvailable);
            setRenderMode(state.terrainAvailable?"3d":"2d-dem-unavailable");
            addGeoLayers();
            applyControls();
            if(!state.terrainAvailable)setStatus("Topographic map loaded. 3D elevation tiles are temporarily unavailable, so the map is shown without 3D relief.","warning");
            else setStatus("3D terrain is ready. Loading resort piste and lift geometry…","loading");
            setLoading(false);
            resolve(state.map);
          }catch(error){
            console.error("[Phase 41] Optional 3D/map layers failed; preserving basemap:",error);
            setStatus("Basemap loaded, but one or more optional terrain/map layers could not be added: "+(error.message||"layer error"),"warning");
            setLoading(false);
            resolve(state.map);
          }
        });
      });
    }).catch(error=>{
      const reason=(error?.name==="GPUInitializationError"?"WebGL2 graphics context could not be created: ":"")+(error?.message||String(error||"Unknown map initialisation error"));
      console.error("[Phase 41] MapLibre initialisation failed:",error);
      if(mountLeafletFallback(reason)){
        state.mapPromise=Promise.resolve(null);
        return null;
      }
      state.mapPromise=null;state.ready=false;
      setLoading(true,"Map could not initialise",reason);
      setStatus("Both the 3D map and 2D topographic fallback failed: "+reason,"error");
      throw error;
    });
    return state.mapPromise;
  }

  function overpassQuery(resort){
    const near="(around:6500,"+Number(resort.lat).toFixed(6)+","+Number(resort.lng).toFixed(6)+")";
    const peakNear="(around:9000,"+Number(resort.lat).toFixed(6)+","+Number(resort.lng).toFixed(6)+")";
    return ["[out:json][timeout:22];","(",
      'way["piste:type"="downhill"]'+near+";",
      'way["aerialway"~"^(gondola|chair_lift|mixed_lift|drag_lift|t-bar|j-bar|platter|rope_tow)$"]'+near+";",
      'node["aerialway"="station"]'+near+";",
      'node["natural"="peak"]'+peakNear+";",
      'way["landuse"="winter_sports"]'+peakNear+";",
      'node["amenity"~"^(restaurant|cafe)$"]'+near+";",
      'node["tourism"~"^(alpine_hut|hotel)$"]'+near+";",
      ");","out body geom;"].join("\n");
  }
  function difficultyFor(tags){
    const value=String(tags["piste:difficulty"]||tags.difficulty||"").toLowerCase().replace(/[\s-]+/g,"_");
    if(["novice","easy","very_easy","beginner"].includes(value))return "beginner";
    if(["intermediate","medium","moderate"].includes(value))return "intermediate";
    if(["advanced","difficult","hard"].includes(value))return "advanced";
    if(["expert","extreme","very_difficult"].includes(value))return "expert";
    return "unclassified";
  }
  function toGeoFeature(element){
    const tags=element.tags||{},way=element.type==="way",node=element.type==="node";
    let kind=null,geometry=null;
    if(way&&tags["piste:type"]==="downhill")kind="trail";
    else if(way&&tags.aerialway)kind="lift";
    else if(node&&tags.aerialway==="station")kind="station";
    else if(node&&tags.natural==="peak")kind="peak";
    else if(way&&tags.landuse==="winter_sports")kind="boundary";
    else if(node&&(tags.amenity==="restaurant"||tags.amenity==="cafe"||tags.tourism==="alpine_hut"||tags.tourism==="hotel"))kind="facility";
    if(!kind)return null;
    if(node&&Number.isFinite(Number(element.lat))&&Number.isFinite(Number(element.lon)))geometry={type:"Point",coordinates:[Number(element.lon),Number(element.lat)]};
    else if(way&&Array.isArray(element.geometry)&&element.geometry.length>=2){
      const coords=element.geometry.filter(point=>Number.isFinite(Number(point.lat))&&Number.isFinite(Number(point.lon))).map(point=>[Number(point.lon),Number(point.lat)]);
      if(coords.length<2)return null;
      const closed=kind==="boundary"&&coords.length>=4&&coords[0][0]===coords[coords.length-1][0]&&coords[0][1]===coords[coords.length-1][1];
      geometry=closed?{type:"Polygon",coordinates:[coords]}:{type:"LineString",coordinates:coords};
    }else return null;
    return {type:"Feature",id:element.type+"/"+element.id,properties:{
      osmId:String(element.id),osmType:element.type,kind:kind,name:tags.name||tags["name:en"]||"",ref:tags.ref||"",
      difficulty:kind==="trail"?difficultyFor(tags):"",aerialway:tags.aerialway||"",amenity:tags.amenity||"",tourism:tags.tourism||"",
      operator:tags.operator||"",source:"OpenStreetMap community mapping"
    },geometry:geometry};
  }
  function toCollection(data){return {type:"FeatureCollection",features:(data.elements||[]).map(toGeoFeature).filter(Boolean)};}
  function cacheKey(id){return CACHE_PREFIX+id;}
  function readCache(id){try{const cached=JSON.parse(localStorage.getItem(cacheKey(id))||"null");return cached&&cached.savedAt&&Date.now()-cached.savedAt<CACHE_TTL&&cached.collection?cached:null;}catch(_){return null;}}
  function writeCache(id,collection){try{localStorage.setItem(cacheKey(id),JSON.stringify({savedAt:Date.now(),collection:collection}));}catch(_){}}
  async function requestOverpass(resort,requestId){
    let lastError=null;
    for(const endpoint of OVERPASS){
      const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),24000);
      try{
        const response=await fetch(endpoint+"?data="+encodeURIComponent(overpassQuery(resort)),{signal:controller.signal,headers:{Accept:"application/json"}});
        if(!response.ok)throw new Error("OpenStreetMap query returned HTTP "+response.status);
        const data=await response.json();if(requestId!==state.requestId)return null;
        if(!data||!Array.isArray(data.elements))throw new Error("OpenStreetMap returned an unexpected response.");
        return toCollection(data);
      }catch(error){lastError=error;}finally{clearTimeout(timeout);}
    }
    throw lastError||new Error("OpenStreetMap data services are unavailable.");
  }
  // Lazy, bounded 3D previews for the resort directory. Only cards near the viewport
  // receive a WebGL context; off-screen previews are destroyed to protect GPU memory.
  const cardPreview={observer:null,records:new Map(),active:new Map(),queue:[],busy:0,maxActive:3,maxConcurrent:2};
  function cardMapBadge(record,label,mode){
    const badge=record.element.querySelector(".p41-card-map-mode");
    if(badge){badge.textContent=label;badge.dataset.mode=mode||"loading";}
  }
  function cardPreviewStyle(){
    const osm='<a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap</a>';
    const carto=osm+' · <a href="https://carto.com/attributions" target="_blank" rel="noopener">© CARTO</a>';
    const topo=osm+' · <a href="https://opentopomap.org/" target="_blank" rel="noopener">OpenTopoMap (CC-BY-SA)</a>';
    return {version:8,glyphs:"https://demotiles.maplibre.org/font/{fontstack}/{range}.pbf",
      sources:{
        "card-base":{type:"raster",tiles:["https://basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}.png"],tileSize:256,maxzoom:20,attribution:carto},
        "card-topo":{type:"raster",tiles:["https://a.tile.opentopomap.org/{z}/{x}/{y}.png","https://b.tile.opentopomap.org/{z}/{x}/{y}.png","https://c.tile.opentopomap.org/{z}/{x}/{y}.png"],tileSize:256,maxzoom:17,attribution:topo}
      },
      layers:[
        {id:"card-bg",type:"background",paint:{"background-color":"#dce7e9"}},
        {id:"card-base-layer",type:"raster",source:"card-base"},
        {id:"card-topo-layer",type:"raster",source:"card-topo",paint:{"raster-opacity":0.34}}
      ]};
  }
  function cardNetworkLayers(map){
    let terrain=false;
    try{
      map.addSource("card-dem",{type:"raster-dem",tiles:["https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png"],encoding:"terrarium",tileSize:256,maxzoom:15,attribution:'Mapzen / AWS Terrain Tiles'});
      map.addLayer({id:"card-hillshade",type:"hillshade",source:"card-dem",paint:{"hillshade-exaggeration":0.38,"hillshade-shadow-color":"#334b4f","hillshade-highlight-color":"#f5f7ef","hillshade-accent-color":"#81938b","hillshade-illumination-direction":315}});
      map.setTerrain({source:"card-dem",exaggeration:1.35});terrain=true;
    }catch(error){console.warn("[Phase 41] Card DEM terrain unavailable:",error);}
    map.addSource("card-network",{type:"geojson",data:empty()});
    const colors={beginner:"#36a66b",intermediate:"#347fd1",advanced:"#df574e",expert:"#171b20",unclassified:"#7e8990"};
    Object.entries(colors).forEach(([difficulty,color])=>{
      map.addLayer({id:"card-piste-"+difficulty,type:"line",source:"card-network",filter:["all",["==",["get","kind"],"trail"],["==",["get","difficulty"],difficulty]],layout:{"line-cap":"round","line-join":"round"},paint:{"line-color":"#fff","line-width":4,"line-opacity":0.9}});
      map.addLayer({id:"card-run-"+difficulty,type:"line",source:"card-network",filter:["all",["==",["get","kind"],"trail"],["==",["get","difficulty"],difficulty]],layout:{"line-cap":"round","line-join":"round"},paint:{"line-color":color,"line-width":2.4,"line-opacity":0.98}});
    });
    map.addLayer({id:"card-lifts",type:"line",source:"card-network",filter:["==",["get","kind"],"lift"],layout:{"line-cap":"round","line-join":"round"},paint:{"line-color":"#d89b3e","line-width":1.8,"line-dasharray":[2,1],"line-opacity":0.95}});
    return terrain;
  }
  async function cardPreviewNetwork(resort){
    const cached=readCache(resort.id);
    if(cached)return cached.collection;
    let lastError=null;
    for(const endpoint of OVERPASS){
      const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),18000);
      try{
        const response=await fetch(endpoint+"?data="+encodeURIComponent(overpassQuery(resort)),{signal:controller.signal,headers:{Accept:"application/json"}});
        if(!response.ok)throw new Error("OpenStreetMap HTTP "+response.status);
        const data=await response.json();
        if(!data||!Array.isArray(data.elements))throw new Error("Unexpected OpenStreetMap response");
        const collection=toCollection(data);writeCache(resort.id,collection);return collection;
      }catch(error){lastError=error;}finally{clearTimeout(timeout);}
    }
    throw lastError||new Error("OpenStreetMap data unavailable");
  }
  function renderCardLeafletNetwork(record,collection){
    if(!record.leafletMap||!window.L)return;
    if(record.leafletNetwork){record.leafletMap.removeLayer(record.leafletNetwork);record.leafletNetwork=null;}
    const features=(collection.features||[]).filter(feature=>["trail","lift","peak","station"].includes(feature.properties?.kind));
    record.leafletNetwork=window.L.geoJSON({type:"FeatureCollection",features},{
      style:feature=>{
        const p=feature.properties||{};
        const colors={beginner:"#36a66b",intermediate:"#347fd1",advanced:"#df574e",expert:"#171b20",unclassified:"#7e8990"};
        return p.kind==="trail"?{color:colors[p.difficulty]||colors.unclassified,weight:3,opacity:0.98,lineCap:"round"}:p.kind==="lift"?{color:"#d89b3e",weight:2,dashArray:"5 5"}:{color:"#496b78",weight:2};
      },
      pointToLayer:(feature,latlng)=>window.L.circleMarker(latlng,{radius:3,color:"#fff",weight:1,fillColor:"#355765",fillOpacity:1})
    }).addTo(record.leafletMap);
    const pistes=features.filter(f=>f.properties?.kind==="trail").length;
    cardMapBadge(record,pistes?pistes+" MAPPED PISTES":"TERRAIN ONLY", "2d");
  }
  function mountCardLeaflet(record,resort){
    if(!window.L)throw new Error("Neither WebGL2 nor Leaflet is available.");
    const map=window.L.map(record.canvas,{zoomControl:false,attributionControl:false,scrollWheelZoom:false,dragging:false,doubleClickZoom:false,touchZoom:false,keyboard:false,boxZoom:false,preferCanvas:true});
    record.leafletMap=map;
    window.L.tileLayer("https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png",{maxZoom:17,attribution:"© OpenStreetMap contributors · OpenTopoMap"}).addTo(map);
    map.setView([Number(resort.lat),Number(resort.lng)],12,{animate:false});
    cardMapBadge(record,"2D TOPOGRAPHIC FALLBACK","2d");
    setTimeout(()=>{if(record.leafletMap)record.leafletMap.invalidateSize({pan:false});},80);
    record.status="ready";
    cardPreviewNetwork(resort).then(collection=>{if(record.leafletMap)renderCardLeafletNetwork(record,collection);}).catch(()=>{if(record.leafletMap)cardMapBadge(record,"TERRAIN · PISTES UNAVAILABLE","2d");});
  }
  async function mountCardMap(record){
    const resort=state.resorts.find(row=>row.id===record.id);
    if(!resort||!record.visible||!record.element.isConnected)return;
    const token=++record.token;record.status="loading";record.lastUsed=Date.now();
    cardPreview.active.set(record.key,record);cardPreview.busy++;
    cardMapBadge(record,"3D TERRAIN · LOADING","loading");
    try{
      const lib=await loadMapLibre();
      if(token!==record.token||!record.visible||!record.element.isConnected)return;
      if(typeof lib.supported==="function"&&!lib.supported({failIfMajorPerformanceCaveat:false})){
        mountCardLeaflet(record,resort);return;
      }
      const bearing=(Array.from(record.id).reduce((sum,ch)=>sum+ch.charCodeAt(0),0)%70)-35;
      const map=new lib.Map({container:record.canvas,style:cardPreviewStyle(),center:[Number(resort.lng),Number(resort.lat)],zoom:12.15,pitch:62,bearing,
        minZoom:10,maxZoom:15,maxPitch:72,interactive:false,attributionControl:false,renderWorldCopies:false,canvasContextAttributes:{antialias:false}});
      record.map=map;
      await new Promise((resolve,reject)=>{
        const timeout=setTimeout(()=>reject(new Error("Preview map load timed out")),22000);
        map.once("load",()=>{clearTimeout(timeout);resolve();});
        map.once("error",event=>{const message=event?.error?.message||"";if(/webgl|gpu|context/i.test(message)){clearTimeout(timeout);reject(event.error);}});
      });
      if(token!==record.token||!record.visible||!record.element.isConnected)return;
      record.terrain=cardNetworkLayers(map);
      cardMapBadge(record,record.terrain?"3D TERRAIN · PISTES LOADING":"2D TOPOGRAPHIC · DEM UNAVAILABLE",record.terrain?"3d":"2d");
      let collection=empty();
      try{collection=await cardPreviewNetwork(resort);}
      catch(error){if(token===record.token&&record.map)cardMapBadge(record,record.terrain?"3D TERRAIN · PISTE DATA UNAVAILABLE":"2D MAP · PISTE DATA UNAVAILABLE",record.terrain?"3d":"2d");return;}
      if(token!==record.token||!record.visible||!record.map)return;
      if(map.getSource("card-network"))map.getSource("card-network").setData(collection);
      const counts=collection.features||[],pistes=counts.filter(f=>f.properties?.kind==="trail").length,lifts=counts.filter(f=>f.properties?.kind==="lift").length;
      if(record.terrain)cardMapBadge(record,pistes?pistes+" MAPPED PISTES"+(lifts?" · "+lifts+" LIFTS":""):"3D TERRAIN · NO PISTE DATA","3d");
      else cardMapBadge(record,pistes?pistes+" PISTES · 2D MAP":"2D TERRAIN · NO PISTE DATA","2d");
      record.status="ready";
    }catch(error){
      if(token!==record.token)return;
      console.warn("[Phase 41] Resort card 3D preview fallback:",resort.name,error);
      if(record.map){try{record.map.remove();}catch(_){}record.map=null;}
      try{mountCardLeaflet(record,resort);}
      catch(fallbackError){cardMapBadge(record,"MAP PREVIEW UNAVAILABLE","error");record.canvas.innerHTML='<span class="p41-card-map-error">Map preview unavailable</span>';console.warn("[Phase 41] Card map fallback failed:",fallbackError);}
    }finally{
      cardPreview.busy=Math.max(0,cardPreview.busy-1);pumpCardPreviewQueue();
    }
  }
  function disposeCardMap(record){
    record.token++;record.status="idle";
    if(record.map){try{record.map.remove();}catch(_){}record.map=null;}
    if(record.leafletMap){try{record.leafletMap.remove();}catch(_){}record.leafletMap=null;record.leafletNetwork=null;}
    cardPreview.active.delete(record.key);
    cardMapBadge(record,"3D TERRAIN · SCROLL TO LOAD","idle");
  }
  function pumpCardPreviewQueue(){
    while(cardPreview.busy<cardPreview.maxConcurrent&&cardPreview.active.size<cardPreview.maxActive&&cardPreview.queue.length){
      const record=cardPreview.queue.shift();
      if(record&&record.visible&&record.status==="queued")mountCardMap(record);
    }
  }
  function observeCardPreview(element){
    const key=element.dataset.p41CardMap,id=element.dataset.p41ResortId||key;if(!key||!id||cardPreview.records.has(key))return;
    const record={key,id,element,canvas:element.querySelector(".p41-card-map-canvas"),visible:false,status:"idle",token:0,map:null,leafletMap:null,leafletNetwork:null,terrain:false};
    if(!record.canvas)return;
    cardPreview.records.set(key,record);
    if(!("IntersectionObserver"in window)){record.visible=true;record.status="queued";cardPreview.queue.push(record);pumpCardPreviewQueue();return;}
    if(!cardPreview.observer){
      cardPreview.observer=new IntersectionObserver(entries=>{
        entries.forEach(entry=>{
          const item=cardPreview.records.get(entry.target.dataset.p41CardMap);if(!item)return;
          if(entry.isIntersecting){
            item.visible=true;item.lastUsed=Date.now();
            if(item.status==="idle"){item.status="queued";cardPreview.queue.push(item);}
          }else if(item.visible){
            item.visible=false;cardPreview.queue=cardPreview.queue.filter(queued=>queued!==item);
            if(cardPreview.active.has(item.id))disposeCardMap(item);
          }
        });
        pumpCardPreviewQueue();
      },{rootMargin:"90px 0px"});
    }
    cardPreview.observer.observe(element);
  }
  function observeAllCardPreviews(root){
    cardPreview.records.forEach(record=>{if(!record.element.isConnected){if(cardPreview.observer)cardPreview.observer.unobserve(record.element);if(cardPreview.active.has(record.id))disposeCardMap(record);cardPreview.records.delete(record.id);}});
    (root||document).querySelectorAll("[data-p41-card-map]").forEach(observeCardPreview);
  }
  function initCardPreviewObserver(){
    observeAllCardPreviews();
    const grid=$("trailLibraryGrid");if(!grid||!window.MutationObserver)return;
    const mutation=new MutationObserver(()=>observeAllCardPreviews(grid));
    mutation.observe(grid,{childList:true,subtree:true});
  }
  function applyNetwork(collection){
    state.network=collection||empty();
    window.dispatchEvent(new CustomEvent("yukiterra:piste-network",{detail:{resort:state.current,collection:state.network}}));
    if(state.ready&&state.map&&state.map.getSource("p41-network")){
      state.map.getSource("p41-network").setData(state.network);
    }else if(state.leafletMap){
      renderLeafletNetwork();
    }
  }
  function counts(collection){const count=kind=>(collection.features||[]).filter(f=>f.properties.kind===kind).length;return{trails:count("trail"),lifts:count("lift"),stations:count("station"),peaks:count("peak"),facilities:count("facility")};}
  function reportNetwork(collection,cached,savedAt){
    const c=counts(collection),parts=[c.trails+" mapped downhill pistes",c.lifts+" mapped lifts"];
    if(c.stations)parts.push(c.stations+" stations");if(c.peaks)parts.push(c.peaks+" peaks");if(c.facilities)parts.push(c.facilities+" facilities");
    const renderMode=state.leafletMap?" · 2D topographic fallback"+(state.renderFailureReason?" · "+state.renderFailureReason:""):(state.terrainAvailable?" · 3D DEM terrain":" · basemap without DEM relief");
    if(c.trails||c.lifts){
      const time=savedAt?new Date(savedAt).toLocaleTimeString("en-JP",{hour:"2-digit",minute:"2-digit",timeZone:"Asia/Tokyo"}):"";
      setStatus(parts.join(" · ")+(cached?" · cached OSM data":" · live OSM query")+renderMode+(time?" · retrieved "+time+" JST":"")+". Community mapping, not operator-verified; opening status is not supplied.","success");
    }else{
      const surface=state.leafletMap?"The 2D topographic fallback remains available"+(state.renderFailureReason?" because "+state.renderFailureReason:"")+".":(state.terrainAvailable?"3D DEM terrain remains available.":"The basemap remains available without DEM relief.");
      setStatus("No mapped downhill piste or lift geometry was returned for "+(state.current?.name||"this resort")+". This does not mean the resort has no runs. "+surface+" Check the official resort map.","warning");
    }
  }
  async function loadResortNetwork(resort,force){
    const requestId=state.requestId,cached=!force?readCache(resort.id):null;
    if(cached){applyNetwork(cached.collection);setLoading(false);reportNetwork(cached.collection,true,cached.savedAt);return;}
    setStatus("Loading mapped downhill pistes, lift lines and mountain features from OpenStreetMap…","loading");
    try{
      const collection=await requestOverpass(resort,requestId);if(!collection||requestId!==state.requestId)return;
      writeCache(resort.id,collection);applyNetwork(collection);setLoading(false);reportNetwork(collection,false,Date.now());
    }catch(error){
      if(requestId!==state.requestId)return;
      applyNetwork(empty());setLoading(false);
      setStatus("OpenStreetMap geometry is unavailable: "+(error.message||"network error")+". "+(state.leafletMap?"The 2D topographic map remains available"+(state.renderFailureReason?" because "+state.renderFailureReason:"")+".":(state.terrainAvailable?"3D terrain remains interactive.":"The base map remains available."))+" Retry or use the official resort map.","warning");
    }
  }
  function haversine(a,b){
    const rad=value=>value*Math.PI/180,latA=rad(a[1]),latB=rad(b[1]),dLat=rad(b[1]-a[1]),dLng=rad(b[0]-a[0]);
    const h=Math.sin(dLat/2)**2+Math.cos(latA)*Math.cos(latB)*Math.sin(dLng/2)**2;
    return 6371008.8*2*Math.atan2(Math.sqrt(h),Math.sqrt(1-h));
  }
  function lineLength(coords){let total=0;for(let i=1;i<coords.length;i++)total+=haversine(coords[i-1],coords[i]);return total;}
  function addFact(box,label,value){
    if(value===undefined||value===null||value==="")return;
    const item=document.createElement("div");item.className="p41-fact";
    const strong=document.createElement("b");strong.textContent=String(value);
    const caption=document.createElement("span");caption.textContent=label;
    item.append(strong,caption);box.appendChild(item);
  }
  function closeFeature(){
    const panel=$("p41FeaturePanel"),profile=$("p41ElevationProfile");
    if(panel)panel.hidden=true;if(profile)profile.hidden=true;
    if(state.ready&&state.map&&state.map.getLayer("p41-selected"))state.map.setFilter("p41-selected",["==",["get","osmId"],""]);
    if(state.ready&&state.map&&state.map.getSource("p41-trail-endpoints"))state.map.getSource("p41-trail-endpoints").setData(empty());
    if(state.leafletSelection)state.leafletSelection.clearLayers();
  }
  function featureKind(kind){return({trail:"Mapped downhill piste",lift:"Mapped cableway / lift",station:"Lift station",peak:"Mountain peak",facility:"Mountain facility",boundary:"Mapped winter-sports area"})[kind]||"Map feature";}
  function selectFeature(feature){
    if(!feature||!feature.properties)return;
    const props=feature.properties,geometry=feature.geometry||{},token=++state.featureToken;
    const panel=$("p41FeaturePanel"),facts=$("p41FeatureFacts");if(!panel||!facts)return;
    panel.hidden=false;facts.innerHTML="";
    if(state.ready&&state.map&&state.map.getLayer("p41-selected"))state.map.setFilter("p41-selected",["==",["get","osmId"],""]);
    if(state.ready&&state.map&&state.map.getSource("p41-trail-endpoints"))state.map.getSource("p41-trail-endpoints").setData(empty());
    if(state.leafletSelection)state.leafletSelection.clearLayers();
    const profilePanel=$("p41ElevationProfile");if(profilePanel)profilePanel.hidden=true;
    setText("p41FeatureName",props.name||props.ref||featureKind(props.kind));
    setText("p41FeatureType",featureKind(props.kind));
    if(props.kind==="trail"){
      const coords=geometry.type==="LineString"?geometry.coordinates:[],length=lineLength(coords);
      addFact(facts,"Difficulty",({beginner:"Beginner · OSM tag",intermediate:"Intermediate · OSM tag",advanced:"Advanced · OSM tag",expert:"Expert · OSM tag",unclassified:"Difficulty not tagged"})[props.difficulty]||"Difficulty not tagged");
      if(length>0)addFact(facts,"Mapped geometry length",(length/1000).toFixed(2)+" km");
      addFact(facts,"OSM feature","way/"+props.osmId);
      if(coords.length>=2){
        addFact(facts,"Trail start",coords[0][1].toFixed(5)+", "+coords[0][0].toFixed(5));
        addFact(facts,"Trail end",coords[coords.length-1][1].toFixed(5)+", "+coords[coords.length-1][0].toFixed(5));
        if(state.ready&&state.map&&state.map.getSource("p41-trail-endpoints")){
          state.map.getSource("p41-trail-endpoints").setData({type:"FeatureCollection",features:[
            {type:"Feature",properties:{role:"start"},geometry:{type:"Point",coordinates:coords[0]}},
            {type:"Feature",properties:{role:"finish"},geometry:{type:"Point",coordinates:coords[coords.length-1]}}
          ]});
        }
        if(state.leafletSelection&&window.L){
          window.L.geoJSON(feature,{style:{color:"#ffd36c",weight:7,opacity:1}}).addTo(state.leafletSelection);
          window.L.circleMarker([coords[0][1],coords[0][0]],{radius:7,color:"#fff",weight:2,fillColor:"#28a36b",fillOpacity:1}).addTo(state.leafletSelection);
          window.L.circleMarker([coords[coords.length-1][1],coords[coords.length-1][0]],{radius:7,color:"#fff",weight:2,fillColor:"#d94e48",fillOpacity:1}).addTo(state.leafletSelection);
        }
      }
      setText("p41FeatureCaveat","Community-mapped OpenStreetMap line. It has not been matched to the operator's current piste drawing. Calculated line length is not a published resort distance. Operating status is unknown.");
      $("p41ElevationProfile").hidden=false;setText("p41ProfileChart","Sampling terrain elevations from the DEM…");setText("p41ProfileStats","");
      sampleElevationProfile(coords,token);
      if(state.ready&&state.map)state.map.setFilter("p41-selected",["==",["get","osmId"],String(props.osmId)]);
    }else if(props.kind==="lift"){
      addFact(facts,"Mapped cableway type",props.aerialway||"Not tagged");
      addFact(facts,"Mapped geometry length",(lineLength(geometry.coordinates||[])/1000).toFixed(2)+" km");
      addFact(facts,"OSM feature","way/"+props.osmId);
      setText("p41FeatureCaveat","Community-mapped cableway geometry. It does not verify today's operating status, capacity, direction or exact boarding points.");
    }else{
      if(props.ele)addFact(facts,"Tagged elevation",props.ele);
      if(props.amenity)addFact(facts,"Amenity",props.amenity);
      if(props.tourism)addFact(facts,"Tourism",props.tourism);
      addFact(facts,"OSM feature",props.osmType+"/"+props.osmId);
      setText("p41FeatureCaveat","Location and tags come from community OpenStreetMap data. Confirm facilities and mountain access with the resort.");
    }
    const source=$("p41FeatureSource");
    if(source){source.href="https://www.openstreetmap.org/"+encodeURIComponent(props.osmType||"way")+"/"+encodeURIComponent(props.osmId);source.textContent="Open original OpenStreetMap feature ↗";}
    const center=geometry.type==="Point"?geometry.coordinates:(geometry.type==="LineString"&&geometry.coordinates.length?geometry.coordinates[Math.floor(geometry.coordinates.length/2)]:null);
    if(center){
      if(state.ready&&state.map)state.map.easeTo({center:center,zoom:Math.max(state.map.getZoom(),14.5),duration:650});
      else if(state.leafletMap)state.leafletMap.setView([center[1],center[0]],Math.max(state.leafletMap.getZoom(),14),{animate:true});
    }
  }
  async function sampleElevationProfile(coords,token){
    if(!state.ready||!state.map.queryTerrainElevation||coords.length<2){setText("p41ProfileChart","DEM elevation samples are unavailable.");return;}
    const total=lineLength(coords);if(total<20){setText("p41ProfileChart","The mapped line is too short for a terrain profile.");return;}
    const lengths=[],cumulative=[0];let distance=0;
    for(let i=1;i<coords.length;i++){const d=haversine(coords[i-1],coords[i]);lengths.push(d);distance+=d;cumulative.push(distance);}
    await new Promise(resolve=>{if(state.map.loaded())resolve();else state.map.once("idle",resolve);});
    if(token!==state.featureToken)return;
    const n=Math.min(90,Math.max(20,Math.ceil(total/70))),samples=[];
    for(let i=0;i<=n;i++){
      const target=total*i/n;let segment=0;while(segment<cumulative.length-2&&cumulative[segment+1]<target)segment++;
      const fraction=Math.max(0,Math.min(1,(target-cumulative[segment])/(lengths[segment]||1)));
      const a=coords[segment],b=coords[segment+1],point=[a[0]+(b[0]-a[0])*fraction,a[1]+(b[1]-a[1])*fraction];
      let elevation=null;try{const value=state.map.queryTerrainElevation(point,{exaggerated:false});if(Number.isFinite(value))elevation=value;}catch(_){}
      samples.push({distance:target,elevation:elevation});
    }
    if(token!==state.featureToken)return;
    const valid=samples.filter(s=>Number.isFinite(s.elevation));
    if(valid.length<Math.max(8,Math.floor(samples.length*.65))){setText("p41ProfileChart","DEM samples are not sufficiently available along this line. Zoom in or retry after terrain tiles load.");return;}
    const low=Math.min(...valid.map(s=>s.elevation)),high=Math.max(...valid.map(s=>s.elevation)),first=valid[0].elevation,last=valid[valid.length-1].elevation,span=Math.max(1,high-low);
    const points=valid.map(s=>(12+s.distance/total*616).toFixed(1)+","+(148-(s.elevation-low)/span*136).toFixed(1)).join(" ");
    const chart=$("p41ProfileChart");
    if(chart)chart.innerHTML='<svg viewBox="0 0 640 160" role="img" aria-label="Approximate DEM elevation profile along selected mapped line"><polyline points="'+points+'" fill="none" stroke="#2c7186" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><line x1="12" y1="148" x2="628" y2="148" stroke="#aabcc2" stroke-width="1"/></svg>';
    let maxSlope=0;for(let i=1;i<valid.length;i++){const horizontal=valid[i].distance-valid[i-1].distance;if(horizontal>0)maxSlope=Math.max(maxSlope,Math.atan2(Math.abs(valid[i].elevation-valid[i-1].elevation),horizontal)*180/Math.PI);}
    setText("p41ProfileStats","Start "+first.toFixed(0)+" m · End "+last.toFixed(0)+" m · High "+high.toFixed(0)+" m · Low "+low.toFixed(0)+" m · Net descent "+(first-last).toFixed(0)+" m · Max sampled slope "+maxSlope.toFixed(1)+"° · "+(total/1000).toFixed(2)+" km");
  }
  function renderResortFacts(resort){
    setText("p41SelectedResortName",resort.name);
    const facts=$("p41MountainFacts");if(facts){
      facts.innerHTML="";const stats=resort.mountainStats||{};
      [["Summit",stats.summitElevationM,"m"],["Vertical drop",stats.verticalDropM,"m"],["Courses",stats.courses,""],["Lifts",stats.lifts,""],["Longest run",stats.longestRunM,"m"]].forEach(([label,value,unit])=>{
        if(value===undefined||value===null||value==="")return;
        addFact(facts,label,Number(value).toLocaleString("en-US")+(unit?" "+unit:""));
      });
    }
    const note=[];
    if(resort.statsStatus)note.push("Directory status: "+resort.statsStatus+".");
    if(resort.mountainStats?.sourceName)note.push("Reference: "+resort.mountainStats.sourceName+(resort.mountainStats.sourceSeason?" · "+resort.mountainStats.sourceSeason:"")+".");
    note.push("The directory coordinate is a resort locator, not a verified entrance, lift station or trailhead.");
    if(resort.id==="iox-arosa")note.push("The operator publishes seven named courses with lengths. OSM geometry is community mapping and has not been matched one-to-one with those courses.");
    setText("p41ResortDataNote",note.join(" "));
    const official=$("p41OfficialLink");
    if(official){official.href=resort.id==="iox-arosa"?"https://iox-arosa.jp/gelande":(resort.trailMapUrl||resort.official||"#");official.textContent=resort.id==="iox-arosa"?"Official piste status, course list & map ↗":(resort.trailMapUrl?"Operator trail map / resort guide ↗":"Official resort website ↗");}
    const osm=$("p41OsmLink");
    if(osm){osm.href="https://www.openstreetmap.org/#map=14/"+Number(resort.lat).toFixed(5)+"/"+Number(resort.lng).toFixed(5);osm.textContent="Open resort area in OpenStreetMap ↗";}
  }
  async function selectResort(id,scrollToMap){
    try{
      await loadResorts();
      const resort=state.resorts.find(r=>r.id===id)||state.resorts.find(r=>r.id===DEFAULT_ID)||state.resorts[0];
      if(!resort)throw new Error("No resort coordinates are available.");
      if($("p41RegionSelect")?.value&&$("p41RegionSelect").value!==resort.prefecture)$("p41RegionSelect").value="";
      populateResorts(resort.id);state.current=resort;state.requestId++;closeFeature();renderResortFacts(resort);
      if(scrollToMap)$("p41Engine")?.scrollIntoView({behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth",block:"start"});
      setStatus("Selected "+resort.name+". Loading terrain and available community-mapped piste data…","loading");
      setLoading(true,"Loading mountain map","Opening the topographic map and resort-specific map data.");
      await loadMap();
      if(state.map){
        state.map.flyTo({center:[Number(resort.lng),Number(resort.lat)],zoom:13.2,pitch:58,bearing:-18,duration:1100,essential:true});
        state.map.getSource("p41-resort-point").setData({type:"FeatureCollection",features:[{type:"Feature",properties:{name:resort.name},geometry:{type:"Point",coordinates:[Number(resort.lng),Number(resort.lat)]}}]});
      }else if(state.leafletMap){
        state.leafletMap.setView([Number(resort.lat),Number(resort.lng)],13,{animate:true});
        if(state.leafletMarker)state.leafletMarker.setLatLng([Number(resort.lat),Number(resort.lng)]).setPopupContent(resort.name);
        else state.leafletMarker=window.L.marker([Number(resort.lat),Number(resort.lng)]).addTo(state.leafletMap).bindPopup(resort.name);
        setTimeout(()=>state.leafletMap&&state.leafletMap.invalidateSize(),150);
      }else{
        throw new Error("Neither the 3D map nor the 2D topographic fallback is available.");
      }
      await loadResortNetwork(resort,false);return true;
    }catch(error){
      setLoading(false,"Map initialisation failed",error.message||"Try again when the map service is available.");
      setStatus("Map could not be opened: "+(error.message||"unknown error"),"error");
      return false;
    }
  }
  function wireControls(){
    $("p41RegionSelect")?.addEventListener("change",()=>{populateResorts();if($("p41ResortSelect")?.value)selectResort($("p41ResortSelect").value,false);});
    $("p41ResortSelect")?.addEventListener("change",event=>selectResort(event.target.value,false));
    $("p41StyleSelect")?.addEventListener("change",event=>applyStyle(event.target.value));
    $("p41ResetCamera")?.addEventListener("click",resetCamera);
    $("p41RetryData")?.addEventListener("click",()=>{if(state.current){state.requestId++;loadResortNetwork(state.current,true);}});
    $("p41Retry3D")?.addEventListener("click",()=>{
      const resortId=state.current?.id||DEFAULT_ID;
      if(state.leafletMap){try{state.leafletMap.remove();}catch(_){}}
      state.leafletMap=null;state.leafletMarker=null;state.leafletBase=null;state.leafletNetwork=null;state.leafletSelection=null;
      const container=$("p41Map");
      if(container){
        container.innerHTML="";
        container.classList.remove("leaflet-container","leaflet-touch","leaflet-fade-anim","leaflet-grab","leaflet-touch-drag","leaflet-touch-zoom");
      }
      state.map=null;state.mapPromise=null;state.ready=false;state.terrainAvailable=false;state.topoAvailable=false;state.renderFailureReason=null;
      setRenderMode("loading");setLoading(true,"Retrying 3D terrain","Checking WebGL2 and restarting MapLibre.");
      selectResort(resortId,false);
    });

    $("p41CloseFeature")?.addEventListener("click",closeFeature);
    ["p41TerrainToggle","p41HillshadeToggle","p41ContoursToggle","p41TrailsToggle","p41BeginnerToggle","p41IntermediateToggle","p41AdvancedToggle","p41ExpertToggle","p41UnclassifiedToggle","p41LiftsToggle","p41StationsToggle","p41PeaksToggle","p41FacilitiesToggle","p41BoundariesToggle"].forEach(id=>$(id)?.addEventListener("change",applyControls));
    $("p41Exaggeration")?.addEventListener("input",event=>{
      setText("p41ExaggerationValue",Number(event.target.value).toFixed(1)+"×");
      if(state.ready&&state.map&&state.terrainAvailable&&$("p41TerrainToggle")?.checked)state.map.setTerrain({source:"p41-dem",exaggeration:Number(event.target.value)});
    });
  }
  function startEngine(){
    if(state.started)return;state.started=true;
    setLoading(true,"Starting 3D terrain engine","Loading MapLibre and the selected resort elevation surface.");
    setStatus("Initialising MapLibre 3D terrain…","loading");
    loadResorts().then(()=>loadMap()).then(()=>selectResort($("p41ResortSelect")?.value||DEFAULT_ID,false)).catch(error=>{
      state.started=false;setLoading(true,"3D map unavailable",error.message||"Map initialisation failed.");setStatus(error.message||"Map initialisation failed.","error");
    });
  }
  function init(){
    if(state.initialised)return;state.initialised=true;wireControls();initCardPreviewObserver();
    loadResorts().then(()=>populateResorts(requestedResortId())).catch(error=>setStatus("Resort directory could not be loaded: "+error.message,"error"));
    const shell=$("p41Engine");if(!shell)return;
    if(!("IntersectionObserver"in window)){startEngine();return;}
    const observer=new IntersectionObserver(entries=>{if(entries.some(entry=>entry.isIntersecting)){observer.disconnect();startEngine();}},{rootMargin:"180px 0px"});
    observer.observe(shell);
    window.P41TrailMap=Object.freeze({
      selectResort:selectResort,
      getSnapshot:()=>({resort:state.current,collection:state.network}),
      selectFeatureById:(osmId)=>{const feature=(state.network.features||[]).find(item=>String(item.properties?.osmId)===String(osmId));if(feature)selectFeature(feature);return !!feature;},
      observeCardPreviews:root=>observeAllCardPreviews(root||document),
      refresh:()=>state.current?loadResortNetwork(state.current,true):Promise.resolve(),
      getMap:()=>state.map
    });
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();