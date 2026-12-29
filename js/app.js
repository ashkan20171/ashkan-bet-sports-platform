const uiText={
fa:{apiLive:"داده از سرویس دریافت شد",apiDemo:"حالت نمایشی",retry:"تلاش دوباره",noMatches:"مسابقه‌ای برای نمایش وجود ندارد.",updated:"آخرین بررسی",searchLabel:"جستجوی تیم یا لیگ",searchPlaceholder:"نام تیم یا لیگ…",favoritesOnly:"فقط علاقه‌مندی‌ها",details:"جزئیات مسابقه",detailsEyebrow:"جزئیات رویداد",favorite:"افزودن به علاقه‌مندی‌ها",unfavorite:"حذف از علاقه‌مندی‌ها",venue:"ورزشگاه",country:"کشور",competition:"رقابت",description:"درباره تیم",notAvailable:"اطلاعات تکمیلی در دسترس نیست.",teamDetails:"اطلاعات تیم",close:"بستن",chooseDate:"انتخاب تاریخ مسابقات",today:"امروز",standingsEyebrow:"رقابت در جدول",standingsTitle:"جدول رده‌بندی لیگ‌ها",leagueLabel:"انتخاب لیگ",selectLeague:"در حال دریافت لیگ‌ها…",seasonLabel:"فصل",loadStandings:"نمایش جدول",standingsHint:"برای مشاهده جدول، لیگ و فصل را انتخاب کنید.",teamCol:"تیم",playedCol:"بازی",wonCol:"برد",drawnCol:"مساوی",lostCol:"باخت",gdCol:"تفاضل",pointsCol:"امتیاز",noStandings:"جدول این لیگ برای فصل انتخابی در دسترس نیست."},
en:{apiLive:"Provider data received",apiDemo:"Demo mode",retry:"Try again",noMatches:"No matches to display.",updated:"Last checked",searchLabel:"Search team or league",searchPlaceholder:"Team or league name…",favoritesOnly:"Favorites only",details:"Match details",detailsEyebrow:"Event details",favorite:"Add to favorites",unfavorite:"Remove from favorites",venue:"Venue",country:"Country",competition:"Competition",description:"About the team",notAvailable:"Additional information is unavailable.",teamDetails:"Team information",close:"Close",chooseDate:"Choose match date",today:"Today",standingsEyebrow:"The competition table",standingsTitle:"League standings",leagueLabel:"Select league",selectLeague:"Loading leagues…",seasonLabel:"Season",loadStandings:"Show standings",standingsHint:"Choose a league and season to view the table.",teamCol:"Team",playedCol:"P",wonCol:"W",drawnCol:"D",lostCol:"L",gdCol:"GD",pointsCol:"Pts",noStandings:"No standings are available for this league and season."}
};
const demoMatches=[
{id:"demo-1",sport:"⚽ Football",league:"Premier League",home:"Arsenal",away:"Chelsea",homeIcon:"🔴",awayIcon:"🔵",homeScore:2,awayScore:1,minute:"67′",status:"live",date:"Today"},
{id:"demo-2",sport:"⚽ Football",league:"La Liga",home:"Real Madrid",away:"Barcelona",homeIcon:"⚪",awayIcon:"🔴",homeScore:null,awayScore:null,minute:"20:00",status:"upcoming",date:"Today"},
{id:"demo-3",sport:"🏀 Basketball",league:"NBA",home:"Lakers",away:"Celtics",homeIcon:"🟣",awayIcon:"☘️",homeScore:98,awayScore:91,minute:"Q4 · 08:32",status:"live",date:"Today"},
{id:"demo-4",sport:"🎾 Tennis",league:"ATP Tour",home:"Player A",away:"Player B",homeIcon:"🎾",awayIcon:"🎾",homeScore:2,awayScore:0,minute:"Finished",status:"finished",date:"Today"},
{id:"demo-5",sport:"⚽ Football",league:"Bundesliga",home:"Bayern",away:"Dortmund",homeIcon:"🔴",awayIcon:"🟡",homeScore:null,awayScore:null,minute:"21:30",status:"upcoming",date:"Today"},
{id:"demo-6",sport:"🏐 Volleyball",league:"Nations League",home:"Italy",away:"Japan",homeIcon:"🇮🇹",awayIcon:"🇯🇵",homeScore:3,awayScore:1,minute:"Finished",status:"finished",date:"Today"}
];
let language="fa",filter="all",matches=demoMatches,sourceMode="demo",favorites=new Set(JSON.parse(localStorage.getItem("ashkanBetFavorites")||"[]")),favoritesOnly=false,selectedDate="today";
const grid=document.querySelector("#matchGrid"),statusEl=document.querySelector("#dataStatus"),dialog=document.querySelector("#matchDialog");
const tr=k=>uiText[language][k]||k;
const safe=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function normalizeMatch(x){const valid=["live","upcoming","finished"];return {id:String(x.id),sport:String(x.sport||"Football"),league:String(x.league||"Competition"),home:String(x.home||"Home"),away:String(x.away||"Away"),homeIcon:String(x.homeIcon||"🏅"),awayIcon:String(x.awayIcon||"🏅"),homeScore:Number.isFinite(x.homeScore)?x.homeScore:null,awayScore:Number.isFinite(x.awayScore)?x.awayScore:null,minute:String(x.minute||x.startTime||""),status:valid.includes(x.status)?x.status:"upcoming",date:String(x.date||""),venue:String(x.venue||"")};}
function statusLabel(s){return language==="fa"?({live:"زنده",upcoming:"پیش‌رو",finished:"پایان‌یافته"}[s]):s.toUpperCase();}
function render(){const q=(document.querySelector("#matchSearch")?.value||"").trim().toLocaleLowerCase();const visible=matches.filter(m=>(filter==="all"||m.status===filter)&&(!favoritesOnly||favorites.has(m.id))&&(!q||`${m.home} ${m.away} ${m.league} ${m.sport}`.toLocaleLowerCase().includes(q)));grid.innerHTML=visible.length?visible.map(m=>`<article class="match-card" data-match="${safe(m.id)}"><div class="match-meta"><span>${safe(m.sport)} · ${safe(m.league)}</span><span class="status ${m.status}">${m.status==="live"?'<i class="live-dot"></i>':""}${statusLabel(m.status)}</span></div><div class="teams"><div><div class="team-icon">${safe(m.homeIcon)}</div><div class="team-name">${safe(m.home)}</div></div><div class="score">${m.homeScore==null||m.awayScore==null?"— : —":`${m.homeScore} : ${m.awayScore}`}</div><div><div class="team-icon">${safe(m.awayIcon)}</div><div class="team-name">${safe(m.away)}</div></div></div><div class="match-footer"><span>${safe(m.date)}</span><span>${safe(m.minute)}</span></div><div class="card-actions"><button type="button" data-details="${safe(m.id)}">${tr("details")}</button><button type="button" data-favorite="${safe(m.id)}" aria-pressed="${favorites.has(m.id)}">${favorites.has(m.id)?"★":"☆"}</button></div></article>`).join(""):`<div class="empty-state">${tr("noMatches")}</div>`;}
function setStatus(mode,detail=""){sourceMode=mode;statusEl.className=`data-status ${mode}`;const label=mode==="live"?tr("apiLive"):tr("apiDemo");statusEl.innerHTML=`<span class="status-indicator"></span><span>${label}</span>${detail?`<small>${safe(detail)}</small>`:""}`;}
async function loadMatches(force=false){grid.setAttribute("aria-busy","true");setStatus("loading");try{const date=selectedDate==="today"?"today":selectedDate;const result=date==="today"?await window.AshkanSportsService.getTodayMatches({force}):await window.AshkanSportsService.getMatchesByDate(date);if(!Array.isArray(result.matches))throw new Error("Invalid matches response");matches=result.matches.map(normalizeMatch);setStatus("live",`${tr("updated")}: ${new Date().toLocaleTimeString()}`);}catch(error){console.warn("ASHKAN BET sports service:",error);matches=demoMatches;setStatus("demo",language==="fa"?"سرویس در دسترس نیست؛ داده نمونه نمایش داده می‌شود":"Service unavailable; sample data shown");}finally{grid.setAttribute("aria-busy","false");render();}}
function showMatch(id){const m=matches.find(x=>x.id===id);if(!m)return;document.querySelector("#dialogTitle").textContent=`${m.home} vs ${m.away}`;document.querySelector("#dialogContent").innerHTML=`<div class="detail-score"><span>${safe(m.home)}</span><strong>${m.homeScore??"—"} : ${m.awayScore??"—"}</strong><span>${safe(m.away)}</span></div><dl class="detail-list"><div><dt>${tr("competition")}</dt><dd>${safe(m.league)}</dd></div><div><dt>${tr("venue")}</dt><dd>${safe(m.venue)||tr("notAvailable")}</dd></div><div><dt>${language==="fa"?"وضعیت":"Status"}</dt><dd>${statusLabel(m.status)}</dd></div><div><dt>${language==="fa"?"تاریخ":"Date"}</dt><dd>${safe(m.date)||tr("notAvailable")}</dd></div></dl><p class="detail-note">${language==="fa"?"اطلاعات این مسابقه بر اساس داده دریافتی از ارائه‌دهنده نمایش داده می‌شود.":"Match information is displayed from the connected data provider."}</p>`;dialog.showModal();}
async function loadLeagues(){const select=document.querySelector("#leagueSelect");try{const result=await window.AshkanSportsService.getLeagues("Soccer","England");const leagues=Array.isArray(result.leagues)?result.leagues:[];select.innerHTML=leagues.length?leagues.map(l=>`<option value="${safe(l.id)}">${safe(l.name)}${l.country?` · ${safe(l.country)}`:""}</option>`).join(""):`<option value="">${tr("noStandings")}</option>`;}catch(error){select.innerHTML=`<option value="">${tr("notAvailable")}</option>`;console.warn("League loading failed",error);}populateAnalyticsLeagues();}
async function loadStandings(){const leagueId=document.querySelector("#leagueSelect").value,season=document.querySelector("#seasonInput").value.trim(),body=document.querySelector("#standingsBody"),message=document.querySelector("#standingsMessage");if(!leagueId||!/^\d{4}(?:-\d{4})?$/.test(season)){message.textContent=language==="fa"?"لیگ و فصل معتبر را انتخاب کنید.":"Select a valid league and season.";return;}message.textContent=language==="fa"?"در حال دریافت جدول…":"Loading standings…";body.innerHTML=`<tr><td colspan="8">…</td></tr>`;try{const result=await window.AshkanSportsService.getStandings(leagueId,season);const rows=Array.isArray(result.standings)?result.standings:[];body.innerHTML=rows.length?rows.map(r=>`<tr><td>${r.rank??"—"}</td><td class="standing-team">${r.badge?`<img src="${safe(r.badge)}" alt="" loading="lazy">`:""}${safe(r.team)}</td><td>${r.played}</td><td>${r.won}</td><td>${r.drawn}</td><td>${r.lost}</td><td>${r.goalDifference>0?"+":""}${r.goalDifference}</td><td><strong>${r.points}</strong></td></tr>`).join(""):`<tr><td colspan="8">${tr("noStandings")}</td></tr>`;message.textContent=`${season} · ${rows.length} ${language==="fa"?"تیم":"teams"}`;}catch(error){body.innerHTML=`<tr><td colspan="8">${tr("notAvailable")}</td></tr>`;message.textContent=tr("noStandings");console.warn("Standings loading failed",error);}}
document.querySelector("#matchDate")?.addEventListener("change",e=>{selectedDate=e.target.value||"today";loadMatches(true);});document.querySelector("#todayButton")?.addEventListener("click",()=>{selectedDate="today";document.querySelector("#matchDate").value="";loadMatches(true);});document.querySelector("#loadStandings")?.addEventListener("click",loadStandings);
grid.addEventListener("click",e=>{const fav=e.target.closest("[data-favorite]");if(fav){const id=fav.dataset.favorite;favorites.has(id)?favorites.delete(id):favorites.add(id);localStorage.setItem("ashkanBetFavorites",JSON.stringify([...favorites]));render();return;}const detail=e.target.closest("[data-details]");if(detail)showMatch(detail.dataset.details);});
document.querySelector("#matchSearch")?.addEventListener("input",render);document.querySelector("#favoritesToggle")?.addEventListener("click",e=>{favoritesOnly=!favoritesOnly;e.currentTarget.setAttribute("aria-pressed",String(favoritesOnly));render();});document.querySelector("#closeDialog")?.addEventListener("click",()=>dialog.close());dialog?.addEventListener("click",e=>{if(e.target===dialog)dialog.close();});
document.querySelector("#languageSwitch")?.addEventListener("click",()=>{language=language==="fa"?"en":"fa";document.documentElement.lang=language;document.documentElement.dir=language==="fa"?"rtl":"ltr";document.body.dir=document.documentElement.dir;document.querySelector("#languageSwitch").textContent=language==="fa"?"EN":"فا";document.querySelectorAll("[data-i18n]").forEach(el=>{const key=el.dataset.i18n;if(uiText[language][key])el.textContent=uiText[language][key]});document.querySelector("#matchSearch").placeholder=tr("searchPlaceholder");setStatus(sourceMode);render();});
document.querySelectorAll(".filter-tab").forEach(button=>button.addEventListener("click",()=>{document.querySelector(".filter-tab.active")?.classList.remove("active");button.classList.add("active");filter=button.dataset.filter;render();}));
const menu=document.querySelector(".menu-toggle");menu?.addEventListener("click",()=>{const nav=document.querySelector(".main-nav"),open=nav.classList.toggle("open");menu.setAttribute("aria-expanded",String(open));});document.querySelectorAll(".main-nav a").forEach(a=>a.addEventListener("click",()=>{document.querySelector(".main-nav").classList.remove("open");menu?.setAttribute("aria-expanded","false");}));document.querySelector("#refreshMatches")?.addEventListener("click",()=>loadMatches(true));
/* Stage 7 — team and league profiles */
const directoryLeague=document.querySelector("#directoryLeague");
const teamDirectory=document.querySelector("#teamDirectory");
const directorySummary=document.querySelector("#directorySummary");
const profileDialog=document.querySelector("#profileDialog");
let directoryTeams=[];
async function initDirectory(){
  try{
    const result=await window.AshkanSportsService.getLeagues("Soccer","England");
    const leagues=Array.isArray(result.leagues)?result.leagues:[];
    directoryLeague.innerHTML=leagues.length?leagues.map(l=>`<option value="${safe(l.id)}">${safe(l.name)}${l.country?` · ${safe(l.country)}`:""}</option>`).join(""):`<option value="">لیگی یافت نشد</option>`;
    if(leagues.length) await loadDirectoryTeams();
  }catch(error){directoryLeague.innerHTML='<option value="">سرویس لیگ‌ها در دسترس نیست</option>';directorySummary.textContent="امکان دریافت فهرست لیگ‌ها وجود ندارد.";console.warn("Directory initialization failed",error);}
}
async function loadDirectoryTeams(){
  const leagueId=directoryLeague.value;if(!leagueId)return;
  directorySummary.textContent="در حال دریافت فهرست تیم‌ها…";teamDirectory.innerHTML="";
  try{
    const [teamsResult,leagueResult]=await Promise.all([window.AshkanSportsService.getTeams(leagueId),window.AshkanSportsService.getLeague(leagueId).catch(()=>({league:null}))]);
    directoryTeams=Array.isArray(teamsResult.teams)?teamsResult.teams:[];
    directorySummary.textContent=`${leagueResult.league?.name||"لیگ انتخاب‌شده"} · ${directoryTeams.length} تیم`;renderDirectoryTeams();populateCompareTeams();
  }catch(error){directoryTeams=[];directorySummary.textContent="دریافت تیم‌ها ناموفق بود. لطفاً کمی بعد دوباره تلاش کنید.";teamDirectory.innerHTML='<div class="empty-state">اطلاعات تیم‌ها در دسترس نیست.</div>';console.warn("Team directory loading failed",error);}
}
function renderDirectoryTeams(){
  const query=(document.querySelector("#teamSearch").value||"").trim().toLocaleLowerCase();
  const items=directoryTeams.filter(team=>`${team.name} ${team.country||""}`.toLocaleLowerCase().includes(query));
  teamDirectory.innerHTML=items.length?items.map(team=>`<button class="team-directory-card" type="button" data-team-profile="${safe(team.id)}">${team.badge?`<img src="${safe(team.badge)}" alt="" loading="lazy" referrerpolicy="no-referrer">`:'<span class="team-placeholder">⚽</span>'}<span><strong>${safe(team.name)}</strong><small>${safe(team.country||"Football team")}</small></span></button>`).join(""):'<div class="empty-state">تیمی با این عبارت پیدا نشد.</div>';
}
async function showTeamProfile(id){
  const team=directoryTeams.find(item=>item.id===id);if(!team)return;
  document.querySelector("#profileType").textContent="TEAM PROFILE";document.querySelector("#profileTitle").textContent=team.name;document.querySelector("#profileContent").innerHTML='<p class="profile-description">در حال دریافت اطلاعات تیم…</p>';profileDialog.showModal();
  try{
    const result=await window.AshkanSportsService.getTeam(id);const item=result.team;if(!item)throw new Error("Missing team");
    const website=item.website?(/^https?:\/\//i.test(item.website)?item.website:`https://${item.website}`):"";
    document.querySelector("#profileContent").innerHTML=`<div class="profile-hero">${item.badge?`<img src="${safe(item.badge)}" alt="${safe(item.name)}" referrerpolicy="no-referrer">`:'<span class="profile-emblem">⚽</span>'}<div><h3>${safe(item.name)}</h3><p>${safe(item.alternateName||item.country||"")}</p></div></div><div class="profile-facts"><div class="profile-fact"><small>کشور</small><strong>${safe(item.country||"نامشخص")}</strong></div><div class="profile-fact"><small>لیگ</small><strong>${safe(item.league||"نامشخص")}</strong></div><div class="profile-fact"><small>ورزشگاه</small><strong>${safe(item.stadium||"نامشخص")}</strong></div><div class="profile-fact"><small>سال تأسیس</small><strong>${safe(item.formedYear||"نامشخص")}</strong></div></div>${item.description?`<p class="profile-description">${safe(item.description.slice(0,2200))}</p>`:""}${website?`<a class="profile-link" href="${safe(website)}" target="_blank" rel="noopener noreferrer">وب‌سایت رسمی تیم ↗</a>`:""}`;
  }catch(error){document.querySelector("#profileContent").innerHTML='<p class="profile-description">اطلاعات تکمیلی این تیم در حال حاضر در دسترس نیست.</p>';console.warn("Team profile loading failed",error);}
}
document.querySelector("#loadTeams")?.addEventListener("click",loadDirectoryTeams);directoryLeague?.addEventListener("change",loadDirectoryTeams);document.querySelector("#teamSearch")?.addEventListener("input",renderDirectoryTeams);teamDirectory?.addEventListener("click",event=>{const card=event.target.closest("[data-team-profile]");if(card)showTeamProfile(card.dataset.teamProfile);});document.querySelector("#closeProfile")?.addEventListener("click",()=>profileDialog.close());profileDialog?.addEventListener("click",event=>{if(event.target===profileDialog)profileDialog.close();});


/* Stage 8 — player search and profile */
const playerSearchInput=document.querySelector("#playerSearch");
const playerResults=document.querySelector("#playerResults");
const playerSummary=document.querySelector("#playerSummary");
const playerDialog=document.querySelector("#playerDialog");
let foundPlayers=[];
async function searchPlayers(){
  const query=(playerSearchInput.value||"").trim();
  if(query.length<2){playerSummary.textContent="برای جستجو حداقل دو حرف وارد کنید.";playerResults.innerHTML="";return;}
  playerSummary.textContent="در حال جستجوی بازیکنان…";playerResults.innerHTML="";
  try{
    const result=await window.AshkanSportsService.searchPlayers(query);
    foundPlayers=Array.isArray(result.players)?result.players:[];
    playerSummary.textContent=`${foundPlayers.length} نتیجه برای «${query}»`;
    playerResults.innerHTML=foundPlayers.length?foundPlayers.map(player=>`<button class="player-card" type="button" data-player-id="${safe(player.id)}">${player.thumb?`<img src="${safe(player.thumb)}" alt="" loading="lazy" referrerpolicy="no-referrer">`:'<span class="player-avatar">🏅</span>'}<span><strong>${safe(player.name)}</strong><small>${safe(player.team||player.position||player.sport||"Player")}</small></span></button>`).join(""):'<div class="player-empty">بازیکنی با این مشخصات پیدا نشد.</div>';
  }catch(error){foundPlayers=[];playerSummary.textContent="سرویس جستجوی بازیکنان در دسترس نیست.";playerResults.innerHTML='<div class="player-empty">لطفاً بعداً دوباره تلاش کنید.</div>';console.warn("Player search failed",error);}
}
async function showPlayerProfile(id){
  const summary=foundPlayers.find(player=>player.id===id);if(!summary)return;
  document.querySelector("#playerTitle").textContent=summary.name;
  document.querySelector("#playerContent").innerHTML='<p class="player-description">در حال دریافت اطلاعات بازیکن…</p>';
  playerDialog.showModal();
  try{
    const result=await window.AshkanSportsService.getPlayer(id);const player=result.player;if(!player)throw new Error("Player not found");
    const facts=[["تیم",player.team],["رشته ورزشی",player.sport],["پست",player.position],["ملیت",player.nationality],["شماره پیراهن",player.number],["تاریخ تولد",player.dateBorn],["محل تولد",player.birthLocation],["قد",player.height],["وزن",player.weight]];
    document.querySelector("#playerContent").innerHTML=`<div class="profile-hero">${player.thumb?`<img src="${safe(player.thumb)}" alt="${safe(player.name)}" referrerpolicy="no-referrer">`:'<span class="profile-emblem">🏅</span>'}<div><h3>${safe(player.name)}</h3><p>${safe(player.team||player.sport||"")}</p></div></div><div class="player-facts">${facts.filter(([,value])=>value).map(([label,value])=>`<div class="profile-fact"><small>${label}</small><strong>${safe(value)}</strong></div>`).join("")}</div>${player.description?`<p class="player-description">${safe(player.description.slice(0,2400))}</p>`:""}`;
  }catch(error){document.querySelector("#playerContent").innerHTML='<p class="player-description">اطلاعات تکمیلی این بازیکن در دسترس نیست.</p>';console.warn("Player profile failed",error);}
}
document.querySelector("#searchPlayers")?.addEventListener("click",searchPlayers);
playerSearchInput?.addEventListener("keydown",event=>{if(event.key==="Enter")searchPlayers();});
playerResults?.addEventListener("click",event=>{const card=event.target.closest("[data-player-id]");if(card)showPlayerProfile(card.dataset.playerId);});
document.querySelector("#closePlayer")?.addEventListener("click",()=>playerDialog.close());
playerDialog?.addEventListener("click",event=>{if(event.target===playerDialog)playerDialog.close();});


/* Stage 9 — team comparison and head-to-head */
const compareA=document.querySelector("#compareTeamA"),compareB=document.querySelector("#compareTeamB");
const comparisonResults=document.querySelector("#comparisonResults"),headToHead=document.querySelector("#headToHead"),comparisonMessage=document.querySelector("#comparisonMessage");
function populateCompareTeams(){
  if(!compareA||!compareB)return;
  const options=directoryTeams.map(t=>`<option value="${safe(t.id)}">${safe(t.name)}</option>`).join("");
  const placeholder='<option value="">انتخاب تیم</option>';
  compareA.innerHTML=placeholder+options;compareB.innerHTML=placeholder+options;
  if(directoryTeams.length>1)compareB.selectedIndex=2;
}
function summarizeRecent(events,teamId,teamName){
  const finished=events.filter(m=>m.status==="finished"&&m.homeScore!==null&&m.awayScore!==null).slice(0,5);
  const stats={played:finished.length,wins:0,draws:0,losses:0,for:0,against:0,form:[]};
  for(const m of finished){const isHome=m.home===teamName;const own=isHome?m.homeScore:m.awayScore;const other=isHome?m.awayScore:m.homeScore;stats.for+=own;stats.against+=other;const outcome=own>other?"W":own===other?"D":"L";stats[outcome==="W"?"wins":outcome==="D"?"draws":"losses"]++;stats.form.push(outcome);}
  return stats;
}
function renderComparePanel(team,stats){
  const max=Math.max(stats.wins,stats.draws,stats.losses,1);
  const metric=(label,value)=>`<div class="compare-stat"><span>${label}</span><div class="compare-track"><span style="width:${Math.round(value/max*100)}%"></span></div><strong>${value}</strong></div>`;
  return `<article class="compare-team-panel"><div class="compare-team-heading">${team.badge?`<img src="${safe(team.badge)}" alt="" referrerpolicy="no-referrer">`:'<span class="team-placeholder">⚽</span>'}<div><h3>${safe(team.name)}</h3><small>${stats.played} بازی اخیرِ قابل ارزیابی</small></div></div>${metric("برد",stats.wins)}${metric("مساوی",stats.draws)}${metric("باخت",stats.losses)}${metric("گل زده",stats.for)}${metric("گل خورده",stats.against)}<div class="form-strip" aria-label="فرم اخیر">${stats.form.length?stats.form.map(x=>`<span class="form-result ${x==="W"?"win":x==="D"?"draw":"loss"}" title="${x}">${x}</span>`).join(""):'<small>نتیجه کافی موجود نیست</small>'}</div></article>`;
}
async function runTeamComparison(){
  const a=directoryTeams.find(t=>t.id===compareA.value),b=directoryTeams.find(t=>t.id===compareB.value);
  if(!a||!b||a.id===b.id){comparisonMessage.textContent="لطفاً دو تیم متفاوت انتخاب کنید.";return;}
  comparisonMessage.textContent="در حال دریافت نتایج اخیر دو تیم…";comparisonResults.innerHTML="";headToHead.innerHTML="";
  try{
    const [ra,rb]=await Promise.all([window.AshkanSportsService.getTeamRecent(a.id),window.AshkanSportsService.getTeamRecent(b.id)]);
    const ma=Array.isArray(ra.matches)?ra.matches:[],mb=Array.isArray(rb.matches)?rb.matches:[];
    const sa=summarizeRecent(ma,a.id,a.name),sb=summarizeRecent(mb,b.id,b.name);
    comparisonResults.innerHTML=renderComparePanel(a,sa)+renderComparePanel(b,sb);
    const pairEvents=[...ma,...mb].filter(m=>[m.home,m.away].includes(a.name)&&[m.home,m.away].includes(b.name));
    const unique=[...new Map(pairEvents.map(m=>[m.id,m])).values()].sort((x,y)=>`${y.date}`.localeCompare(`${x.date}`)).slice(0,10);
    headToHead.innerHTML=`<div class="h2h-card"><h3>رویارویی مستقیم (Head-to-Head)</h3>${unique.length?`<div class="h2h-list">${unique.map(m=>`<div class="h2h-row"><span>${safe(m.date||"تاریخ نامشخص")} · ${safe(m.league)}</span><strong>${safe(m.home)} ${m.homeScore??"—"} : ${m.awayScore??"—"} ${safe(m.away)}</strong></div>`).join("")}</div>`:'<p class="comparison-empty">در نتایج اخیر دریافتی، مسابقه رودرروی ثبت‌شده‌ای بین این دو تیم پیدا نشد.</p>'}</div>`;
    comparisonMessage.textContent="مقایسه بر اساس نتایج نهایی موجود در فهرست اخیر تیم‌ها انجام شده است؛ این داده‌ها لزوماً همه مسابقات تاریخی را پوشش نمی‌دهند.";
  }catch(error){comparisonMessage.textContent="دریافت اطلاعات مقایسه ناموفق بود. لطفاً بعداً دوباره تلاش کنید.";console.warn("Team comparison failed",error);}
}
document.querySelector("#runComparison")?.addEventListener("click",runTeamComparison);


/* Stage 10 — league analytics dashboard */
const analyticsLeague=document.querySelector("#analyticsLeague"),analyticsSeason=document.querySelector("#analyticsSeason"),analyticsMessage=document.querySelector("#analyticsMessage");
function populateAnalyticsLeagues(){if(!analyticsLeague)return;const source=document.querySelector("#leagueSelect");if(source){analyticsLeague.innerHTML=source.innerHTML;analyticsLeague.value=source.value;source.addEventListener("change",()=>{analyticsLeague.value=source.value;});}}
function renderAnalyticsBars(targetId,rows,valueKey){const target=document.querySelector(`#${targetId}`);if(!target)return;if(!rows.length){target.innerHTML='<p class="comparison-empty">داده کافی برای نمایش وجود ندارد.</p>';return;}const values=rows.map(row=>Number(row[valueKey])||0),min=Math.min(0,...values),max=Math.max(1,...values);target.innerHTML=rows.map(row=>{const value=Number(row[valueKey])||0,width=max===min?0:Math.max(0,Math.round((value-min)/(max-min)*100));return `<div class="analytics-bar-row"><span class="analytics-bar-label" title="${safe(row.team)}">${safe(row.team)}</span><div class="analytics-bar-track"><div class="analytics-bar-fill" style="width:${width}%"></div></div><strong class="analytics-bar-value">${value}</strong></div>`;}).join("");}
async function loadAnalytics(){const leagueId=analyticsLeague?.value,season=(analyticsSeason?.value||"").trim();if(!leagueId||!/^[0-9]{4}(?:-[0-9]{4})?$/.test(season)){analyticsMessage.textContent="لطفاً لیگ و فصل معتبر را انتخاب کنید.";return;}analyticsMessage.textContent="در حال محاسبه شاخص‌های آماری…";try{const result=await window.AshkanSportsService.getStandings(leagueId,season),rows=Array.isArray(result.standings)?result.standings:[];if(!rows.length)throw new Error("No standings available");const played=rows.reduce((sum,row)=>sum+(Number(row.played)||0),0),goals=rows.reduce((sum,row)=>sum+(Number(row.goalsFor)||0),0),points=rows.reduce((sum,row)=>sum+(Number(row.points)||0),0);const values=[rows.length,Math.round(played/2),goals,(points/rows.length).toFixed(1)],labels=["تعداد تیم‌ها","مجموع بازی‌ها","مجموع گل‌ها","میانگین امتیاز"],notes=["در جدول انتخابی","مجموع مسابقات تقریبی","گل‌های زده ثبت‌شده","امتیاز به‌ازای هر تیم"];document.querySelector("#analyticsKpis").innerHTML=values.map((value,index)=>`<article class="analytics-kpi"><span>${labels[index]}</span><strong>${safe(value)}</strong><small>${notes[index]}</small></article>`).join("");renderAnalyticsBars("pointsChart",[...rows].sort((x,y)=>y.points-x.points).slice(0,5),"points");renderAnalyticsBars("goalChart",[...rows].sort((x,y)=>y.goalDifference-x.goalDifference).slice(0,5),"goalDifference");document.querySelector("#analyticsTable").innerHTML=[...rows].sort((x,y)=>(x.rank??999)-(y.rank??999)).map(row=>`<tr><td>${row.rank??"—"}</td><td class="standing-team">${row.badge?`<img src="${safe(row.badge)}" alt="" loading="lazy">`:""}${safe(row.team)}</td><td>${row.played}</td><td>${row.goalsFor}</td><td>${row.goalsAgainst}</td><td><strong>${row.points}</strong></td></tr>`).join("");analyticsMessage.textContent=`تحلیل ${season} آماده شد · ${rows.length} تیم · داده‌های دریافتی از TheSportsDB`;}catch(error){analyticsMessage.textContent="اطلاعات جدول این لیگ و فصل برای تحلیل در دسترس نیست.";document.querySelector("#analyticsKpis").innerHTML='<article class="analytics-kpi"><span>وضعیت</span><strong>—</strong><small>داده‌ای موجود نیست</small></article>';document.querySelector("#pointsChart").innerHTML='<p class="comparison-empty">اطلاعاتی برای نمایش وجود ندارد.</p>';document.querySelector("#goalChart").innerHTML='<p class="comparison-empty">اطلاعاتی برای نمایش وجود ندارد.</p>';document.querySelector("#analyticsTable").innerHTML='<tr><td colspan="6">اطلاعاتی برای نمایش وجود ندارد.</td></tr>';console.warn("League analytics unavailable",error);}}
document.querySelector("#loadAnalytics")?.addEventListener("click",loadAnalytics);populateAnalyticsLeagues();setTimeout(populateAnalyticsLeagues,250);


/* Stage 11 — unified sports discovery */
const globalSearchInput=document.querySelector("#globalSearchInput");
const discoverySport=document.querySelector("#discoverySport");
const discoveryCountry=document.querySelector("#discoveryCountry");
const discoveryMessage=document.querySelector("#discoveryMessage");
const discoveryResults=document.querySelector("#discoveryResults");
let discoveryData={teams:[],players:[],leagues:[]},discoveryTab="all";
function renderDiscovery(){
  if(!discoveryResults)return;
  const entries=[];
  if(discoveryTab==="all"||discoveryTab==="teams")discoveryData.teams.forEach(item=>entries.push({kind:"teams",id:item.id,name:item.name,meta:[item.sport,item.country,item.league].filter(Boolean).join(" · "),image:item.badge,icon:"⚽"}));
  if(discoveryTab==="all"||discoveryTab==="players")discoveryData.players.forEach(item=>entries.push({kind:"players",id:item.id,name:item.name,meta:[item.sport,item.team,item.position].filter(Boolean).join(" · "),image:item.thumb,icon:"🏅"}));
  if(discoveryTab==="all"||discoveryTab==="leagues")discoveryData.leagues.forEach(item=>entries.push({kind:"leagues",id:item.id,name:item.name,meta:[item.sport,item.country].filter(Boolean).join(" · "),image:item.badge,icon:"🏆"}));
  discoveryResults.innerHTML=entries.length?entries.map(item=>`<button class="discovery-card" type="button" data-discovery-kind="${item.kind}" data-discovery-id="${safe(item.id)}">${item.image?`<img src="${safe(item.image)}" alt="" loading="lazy" referrerpolicy="no-referrer">`:`<span class="discovery-card-icon">${item.icon}</span>`}<span><strong>${safe(item.name)}</strong><small>${safe(item.meta||"")}</small></span></button>`).join(""):'<div class="discovery-empty">نتیجه‌ای برای نمایش وجود ندارد. عبارت دیگری را امتحان کنید.</div>';
}
async function runGlobalSearch(){
  const query=(globalSearchInput?.value||"").trim();
  if(query.length<2){discoveryMessage.textContent="برای جستجو حداقل دو حرف وارد کنید.";return;}
  discoveryMessage.textContent="در حال جستجوی تیم‌ها و بازیکنان…";
  discoveryResults.innerHTML="";
  try{
    const result=await window.AshkanSportsService.searchAll(query,discoverySport.value);
    discoveryData={teams:Array.isArray(result.teams)?result.teams:[],players:Array.isArray(result.players)?result.players:[],leagues:[]};
    discoveryMessage.textContent=`${discoveryData.teams.length} تیم و ${discoveryData.players.length} بازیکن پیدا شد.`;
    renderDiscovery();
  }catch(error){discoveryMessage.textContent="جستجو موقتاً در دسترس نیست. لطفاً بعداً دوباره تلاش کنید.";discoveryResults.innerHTML='<div class="discovery-empty">ارتباط با سرویس اطلاعات ورزشی برقرار نشد.</div>';console.warn("Global search failed",error);}
}
async function loadDiscoveryLeagues(){
  discoveryMessage.textContent="در حال دریافت لیگ‌ها…";
  try{
    const result=await window.AshkanSportsService.getLeagues(discoverySport.value,discoveryCountry.value);
    discoveryData={teams:[],players:[],leagues:Array.isArray(result.leagues)?result.leagues:[]};
    discoveryTab="leagues";
    document.querySelectorAll("[data-discovery-tab]").forEach(button=>button.classList.toggle("is-active",button.dataset.discoveryTab==="leagues"));
    discoveryMessage.textContent=`${discoveryData.leagues.length} لیگ دریافت شد.`;
    renderDiscovery();
  }catch(error){discoveryMessage.textContent="دریافت لیگ‌ها ناموفق بود.";discoveryResults.innerHTML='<div class="discovery-empty">اطلاعات لیگ‌ها در دسترس نیست.</div>';console.warn("League discovery failed",error);}
}
document.querySelector("#globalSearchButton")?.addEventListener("click",runGlobalSearch);
globalSearchInput?.addEventListener("keydown",event=>{if(event.key==="Enter")runGlobalSearch();});
document.querySelector("#loadDiscoverLeagues")?.addEventListener("click",loadDiscoveryLeagues);
document.querySelectorAll("[data-discovery-tab]").forEach(button=>button.addEventListener("click",()=>{discoveryTab=button.dataset.discoveryTab;document.querySelectorAll("[data-discovery-tab]").forEach(item=>item.classList.toggle("is-active",item===button));renderDiscovery();}));
discoveryResults?.addEventListener("click",event=>{
  const card=event.target.closest("[data-discovery-kind]");if(!card)return;
  const {discoveryKind:kind,discoveryId:id}=card.dataset;
  if(kind==="teams"){const team=discoveryData.teams.find(item=>item.id===id);if(team&&typeof showTeamProfile==="function"){directoryTeams=[...directoryTeams.filter(item=>item.id!==id),team];showTeamProfile(id);}}
  if(kind==="players"){const player=discoveryData.players.find(item=>item.id===id);if(player&&typeof showPlayerProfile==="function"){showPlayerProfile(id);}}
  if(kind==="leagues"){document.querySelector("#directoryLeague").value=id;loadDirectoryTeams();document.querySelector("#directory").scrollIntoView({behavior:"smooth"});}
});
document.querySelectorAll("[data-sport-filter]").forEach(tile=>tile.addEventListener("click",()=>{const sport=tile.dataset.sportFilter;discoverySport.value=sport;const date=document.querySelector("#matchDate")?.value||"today";window.AshkanSportsService.getMatchesByDate(date,sport).then(result=>{if(Array.isArray(result.matches)){matches=result.matches.map(normalizeMatch);render();setStatus("live",`${tr("updated")}: ${new Date().toLocaleTimeString()}`);}}).catch(error=>console.warn("Sport filter load failed",error));}));

document.querySelector("#year").textContent=new Date().getFullYear();loadLeagues();initDirectory();loadMatches();const refreshTimer=setInterval(()=>loadMatches(true),60000);window.addEventListener("pagehide",()=>clearInterval(refreshTimer));
