"use strict";

const view = document.getElementById("view");
const siteFooter = document.getElementById("site-footer");
if (siteFooter) {
  const updateFooterClearance = () => document.documentElement.style.setProperty("--footer-clearance", Math.ceil(siteFooter.getBoundingClientRect().height + 8) + "px");
  updateFooterClearance();
  if (typeof ResizeObserver === "function") new ResizeObserver(updateFooterClearance).observe(siteFooter);
  window.addEventListener("resize", updateFooterClearance, {passive:true});
}
const topbar = document.querySelector(".topbar");
if(topbar){
  const syncTopbar=()=>document.documentElement.style.setProperty("--topbar-clearance",Math.ceil(topbar.getBoundingClientRect().height+12)+"px");
  syncTopbar();
  if(typeof ResizeObserver==="function")new ResizeObserver(syncTopbar).observe(topbar);
  window.addEventListener("resize",syncTopbar,{passive:true});
}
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
const promptTranslations={"Which describes a standing rule?": "Które zdanie opisuje obowiązującą zasadę?", "Which is a real possibility tomorrow, rather than a standing rule?": "Które zdanie opisuje realną możliwość jutro, a nie ogólną zasadę?", "Which describes an imaginary present situation?": "Które zdanie opisuje hipotetyczną sytuację w teraźniejszości?", "Which sentence is grammatical?": "Które zdanie jest poprawne gramatycznie?", "Which sentence places the booking before the arrival?": "Które zdanie wskazuje, że rezerwacja nastąpiła przed przyjazdem?", "Which sentence focuses on a completed quantity?": "Które zdanie podkreśla ukończoną ilość?", "Which form describes duration up to a past reference point?": "Która forma opisuje czas trwania do określonego momentu w przeszłości?", "Which form asks about a planned activity in progress?": "Która forma pyta o zaplanowaną czynność będącą w toku?", "Which sentence says the work will be complete by six?": "Które zdanie mówi, że praca zostanie ukończona do szóstej?", "Which sentence emphasises how long, not how many?": "Które zdanie podkreśla czas trwania, a nie ilość?", "Which sentence describes an alternative past?": "Które zdanie opisuje alternatywną przeszłość?", "Which sentence links past to now?": "Które zdanie łączy przeszłość z teraźniejszością?", "Which means there is no obligation to print the form?": "Które zdanie oznacza brak obowiązku wydrukowania formularza?", "Which sentence asks for formal permission?": "Które zdanie jest formalną prośbą o pozwolenie?", "Which sentence has correct word order and reporting verb?": "Które zdanie ma poprawny szyk i czasownik wprowadzający mowę zależną?", "Choose the natural reported question.": "Wybierz naturalne pytanie w mowie zależnej.", "Report “Is the lift working?” with backshift.": "Przekształć „Is the lift working?” na mowę zależną z następstwem czasów.", "Report “Please send me a copy.”": "Przekształć „Please send me a copy.” na mowę zależną.", "Report “Do not touch my cake!”": "Przekształć „Do not touch my cake!” na mowę zależną.", "Which sentence reports a request rather than a question?": "Które zdanie przekazuje prośbę, a nie pytanie?", "Choose the sentence expressing a strong inference, not an obligation.": "Wybierz zdanie wyrażające silny wniosek, a nie obowiązek.", "Choose a strong negative inference.": "Wybierz zdanie wyrażające silny wniosek przeczący.", "The evidence is incomplete. Which wording expresses uncertainty?": "Dowody są niepełne. Które sformułowanie wyraża niepewność?", "Which sentence expresses retrospective criticism?": "Które zdanie wyraża krytykę dotyczącą przeszłości?", "Choose a sentence about a former state.": "Wybierz zdanie o dawnym stanie.", "Choose the sentence that describes one completed visit.": "Wybierz zdanie opisujące jedną zakończoną wizytę.", "Which sentence describes an adjustment in progress?": "Które zdanie opisuje trwający proces przyzwyczajania się?", "Choose a real hope for tomorrow, not an unreal wish.": "Wybierz realną nadzieję na jutro, a nie nierealne życzenie.", "Choose the sentence expressing regret about a completed decision.": "Wybierz zdanie wyrażające żal z powodu podjętej decyzji.", "Which sentence correctly omits the object relative pronoun?": "Które zdanie poprawnie pomija zaimek względny pełniący funkcję dopełnienia?", "Which sentence adds extra information about an already identified person?": "Które zdanie dodaje informację o wcześniej określonej osobie?", "Choose the general statement about books.": "Wybierz ogólne stwierdzenie o książkach.", "Choose the correct expression.": "Wybierz poprawne wyrażenie.", "I paid a mechanic to service my car. Choose the equivalent.": "Wybierz odpowiednik zdania: I paid a mechanic to service my car.", "Choose the informal equivalent of “I had my laptop repaired”.": "Wybierz mniej formalny odpowiednik „I had my laptop repaired”.", "Which sentence describes an unwanted event rather than an arranged service?": "Które zdanie opisuje niepożądane zdarzenie zamiast zamówionej usługi?", "Which sentence compares exactly two options?": "Które zdanie porównuje dokładnie dwie możliwości?", "Choose the correct superlative of bad.": "Wybierz poprawny stopień najwyższy przymiotnika bad.", "Choose a sentence expressing an obligation, not a deduction.": "Wybierz zdanie wyrażające obowiązek, a nie wniosek.", "Choose the phrase with the correct article.": "Wybierz wyrażenie z poprawnym przedimkiem.", "Rewrite: Use standard backshift for “I have finished.” He said he ___.": "Przekształć z następstwem czasów: “I have finished.” He said he ___.", "Rewrite: Use standard backshift for “I can help.” She said she ___.": "Przekształć z następstwem czasów: “I can help.” She said she ___."};
const promptPrefixes={"Use will for a spontaneous offer": "Użyj will w spontanicznej propozycji", "Use Present Continuous for an arrangement": "Użyj Present Continuous dla ustalonego planu", "Use Present Continuous for a fixed arrangement": "Użyj Present Continuous dla konkretnego ustalenia", "As a general rule": "Ogólna zasada", "For a regular habit": "Regularny nawyk", "For conventional advice": "Typowa rada", "Use will for an offer": "Użyj will w propozycji", "As a standing rule": "Obowiązująca zasada", "As a rule": "Ogólna zasada", "Emphasise the ongoing activity": "Podkreśl trwającą czynność", "Emphasise duration before a past event": "Podkreśl czas trwania przed zdarzeniem w przeszłości", "Choose the state-verb form": "Wybierz formę czasownika opisującego stan", "Choose the deadline marker": "Wybierz określenie terminu", "Complete the structure": "Uzupełnij konstrukcję", "Use Mixed Conditional (past → now)": "Użyj Mixed Conditional (przeszłość → teraźniejszość)", "Use Mixed Conditional (present trait → past)": "Użyj Mixed Conditional (cecha obecna → przeszłość)", "Use passive with should": "Użyj strony biernej z should", "Use passive with must": "Użyj strony biernej z must", "Choose the usual advice form": "Wybierz typową formę rady", "Choose a polite request": "Wybierz uprzejmą prośbę", "Use standard backshift": "Zastosuj następstwo czasów", "Rewrite": "Przekształć", "Emphasise activity": "Podkreśl czynność", "Report “What time does the shop close?” using past backshift": "Przekształć „What time does the shop close?” z następstwem czasów", "Report “Did you see the email?” with backshift": "Przekształć „Did you see the email?” z następstwem czasów", "Use must for a strong deduction": "Użyj must, aby wyrazić silny wniosek", "Use can't for a strong negative deduction": "Użyj can't, aby wyrazić silny wniosek przeczący", "Use the negative": "Użyj przeczenia", "Use get used to in Present Continuous": "Użyj get used to w Present Continuous", "Complete with a or an": "Uzupełnij a lub an", "Use Past Simple of have": "Użyj formy Past Simple czasownika have", "Use backshift": "Zastosuj następstwo czasów", "Use Past Simple": "Użyj Past Simple", "Use Past Continuous": "Użyj Past Continuous", "Use Present Perfect": "Użyj Present Perfect", "Use going to": "Użyj going to", "Use will": "Użyj will", "Use Zero Conditional": "Użyj Zero Conditional", "Use First Conditional": "Użyj First Conditional", "Use Second Conditional": "Użyj Second Conditional", "Use Past Simple passive": "Użyj Past Simple w stronie biernej", "Use Present Simple passive": "Użyj Present Simple w stronie biernej", "Use Present Perfect passive": "Użyj Present Perfect w stronie biernej", "Use Future passive": "Użyj Future w stronie biernej", "Use Past Perfect": "Użyj Past Perfect", "Use Present Perfect Continuous": "Użyj Present Perfect Continuous", "Use Past Perfect Continuous": "Użyj Past Perfect Continuous", "Use Future Continuous": "Użyj Future Continuous", "Use Future Perfect": "Użyj Future Perfect", "Use Future Perfect Continuous": "Użyj Future Perfect Continuous", "Use Third Conditional": "Użyj Third Conditional", "Choose Present Continuous passive": "Wybierz Present Continuous w stronie biernej", "Choose Present Perfect passive": "Wybierz Present Perfect w stronie biernej", "Choose Past Continuous passive": "Wybierz Past Continuous w stronie biernej", "Use Future Perfect passive": "Użyj Future Perfect w stronie biernej", "Use have to": "Użyj have to", "Use should": "Użyj should", "Use can": "Użyj can", "Use might": "Użyj might", "Use should have": "Użyj should have", "Use might have": "Użyj might have", "Use whose": "Użyj whose", "Use where": "Użyj where"};
function localPrompt(p){ if(Object.hasOwn(promptTranslations,p))return promptTranslations[p]; const i=p.indexOf(":"); if(i>=0&&Object.hasOwn(promptPrefixes,p.slice(0,i)))return promptPrefixes[p.slice(0,i)]+p.slice(i); return p; }
const teachingLabels={"Heading": "Nagłówek", "Salutation": "Zwrot grzecznościowy", "Opening": "Wstęp", "Main body": "Rozwinięcie", "Closing paragraph": "Akapit końcowy", "Sign-off": "Zwrot końcowy", "Subject line": "Temat wiadomości", "Greeting": "Powitanie", "Purpose": "Cel", "Details & request": "Szczegóły i prośba", "Closing & signature": "Zakończenie i podpis", "Subject & reference": "Temat i numer sprawy", "Facts": "Fakty", "Impact & evidence": "Skutki i dowody", "Requested resolution": "Oczekiwane rozwiązanie", "Closing": "Zakończenie", "Position & greeting": "Stanowisko i powitanie", "Relevant experience": "Istotne doświadczenie", "Motivation & fit": "Motywacja i dopasowanie", "Incident details": "Dane incydentu", "Initial information": "Informacje wstępne", "Sequence of events": "Przebieg zdarzeń", "Actions taken & outcome": "Podjęte działania i wynik", "Follow-up": "Dalsze działania", "Title & purpose": "Tytuł i cel", "Method / scope": "Metoda i zakres", "Findings": "Ustalenia", "Conclusion": "Wnioski", "Recommendations": "Zalecenia", "Title & reporting period": "Tytuł i okres sprawozdawczy", "Objectives": "Cele", "Activities completed": "Zrealizowane działania", "Results & difficulties": "Wyniki i trudności", "Next steps": "Dalsze kroki", "Introduction": "Wstęp", "Overview": "Ogólny obraz", "Key comparisons": "Najważniejsze porównania", "Interpretation / limitations": "Interpretacja i ograniczenia", "Title & aim": "Tytuł i cel", "Background / need": "Kontekst i potrzeba", "Proposed solution": "Proponowane rozwiązanie", "Resources & implementation": "Zasoby i realizacja", "Expected benefits & recommendation": "Oczekiwane korzyści i zalecenie", "Topic & source": "Temat i źródło", "Main point": "Główna myśl", "Key facts": "Najważniejsze fakty", "Implications / next step": "Konsekwencje i dalsze kroki", "Requirements": "Wymagania", "Steps": "Kroki", "Conditions / exceptions": "Warunki i wyjątki", "Completion check": "Sprawdzenie wykonania", "Body 1": "Rozwinięcie – akapit 1", "Body 2": "Rozwinięcie – akapit 2", "Outcome": "Wynik", "Method": "Metoda", "Reporting period": "Okres sprawozdawczy", "Details": "Szczegóły", "Interpretation": "Interpretacja", "Aim": "Cel", "Background": "Kontekst", "Implementation": "Realizacja", "Expected benefits": "Oczekiwane korzyści", "Recommendation": "Zalecenie", "Next step": "Dalszy krok", "Exceptions": "Wyjątki", "Argument 1": "Argument 1", "Argument 2 & counterargument": "Argument 2 i kontrargument", "Point": "Teza", "Reason": "Uzasadnienie", "Example": "Przykład", "Link": "Powiązanie z tematem", "Formal correspondence": "Korespondencja formalna", "Reports & data": "Raporty i dane", "Professional & academic writing": "Pisanie zawodowe i akademickie", "Opening & roadmap": "Otwarcie i plan", "Structure & examples": "Struktura i przykłady", "Slides & data": "Slajdy i dane", "Rescue phrases": "Zwroty ratunkowe", "Closing & Q&A": "Zakończenie i pytania", "60-second challenge": "Wyzwanie 60 sekund", "The chart in three sentences": "Wykres w trzech zdaniach", "Professional Q&A": "Profesjonalne pytania i odpowiedzi", "Formal register": "Styl formalny", "Polite requests": "Uprzejme prośby", "Indirect questions": "Pytania pośrednie", "Clarity": "Jasność", "Polite firmness": "Uprzejma stanowczość", "Evidence": "Dowody", "Reported information": "Przekazywanie informacji", "Accountability": "Odpowiedzialność", "Linking evidence": "Łączenie dowodów", "Objective language": "Obiektywny język", "Passive + numbers": "Strona bierna i liczby", "Future arrangements": "Plany na przyszłość", "Trend verbs": "Czasowniki opisujące trendy", "Percentages vs percentage points": "Procenty a punkty procentowe", "Comparatives": "Stopień wyższy", "Tenses & caution": "Czasy i ostrożne wnioskowanie", "Persuasive but precise": "Precyzyjny język perswazji", "Paraphrasing": "Parafrazowanie", "Concision": "Zwięzłość", "Imperatives": "Tryb rozkazujący", "Conditional clauses": "Zdania warunkowe", "Passive wording": "Strona bierna", "Linkers": "Spójniki", "Examples & caution": "Przykłady i ostrożność", "Conditionals": "Tryby warunkowe", "Modals": "Czasowniki modalne"};
function bilingual(label){return Object.hasOwn(teachingLabels,label)?teachingLabels[label]+" · "+label:label;}
const cueGlosses={"Opening":"komunikacja · szkolenie · dwa punkty","Point 1":"krótkie instrukcje · jedno zadanie · przykład","Point 2":"sprawdzanie zrozumienia · własne słowa","Closing":"jasne myśli · prosta struktura · pytania"};
const cueLabels={"Opening":"Otwarcie","Point 1":"Punkt 1","Point 2":"Punkt 2","Closing":"Podsumowanie"};
const worldDescriptions={"tenses": "Opowiadaj o przeszłości, teraźniejszości i przyszłości.", "conditionals": "Zasady, obietnice, ostrzeżenia i sytuacje hipotetyczne.", "passive": "Raporty, skargi i opisy tego, co się wydarzyło.", "modals": "Rady, pozwolenia, obowiązki i możliwości.", "reported": "Przekazuj to, co ktoś powiedział.", "structures": "Buduj naturalniejsze i precyzyjniejsze zdania."};

const sections = {
  classroom: ["Prezentacje", "Prezentacje Prezi według kierunku, semestru i roku akademickiego.", "presentation"],
  grammar: ["World of Grammar", "Wyjaśnienia po polsku, struktury i przykłady z LEXICON.", "book"],
  writing: ["Writing Lab", "Struktury tekstów, modele, słownictwo i ćwiczenia pisemne.", "writing"],
  speaking: ["Speaking Lab", "Wystąpienia publiczne, retoryka i ćwiczenia bez czytania skryptu.", "speaking"],
  videos: ["Biblioteka filmów", "Wybrane filmy Rock Your English.", "play"],
  revision: ["Powtórki", "Sprawdź swoją znajomość gramatyki w krótkich ćwiczeniach.", "quiz"],
  contact: ["Kontakt", "Dane kontaktowe i godziny dyżuru.", "contact"]
};
const paths = {
  contact: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  presentation: '<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M12 17v4M8 21h8M7 9h10M7 12h7"/>',
  book: '<path d="M12 7c-2.5-2-5.8-2.7-9-1.6v14c3.2-1.1 6.5-.4 9 1.6 2.5-2 5.8-2.7 9-1.6v-14c-3.2-1.1-6.5-.4-9 1.6ZM12 7v14"/>',
  writing: '<path d="M12 19H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v3M7 8h6M7 12h4M7 16h3M14 19l1-4 5-5 3 3-5 5-4 1Z"/>',
  speaking: '<rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 10v2a7 7 0 0 0 14 0v-2M12 19v3M8 22h8"/>',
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
function lessonLabel(l) {
  const title=String(l.title||"").trim();
  const number=String(l.number??"").trim();
  const prefix=number?(/^\d+$/.test(number)?"Zajęcia ":"Zajęcia ")+number:"";
  return title?(prefix?prefix+": "+title:title):(prefix||"Prezentacja");
}
function programmePath(id,semester="") {
  return "#classroom/"+encodeURIComponent(id)+(semester?"/"+encodeURIComponent(semester):"");
}
function programmeTile(programme,showPreview=false) {
  const lessons=programmeLessons(programme.id);
  const years=lessons.map(l=>l.academic_year||"").sort();
  const newest=years[years.length-1]||"";
  const recent=lessons.filter(l=>(l.academic_year||"")===newest).slice(-2).reverse();
  const preview=showPreview&&recent.length?'<p>'+recent.map(l=>h("Semestr "+l.semester+" · "+lessonLabel(l))).join("<br>")+'</p>':"";
  return '<a class="tile" href="'+h(programmePath(programme.id))+'">'+icon("presentation")+'<span class="tile-label">'+h(programme.id)+'</span><h3>'+h(programme.label)+'</h3><p>'+h(programme.mode||"")+'</p>'+preview+'<span class="tile-link">'+h(presentationCount(lessons.length))+' · Wybierz semestr →</span></a>';
}
function homePresentations() {
  if(!hasPresentations()) return "";
  const available=data.lessons.groups.filter(g=>programmeLessons(g.id).length);
  return sectionHead("Prezentacje","Wybierz kierunek studiów","#classroom","Wszystkie kierunki")+'<div class="grid">'+available.map(g=>programmeTile(g,true)).join("")+'</div>';
}
function home() {
  const tiles = Object.entries(sections).filter(([id])=>id!=="classroom"||hasPresentations()).map(([id,[title,desc,ico]]) =>
    '<a class="tile" href="#'+id+'">'+icon(ico)+'<h3>'+h(bilingual(title))+'</h3><p>'+h(desc)+'</p><span class="tile-link">Otwórz →</span></a>').join("");
  const worldTiles = data.grammar.worlds.map(w=>'<a class="tile" href="#grammar?world='+h(w.id)+'"><span class="tile-label">'+w.topics.length+' zagadnień</span><h3>'+h(w.title)+'</h3><p>'+h(worldDescriptions[w.id]||w.description)+'</p><span class="tile-link">Przejdź do gramatyki →</span></a>').join("");
  view.innerHTML = '<section class="hero"><div><h1 lang="en">English for Emergency Services</h1><p>Materiały do angielskiego dla studentów Akademii Pożarniczej. Learning. Thinking. Igniting.</p><div class="actions">'+(hasPresentations()?'<a class="btn primary" href="#classroom">Moje prezentacje →</a><a class="btn" href="#grammar">Zacznij od gramatyki</a>':'<a class="btn primary" href="#grammar">Zacznij od gramatyki →</a><a class="btn" href="#revision">Sprawdź swoją wiedzę</a>')+'<a class="home-qr-link" id="home-qr-link" href="ingnition-qr.svg" target="_blank" rel="noopener" aria-label="Powiększ kod QR INGNITION"><img src="ingnition-qr.svg" width="56" height="56" alt=""><span>Kod QR <span aria-hidden="true">↗</span></span></a></div></div></section><dialog id="home-qr-dialog" class="home-qr-dialog" aria-labelledby="home-qr-title"><div class="home-qr-dialog-body"><div class="home-qr-dialog-head"><h2 id="home-qr-title">Udostępnij INGNITION</h2><button class="btn" type="button" id="home-qr-close" autofocus aria-label="Zamknij kod QR">Zamknij ×</button></div><p>Zeskanuj kod aparatem telefonu, aby otworzyć portal.</p><img class="home-qr-large" src="ingnition-qr.svg" width="410" height="410" alt="Kod QR prowadzący do strony głównej INGNITION"><p class="home-qr-address">balcerekadam-art.github.io/ingnition/</p></div></dialog>'+
    sectionHead("Poznaj INGNITION")+'<div class="grid explore">'+tiles+'</div>'+
    homePresentations()+
    homeWriting()+
    sectionHead("World of Grammar", data.grammar.topics.length+" zagadnień · "+data.grammar.questions.length+" ćwiczeń","#grammar","Wszystkie zagadnienia")+'<div class="grid">'+worldTiles+'</div>'+
    sectionHead("Rock Your English","Wybrane materiały wideo","#videos","Zobacz bibliotekę")+'<div class="grid">'+data.videos.videos.slice(0,3).map(videoTile).join("")+'</div>';
  const qrLink=$("#home-qr-link"),qrDialog=$("#home-qr-dialog");
  if(qrLink&&qrDialog&&typeof qrDialog.showModal==="function"){
    qrLink.setAttribute("aria-haspopup","dialog");
    qrLink.addEventListener("click",event=>{event.preventDefault();if(!qrDialog.open)qrDialog.showModal();});
    $("#home-qr-close").addEventListener("click",()=>qrDialog.close());
    qrDialog.addEventListener("click",event=>{if(event.target===qrDialog)qrDialog.close();});
    qrDialog.addEventListener("close",()=>{if(qrLink.isConnected)qrLink.focus({preventScroll:true});});
  }
}
function classroom(initialPath="",initialYear="") {
  const programmes=data.lessons.groups;
  const [rawCode,rawSemester]=initialPath.split("/");
  const alias=data.lessons.aliases?.[rawCode];
  const code=alias?.group||rawCode;
  const programme=programmes.find(g=>g.id===code);
  const semester=rawSemester||alias?.semester||"";
  if(!programme){
    view.innerHTML=pageTitle("Prezentacje","Wybierz swój kierunek studiów.","INGNITION")+
      '<div class="grid">'+programmes.map(g=>programmeTile(g)).join("")+'</div>';
    return;
  }
  const lessons=programmeLessons(programme.id);
  const semesters=[...new Set(lessons.map(l=>String(l.semester)).filter(Boolean))].sort((a,b)=>a.localeCompare(b,"pl",{numeric:true}));
  const root='<a href="#classroom">Prezentacje</a>';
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
    const results=items.filter(l=>(!year.value||l.academic_year===year.value)&&(!term||[lessonLabel(l),l.number,l.academic_year].join(" ").toLowerCase().includes(term)));
    const list=results.map(l=>'<article class="lesson-item"><div><span class="tile-label">'+h(l.academic_year||"")+'</span><h3>'+h(lessonLabel(l))+'</h3>'+(l.description?'<p>'+h(l.description)+'</p>':'')+'</div><div class="actions">'+(l.resources??[]).map(r=>{const url=remote(r.url)||(String(r.url).startsWith("materials/")&&!String(r.url).includes("..")?r.url:null);return url?'<a class="btn" href="'+h(url)+'" target="_blank" rel="noopener noreferrer">'+h(r.label)+' ↗</a>':""}).join("")+'</div></article>').join("");
    $("#classroom-results").innerHTML='<p class="search-results">'+h(presentationCount(results.length))+'</p>'+(list?'<div class="lesson-list">'+list+'</div>':notice("Nie znaleziono prezentacji odpowiadających filtrom."));
  }
  year.addEventListener("change",draw);
  search.addEventListener("input",draw);
  draw();
}

function writingTile(t) {
  return '<a class="tile writing-tile" href="#writing/'+h(t.id)+'">'+icon("writing")+'<h3 lang="en">'+h(t.title)+'</h3><span class="writing-pl">'+h(t.pl)+'</span><p>'+h(t.desc)+'</p><span class="tile-link">Zobacz wzór i zwroty →</span></a>';
}
function homeWriting() {
  if(!data.writing?.topics?.length) return "";
  const featured=["formal-letter","incident-report","data-analysis"].map(id=>data.writing.topics.find(t=>t.id===id)).filter(Boolean);
  return sectionHead("Writing Lab","Wzory tekstów, słownictwo i praktyka","#writing","Wszystkie formy")+'<div class="grid">'+featured.map(writingTile).join("")+'</div>';
}
function writingLab() {
  if(!data.writing) {
    view.innerHTML=pageTitle("Writing Lab","Materiały do pisania po angielsku.")+notice("Nie udało się załadować przewodników. Odśwież stronę, aby spróbować ponownie.");
    return;
  }
  const {topics,groups}=data.writing;
  view.innerHTML=pageTitle("Writing Lab","Od pierwszego akapitu do ostatniej kropki. Wybierz formę, zobacz pełny wzór, naucz się zwrotów i sprawdź swój tekst.","INGNITION")+
    '<div class="controls"><label class="grow">Szukaj formy lub zwrotu<input type="search" id="writing-search" placeholder="np. raport, complaint, passive voice"></label><label>Rodzaj tekstu<select id="writing-filter"><option value="">Wszystkie formy</option>'+groups.map(g=>'<option value="'+h(g.id)+'">'+h(bilingual(g.title))+'</option>').join("")+'</select></label></div><div id="writing-results"></div>';
  const search=$("#writing-search"), filter=$("#writing-filter");
  function draw(){
    const term=search.value.toLowerCase().trim();
    const matches=groups.filter(g=>!filter.value||g.id===filter.value).map(g=>({g,items:topics.filter(t=>t.group===g.id&&(!term||[t.title,t.pl,t.desc,t.purpose,t.intro,...t.phrases.flat(),...t.grammar.flat()].join(" ").toLowerCase().includes(term)))})).filter(item=>item.items.length);
    const n=matches.reduce((count,m)=>count+m.items.length,0);
    $("#writing-results").innerHTML='<p class="search-results">'+(n===1?"1 forma":n===2||n===3||n===4?n+" formy":n+" form")+'</p>'+ (n?matches.map(({g,items})=>'<section aria-label="'+h(bilingual(g.title))+'">'+sectionHead(bilingual(g.title),g.description)+'<div class="grid">'+items.map(writingTile).join("")+'</div></section>').join(""):notice("Nie znaleziono odpowiadającej formy. Spróbuj np. „list”, „raport” lub „complaint”."));
  }
  search.addEventListener("input",draw);filter.addEventListener("change",draw);draw();
}
function writingChart(chart) {
  if(!chart) return "";
  return '<figure class="writing-chart"><figcaption><h3>'+h(chart.title)+'</h3><p>'+h(chart.subtitle)+'</p></figcaption><table><thead><tr><th scope="col">Month</th><th scope="col">0–'+h(chart.scale)+h(chart.unit)+'</th><th scope="col">Rate</th></tr></thead><tbody>'+
    chart.rows.map(([label,value])=>'<tr><th scope="row" lang="en">'+h(label)+'</th><td><div class="writing-bar-track" aria-hidden="true"><div class="writing-bar" style="width:'+Math.max(0,Math.min(100,Number(value)/Number(chart.scale)*100))+'%"></div></div></td><td class="writing-value">'+h(value)+h(chart.unit)+'</td></tr>').join("")+
    '</tbody></table><p class="writing-chart-note">'+h(chart.note)+'</p></figure>';
}
function writingSource(source) {
  return source?'<aside class="writing-source"><h3>'+h(source.title)+'</h3><p lang="en">'+h(source.text)+'</p></aside>':"";
}
function writingModelHead(t,label,index) {
  // For report-style genres these are genuine English headings, not teaching annotations.
  return ["incident-report","formal-report","activity-report","proposal","summary","instructions"].includes(t.id)&&!(index===0&&["incident-report","activity-report"].includes(t.id)) ? label : "";
}
function writingModelDocument(t) {
  const title=["formal-report","activity-report","proposal","summary","instructions"].includes(t.id)?t.modelTitle:"";
  return (title?'<h3 class="model-document-title" lang="en">'+h(title)+'</h3>':"")+t.model.map(([label,txt],idx)=>{
    const heading=writingModelHead(t,label,idx);
    return '<div class="model-block"><div class="model-label" hidden>'+h(bilingual(label))+'</div><div class="model-copy" lang="en">'+(heading?'<h4>'+h(heading)+'</h4>':"")+'<p>'+h(txt)+'</p></div></div>';
  }).join("");
}
function writingPlainText(t) {
  const title=["formal-report","activity-report","proposal","summary","instructions"].includes(t.id)?t.modelTitle:"";
  return [title,...t.model.map(([label,txt],idx)=>[writingModelHead(t,label,idx),txt].filter(Boolean).join("\n"))].filter(Boolean).join("\n\n");
}
function writingTopic(id) {
  const t=data.writing?.topics.find(topic=>topic.id===id);
  if(!t){writingLab();return;}
  const group=data.writing.groups.find(g=>g.id===t.group);
  const links=t.links.map(topicById).filter(Boolean);
  const jumpList=[["writing-structure","Budowa"],["writing-grammar","Gramatyka"],["writing-phrases","Słownictwo"],["writing-mistakes","Typowe błędy"],["writing-model","Wzór"],["writing-practice","Ćwiczenia"]];
  view.innerHTML='<div class="breadcrumb"><a href="#writing">Writing Lab</a><span> / </span><span>'+h(bilingual(group?.title||""))+'</span><span> / </span><span>'+h(t.title)+'</span></div>'+
    '<div class="topic-heading writing-heading"><h1 lang="en">'+h(t.title)+'</h1><p>'+h(t.pl)+'</p></div>'+
    '<section class="topic-intro writing-intro"><h2>'+h(t.motto)+'</h2><p>'+h(t.intro)+'</p><p><strong>Kiedy używać?</strong> '+h(t.purpose)+'</p></section>'+
    '<nav class="writing-jumps" aria-label="W tym przewodniku">'+jumpList.map(([target,label])=>'<button type="button" class="btn" data-writing-jump="'+h(target)+'">'+h(label)+'</button>').join("")+'</nav>'+
    '<section class="writing-section" id="writing-structure">'+sectionHead("Struktura tekstu","Kolejność ma znaczenie.")+
    '<ol class="writing-steps">'+t.structure.map(([title,desc])=>'<li><h3>'+h(bilingual(title))+'</h3><p>'+h(desc)+'</p></li>').join("")+'</ol></section>'+
    '<section class="writing-section" id="writing-grammar">'+sectionHead("Gramatyka w praktyce","Nie tylko co napisać, ale też dlaczego tak.")+'<div class="topic-layout">'+t.grammar.map(([title,desc])=>'<div class="detail"><h3>'+h(bilingual(title))+'</h3><p>'+h(desc)+'</p></div>').join("")+'</div>'+
    (links.length?'<div class="writing-related"><span>Powtórz w World of Grammar:</span><div class="actions">'+links.map(item=>'<a class="btn" href="#grammar/'+h(item.id)+'">'+h(item.title)+' →</a>').join("")+'</div></div>':"")+'</section>'+
    '<section class="writing-section" id="writing-phrases">'+sectionHead("Bank zwrotów","Zwroty do wykorzystania we własnym tekście.")+'<div class="writing-phrase-list">'+t.phrases.map(([en,pl])=>'<div class="writing-phrase"><strong lang="en">'+h(en)+'</strong><span>'+h(pl)+'</span></div>').join("")+'</div></section>'+
    '<section class="writing-section" id="writing-mistakes">'+sectionHead("Typowe błędy","Zamiast tego → napisz tak.")+'<div class="writing-mistakes">'+t.mistakes.map(([bad,good,why])=>'<article class="writing-mistake"><div class="writing-pair"><p><span class="writing-example-label writing-bad">✗ Unikaj</span><span lang="en">'+h(bad)+'</span></p><p><span class="writing-example-label writing-good">✓ Lepiej</span><span lang="en">'+h(good)+'</span></p></div><p class="writing-reason">'+h(why)+'</p></article>').join("")+'</div></section>'+
    '<section class="writing-section" id="writing-model">'+sectionHead("Tekst wzorcowy","Fikcyjny przykład napisany w brytyjskim angielskim.")+writingChart(t.chart)+writingSource(t.source)+
    '<div class="writing-model-shell"><div class="writing-model-toolbar"><div><h3>'+h(t.modelTitle)+'</h3><span>Włącz objaśnienia, aby zobaczyć funkcję poszczególnych części.</span></div><div class="actions"><button type="button" id="writing-annotate" class="btn" aria-pressed="false">Pokaż objaśnienia</button><button type="button" id="writing-copy" class="btn">Kopiuj tekst</button></div><p id="writing-copy-status" role="status" class="writing-copy-status"></p></div><article id="writing-document" class="writing-document" aria-label="Modelowy tekst po angielsku">'+writingModelDocument(t)+'</article></div></section>'+
    '<section class="writing-section" id="writing-practice">'+sectionHead("Teraz Twoja kolej","Spróbuj samodzielnie, a potem sprawdź tekst.")+'<div class="detail writing-task"><h3>Zadanie pisemne</h3><p>'+h(t.task)+'</p><h3>Lista kontrolna</h3><div id="writing-checklist" class="writing-checklist">'+t.checklist.map((line,i)=>'<label><input type="checkbox" value="'+i+'"><span>'+h(line)+'</span></label>').join("")+'</div><p id="writing-check-status" class="search-results" role="status">0 / '+t.checklist.length+' punktów sprawdzonych</p></div>'+
    '<div class="writing-quiz"><h3>Sprawdź swoją wiedzę</h3><p>Sprawdź, czy wiesz, jak zastosować najważniejsze zasady.</p>'+t.quiz.map(([q,options],i)=>'<fieldset class="writing-question"><legend>'+h(q)+'</legend><div class="choice-list">'+options.map((option,j)=>'<button type="button" class="choice" data-writing-q="'+i+'" data-writing-a="'+j+'">'+h(option)+'</button>').join("")+'</div><p class="writing-feedback" id="writing-feedback-'+i+'" role="status"></p></fieldset>').join("")+'<p id="writing-quiz-score" role="status" class="search-results">Odpowiedz na oba pytania.</p><button id="writing-quiz-reset" type="button" class="btn">Spróbuj ponownie</button></div></section>'+
    '<div class="actions writing-end"><a href="#writing" class="btn primary">← Wszystkie formy</a>'+(links.length?'<a class="btn" href="#grammar">World of Grammar →</a>':"")+'</div>';
  document.querySelectorAll("[data-writing-jump]").forEach(button=>button.addEventListener("click",()=>document.getElementById(button.dataset.writingJump)?.scrollIntoView({block:"start"})));
  const annotate=$("#writing-annotate");
  annotate.addEventListener("click",()=>{
    const enabled=annotate.getAttribute("aria-pressed")!=="true";
    annotate.setAttribute("aria-pressed",String(enabled));annotate.textContent=enabled?"Ukryj objaśnienia":"Pokaż objaśnienia";
    $("#writing-document").classList.toggle("annotated",enabled);
    document.querySelectorAll("#writing-document .model-label").forEach(label=>label.hidden=!enabled);
  });
  $("#writing-copy").addEventListener("click",async()=>{
    const status=$("#writing-copy-status");
    try{if(!navigator.clipboard?.writeText)throw Error("clipboard");await navigator.clipboard.writeText(writingPlainText(t));status.textContent="Tekst skopiowany.";}
    catch{status.textContent="Nie udało się skopiować automatycznie. Możesz zaznaczyć tekst i skopiować go ręcznie.";}
  });
  const checks=[...document.querySelectorAll("#writing-checklist input")];
  checks.forEach(input=>input.addEventListener("change",()=>{$("#writing-check-status").textContent=checks.filter(c=>c.checked).length+" / "+checks.length+" punktów sprawdzonych";}));
  const choices=[...document.querySelectorAll("[data-writing-q]")],answers=new Array(t.quiz.length).fill(null);
  function score(){
    const n=answers.filter(a=>a!==null).length;
    $("#writing-quiz-score").textContent=n===answers.length?"Wynik: "+answers.filter((a,i)=>a===t.quiz[i][2]).length+" / "+answers.length+" poprawnych odpowiedzi":"Odpowiedzi: "+n+" / "+answers.length;
  }
  choices.forEach(button=>button.addEventListener("click",()=>{
    const i=Number(button.dataset.writingQ),a=Number(button.dataset.writingA),correct=t.quiz[i][2];
    if(answers[i]!==null)return;answers[i]=a;
    choices.filter(b=>Number(b.dataset.writingQ)===i).forEach(b=>{b.disabled=true;const j=Number(b.dataset.writingA);if(j===correct)b.classList.add("correct");else if(j===a)b.classList.add("wrong");});
    $("#writing-feedback-"+i).textContent=(a===correct?"✓ Dobrze! ":"Nie tym razem. ")+t.quiz[i][3];score();
  }));
  $("#writing-quiz-reset").addEventListener("click",()=>{answers.fill(null);choices.forEach(b=>{b.disabled=false;b.classList.remove("correct","wrong");});t.quiz.forEach((q,i)=>$("#writing-feedback-"+i).textContent="");score();choices[0]?.focus();});
}


let speakingTimerCleanup=null;
function speakingLab(part="") {
  const s=data.speaking;
  if(!s){view.innerHTML=pageTitle("Speaking Lab","Wystąpienia publiczne po angielsku.")+notice("Nie udało się załadować przewodnika. Odśwież stronę, aby spróbować ponownie.");return;}
  const jumps=[["structure","Budowa"],["rhetoric","Retoryka"],["tricks","Praktyczne wskazówki"],["phrases","Bank zwrotów"],["model","Przykład"],["rehearsal","Próba bez skryptu"]];
  const sec=id=>"speaking-"+id;
  view.innerHTML=pageTitle("Speaking Lab","Prosty angielski. Jasny przekaz. Pewniejsze wystąpienia.","INGNITION")+
    '<section class="speaking-intro"><div><h2 lang="en">'+h(s.intro.title)+'</h2><p class="speaking-pl">Wyjdź na scenę. Nie czytaj skryptu.</p><p class="speaking-motto">'+h(s.intro.motto)+'</p><p>'+h(s.intro.text)+'</p><button class="btn primary" type="button" data-speaking-jump="rehearsal">Przećwicz wystąpienie →</button></div><div class="speaking-microphone" aria-hidden="true">'+icon("speaking","speaking-big-icon")+'</div></section>'+
    '<nav class="writing-jumps" aria-label="W tym przewodniku">'+jumps.map(([id,label])=>'<button class="btn" type="button" data-speaking-jump="'+h(id)+'">'+h(label)+'</button>').join("")+'</nav>'+
    '<section class="writing-section" id="'+sec("structure")+'">'+sectionHead("Zaplanuj wystąpienie","Pięć kroków: od otwarcia do pytań. Proporcje czasu są orientacyjne i nie obejmują osobnej sesji pytań i odpowiedzi (Q&A).")+
    '<ol class="speaking-structure">'+s.structure.map(step=>'<li><div class="speaking-step-top"><h3 lang="en">'+h(step.title)+'</h3><span class="pill">'+h(step.time)+'</span></div><p class="speaking-pl">'+h(step.pl)+'</p><p>'+h(step.tip)+'</p><div class="speaking-example" lang="en">'+h(step.example)+'</div></li>').join("")+'</ol>'+
    '<div class="speaking-point"><h3>'+h("Jeden punkt, jedna myśl (One point, one riff)")+'</h3><p>'+h(s.point.intro)+'</p><div class="speaking-point-grid">'+s.point.steps.map(([name,why,ex])=>'<div><h4>'+h(bilingual(name))+'</h4><p>'+h(why)+'</p><p class="speaking-example" lang="en">'+h(ex)+'</p></div>').join("")+'</div></div></section>'+
    '<section class="writing-section" id="'+sec("rhetoric")+'">'+sectionHead("Retoryka w praktyce","Proste techniki, które pomagają utrzymać uwagę i uporządkować przekaz.")+'<div class="topic-layout">'+s.rhetoric.map(r=>'<article class="detail speaking-technique"><h3 lang="en">'+h(r.title)+'</h3><p class="speaking-pl">'+h(r.pl)+'</p><p>'+h(r.tip)+'</p><p class="speaking-example" lang="en">'+h(r.example)+'</p></article>').join("")+'</div></section>'+
    '<section class="writing-section" id="'+sec("tricks")+'">'+sectionHead("Praktyczne wskazówki dla mówcy","Profesjonalizm nie polega na znajomości najdłuższych słów w słowniku.")+'<div class="speaking-tricks">'+s.tricks.map(([title,tip])=>'<article><h3>'+h(title)+'</h3><p>'+h(tip)+'</p></article>').join("")+'</div>'+
    sectionHead("Powiedz to prościej","Przykłady: łatwiej wypowiedzieć, łatwiej zrozumieć.")+'<div class="writing-mistakes">'+s.upgrades.map(([before,after,why])=>'<article class="writing-mistake"><div class="writing-pair"><p><span class="writing-example-label writing-bad">Zamiast</span><span lang="en">'+h(before)+'</span></p><p><span class="writing-example-label writing-good">Spróbuj</span><span lang="en">'+h(after)+'</span></p></div><p class="writing-reason">'+h(why)+'</p></article>').join("")+'</div></section>'+
    '<section class="writing-section" id="'+sec("phrases")+'">'+sectionHead("Bank zwrotów","Naucz się kilku krótkich zwrotów z każdej grupy. Nie ucz się całej wypowiedzi na pamięć.")+
    '<div class="speaking-phrase-controls controls"><label class="grow">Szukaj zwrotu<input type="search" id="speaking-phrase-search" placeholder="np. question, podsumowanie, example"></label></div><div id="speaking-phrase-results"></div>'+
    '<div class="writing-related"><span>Więcej o omawianiu danych i wykresów:</span><div class="actions"><a class="btn" href="#writing/data-analysis">Data &amp; Chart Analysis →</a></div></div></section>'+
    '<section class="writing-section" id="'+sec("model")+'">'+sectionHead("Od tekstu do wystąpienia (From script to stage)","Najpierw przeczytaj angielski wzór. Potem korzystaj tylko z kart: polskie nazwy pomagają zaplanować wypowiedź, angielskie hasła pomagają mówić.")+
    '<div class="writing-model-shell"><div class="writing-model-toolbar"><div><h3 lang="en">'+h(s.model.title)+'</h3><p class="speaking-pl">Jasna komunikacja podczas szkolenia zespołu</p><span>'+h(s.model.subtitle)+'</span></div><div class="actions"><button type="button" id="speaking-model-toggle" class="btn" aria-expanded="false" aria-controls="speaking-model-text">Pokaż wzorcową wypowiedź</button></div></div>'+
    '<div class="speaking-model-cards">'+s.model.cues.map(([label,cue])=>'<article class="speaking-cue-preview"><h4 lang="en">'+h(label)+'</h4><span class="speaking-pl" lang="pl">'+h(cueLabels[label]) +'</span><p lang="en">'+h(cue)+'</p><span class="speaking-pl" lang="pl">'+h(cueGlosses[label])+'</span></article>').join("")+'</div>'+
    '<article class="writing-document speaking-model-text" id="speaking-model-text" hidden>'+s.model.segments.map(([label,txt])=>'<div class="model-block"><div class="model-label">'+h(cueLabels[label]+" · "+label)+'</div><div class="model-copy" lang="en"><p>'+h(txt)+'</p></div></div>').join("")+'</article></div>'+
    '<p class="notice"><strong>Metoda próby:</strong> przeczytaj wzór raz, schowaj go i powiedz tę samą myśl inaczej, wykorzystując tylko hasła. Potem powtórz próbę na głos, tym razem z minutnikiem. Nie odtwarzaj zdań słowo w słowo.</p></section>'+
    '<section class="writing-section" id="'+sec("rehearsal")+'">'+sectionHead("Wyzwanie bez skryptu","Zbuduj cztery krótkie karty z hasłami. Powiedz treść każdej karty własnymi słowami.")+
    '<div class="speaking-rehearsal"><div id="speaking-edit"><div class="speaking-rehearsal-head"><div><h3>Twoje karty z hasłami (cue cards)</h3><p>W każdej karcie zapisz 3–5 angielskich haseł, a nie gotowe zdania. Możesz skorzystać z przykładu lub wpisać własny temat.</p></div><div class="actions"><button class="btn" type="button" id="speaking-use-model">Hasła z przykładu</button><button class="btn" type="button" id="speaking-clear">Wyczyść</button></div></div>'+
    '<div class="speaking-input-grid">'+s.model.cues.map(([label],i)=>'<label for="speaking-cue-'+i+'"><strong>'+h(cueLabels[label]+" · "+label)+'</strong><input type="text" maxlength="80" id="speaking-cue-'+i+'" placeholder="3–5 słów lub krótkich haseł" value="'+h(s.model.cues[i][1])+'"></label>').join("")+'</div>'+
    '<div class="controls speaking-start-controls"><label>Minutnik<select id="speaking-duration"><option value="0">Bez limitu czasu</option><option value="60" selected>60 sekund</option><option value="90">90 sekund</option><option value="120">2 minuty</option><option value="180">3 minuty</option></select></label><button type="button" class="btn primary" id="speaking-start">Rozpocznij próbę →</button></div><p id="speaking-validation" class="search-results" role="status">Uzupełnij wszystkie cztery karty. Nie nagrywamy ani nie zapisujemy Twojej wypowiedzi.</p></div>'+
    '<div id="speaking-stage" hidden><div class="speaking-stage-top"><span id="speaking-card-number" class="pill"></span><span id="speaking-clock-shell" class="speaking-clock-shell"><span>POZOSTAŁY CZAS</span><strong id="speaking-clock" class="speaking-clock" aria-live="off" aria-label="Pozostały czas"></strong></span></div><div id="speaking-live-card" class="speaking-live-card" aria-live="polite"><h3 id="speaking-card-title"></h3><p id="speaking-card-cue"></p></div><p class="speaking-stage-hint">Spójrz na hasła. Podnieś wzrok. Powiedz myśl własnymi słowami. Zmień kartę, gdy skończysz punkt.</p>'+
    '<div class="actions speaking-stage-actions"><button type="button" class="btn" id="speaking-prev">← Poprzednia</button><button type="button" class="btn primary" id="speaking-next">Następna →</button><button type="button" class="btn" id="speaking-pause">Pauza</button><button type="button" class="btn" id="speaking-finish">Zakończ próbę</button></div><p id="speaking-time-status" class="search-results" role="status"></p></div>'+
    '<div id="speaking-done" hidden class="speaking-done"><h3>Próba zakończona!</h3><p id="speaking-summary"></p><p>Sprawdź listę kontrolną poniżej. Jeśli coś było trudne, popraw jedno hasło i zrób kolejną próbę.</p><button type="button" class="btn primary" id="speaking-edit-again">Wróć do kart</button></div></div>'+
    '<div class="detail speaking-checklist-card"><h3>Lista kontrolna przed wystąpieniem</h3><div id="speaking-checklist" class="writing-checklist">'+s.checklist.map((line,i)=>'<label><input type="checkbox" value="'+i+'"><span>'+h(line)+'</span></label>').join("")+'</div><p id="speaking-check-status" class="search-results" role="status">0 / '+s.checklist.length+' punktów sprawdzonych</p></div>'+
    sectionHead("Zadania do samodzielnego treningu","Trzy krótkie zadania do powtarzania samodzielnie lub w parach.")+'<div class="grid">'+s.tasks.map(task=>'<article class="tile"><h3>'+h(bilingual(task.title))+'</h3><p>'+h(task.prompt)+'</p></article>').join("")+'</div></section>'+
    '<div class="actions writing-end"><a class="btn" href="#home">← Strona główna</a><a class="btn" href="#writing">Writing Lab →</a></div>';
  function jump(id){document.getElementById(sec(id))?.scrollIntoView({block:"start"});}
  document.querySelectorAll("[data-speaking-jump]").forEach(b=>b.addEventListener("click",()=>jump(b.dataset.speakingJump)));
  const phraseInput=$("#speaking-phrase-search");
  function drawPhrases(){
    const term=phraseInput.value.toLowerCase().trim();
    const groups=s.phrases.map(g=>({title:g.title,rows:g.rows.filter(([en,pl])=>!term||[bilingual(g.title),en,pl].join(" ").toLowerCase().includes(term))})).filter(g=>g.rows.length);
    $("#speaking-phrase-results").innerHTML=groups.length?groups.map(g=>'<section class="speaking-phrase-group"><h3>'+h(bilingual(g.title))+'</h3><div class="writing-phrase-list">'+g.rows.map(([en,pl])=>'<div class="writing-phrase"><strong lang="en">'+h(en)+'</strong><span>'+h(pl)+'</span></div>').join("")+'</div></section>').join(""):notice("Nie znaleziono zwrotów. Spróbuj np. „example” lub „pytanie”.");
  }
  phraseInput.addEventListener("input",drawPhrases);drawPhrases();
  const modelToggle=$("#speaking-model-toggle"),modelText=$("#speaking-model-text");
  modelToggle.addEventListener("click",()=>{const show=modelText.hidden;modelText.hidden=!show;modelToggle.setAttribute("aria-expanded",String(show));modelToggle.textContent=show?"Ukryj wzorcową wypowiedź":"Pokaż wzorcową wypowiedź";});
  const checks=[...document.querySelectorAll("#speaking-checklist input")];
  checks.forEach(c=>c.addEventListener("change",()=>{$("#speaking-check-status").textContent=checks.filter(i=>i.checked).length+" / "+checks.length+" punktów sprawdzonych";}));
  const fields=s.model.cues.map((_,i)=>$("#speaking-cue-"+i));
  const start=$("#speaking-start");
  function validate(){const valid=fields.every(f=>f.value.trim());start.disabled=!valid;$("#speaking-validation").textContent=valid?"Karty gotowe. Nie nagrywamy ani nie zapisujemy Twojej wypowiedzi.":"Uzupełnij wszystkie cztery karty. Hasła, nie całe zdania.";}
  fields.forEach(f=>f.addEventListener("input",validate));
  $("#speaking-use-model").addEventListener("click",()=>{fields.forEach((f,i)=>f.value=s.model.cues[i][1]);validate();});
  $("#speaking-clear").addEventListener("click",()=>{fields.forEach(f=>f.value="");validate();fields[0].focus();});
  validate();
  let cards=[],index=0,duration=0,remaining=0,deadline=0,interval=null,running=false,visited=new Set();
  const edit=$("#speaking-edit"),stage=$("#speaking-stage"),done=$("#speaking-done"),clock=$("#speaking-clock"),pause=$("#speaking-pause"),timeStatus=$("#speaking-time-status"),prev=$("#speaking-prev"),next=$("#speaking-next");
  function stopClock(){if(interval!==null){clearInterval(interval);interval=null;}running=false;}
  speakingTimerCleanup=stopClock;
  function showCard(){visited.add(index);$("#speaking-card-number").textContent="Karta "+(index+1)+" / "+cards.length;$("#speaking-card-title").textContent=cueLabels[cards[index][0]]+" · "+cards[index][0];$("#speaking-card-cue").textContent=cards[index][1];prev.disabled=index===0;next.textContent=index===cards.length-1?"Zakończ →":"Następna →";}
  function drawClock(){const seconds=Math.max(0,Math.ceil(remaining/1000));clock.textContent=Math.floor(seconds/60)+":"+String(seconds%60).padStart(2,"0");}
  function tick(){remaining=Math.max(0,deadline-Date.now());drawClock();if(!remaining){stopClock();pause.disabled=true;timeStatus.textContent="Czas minął. Dokończ myśl spokojnie i zakończ próbę, kiedy będziesz gotów/gotowa.";} }
  function resumeClock(){if(!remaining)return;deadline=Date.now()+remaining;running=true;pause.textContent="Pauza";timeStatus.textContent="";interval=setInterval(tick,200);}
  function finish(){if(running)tick();stopClock();stage.hidden=true;done.hidden=false;$("#speaking-summary").textContent="Wyświetlono "+visited.size+" z "+cards.length+" kart."+(duration?" Minutnik służy wyłącznie do treningu; nie ocenia Twojego angielskiego.":"");$("#speaking-edit-again").focus();}
  start.addEventListener("click",()=>{
    if(!fields.every(f=>f.value.trim())){validate();return;}
    stopClock();cards=fields.map((f,i)=>[s.model.cues[i][0],f.value.trim()]);index=0;visited=new Set();
    duration=Number($("#speaking-duration").value);remaining=duration*1000;
    edit.hidden=true;done.hidden=true;stage.hidden=false;$("#speaking-clock-shell").hidden=!duration;pause.hidden=!duration;pause.disabled=false;timeStatus.textContent="";drawClock();showCard();if(duration)resumeClock();next.focus();
  });
  prev.addEventListener("click",()=>{if(index>0){index--;showCard();}});
  next.addEventListener("click",()=>{if(index===cards.length-1)finish();else{index++;showCard();}});
  pause.addEventListener("click",()=>{if(running){tick();if(remaining){stopClock();pause.textContent="Wznów";timeStatus.textContent="Minutnik wstrzymany.";}}else resumeClock();});
  $("#speaking-finish").addEventListener("click",finish);
  $("#speaking-edit-again").addEventListener("click",()=>{stopClock();done.hidden=true;edit.hidden=false;fields[0].focus();});
  if(jumps.some(([id])=>id===part))requestAnimationFrame(()=>jump(part));
}

function grammar(initialWorld="") {
  const worlds=data.grammar.worlds;
  view.innerHTML=pageTitle("World of Grammar","Przeglądaj wyjaśnienia, przykłady i ćwiczenia z LEXICON.","INGNITION")+
    '<div class="controls"><label>Dział gramatyki<select id="world-filter"><option value="">Wszystkie działy</option>'+worlds.map(w=>'<option value="'+h(w.id)+'">'+h(w.title)+'</option>').join("")+'</select></label><label class="grow">Szukaj zagadnienia<input type="search" id="topic-search" placeholder="np. Present Perfect, passive, gerund"></label></div><div id="grammar-results"></div>';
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
    '<div class="topic-layout">'+detail("Budowa",t.forms,"forms")+detail("Zastosowanie",t.uses)+detail("Na co uważać",t.tips)+detail("Angielski codzienny (Everyday English)",t.everyday)+detail("Angielski zawodowy (Professional English)",t.professional)+'</div>'+
    sectionHead("Ćwiczenia",qCount+" ćwiczeń dotyczących tego zagadnienia")+'<div class="actions"><a class="btn primary" href="#revision/'+h(t.id)+'">Rozpocznij ćwiczenia →</a></div>'+
    sectionHead("Rock Your English")+(videos.length?'<div class="grid">'+videos.map(videoTile).join("")+'</div>':'<p class="notice">Nie przypisano jeszcze filmu do tego zagadnienia. <a target="_blank" rel="noopener noreferrer" href="'+h(data.videos.channel)+'">Otwórz kanał Rock Your English ↗</a></p>');
}
function videos() {
  view.innerHTML=pageTitle("Biblioteka filmów","Rock Your English: filmy w języku polskim, które uzupełniają World of Grammar.","INGNITION")+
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
  view.innerHTML=pageTitle("Powtórki","Wybierz temat, rozwiąż zadania i otrzymaj natychmiastową informację zwrotną.","INGNITION")+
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
  quizMenuBack(quiz.group);
  const state=quiz, q=state.questions[state.index], choices=shuffle(q.options), total=state.questions.length, typed=q.typed===true;
  view.innerHTML=pageTitle("Powtórki","Rozwiąż zadania we własnym tempie.")+
    '<section class="practice-panel"><div class="practice-progress"><span>Pytanie '+(state.index+1)+' / '+total+'</span><span>Wynik: '+state.score+'</span></div><div class="progress-track" role="progressbar" aria-label="Postęp" aria-valuenow="'+state.index+'" aria-valuemax="'+total+'"><div class="progress-fill" style="width:'+(state.index/total*100)+'%"></div></div><p class="question-total">'+(typed?"Wpisz poprawną odpowiedź.":"Wybierz poprawną odpowiedź.")+'</p><h2>'+h(localPrompt(q.prompt))+'</h2>'+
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
  $("#quit-quiz").addEventListener("click",()=>{quiz=null;revision(state.group);menuNavigation("revision","revision",location.hash.slice(1).split("/").slice(1).join("/"),new URLSearchParams());});
}
function finishQuiz() {
  const state=quiz,n=state.questions.length,pct=Math.round(state.score/n*100);
  recordProgress(state.group,state.score,n);quiz=null;
  quizMenuBack(state.group);
  view.innerHTML=pageTitle("Powtórki","Wynik powtórki")+'<section class="practice-panel"><div class="tile-mark" style="font-size:48px">'+pct+'%</div><h2>'+state.score+' / '+n+' poprawnych odpowiedzi</h2><p>Możesz powtórzyć ten sam zakres lub przejść do innego zagadnienia.</p><div class="actions"><button class="btn primary" id="again">Nowa próba</button><a class="btn" href="#grammar">Wróć do gramatyki</a></div></section>';
  $("#again").addEventListener("click",()=>{revision(state.group);menuNavigation("revision","revision",location.hash.slice(1).split("/").slice(1).join("/"),new URLSearchParams());});
}
function contact() {
  view.innerHTML=pageTitle("Kontakt","Studium Języków Obcych · Akademia Pożarnicza","INGNITION")+
    '<section class="detail"><h2>Adam Balcerek</h2><dl class="contact-details"><dt>Adres e-mail</dt><dd><a href="mailto:abalcerek@apoz.edu.pl">abalcerek@apoz.edu.pl</a></dd><dt>Godziny dyżuru</dt><dd>Środy, 11:30–13:00</dd><dt>Pokój</dt><dd>230 · budynek F</dd></dl></section>';
}
function menuNavigation(active,page,id,params) {
  let bar=document.getElementById("menu-navigation");
  if(!bar){
    bar=document.createElement("nav");bar.id="menu-navigation";bar.className="actions";bar.setAttribute("aria-label","Nawigacja po menu");bar.style.cssText="display:flex;flex-wrap:wrap;gap:10px;margin:0 0 18px";
    view.before(bar);
  }
  bar.hidden=active==="home";bar.style.display=bar.hidden?"none":"flex";
  let parent="#home";
  if(page==="classroom"&&id){
    const [code,semester]=id.split("/"),alias=data.lessons.aliases?.[code];
    parent=(semester||alias?.semester)?programmePath(alias?.group||code):"#classroom";
  }else if(page==="grammar"&&id){
    const w=worldByTopic(id);parent=w?"#grammar?world="+encodeURIComponent(w.id):"#grammar";
  }else if(page==="grammar"&&params.get("world"))parent="#grammar";
  else if(page==="writing"&&id)parent="#writing";
  else if(page==="speaking"&&params.get("part"))parent="#speaking";
  else if(page==="revision"&&id&&id!=="all")parent=topicById(id)?"#grammar/"+encodeURIComponent(id):"#revision";
  bar.innerHTML='<a class="btn" id="menu-back" href="'+h(parent)+'">← Powrót</a><a class="btn" href="#home">⌂ Strona główna</a>';
}
function quizMenuBack(group){
  const back=document.getElementById("menu-back");
  if(!back)return;
  back.href="#revision"+(group==="all"?"":"/"+encodeURIComponent(group));
  back.onclick=e=>{e.preventDefault();quiz=null;revision(group);const raw=location.hash.slice(1).split("?")[0];menuNavigation("revision","revision",raw.split("/").slice(1).join("/"),new URLSearchParams());scrollTo({top:0,behavior:"instant"});};
}
function route() {
  if(!data)return;
  if(speakingTimerCleanup){speakingTimerCleanup();speakingTimerCleanup=null;}
  const raw=location.hash.slice(1)||"home", [path,query=""]=raw.split("?"), [page,...rest]=path.split("/");
  let id="";try{id=decodeURIComponent(rest.join("/"));}catch{}
  const params=new URLSearchParams(query);
  const active=Object.prototype.hasOwnProperty.call(sections,page)&&(page!=="classroom"||hasPresentations())?page:"home";
  navLinks.forEach(a=>a.dataset.nav===active?a.setAttribute("aria-current","page"):a.removeAttribute("aria-current"));
  quiz=null;
  if(page==="classroom"&&hasPresentations()) classroom(id,params.get("year")||"");
  else if(page==="grammar") id?topic(id):grammar(params.get("world")||"");
  else if(page==="writing") id?writingTopic(id):writingLab();
  else if(page==="speaking") speakingLab(params.get("part")||"");
  else if(page==="videos") videos();
  else if(page==="revision") revision(id||"all");
  else if(page==="contact") contact();
  else home();
  menuNavigation(active,page,id,params);
  document.title=(sections[active]?.[0]||"Strona główna")+" — INGNITION";
  scrollTo({top:0,behavior:"instant"});
}
async function loadJSON(file) {
  const response=await fetch(file,["data/lessons.json","data/writing.json","data/speaking.json"].includes(file)?{cache:"no-cache"}:{});
  if(!response.ok)throw Error(file+" ("+response.status+")");
  return response.json();
}
Promise.all([loadJSON("data/grammar.json"),loadJSON("data/lessons.json"),loadJSON("data/videos.json"),loadJSON("data/writing.json").catch(error=>{console.warn("Writing Lab",error);return null;}),loadJSON("data/speaking.json").catch(error=>{console.warn("Speaking Lab",error);return null;})]).then(([grammar,lessons,videos,writing,speaking])=>{
  data={grammar,lessons,videos,writing,speaking};
  const presentationNav=document.querySelector('[data-nav="classroom"]');
  if(presentationNav) presentationNav.hidden=!hasPresentations();
  route();
  window.addEventListener("hashchange",route);
}).catch(error=>{console.error(error);view.innerHTML=notice("Nie udało się załadować materiałów. Spróbuj odświeżyć stronę.");});
