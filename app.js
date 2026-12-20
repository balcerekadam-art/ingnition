"use strict";

const view = document.getElementById("view");
const navLinks = [...document.querySelectorAll("[data-nav]")];
const $ = (selector, root = document) => root.querySelector(selector);
const h = (value) => String(value ?? "").replace(/[&<>"']/g, ch => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[ch]));
const link = (part) => "#" + part;
const yt = id => "https://www.youtube.com/watch?v=" + encodeURIComponent(id);
const remote = (url) => {
  try { const u = new URL(url); return u.protocol === "https:" ? u.href : null; }
  catch { return null; }
};
let data, quiz;
const sections = {
  classroom: ["Presentations", "Prezentacje Prezi według kierunku, semestru i roku akademickiego.", "presentation"],
  grammar: ["World of Grammar", "Wyjaśnienia po polsku, struktury i przykłady z LEXICON.", "book"],
  videos: ["Video library", "Wybrane filmy Rock Your English.", "play"],
  revision: ["Revision", "Sprawdź swoją znajomość gramatyki w krótkich ćwiczeniach.", "quiz"]
};
const paths = {
  presentation: '<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M12 17v4M8 21h8M7 9h10M7 12h7"/>',
  book: '<path d="M12 7c-2.5-2-5.8-2.7-9-1.6v14c3.2-1.1 6.5-.4 9 1.6 2.5-2 5.8-2.7 9-1.6v-14c-3.2-1.1-6.5-.4-9 1.6ZM12 7v14"/>',
  play: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m10 9 5 3-5 3z"/>',
  quiz: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="m8 10 2 2 5-5M8 16h8"/>'
};
function icon(name, cls = "tile-icon") {
  return '<svg class="' + cls + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + paths[name] + '</svg>';
}
function pageTitle(name, desc, eyebrow = "") {
  return '<div class="page-title">' + (eyebrow ? '<p class="eyebrow">' + h(eyebrow) + '</p>' : '') + '<h1>' + h(name) + '</h1><p>' + h(desc) + '</p></div>';
}
function sectionHead(title, desc = "", href = "", label = "") {
  return '<div class="section-head"><div><h2>' + h(title) + '</h2>' + (desc ? '<p>' + h(desc) + '</p>' : '') + '</div>' + (href ? '<a href="' + h(href) + '">' + h(label) + ' →</a>' : '') + '</div>';
}
function notice(msg) { return '<p class="notice">' + h(msg) + '</p>'; }
function topicById(id) { return data.grammar.topics.find(t => t.id === id); }
function worldByTopic(id) { return data.grammar.worlds.find(w => w.topics.includes(id)); }
function videoURL(v) { return yt(v.id); }
function shuffle(items) {
  const arr = [...items];
  for (let i=arr.length-1;i>0;i--) {
    const j = Math.floor(Math.random()*(i+1));
    [arr[i],arr[j]] = [arr[j],arr[i]];
  }
  return arr;
}
function normaliseAnswer(answer) {
  return String(answer ?? "").toLowerCase().replace(/\u2019/g,"'").replace(/\s+/g," ").trim().replace(/[.!?]$/,"");
}
function getProgress() {
  try { const p = JSON.parse(localStorage.getItem("ingnition-progress-v1") || "{}"); return p && typeof p === "object" ? p : {}; } catch { return {}; }
}
function recordProgress(group, score, total) {
  const p = getProgress();
  p[group] = { score, total };
  try { localStorage.setItem("ingnition-progress-v1", JSON.stringify(p)); } catch {}
}
function topicTile(t) {
  const w = worldByTopic(t.id);
  const count = data.grammar.questions.filter(q=>q.group===t.id).length;
  return '<a class="tile" href="#grammar/'+h(t.id)+'"><span class="tile-label">'+h((w?.title || "Grammar").replace("World of ",""))+'</span><h3>'+h(t.title)+'</h3><p>'+h(t.motto)+'</p><span class="tile-link">'+count+' ćwiczeń · Otwórz →</span></a>';
}
function videoTile(v) {
  return '<a class="tile" href="'+h(videoURL(v))+'" target="_blank" rel="noopener noreferrer"><div class="video-icon">'+icon("play")+'</div><span class="tile-label">ROCK YOUR ENGLISH · #'+h(v.episode)+'</span><h3>'+h(v.title)+'</h3><span class="tile-link">Obejrzyj na YouTube ↗</span></a>';
}
function hasPresentations() { return data.lessons.lessons.length > 0; }
function presentationCount(n) {
  return n+" "+(n===1?"prezentacja":n%10>=2&&n%10<=4&&!(n%100>=12&&n%100<=14)?"prezentacje":"prezentacji");
}
function programmeLessons(id) { return data.lessons.lessons.filter(l=>l.group===id); }
function programmePath(id,semester="") {
  return "#classroom/"+encodeURIComponent(id)+(semester?"/"+encodeURIComponent(semester):"");
}
function programmeTile(programme,showPreview=false) {
  const lessons=programmeLessons(programme.id);
  const years=lessons.map(l=>l.academic_year||"").sort();
  const newest=years[years.length-1]||"";
  const recent=lessons.filter(l=>(l.academic_year||"")===newest).slice(-2).reverse();
  const preview=showPreview&&recent.length?'<p>'+recent.map(l=>h("Semestr "+l.semester+" · "+l.title)).join("<br>")+'</p>':"";
  return '<a class="tile" href="'+h(programmePath(programme.id))+'">'+icon("presentation")+'<span class="tile-label">'+h(programme.id)+'</span><h3>'+h(programme.label)+'</h3><p>'+h(programme.mode||"")+'</p>'+preview+'<span class="tile-link">'+h(presentationCount(lessons.length))+' · Wybierz semestr →</span></a>';
}
function homePresentations() {
  if(!hasPresentations()) return "";
  const available=data.lessons.groups.filter(g=>programmeLessons(g.id).length);
  return sectionHead("Presentations","Wybierz kierunek studiów","#classroom","Wszystkie kierunki")+'<div class="grid">'+available.map(g=>programmeTile(g,true)).join("")+'</div>';
}
function home() {
  const tiles = Object.entries(sections).filter(([id])=>id!=="classroom"||hasPresentations()).map(([id,[title,desc,ico]]) =>
    '<a class="tile" href="#'+id+'">'+icon(ico)+'<h3>'+h(title)+'</h3><p>'+h(desc)+'</p><span class="tile-link">Otwórz →</span></a>').join("");
  const worldTiles = data.grammar.worlds.map(w=>'<a class="tile" href="#grammar?world='+h(w.id)+'"><span class="tile-label">'+w.topics.length+' zagadnień</span><h3>'+h(w.title)+'</h3><p>'+h(w.description)+'</p><span class="tile-link">Przejdź do gramatyki →</span></a>').join("");
  view.innerHTML = '<section class="hero"><div><h1><strong>ING</strong>NITION</h1><h2>English for Emergency Services</h2><p>Materiały do angielskiego dla studentów Akademii Pożarniczej. Learning. Thinking. Igniting.</p><div class="actions">'+(hasPresentations()?'<a class="btn primary" href="#classroom">Moje prezentacje →</a><a class="btn" href="#grammar">Zacznij od gramatyki</a>':'<a class="btn primary" href="#grammar">Zacznij od gramatyki →</a><a class="btn" href="#revision">Sprawdź swoją wiedzę</a>')+'</div></div><img class="hero-symbol" src="icon.svg" alt="" aria-hidden="true"></section>'+
    sectionHead("Explore INGNITION")+'<div class="grid'+(hasPresentations()?' four':'')+'">'+tiles+'</div>'+
    homePresentations()+
    sectionHead("World of Grammar", data.grammar.topics.length+" zagadnień · "+data.grammar.questions.length+" ćwiczeń","#grammar","Wszystkie zagadnienia")+'<div class="grid">'+worldTiles+'</div>'+
    sectionHead("Rock Your English","Wybrane materiały wideo","#videos","Zobacz bibliotekę")+'<div class="grid">'+data.videos.videos.slice(0,3).map(videoTile).join("")+'</div>';
}
function classroom(initialPath="",initialYear="") {
  const programmes=data.lessons.groups;
  const [rawCode,rawSemester]=initialPath.split("/");
  const alias=data.lessons.aliases?.[rawCode];
  const code=alias?.group||rawCode;
  const programme=programmes.find(g=>g.id===code);
  const semester=rawSemester||alias?.semester||"";
  if(!programme){
    view.innerHTML=pageTitle("Presentations","Wybierz swój kierunek studiów.","INGNITION")+
      '<div class="grid">'+programmes.map(g=>programmeTile(g)).join("")+'</div>';
    return;
  }
  const lessons=programmeLessons(programme.id);
  const semesters=[...new Set(lessons.map(l=>String(l.semester)).filter(Boolean))].sort((a,b)=>a.localeCompare(b,"pl",{numeric:true}));
  const root='<a href="#classroom">Presentations</a>';
  const trail='<div class="breadcrumb">'+root+'<span> / </span>';
  if(!semester||!semesters.includes(semester)){
    const cards=semesters.map(s=>{
      const n=lessons.filter(l=>String(l.semester)===s).length;
      return '<a class="tile" href="'+h(programmePath(programme.id,s))+'">'+icon("presentation")+'<h3>Semestr '+h(s)+'</h3><p>'+h(presentationCount(n))+'</p><span class="tile-link">Zobacz prezentacje →</span></a>';
    }).join("");
    view.innerHTML=trail+'<span>'+h(programme.id)+'</span></div>'+
      pageTitle(programme.label,programme.mode,programme.id)+sectionHead("Semestry")+
      (cards?'<div class="grid">'+cards+'</div>':notice("Prezentacje dla tego kierunku nie zostały jeszcze opublikowane."));
    return;
  }
  const items=lessons.filter(l=>String(l.semester)===semester);
  const years=[...new Set(items.map(l=>l.academic_year||"").filter(Boolean))].sort().reverse();
  view.innerHTML=trail+'<a href="'+h(programmePath(programme.id))+'">'+h(programme.id)+'</a><span> / </span><span>Semestr '+h(semester)+'</span></div>'+
    pageTitle("Semestr "+semester,programme.label+" · "+programme.mode,programme.id)+
    '<div class="controls"><label>Rok akademicki<select id="academic-year-filter">'+years.map(y=>'<option value="'+h(y)+'">'+h(y)+'</option>').join("")+'<option value="">Wszystkie lata</option></select></label><label class="grow">Szukaj<input type="search" id="lesson-search" placeholder="Temat lub numer zajęć"></label></div><div id="classroom-results"></div>';
  const year=$("#academic-year-filter"),search=$("#lesson-search");
  year.value=years.includes(initialYear)?initialYear:years[0]||"";
  function draw(){
    const term=search.value.toLowerCase().trim();
    const results=items.filter(l=>(!year.value||l.academic_year===year.value)&&(!term||[l.title,l.number,l.academic_year].join(" ").toLowerCase().includes(term)));
    const list=results.map(l=>'<article class="lesson-item"><div><span class="tile-label">'+h(l.academic_year||"")+'</span><h3>'+h(l.number ? (/^\d+$/.test(String(l.number)) ? "Lesson " : "Lessons ")+l.number+": " : "")+h(l.title)+'</h3>'+(l.description?'<p>'+h(l.description)+'</p>':'')+'</div><div class="actions">'+(l.resources??[]).map(r=>{const url=remote(r.url)||(String(r.url).startsWith("materials/")&&!String(r.url).includes("..")?r.url:null);return url?'<a class="btn" href="'+h(url)+'" target="_blank" rel="noopener noreferrer">'+h(r.label)+' ↗</a>':""}).join("")+'</div></article>').join("");
    $("#classroom-results").innerHTML='<p class="search-results">'+h(presentationCount(results.length))+'</p>'+(list?'<div class="lesson-list">'+list+'</div>':notice("Nie znaleziono prezentacji odpowiadających filtrom."));
  }
  year.addEventListener("change",draw);
  search.addEventListener("input",draw);
  draw();
}
function grammar(initialWorld="") {
  const worlds=data.grammar.worlds;
  view.innerHTML=pageTitle("World of Grammar","Przeglądaj wyjaśnienia, przykłady i ćwiczenia z LEXICON.","INGNITION")+
    '<div class="controls"><label>Grammar world<select id="world-filter"><option value="">Wszystkie działy</option>'+worlds.map(w=>'<option value="'+h(w.id)+'">'+h(w.title)+'</option>').join("")+'</select></label><label class="grow">Szukaj zagadnienia<input type="search" id="topic-search" placeholder="np. Present Perfect, passive, gerund"></label></div><div id="grammar-results"></div>';
  const world=$("#world-filter"), search=$("#topic-search");
  if(worlds.some(w=>w.id===initialWorld)) world.value=initialWorld;
  function draw(){
    const term=search.value.toLowerCase().trim();
    const tenseOrder=["simple","continuous","present-perfect","present-perfect-continuous","past-simple","past-continuous","past-perfect","past-perfect-continuous","future","future-continuous","future-perfect","future-perfect-continuous"];
    const groups=worlds.filter(w=>!world.value||w.id===world.value).map(w=>{
      const ids=w.id==="tenses"?tenseOrder:w.topics;
      const topics=ids.map(topicById).filter(Boolean).filter(t=>!term||[t.title,t.motto,t.idea,t.id].join(" ").toLowerCase().includes(term));
      return {world:w,topics};
    }).filter(g=>g.topics.length);
    const total=groups.reduce((sum,g)=>sum+g.topics.length,0);
    const topicCount=n=>n===1?"1 zagadnienie":n+" "+(n%10>=2&&n%10<=4&&!(n%100>=12&&n%100<=14)?"zagadnienia":"zagadnień");
    $("#grammar-results").innerHTML='<p class="search-results">'+topicCount(total)+'</p>'+(total?groups.map(g=>'<section aria-label="'+h(g.world.title)+'">'+sectionHead(g.world.title,topicCount(g.topics.length))+'<div class="grid'+(g.world.id==="tenses"?' four':'')+'">'+g.topics.map(topicTile).join("")+'</div></section>').join(""):notice("Nie znaleziono zagadnienia."));
  }
  world.addEventListener("change",draw); search.addEventListener("input",draw); draw();
}
function detail(title, items, cls=""){
  return '<section class="detail '+cls+'"><h2>'+h(title)+'</h2><ul>'+items.map(x=>'<li>'+h(x)+'</li>').join("")+'</ul></section>';
}
function topic(id) {
  const t=topicById(id);
  if(!t){ grammar();return; }
  const w=worldByTopic(t.id);
  const videos=data.videos.videos.filter(v=>v.topics.includes(t.id));
  const qCount=data.grammar.questions.filter(q=>q.group===t.id).length;
  view.innerHTML='<div class="breadcrumb"><a href="#grammar">World of Grammar</a><span> / </span><a href="#grammar?world='+h(w.id)+'">'+h(w.title)+'</a></div><div class="topic-heading"><h1>'+h(t.title)+'</h1><p>'+h(t.motto)+'</p></div><section class="topic-intro"><p>'+h(t.idea)+'</p><p>'+h(t.life)+'</p></section>'+
    '<div class="topic-layout">'+detail("Budowa",t.forms,"forms")+detail("Zastosowanie",t.uses)+detail("Na co uważać",t.tips)+detail("Everyday English",t.everyday)+detail("Professional English",t.professional)+'</div>'+
    sectionHead("Practice",qCount+" ćwiczeń dotyczących tego zagadnienia")+'<div class="actions"><a class="btn primary" href="#revision/'+h(t.id)+'">Rozpocznij ćwiczenia →</a></div>'+
    sectionHead("Rock Your English")+(videos.length?'<div class="grid">'+videos.map(videoTile).join("")+'</div>':'<p class="notice">Nie przypisano jeszcze filmu do tego zagadnienia. <a target="_blank" rel="noopener noreferrer" href="'+h(data.videos.channel)+'">Otwórz kanał Rock Your English ↗</a></p>');
}
function videos() {
  view.innerHTML=pageTitle("Video library","Rock Your English: filmy w języku polskim, które uzupełniają World of Grammar.","INGNITION")+
    '<div class="controls"><label class="grow">Szukaj filmu<input type="search" id="video-search" placeholder="np. Past Simple"></label><a class="btn" target="_blank" rel="noopener noreferrer" href="'+h(data.videos.channel)+'">Kanał Rock Your English ↗</a></div><div id="video-results"></div>';
  function draw(){const term=$("#video-search").value.toLowerCase().trim();const list=data.videos.videos.filter(v=>!term||[v.title,...v.topics.map(id=>topicById(id)?.title||"")].join(" ").toLowerCase().includes(term));$("#video-results").innerHTML=list.length?'<div class="grid">'+list.map(videoTile).join("")+'</div>':notice("Nie znaleziono filmu.");}
  $("#video-search").addEventListener("input",draw);draw();
}
function quizPool(group) {
  if(group==="all") return data.grammar.questions;
  if(group.startsWith("world:")){
    const id=group.slice(6), w=data.grammar.worlds.find(w=>w.id===id);
    return data.grammar.questions.filter(q=>(w?.topics||[]).includes(q.group)||q.group===id+"-review");
  }
  return data.grammar.questions.filter(q=>q.group===group);
}
function revision(initial="all") {
  const worlds=data.grammar.worlds;
  view.innerHTML=pageTitle("Revision","Wybierz temat, rozwiąż zadania i otrzymaj natychmiastową informację zwrotną.","INGNITION")+
    '<section class="practice-panel"><div class="quiz-config"><label for="quiz-topic">Zakres powtórki</label><select class="quiz-select" id="quiz-topic"><option value="all">Wszystkie zagadnienia (losowo)</option><option value="mixed">Powtórka mieszana</option>'+worlds.map(w=>'<optgroup label="'+h(w.title)+'"><option value="world:'+h(w.id)+'">Powtórka całego działu</option>'+w.topics.map(id=>'<option value="'+h(id)+'">'+h(topicById(id).title)+'</option>').join("")+'</optgroup>').join("")+'</select><label for="quiz-length">Liczba pytań</label><select class="quiz-select" id="quiz-length"><option value="5">5</option><option value="10" selected>10</option><option value="15">15</option><option value="all">Wszystkie z wybranego zakresu</option></select><p class="question-total" id="quiz-available"></p><div><button class="btn primary" id="start-quiz">Rozpocznij →</button></div><p class="question-total" id="last-result"></p></div></section>';
  const select=$("#quiz-topic"), len=$("#quiz-length"); if([...select.options].some(o=>o.value===initial))select.value=initial;
  function draw(){const n=quizPool(select.value).length;$("#quiz-available").textContent=n+" dostępnych pytań";$("#start-quiz").disabled=!n;const last=getProgress()[select.value];$("#last-result").textContent=last?"Ostatni wynik na tym urządzeniu: "+last.score+"/"+last.total:"";}
  select.addEventListener("change",draw);draw();
  $("#start-quiz").addEventListener("click",()=>{
    let pool=shuffle(quizPool(select.value));
    if(len.value!=="all")pool=pool.slice(0,Number(len.value));
    if(!pool.length)return;
    quiz={group:select.value,questions:pool,index:0,score:0,answered:false};
    renderQuiz();
  });
}
function renderQuiz() {
  if(!quiz)return;
  if(quiz.index>=quiz.questions.length){ finishQuiz();return; }
  const state=quiz, q=state.questions[state.index], choices=shuffle(q.options), total=state.questions.length, typed=q.typed===true;
  view.innerHTML=pageTitle("Revision","Rozwiąż zadania we własnym tempie.")+
    '<section class="practice-panel"><div class="practice-progress"><span>Pytanie '+(state.index+1)+' / '+total+'</span><span>Wynik: '+state.score+'</span></div><div class="progress-track" role="progressbar" aria-label="Postęp" aria-valuenow="'+state.index+'" aria-valuemax="'+total+'"><div class="progress-fill" style="width:'+(state.index/total*100)+'%"></div></div><h2>'+h(q.prompt)+'</h2>'+
    (typed?'<form id="typed-form" class="controls"><label class="grow">Twoja odpowiedź<input id="typed-answer" type="text" autocomplete="off" required></label><button class="btn primary" type="submit">Sprawdź</button></form>':'<div class="choice-list">'+choices.map((o,i)=>'<button class="choice" data-choice="'+i+'">'+h(o)+'</button>').join("")+'</div>')+
    '<div id="answer-feedback" class="feedback" aria-live="polite"></div><div class="actions"><button id="next-question" class="btn primary" disabled>'+(state.index+1===total?"Zakończ":"Następne pytanie →")+'</button><button id="quit-quiz" class="btn">Zakończ próbę</button></div></section>';
  function check(answer) {
    if(state.answered)return;
    state.answered=true;
    const valid=(q.answers||[q.answer]).map(normaliseAnswer).includes(normaliseAnswer(answer));
    if(valid)state.score++;
    if(typed){
      $("#typed-answer").disabled=true;
      $("#typed-form button").disabled=true;
    } else {
      [...document.querySelectorAll("[data-choice]")].forEach(b=>{const v=choices[Number(b.dataset.choice)];b.disabled=true;if(normaliseAnswer(v)===normaliseAnswer(q.answer)) b.classList.add("correct");else if(v===answer) b.classList.add("wrong");});
    }
    $("#answer-feedback").innerHTML='<strong>'+(valid?"✓ Dobrze!":"Nie tym razem. Poprawna odpowiedź: "+h(q.answer))+'</strong><br>'+h(q.feedback);
    $(".practice-progress span:last-child").textContent="Wynik: "+state.score;
    $("#next-question").disabled=false;
    $("#next-question").focus();
  }
  if(typed)$("#typed-form").addEventListener("submit",e=>{e.preventDefault();check($("#typed-answer").value);});
  else document.querySelectorAll("[data-choice]").forEach(b=>b.addEventListener("click",()=>check(choices[Number(b.dataset.choice)])));
  $("#next-question").addEventListener("click",()=>{if(!state.answered)return;state.index++;state.answered=false;renderQuiz();});
  $("#quit-quiz").addEventListener("click",()=>{quiz=null;revision(state.group);});
}
function finishQuiz() {
  const state=quiz,n=state.questions.length,pct=Math.round(state.score/n*100);
  recordProgress(state.group,state.score,n);quiz=null;
  view.innerHTML=pageTitle("Revision","Wynik powtórki")+'<section class="practice-panel"><div class="tile-mark" style="font-size:48px">'+pct+'%</div><h2>'+state.score+' / '+n+' poprawnych odpowiedzi</h2><p>Możesz powtórzyć ten sam zakres lub przejść do innego zagadnienia.</p><div class="actions"><button class="btn primary" id="again">Nowa próba</button><a class="btn" href="#grammar">Wróć do gramatyki</a></div></section>';
  $("#again").addEventListener("click",()=>revision(state.group));
}
function route() {
  if(!data)return;
  const raw=location.hash.slice(1)||"home", [path,query=""]=raw.split("?"), [page,...rest]=path.split("/");
  let id="";try{id=decodeURIComponent(rest.join("/"));}catch{}
  const params=new URLSearchParams(query);
  const active=Object.prototype.hasOwnProperty.call(sections,page)&&(page!=="classroom"||hasPresentations())?page:"home";
  navLinks.forEach(a=>a.dataset.nav===active?a.setAttribute("aria-current","page"):a.removeAttribute("aria-current"));
  quiz=null;
  if(page==="classroom"&&hasPresentations()) classroom(id,params.get("year")||"");
  else if(page==="grammar") id?topic(id):grammar(params.get("world")||"");
  else if(page==="videos") videos();
  else if(page==="revision") revision(id||"all");
  else home();
  document.title=(sections[active]?.[0]||"Home")+" — INGNITION";
  scrollTo({top:0,behavior:"instant"});
}
async function loadJSON(file) {
  const response=await fetch(file,file==="data/lessons.json"?{cache:"no-cache"}:{});
  if(!response.ok)throw Error(file+" ("+response.status+")");
  return response.json();
}
Promise.all([loadJSON("data/grammar.json"),loadJSON("data/lessons.json"),loadJSON("data/videos.json")]).then(([grammar,lessons,videos])=>{
  data={grammar,lessons,videos};
  const presentationNav=document.querySelector('[data-nav="classroom"]');
  if(presentationNav) presentationNav.hidden=!hasPresentations();
  route();
  window.addEventListener("hashchange",route);
}).catch(error=>{console.error(error);view.innerHTML=notice("Nie udało się załadować materiałów. Spróbuj odświeżyć stronę.");});
