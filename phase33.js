/* Phase 33 — preference-fit resort scoring with explicit data coverage */
(() => {
 "use strict";
 const $=id=>document.getElementById(id),state={resorts:[],season:{},ranked:[]};
 const WEIGHTS={
  balanced:{skill:30,terrain:25,budget:25,style:20},
  budget:{skill:15,terrain:15,budget:55,style:15},
  terrain:{skill:15,terrain:50,budget:15,style:20},
  beginner:{skill:45,terrain:30,budget:15,style:10},
  experience:{skill:20,terrain:25,budget:10,style:45}
 };
 const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 const numeric=v=>v!==null&&v!==undefined&&v!==""&&Number.isFinite(Number(v))?Number(v):null;
 const fmt=n=>Number(n).toLocaleString("ja-JP");
 function currentPrice(id){const p=state.season.records?.[id]?.ticketCounter;return p&&p.season==="2026-27"&&p.status==="current-season-reference"&&Number.isFinite(Number(p.adult))?Number(p.adult):null;}
 function ranges(key){const values=state.resorts.map(r=>numeric(r.mountainStats?.[key])).filter(v=>v!==null);return values.length?{min:Math.min(...values),max:Math.max(...values)}:null;}
 const terrainRanges={verticalDropM:ranges("verticalDropM"),courses:ranges("courses"),maxGradientDeg:ranges("maxGradientDeg")};
 function norm(value,range){if(!Number.isFinite(value)||!range)return null;if(range.max===range.min)return 50;return (value-range.min)/(range.max-range.min)*100;}
 function terrainFit(r,skill){
  const m=r.mountainStats||{},v=norm(numeric(m.verticalDropM),terrainRanges.verticalDropM),c=norm(numeric(m.courses),terrainRanges.courses),g=norm(numeric(m.maxGradientDeg),terrainRanges.maxGradientDeg);
  const factors=[];
  if(skill==="Beginner"){if(g!==null)factors.push([100-g,.55]);if(v!==null)factors.push([100-v,.25]);if(c!==null)factors.push([c,.20]);}
  else if(skill==="Advanced"){if(g!==null)factors.push([g,.45]);if(v!==null)factors.push([v,.35]);if(c!==null)factors.push([c,.20]);}
  else{if(g!==null)factors.push([100-Math.abs(g-55)*1.8,.30]);if(v!==null)factors.push([v,.40]);if(c!==null)factors.push([c,.30]);}
  if(!factors.length)return null;const sum=factors.reduce((a,x)=>a+x[1],0);return Math.max(0,Math.min(100,factors.reduce((a,x)=>a+x[0]*x[1],0)/sum));
 }
 function ticketScore(price,budget){if(price===null||!(budget>0))return null;if(price<=budget)return 100;return Math.max(0,100-((price-budget)/budget)*100);}
 function styleScore(r,style){if(style==="all")return null;if(!Array.isArray(r.tags))return null;return r.tags.includes(style)?100:50;}
 function calculate(r,cfg){
  const weights=WEIGHTS[cfg.priority],applicable={skill:cfg.skill!=="any",terrain:true,budget:cfg.budget>0,style:cfg.style!=="all"};
  const parts={};
  if(applicable.skill&&Array.isArray(r.levels))parts.skill=r.levels.includes(cfg.skill)?100:0;
  if(applicable.terrain){const t=terrainFit(r,cfg.skill==="any"?"Intermediate":cfg.skill);if(t!==null)parts.terrain=t;}
  const price=currentPrice(r.id);if(applicable.budget){const b=ticketScore(price,cfg.budget);if(b!==null)parts.budget=b;}
  if(applicable.style){const s=styleScore(r,cfg.style);if(s!==null)parts.style=s;}
  const expected=Object.keys(applicable).filter(k=>applicable[k]).reduce((a,k)=>a+weights[k],0);
  const used=Object.keys(parts).reduce((a,k)=>a+weights[k],0);
  const score=used?Object.keys(parts).reduce((a,k)=>a+parts[k]*weights[k],0)/used:null;
  const coverage=expected?used/expected*100:0;
  const data=r.mountainStats||{};
  const dimensions=[];
  if(parts.skill!==undefined)dimensions.push(cfg.skill+" level "+(parts.skill===100?"listed":"not listed"));
  if(parts.terrain!==undefined)dimensions.push("Terrain "+Math.round(parts.terrain)+"/100");
  if(parts.budget!==undefined)dimensions.push("Ticket "+yen(price)+" vs "+yen(cfg.budget));
  if(parts.style!==undefined)dimensions.push(cfg.style+" "+(r.tags.includes(cfg.style)?"tag recorded":"not listed · neutral"));
  return {...r,score,coverage,parts,price,dimensions,coverageCount:Object.keys(parts).length,expectedCount:Object.keys(applicable).filter(k=>applicable[k]).length};
 }
 const yen=n=>"¥"+fmt(n);
 function render(){
  const cfg={skill:$("p33Skill").value,budget:Number($("p33Budget").value),prefecture:$("p33Prefecture").value,style:$("p33Style").value,priority:$("p33Priority").value};
  if(!Number.isFinite(cfg.budget)||cfg.budget<0||cfg.budget>50000){$("p33Status").textContent="Enter a ticket budget between ¥0 and ¥50,000. Use 0 to omit budget from scoring.";return;}
  const weights=WEIGHTS[cfg.priority];
  state.ranked=state.resorts.filter(r=>!cfg.prefecture||r.prefecture===cfg.prefecture).map(r=>calculate(r,cfg)).filter(r=>r.score!==null).sort((a,b)=>b.score-a.score||b.coverage-a.coverage||(a.price??Infinity)-(b.price??Infinity));
  const full=state.ranked.filter(r=>r.coverage>=99).length,priceCount=state.ranked.filter(r=>r.price!==null).length;
  $("p33Summary").innerHTML='<div><span>RESORTS RANKED</span><b>'+state.ranked.length+'</b></div><div><span>FULL DATA COVERAGE</span><b>'+full+'</b></div><div><span>2026–27 TICKET BENCHMARKS</span><b>'+priceCount+'</b></div><div><span>PRIORITY</span><b>'+esc($("p33Priority").selectedOptions[0].textContent)+'</b></div>';
  $("p33Results").innerHTML=state.ranked.slice(0,20).map((r,i)=>'<article class="p33-card"><div class="p33-card-head"><span class="p33-rank">#'+(i+1)+'</span><div class="p33-score"><b>'+Math.round(r.score)+'</b><small>FIT / 100</small></div></div><h3>'+esc(r.name)+'</h3><p class="p33-location">'+esc(r.prefecture)+' · '+esc(r.area||"")+'</p><div class="p33-progress"><span style="width:'+Math.max(0,Math.min(100,r.score))+'%"></span></div><div class="p33-card-stats"><span><b>'+Math.round(r.coverage)+'%</b> scoring-data coverage</span><span><b>'+(r.price===null?"Unknown":yen(r.price))+'</b> adult ticket</span><span><b>'+(r.mountainStats?.verticalDropM==null?"—":fmt(r.mountainStats.verticalDropM)+" m")+'</b> vertical drop</span><span><b>'+(r.mountainStats?.courses==null?"—":r.mountainStats.courses)+'</b> courses</span></div><div class="p33-reasons">'+r.dimensions.map(x=>'<span>'+esc(x)+'</span>').join("")+'</div><p class="p33-data">Riding levels: '+esc((r.levels||[]).join(", ")||"Not recorded")+' · Data: '+esc(r.statsStatus||"not verified")+' · '+(r.dataReviewed?"Reviewed "+esc(r.dataReviewed):"Review date not recorded")+'</p><div class="p33-card-links"><a href="'+esc(r.official)+'" target="_blank" rel="noopener noreferrer">Official resort site ↗</a><a href="?page=resort&id='+encodeURIComponent(r.id)+'">Resort profile ↗</a></div></article>').join("")||'<div class="p33-empty">No resorts could be scored for these filters. Try a different prefecture or priority.</div>';
  const active=Object.keys(weights).filter(k=>(k==="skill"&&cfg.skill!=="any")||(k==="terrain")||(k==="budget"&&cfg.budget>0)||(k==="style"&&cfg.style!=="all"));
  $("p33Method").innerHTML='<p>Scores are a weighted mean of recorded factors. Weights for this priority are: '+active.map(k=>k+" "+weights[k]+"%").join(" · ")+'. When a factor is not available for a resort, it is omitted and the remaining weights are re-normalised. The coverage percentage reports the share of applicable weight that was available.</p><p><b>Skill:</b> 100 when the selected level appears in the resort record and 0 when a recorded level list excludes it. <b>Terrain:</b> uses the resort directory\'s vertical drop, course count and maximum gradient, normalised against known resorts. <b>Budget:</b> 100 when the adult 2026–27 ticket benchmark is within budget and declines linearly to 0 at twice the budget. <b>Style:</b> a recorded matching tag scores 100; an unlisted tag scores 50 (neutral, not a claim the resort lacks the feature).</p><p>Ranking results describe fit to the selected settings. They do not rate safety, snow quality, crowding, live lift operation or overall resort quality.</p>';
  $("p33Status").textContent="Ranking "+state.ranked.length+" resort(s) using recorded directory data. "+(cfg.budget===0?"Ticket budget is excluded.":"Budget compared with 2026–27 adult counter benchmarks only.")+" Unknown inputs are not scored as zero.";
 }
 async function init(){
  const section=$("phase33-rankings");if(!section||section.style.display==="none"||section.getAttribute("aria-hidden")==="true")return;
  try{
   const [r,s]=await Promise.all([fetch("data/resorts.json"),fetch("data/resort-season.json")]);if(!r.ok||!s.ok)throw new Error("Resort or ticket data could not be loaded.");state.resorts=await r.json();state.season=await s.json();
   [...new Set(state.resorts.map(x=>x.prefecture))].sort().forEach(p=>{const o=document.createElement("option");o.value=p;o.textContent=p;$("p33Prefecture").append(o);});
   $("p33Rank").addEventListener("click",render);["p33Skill","p33Budget","p33Prefecture","p33Style","p33Priority"].forEach(id=>$(id).addEventListener("change",render));
   render();
  }catch(e){$("p33Status").textContent="Ranking could not start: "+e.message;}
 }
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();