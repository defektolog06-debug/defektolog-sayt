const $ = s => document.querySelector(s);
const store = {
  get(k, d){ try{ const v = localStorage.getItem('nb_'+k); return v===null? d : JSON.parse(v);}catch(e){return d;} },
  set(k, v){ try{ localStorage.setItem('nb_'+k, JSON.stringify(v)); }catch(e){} }
};
const shuffle = a => { a = a.slice(); for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]];} return a; };
const pick = (a,n=1) => shuffle(a).slice(0,n);
const esc = s => String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const dstr = d => d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();
const today = () => dstr(new Date());

/* ---------- Ma'lumotlar ---------- */
const WORDS = [
 {w:'olma',e:'🍎'},{w:'uzum',e:'🍇'},{w:'non',e:'🍞'},{w:'sut',e:'🥛'},{w:'baliq',e:'🐟'},
 {w:'mushuk',e:'🐱'},{w:'kitob',e:'📖'},{w:'qalam',e:'✏️'},{w:'quyosh',e:'☀️'},{w:'gul',e:'🌸'},
 {w:'uy',e:'🏠'},{w:'mashina',e:'🚗'},{w:'banan',e:'🍌'},{w:'tarvuz',e:'🍉'},{w:'soat',e:'⏰'},{w:'tuxum',e:'🥚'},
 {w:'it',e:'🐶'},{w:'ot',e:'🐴'},{w:'sigir',e:'🐮'},{w:'qush',e:'🐦'},{w:'avtobus',e:'🚌'},{w:'samolyot',e:'✈️'}
];
const SYL = {olma:['ol','ma'],uzum:['u','zum'],baliq:['ba','liq'],mushuk:['mu','shuk'],kitob:['ki','tob'],qalam:['qa','lam'],
 quyosh:['qu','yosh'],mashina:['ma','shi','na'],banan:['ba','nan'],tarvuz:['tar','vuz'],soat:['so','at'],tuxum:['tu','xum'],
 sigir:['si','gir'],avtobus:['av','to','bus'],samolyot:['sa','mo','lyot']};
const SPELL = [['maktab','maktap'],['kitob','kitop'],['qalam','kalam'],['baliq','balik'],['quyosh','kuyosh'],['mushuk','mushuq'],
 ['olma','alma'],['tarvuz','tarbuz'],['non','nan'],['mashina','mashena'],['daftar','daftor'],['bola','bula'],['oila','oyla'],['maktab','maxtab']];
const ALPHA = 'abdefghijklmnopqrstuvxyz'.split('');
const LETTERS = ['A','B','D','E','F','G','H','I','J','K','L','M','N','O','P','Q','R','S','T','U','V','X','Y','Z','Sh','Ch'];
const tokens = w => w.match(/sh|ch|ng|o'|g'|./g);
const CATS = {meva:['🍎','🍇','🍌','🍉','🍓'], hayvon:['🐱','🐶','🐟','🐦','🐴','🐮'], transport:['🚗','🚌','✈️','🚲','🚂'], oyin:['⚽','🧸','🪁','🎈','🎨']};
const OPP = [['katta','kichik'],['issiq','sovuq'],['uzun','qisqa'],['tez','sekin'],['kun','tun'],['ochiq','yopiq'],['baland','past'],
 ['yaxshi','yomon'],['semiz','oriq'],['toza','iflos'],["yengil","og'ir"],['quruq',"ho'l"]];
const COLORS = {qizil:'#e53935',sariq:'#fdd835',"ko'k":'#1e88e5',yashil:'#43a047',oq:'#ffffff',qora:'#212121',pushti:'#f48fb1',binafsha:'#8e24aa'};
const COUNT_EM = ['🍎','⭐','🐟','🎈','🚗','🌸'];
const GYM = [
 {e:'😁',n:'Tabassum',t:'Lablaringizni cho‘zib tabassum qiling, tishlar ko‘rinsin. 10 soniya ushlang.'},
 {e:'🐘',n:'Fil xartumi',t:'Lablaringizni oldinga naycha qilib cho‘zing. 10 soniya ushlang, so‘ng dam oling.'},
 {e:'🐴',n:'Ot',t:'Tilingizni tanglayga "chiqq-chiqq" qilib uring, otning tuyoq ovozi kabi. 10 marta.'},
 {e:'⏰',n:'Soat mayatnigi',t:'Tilingizni o‘ng va chap lab burchagiga navbat bilan tekkizing. 10 marta.'},
 {e:'🍯',n:'Mazali murabbo',t:'Tilingiz uchi bilan yuqori labingizni yalang, go‘yo murabbo surtilgan. 8 marta.'},
 {e:'🏔️',n:'Gorka',t:'Til uchini pastki tishlarga tirab, tilning orqasini "tepalik" qilib ko‘taring. 8 marta.'},
 {e:'🎈',n:'Sharcha',t:'Yonoqlaringizni havo bilan shishiring, so‘ng sekin chiqaring. 5 marta.'},
 {e:'🏍️',n:'Motor',t:'Tilingizni tebratib "rrrr" deng, motorning ovozi kabi. 5 marta.'}
];
const SOUNDS = {
 'S':['sut','soat','sichqon','sabzi'], 'Sh':['shar','mushuk','shirin','shapaloq'], 'R':['ruchka','rasm','non','robot'],
 'L':['lola','lampa','qalam','laylak'], 'Q':['qalam','qush','quyosh','qizil'], 'Ch':['choy','chiroq','chumchuq','choynak']
};
const TWISTERS = ['Sariq sichqon sut ichdi.','Qizil qalam qutida.','Shirin shakar shoshmay shirin.','Lola lolani lola deydi.','Chiroyli chumchuq choy ichdi.'];
const STICKERS = ['🦁','🐯','🐼','🦊','🐸','🐵','🦄','🐙','🦋','🐬','🦉','🐢'];
const AVATARS = ['🐱','🐶','🐰','🦁','🐼','🦊','🐸','🐵'];
const PRAISE = ['Ajoyib!','Barakalla!','Zo‘r!','Juda yaxshi!','Mukammal!','Aqlli bola!'];

/* ---------- Holat ---------- */
let S = Object.assign({sound:true, opts:3, total:8}, store.get('settings',{}));
let P = store.get('profile', null);
let stars = store.get('stars',0);
let stats = store.get('stats',{});
let timers = [], cleanupFn = null;
const later = (f,ms) => timers.push(setTimeout(f,ms));
const saveS = () => store.set('settings',S);

function stat(key, ok){ const s = stats[key] || (stats[key]={r:0,t:0}); s.t++; if(ok) s.r++; store.set('stats',stats); }
const level = () => Math.floor(stars/25)+1;

/* ---------- Ovoz, effektlar ---------- */
let AC;
function tone(f,d,t=0,type='sine'){ try{ AC = AC || new (window.AudioContext||window.webkitAudioContext)();
  const o=AC.createOscillator(), g=AC.createGain(); o.type=type; o.frequency.value=f; o.connect(g); g.connect(AC.destination);
  const s=AC.currentTime+t; g.gain.setValueAtTime(.15,s); g.gain.exponentialRampToValueAtTime(.001,s+d); o.start(s); o.stop(s+d);}catch(e){} }
function sfx(k){ if(!S.sound) return;
  if(k==='ok'){ tone(660,.15); tone(880,.2,.12); }
  else if(k==='bad'){ tone(220,.25,0,'square'); }
  else if(k==='win'){ [523,659,784,1047].forEach((f,i)=>tone(f,.25,i*.15)); }
  else tone(700,.1); }
function speak(t){ if(!S.sound) return;
  try{ const u=new SpeechSynthesisUtterance(t); u.lang='uz-UZ'; u.rate=.8; speechSynthesis.cancel(); speechSynthesis.speak(u);}catch(e){} }
function toggleSound(){ S.sound=!S.sound; saveS(); $('#sndBtn').textContent=S.sound?'🔊':'🔇'; if(!S.sound) try{speechSynthesis.cancel();}catch(e){} }
function confetti(){ const em=['🎉','⭐','🎈','✨','🌟'];
  for(let i=0;i<26;i++){ const s=document.createElement('span'); s.className='cf'; s.textContent=em[i%em.length];
    s.style.left=Math.random()*100+'vw'; s.style.animationDelay=Math.random()*.6+'s'; s.style.fontSize=(18+Math.random()*22)+'px';
    document.body.appendChild(s); setTimeout(()=>s.remove(),3200); } }
function toast(m){ const d=document.createElement('div'); d.className='toast'; d.textContent=m; document.body.appendChild(d); setTimeout(()=>d.remove(),3000); }

function addStar(n=1){
  const prev=stars; stars+=n; store.set('stars',stars); $('#stars').textContent='⭐ '+stars;
  const a=Math.floor(prev/10), b=Math.floor(stars/10);
  if(b>a && b<=STICKERS.length){ confetti(); sfx('win'); toast('🎁 Yangi stiker: '+STICKERS[b-1]); }
  if(Math.floor(prev/25)<Math.floor(stars/25)) toast('🏆 Yangi daraja: '+level()+'!');
}

/* ---------- Kunlik topshiriq ---------- */
const POOL = ['letter','syll','missing','spell','listen','readword','odd','opp','count','color','memory','breath','speech','record','trace'];
function dailyKeys(){ const s=Math.floor(Date.now()/864e5)%POOL.length; return [POOL[s],POOL[(s+4)%POOL.length],POOL[(s+8)%POOL.length]]; }
function getDaily(){ let d=store.get('daily',{}); if(d.date!==today()) d={date:today(),done:[],paid:false}; return d; }
function done(key){ const d=getDaily();
  if(dailyKeys().includes(key) && !d.done.includes(key)){ d.done.push(key);
    if(d.done.length===3 && !d.paid){ d.paid=true; addStar(5); confetti(); sfx('win'); toast('🎁 Kunlik topshiriq bajarildi! +5 ⭐'); } }
  store.set('daily',d); }

/* ---------- Mashqlar ro'yxati va navigatsiya ---------- */
const quizAct = k => () => quiz(k);
const ACTS = {
 speech:['🗣','Nutq mashqlari','Artikulyatsion gimnastika, tovushlar, tez aytish',speech],
 breath:['🎈','Nafas mashqi','Nafasni to‘g‘ri olish va chiqarish',breath],
 record:['🎙','Ovozni yoz','O‘z ovozingni yozib eshit',record],
 listen:['👂','Eshitib top','So‘zni eshitib rasmni toping',quizAct('listen')],
 letter:['🔤','Harfni top','Rasm qaysi harf bilan boshlanadi?',quizAct('letter')],
 syll:['🧩','Bo‘g‘in terish','Bo‘g‘inlardan so‘z tuzish',syll],
 missing:['✍️','Harfni to‘ldir','So‘zdagi tushib qolgan harf',quizAct('missing')],
 readword:['📖','So‘zni o‘qi','Rasmga mos so‘zni toping',quizAct('readword')],
 spell:['✅','To‘g‘ri yoz','Imloni tanlab o‘rganish',quizAct('spell')],
 trace:['🖍','Harf yozish','Barmoq bilan harfni chizish',trace],
 odd:['🧐','Ortiqchasini top','Mantiqiy fikrlash',quizAct('odd')],
 opp:['↔️','Qarama-qarshi so‘z','Katta – kichik, issiq – sovuq...',quizAct('opp')],
 count:['🔢','Sanash','Nechta ekanini sanang',quizAct('count')],
 color:['🎨','Ranglar','Ranglarning nomini o‘rganing',quizAct('color')],
 memory:['🧠','Xotira o‘yini','Bir xil rasmlarni toping',()=>memory(6)]
};
function go(id){
  timers.forEach(clearTimeout); timers=[]; if(cleanupFn){ cleanupFn(); cleanupFn=null; }
  try{ speechSynthesis.cancel(); }catch(e){}
  const tabs = [['home','🏠 Bosh']].concat(Object.keys(ACTS).map(k=>[k,ACTS[k][0]+' '+ACTS[k][1]]),[['stickers','🎁 Stikerlar'],['parent','👨‍👩‍👧 Ota-ona']]);
  $('#nav').innerHTML = tabs.map(([k,l])=>`<button class="${k===id?'on':''}" onclick="go('${k}')">${l}</button>`).join('');
  $('#view').innerHTML='';
  if(id==='home') home(); else if(id==='stickers') stickers(); else if(id==='parent') parent(); else ACTS[id][3]();
  window.scrollTo(0,0);
}

/* ---------- Bosh sahifa ---------- */
function home(){
  const d=getDaily(), dk=dailyKeys(), pct=(stars%25)/25*100;
  $('#view').innerHTML = `<h1>Salom, ${esc(P?P.name:'do‘stim')}! ${P?esc(P.av):'👋'}</h1>
  <div class="lvl"><b>🏆 ${level()}-daraja</b><div class="bar"><i style="width:${pct}%"></i></div><small>${25-(stars%25)} ⭐ qoldi</small></div>
  <div class="daily"><b>🎯 Bugungi 3 topshiriq (bajarsangiz +5 ⭐):</b><br>
  ${dk.map(k=>`<span class="it ${d.done.includes(k)?'ok':''}" onclick="go('${k}')">${d.done.includes(k)?'✅':ACTS[k][0]} ${ACTS[k][1]}</span>`).join('')}</div>
  <div class="grid">${Object.keys(ACTS).map(k=>`<div class="card" onclick="go('${k}')"><div class="em">${ACTS[k][0]}</div><h3>${ACTS[k][1]}</h3><small>${ACTS[k][2]}</small></div>`).join('')}</div>`;
}

/* ---------- Savollar generatori ---------- */
const N = () => S.opts;
function qLetter(){
  const x=pick(WORDS)[0], c=tokens(x.w)[0];
  return {pic:x.e, word:x.w, speak:x.w, opts:shuffle([c,...pick(ALPHA.filter(a=>a!==c),N()-1)]).map(o=>({l:o.toUpperCase()+' '+o,v:o})), ans:c};
}
function qMissing(){
  let x,t,idx;
  do{ x=pick(WORDS)[0]; t=tokens(x.w); const ok=t.map((s,i)=>s.length===1?i:-1).filter(i=>i>=0); idx=ok.length?pick(ok)[0]:-1; }while(idx<0||t.length<2);
  const c=t[idx];
  return {pic:x.e, word:t.map((s,i)=>i===idx?'_':s).join(' '), speak:x.w, reveal:x.w,
    opts:shuffle([c,...pick(ALPHA.filter(a=>a!==c),N()-1)]).map(o=>({l:o,v:o})), ans:c};
}
function qSpell(){
  const [ok,bad]=pick(SPELL)[0]; const e=(WORDS.find(w=>w.w===ok)||{}).e||'📝';
  return {pic:e, word:'', speak:ok, opts:shuffle([ok,bad]).map(o=>({l:o,v:o})), ans:ok};
}
function qListen(){
  const x=pick(WORDS)[0];
  return {pic:'👂', word:'Eshiting...', speak:x.w, auto:true, reveal:x.w, big:true,
    opts:shuffle([x,...pick(WORDS.filter(w=>w!==x),N()-1)]).map(o=>({l:o.e,v:o.w})), ans:x.w};
}
function qReadWord(){
  const x=pick(WORDS)[0];
  return {pic:x.e, word:'', speak:x.w, opts:shuffle([x,...pick(WORDS.filter(w=>w!==x),N()-1)]).map(o=>({l:o.w,v:o.w})), ans:x.w};
}
function qOdd(){
  const [a,b]=pick(Object.keys(CATS),2), odd=pick(CATS[b])[0];
  const same=pick(CATS[a],N()-0>3?3:2);
  return {pic:'🧐', word:'', big:true, opts:shuffle([...same,odd]).map(o=>({l:o,v:o})), ans:odd};
}
function qOpp(){
  const pr=pick(OPP)[0], f=Math.random()<.5, a=f?pr[0]:pr[1], b=f?pr[1]:pr[0];
  const all=[].concat(...OPP).filter(w=>w!==a&&w!==b);
  return {pic:'↔️', word:a+' ↔ ?', speak:a, opts:shuffle([b,...pick(all,N()-1)]).map(o=>({l:o,v:o})), ans:b};
}
function qCount(){
  const max=S.opts===4?10:6, n=1+(Math.random()*max|0), e=pick(COUNT_EM)[0];
  const others=pick([1,2,3,4,5,6,7,8,9,10].filter(v=>v!==n&&v<=Math.max(max,n+2)),N()-1);
  return {pic:`<span class="pic small">${Array(n).fill(e).join(' ')}</span>`, word:'', speak:'', reveal:n+' ta',
    opts:shuffle([n,...others]).map(o=>({l:o,v:o})), ans:n};
}
function qColor(){
  const names=Object.keys(COLORS), c=pick(names)[0];
  return {pic:`<span class="dot" style="background:${COLORS[c]}"></span>`, word:'', speak:c, reveal:c,
    opts:shuffle([c,...pick(names.filter(n=>n!==c),N()-1)]).map(o=>({l:o,v:o})), ans:c};
}
const QZ = {
 letter:['Rasm qaysi harf bilan boshlanadi?',qLetter], missing:['Yetishmayotgan harfni toping',qMissing],
 spell:["Qaysi so‘z to‘g‘ri yozilgan?",qSpell], listen:['Eshiting va rasmni toping',qListen],
 readword:['Rasmga mos so‘zni toping',qReadWord], odd:['Qaysi biri ortiqcha?',qOdd],
 opp:['Qarama-qarshi so‘zni toping',qOpp], count:['Nechta? Sanang!',qCount], color:['Bu qanday rang?',qColor]
};

/* ---------- Umumiy test mexanizmi ---------- */
function quiz(key){
  const [title,make]=QZ[key], TOTAL=S.total, v=$('#view'); let n=0, good=0;
  (function next(){
    if(n>=TOTAL){
      const bonus = good===TOTAL; if(bonus) addStar(3);
      if(good>=TOTAL*.6){ confetti(); } sfx('win'); done(key);
      v.innerHTML=`<div class="q"><div class="done-banner">🎉 Barakalla!<br>${good} / ${TOTAL} to‘g‘ri ${bonus?'<br>🌟 Mukammal! +3 ⭐':''}</div>
        <div class="row"><button class="btn" onclick="go('${key}')">Yana o‘ynash</button><button class="btn green" onclick="go('home')">Bosh sahifa</button></div></div>`;
      return;
    }
    const q=make(); n++; let wrong=false, locked=false;
    v.innerHTML=`<div class="prog">${n} / ${TOTAL}</div><div class="bar"><i style="width:${(n-1)/TOTAL*100}%"></i></div>
      <div class="q"><h2>${title}</h2><div class="pic">${q.pic||''}</div><div class="word" id="wd">${q.word||''}</div>
      ${q.speak?'<button class="btn small" id="say">🔊 Tinglash</button>':''}
      <div class="opts">${q.opts.map(o=>`<button class="opt ${q.big?'big':''}">${o.l}</button>`).join('')}</div><div class="fb" id="fb"></div></div>`;
    if(q.speak){ $('#say').onclick=()=>speak(q.speak); if(q.auto) later(()=>speak(q.speak),300); }
    document.querySelectorAll('.opt').forEach((b,i)=>b.onclick=()=>{
      if(locked) return;
      if(q.opts[i].v===q.ans){
        locked=true; b.classList.add('ok'); stat(key,!wrong); if(!wrong){ good++; addStar(); }
        sfx('ok'); $('#fb').textContent=pick(PRAISE)[0]; if(q.reveal) $('#wd').textContent=q.reveal;
        if(q.speak && !q.auto) speak(q.speak); else if(q.auto) speak(q.speak);
        later(next,1500);
      } else { wrong=true; b.classList.add('bad'); sfx('bad'); $('#fb').textContent='Yana urinib ko‘ring 🙂'; $('#fb').style.color='var(--c1)'; }
    });
  })();
}

/* ---------- Bo'g'in terish ---------- */
function syll(){
  let n=0; const TOTAL=Math.min(S.total,8), v=$('#view');
  (function next(){
    if(n>=TOTAL){ confetti(); sfx('win'); done('syll');
      v.innerHTML=`<div class="q"><div class="done-banner">🎉 Zo‘r!</div><div class="row"><button class="btn" onclick="go('syll')">Yana</button><button class="btn green" onclick="go('home')">Bosh sahifa</button></div></div>`; return; }
    n++; const key=pick(Object.keys(SYL))[0], x=WORDS.find(w=>w.w===key), parts=SYL[key]; let built=0, wrong=false;
    v.innerHTML=`<div class="prog">${n} / ${TOTAL}</div><div class="bar"><i style="width:${(n-1)/TOTAL*100}%"></i></div>
      <div class="q"><h2>Bo‘g‘inlarni tartib bilan bosing</h2><div class="pic">${x.e}</div>
      <div class="slots">${parts.map(()=>'<div class="slot"></div>').join('')}</div>
      <div class="opts">${shuffle(parts.map((p,i)=>({p,i}))).map(o=>`<button class="opt" data-i="${o.i}">${o.p}</button>`).join('')}</div>
      <div class="row"><button class="btn small" id="say">🔊 Tinglash</button></div><div class="fb" id="fb"></div></div>`;
    $('#say').onclick=()=>speak(key);
    document.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{
      const i=+b.dataset.i; if(b.disabled) return;
      if(parts[built]===parts[i]){ b.disabled=true; b.classList.add('ok'); document.querySelectorAll('.slot')[built].textContent=parts[i]; built++; sfx('tick');
        if(built===parts.length){ stat('syll',!wrong); addStar(wrong?1:2); sfx('ok'); $('#fb').textContent=pick(PRAISE)[0]+' '+key; speak(key); later(next,1600); } }
      else { wrong=true; b.classList.add('bad'); sfx('bad'); setTimeout(()=>b.classList.remove('bad'),500); }
    });
  })();
}

/* ---------- Nutq mashqlari ---------- */
let gymCount=0;
function speech(){
  gymCount=0;
  $('#view').innerHTML=`<h1>🗣 Nutq mashqlari</h1><p>Kattalar bilan birga, ko‘zgu oldida bajaring. Har bir mashq 5–10 soniya.</p>
  <h2>1. Artikulyatsion gimnastika</h2><div class="grid">${GYM.map(g=>`<div class="card static"><div class="em">${g.e}</div><h3>${g.n}</h3><small>${g.t}</small><br><br><button class="btn small" onclick="gymTick(this)">Bajardim</button></div>`).join('')}</div>
  <h2>2. Tovushni mashq qilish</h2><p>Tovushni tanlang, so‘zni bosib eshiting va takrorlang:</p>
  <div>${Object.keys(SOUNDS).map(s=>`<span class="tag" onclick="showSound('${s}')"><b>${s}</b></span>`).join('')}</div><div id="sw" class="q" style="margin-top:10px">Tovushni tanlang 👆</div>
  <h2>3. Tez aytishlar</h2>${TWISTERS.map(t=>`<div class="twister" onclick="speak(this.textContent)">🔊 ${t}</div>`).join('')}
  <p><small>Eslatma: bola nutqida jiddiy kamchilik bo‘lsa, logoped-defektolog ko‘rigidan o‘tkazing.</small></p>`;
}
function gymTick(b){ b.textContent='✔ Bajarildi'; b.disabled=true; addStar(); sfx('ok'); gymCount++; if(gymCount===3) done('speech'); }
function showSound(s){ $('#sw').innerHTML=`<h2>${s}</h2>`+SOUNDS[s].map(w=>`<span class="tag" style="font-size:1.4rem" onclick="speak('${w}');addStar()">🔊 ${w}</span>`).join(''); }

/* ---------- Nafas mashqi ---------- */
function breath(){
  $('#view').innerHTML=`<h1>🎈 Nafas mashqi</h1><p>To‘g‘ri nafas olish va chiqarish tovushlarni aniq aytishga yordam beradi.</p>
  <div class="q"><div class="stage"><div id="bl" class="balloon" style="font-size:4rem;transition:transform 4s ease-in-out">🎈</div></div>
  <h2 id="bt">Tayyormisiz?</h2><button class="btn" id="bgo">Boshlash</button></div>`;
  const bl=$('#bl'), bt=$('#bt'); let c=0;
  function cycle(){
    if(c>=3){ bt.textContent='🎉 Barakalla! 3 marta bajardingiz'; addStar(2); sfx('win'); confetti(); done('breath'); $('#bgo').disabled=false; return; }
    c++; bt.textContent=`${c}/3 · Burun orqali chuqur nafas oling 🌬`; bl.style.transition='transform 4s ease-in-out'; bl.style.transform='scale(2)';
    later(()=>{ bt.textContent='Ushlab turing ✋'; },4000);
    later(()=>{ bt.textContent="Og'iz orqali sekin puflang 💨"; bl.style.transition='transform 5s ease-in-out'; bl.style.transform='scale(1)'; },5000);
    later(cycle,10200);
  }
  $('#bgo').onclick=()=>{ c=0; $('#bgo').disabled=true; cycle(); };
}

/* ---------- Ovozni yozish ---------- */
function record(){
  let w=pick(WORDS)[0], rec=null, stream=null, url=null, first=true;
  cleanupFn=()=>{ try{ if(rec&&rec.state==='recording') rec.stop(); if(stream) stream.getTracks().forEach(t=>t.stop()); }catch(e){} };
  function draw(){
    $('#view').innerHTML=`<h1>🎙 Ovozni yoz va eshit</h1><p>So‘zni ayting, o‘z ovozingizni eshiting va namuna bilan solishtiring.</p>
    <div class="q"><div class="pic">${w.e}</div><div class="word">${w.w}</div>
    <div class="row"><button class="btn small" id="ref">🔊 Namuna</button><button class="btn" id="rc">🎙 Yozish</button><button class="btn green hidden" id="pl">▶ Eshitish</button></div>
    <div class="fb" id="fb"></div><div class="row"><button class="btn small" id="nw">Keyingi so‘z ➜</button></div></div>`;
    $('#ref').onclick=()=>speak(w.w); $('#nw').onclick=()=>{ cleanupFn(); w=pick(WORDS)[0]; url=null; draw(); };
    $('#pl').onclick=()=>{ if(url) new Audio(url).play(); };
    $('#rc').onclick=()=>{
      if(rec&&rec.state==='recording'){ rec.stop(); return; }
      if(!navigator.mediaDevices||!window.MediaRecorder){ $('#fb').textContent='Brauzeringiz ovoz yozishni qo‘llamaydi'; return; }
      navigator.mediaDevices.getUserMedia({audio:true}).then(s=>{
        stream=s; const chunks=[]; rec=new MediaRecorder(s);
        rec.ondataavailable=e=>chunks.push(e.data);
        rec.onstop=()=>{ url=URL.createObjectURL(new Blob(chunks)); s.getTracks().forEach(t=>t.stop()); $('#pl').classList.remove('hidden'); $('#rc').textContent='🎙 Qayta yozish';
          $('#fb').textContent='Endi ▶ tugmasini bosib eshiting!'; sfx('ok'); addStar(); if(first){ first=false; done('record'); } };
        rec.start(); $('#rc').textContent='⏹ To‘xtatish'; $('#fb').textContent='Yozilmoqda... so‘zni ayting 🎤'; later(()=>{ if(rec&&rec.state==='recording') rec.stop(); },6000);
      }).catch(()=>{ $('#fb').style.color='var(--c1)'; $('#fb').textContent='Mikrofonga ruxsat bering (sayt https yoki localhost orqali ochilishi kerak)'; });
    };
  }
  draw();
}

/* ---------- Harf yozish ---------- */
function trace(){
  let i=0, count=0;
  $('#view').innerHTML=`<h1>🖍 Harfni barmoq bilan chizing</h1><div class="row" id="lt"></div>
  <div class="trace"><div class="g" id="g"></div><canvas id="cv"></canvas></div>
  <div class="row"><button class="btn green" id="clr">🧽 Tozalash</button><button class="btn" id="nx">Keyingi harf ➜</button></div>`;
  $('#lt').innerHTML=LETTERS.map((l,k)=>`<span class="tag" data-k="${k}">${l}</span>`).join('');
  const cv=$('#cv'), g=$('#g'), ctx=cv.getContext('2d');
  function size(){ const r=cv.getBoundingClientRect(); cv.width=r.width; cv.height=r.height; ctx.lineWidth=14; ctx.lineCap='round'; ctx.strokeStyle='#4a90e2'; }
  function setL(k){ i=k; g.textContent=LETTERS[i]; size(); speak(LETTERS[i]); }
  setTimeout(()=>setL(0),0);
  let down=false; const pos=e=>{ const r=cv.getBoundingClientRect(); return [e.clientX-r.left,e.clientY-r.top]; };
  cv.onpointerdown=e=>{ down=true; const [x,y]=pos(e); ctx.beginPath(); ctx.moveTo(x,y); cv.setPointerCapture(e.pointerId); };
  cv.onpointermove=e=>{ if(!down) return; const [x,y]=pos(e); ctx.lineTo(x,y); ctx.stroke(); };
  cv.onpointerup=()=>{ down=false; };
  $('#clr').onclick=size;
  $('#nx').onclick=()=>{ addStar(); sfx('ok'); count++; if(count===3) done('trace'); setL((i+1)%LETTERS.length); };
  document.querySelectorAll('#lt .tag').forEach(t=>t.onclick=()=>setL(+t.dataset.k));
}

/* ---------- Xotira ---------- */
function memory(pairs){
  const em=pick(WORDS.map(w=>w.e),pairs), cards=shuffle([...em,...em]); let open=[], found=0, moves=0;
  $('#view').innerHTML=`<h1>🧠 Xotira o‘yini</h1><div class="row">${[4,6,8].map(p=>`<button class="btn small ${p===pairs?'green':''}" onclick="memory(${p})">${p} juft</button>`).join('')}</div>
  <p id="mv">Yurishlar: 0</p><div class="mem">${cards.map((c,i)=>`<div class="mc" data-i="${i}">?</div>`).join('')}</div>`;
  document.querySelectorAll('.mc').forEach(c=>c.onclick=()=>{
    if(open.length>=2||c.classList.contains('open')||c.classList.contains('done')) return;
    c.classList.add('open'); c.textContent=cards[c.dataset.i]; open.push(c); sfx('tick');
    if(open.length===2){ moves++; $('#mv').textContent='Yurishlar: '+moves; const [a,b]=open;
      if(cards[a.dataset.i]===cards[b.dataset.i]){ [a,b].forEach(x=>{x.classList.add('done');x.classList.remove('open');}); open=[]; found++; addStar(); sfx('ok');
        if(found===pairs){ $('#mv').textContent='🎉 Barakalla! '+moves+' yurishda topdingiz'; addStar(2); confetti(); sfx('win'); stat('memory',true); done('memory'); } }
      else setTimeout(()=>{ [a,b].forEach(x=>{x.classList.remove('open');x.textContent='?';}); open=[]; },800); }
  });
}

/* ---------- Stikerlar ---------- */
function stickers(){
  const un=Math.min(STICKERS.length,Math.floor(stars/10));
  $('#view').innerHTML=`<h1>🎁 Stikerlarim</h1><p>Har 10 ⭐ uchun yangi stiker ochiladi. Ochilgan: <b>${un} / ${STICKERS.length}</b></p>
  <div class="stickers">${STICKERS.map((s,i)=>i<un?`<div class="st">${s}</div>`:`<div class="st lock">${s}<small>${(i+1)*10} ⭐</small></div>`).join('')}</div>`;
}

/* ---------- Ota-ona paneli ---------- */
function parent(){
  const keys=Object.keys(ACTS).filter(k=>QZ[k]||k==='syll'||k==='memory');
  const rows=keys.map(k=>{ const s=stats[k]||{r:0,t:0}, p=s.t?Math.round(s.r/s.t*100):0;
    return `<tr><td>${ACTS[k][0]} ${ACTS[k][1]}</td><td>${s.r} / ${s.t}</td><td><div class="pbar"><i style="width:${p}%"></i></div></td><td>${s.t?p+'%':'—'}</td></tr>`; }).join('');
  const weak=keys.filter(k=>stats[k]&&stats[k].t>=5).sort((a,b)=>stats[a].r/stats[a].t-stats[b].r/stats[b].t)[0];
  const adv=weak?`Eng ko‘p xato: <b>${ACTS[weak][1]}</b>. Shu mashqni ko‘proq takrorlang.`:'Tavsiya berish uchun hali yetarli ma’lumot yo‘q. Bolaga mashqlarni o‘ynatib ko‘ring.';
  $('#view').innerHTML=`<h1>👨‍👩‍👧 Ota-ona va o‘qituvchi paneli</h1>
  <div class="panel"><b>${P?esc(P.av)+' '+esc(P.name):''}</b> · 🔥 ${store.get('streak',1)} kun ketma-ket · ⭐ ${stars} · 🏆 ${level()}-daraja · ⏱ ${Math.round(store.get('totalSec',0)/60)} daqiqa o‘ynadi
  <div class="row"><button class="btn small" onclick="editProfile()">Profilni o‘zgartirish</button></div></div>
  <div class="panel"><h2>📊 Natijalar (birinchi urinishda to‘g‘ri)</h2><table>${rows}</table><p>💡 ${adv}</p></div>
  <div class="panel"><h2>⚙️ Sozlamalar</h2>
   <p><label><input type="checkbox" ${S.sound?'checked':''} onchange="S.sound=this.checked;saveS();$('#sndBtn').textContent=S.sound?'🔊':'🔇'"> Ovoz va tovush effektlari</label></p>
   <p>Javob variantlari (qiyinlik): <select onchange="S.opts=+this.value;saveS()"><option value="3" ${S.opts===3?'selected':''}>3 ta (oson)</option><option value="4" ${S.opts===4?'selected':''}>4 ta (qiyinroq)</option></select></p>
   <p>Har mashqda savollar soni: <select onchange="S.total=+this.value;saveS()">${[5,8,12].map(n=>`<option ${S.total===n?'selected':''}>${n}</option>`).join('')}</select></p>
   <button class="btn small" onclick="resetAll()" style="background:#e53935;color:#fff">Natijalarni tozalash</button></div>`;
}
function resetAll(){ if(!confirm('Barcha yulduz va natijalar o‘chadi. Davom etasizmi?')) return;
  stars=0; stats={}; store.set('stars',0); store.set('stats',{}); store.set('daily',{}); $('#stars').textContent='⭐ 0'; go('parent'); }

/* ---------- Profil ---------- */
let chosenAv=AVATARS[0];
function showProfile(){
  $('#pname').value=P?P.name:''; chosenAv=P?P.av:AVATARS[0];
  $('#avs').innerHTML=AVATARS.map(a=>`<span class="tag ${a===chosenAv?'on':''}">${a}</span>`).join('');
  document.querySelectorAll('#avs .tag').forEach(t=>t.onclick=()=>{ chosenAv=t.textContent; document.querySelectorAll('#avs .tag').forEach(x=>x.classList.toggle('on',x===t)); });
  $('#profile').classList.remove('hidden');
}
function editProfile(){ showProfile(); }
function saveProfile(){
  const name=$('#pname').value.trim()||'Do‘stim'; P={name,av:chosenAv}; store.set('profile',P);
  $('#who').textContent=P.av+' '+P.name; $('#profile').classList.add('hidden'); go('home');
}

/* ---------- Tekin vaqt va Premium (holat SERVERDA saqlanadi) ---------- */
const TG = window.Telegram && window.Telegram.WebApp;
const INIT = (TG && TG.initData) || '';
let CFG = { botUsername:'', guestsAllowed:false, freeSeconds:300, price:0, days:30 };
let ME = { premium:false, premiumUntil:0, used:0, freeSeconds:300 };
let started = false, lastBeat = 0;

async function api(path, method='GET'){
  const r = await fetch('/api/'+path, { method, headers: INIT ? { Authorization:'tma '+INIT } : {} });
  if(!r.ok) throw new Error('api '+r.status);
  return r.json();
}
const isPremium = () => ME.premium && ME.premiumUntil > Date.now();
const leftSec = () => ME.freeSeconds - ME.used;
const locked = () => !isPremium() && leftSec() <= 0;
const fmt = s => { s=Math.max(0,s); return Math.floor(s/60)+':'+String(s%60).padStart(2,'0'); };

function applyState(st){
  ME = Object.assign({}, ME, st);
  refreshBadge();
  if(locked()) openPay(true);
}
function refreshBadge(){
  const t=$('#timer');
  if(isPremium()){ t.textContent='👑 Premium: '+Math.ceil((ME.premiumUntil-Date.now())/864e5)+' kun'; t.classList.add('premium'); }
  else { t.classList.remove('premium'); t.textContent='⏱ Tekin: '+fmt(leftSec()); }
}
function botLink(){ return CFG.botUsername ? 'https://t.me/'+CFG.botUsername : ''; }
function openBot(){
  const l = botLink(); if(!l){ return; }
  if(TG && TG.openTelegramLink) TG.openTelegramLink(l); else window.open(l,'_blank','noopener');
}
async function openPay(lock){
  $('#payTitle').textContent=lock===true?'Tekin vaqt tugadi ⏰':'Premium obuna';
  $('#payText').textContent=lock===true?'Tekin vaqt tugadi. Davom etish uchun Premium oling.':'Barcha mashqlardan cheksiz foydalaning.';
  $('#closePay').classList.toggle('hidden',lock===true||locked());
  $('#payMsg').textContent='';
  $('#priceTxt').textContent=(CFG.price||0).toLocaleString('ru-RU').replace(/\u00a0/g,' ');
  $('#daysTxt').textContent=CFG.days;
  $('#pay').classList.remove('hidden');
  if(INIT){
    try{ const p=await api('payment-info'); $('#card').textContent=p.cardNumber||'sozlanmagan'; $('#owner').textContent=p.cardOwner||'';
         $('#priceTxt').textContent=p.price.toLocaleString('ru-RU').replace(/\u00a0/g,' '); $('#daysTxt').textContent=p.days; }
    catch(e){ $('#card').textContent='yuklab bo‘lmadi'; }
  } else { $('#card').textContent='Telegram orqali ko‘rinadi'; }
}
function closePay(){ if(!locked()) $('#pay').classList.add('hidden'); }
async function checkPremium(){
  const m=$('#payMsg'); m.textContent='Tekshirilmoqda…';
  try{
    const st=await api('me'); ME=Object.assign({},ME,st); refreshBadge();
    if(isPremium()){ m.textContent='✅ Premium faol!'; setTimeout(()=>$('#pay').classList.add('hidden'),900); }
    else m.textContent='Premium hali faol emas. Chek yuborilganini va admin tasdiqlashini kuting.';
  }catch(e){ m.textContent='Server bilan aloqa yo‘q. Keyinroq urinib ko‘ring.'; }
}
async function beat(){
  if(!INIT || document.hidden) return;
  try{ applyState(await api('heartbeat','POST')); }catch(e){}
}
function tick(){
  if(!started||!P||document.hidden){ refreshBadge(); return; }
  store.set('totalSec',store.get('totalSec',0)+1);
  if(!isPremium() && leftSec()>0){
    ME.used++;
    if(!INIT) store.set('guestUsed',ME.used);   // faqat mehmon rejimi (ALLOW_GUESTS=1)
  }
  refreshBadge();
  if(locked()) openPay(true);
  if(INIT && ++lastBeat>=10){ lastBeat=0; beat(); }
}

/* ---------- Ishga tushirish ---------- */
async function boot(){
  const t=today(), last=store.get('last',''); let streak=store.get('streak',0);
  if(last!==t){ streak = last===dstr(new Date(Date.now()-864e5)) ? streak+1 : 1; store.set('streak',streak); store.set('last',t); }
  $('#streak').textContent='🔥 '+(streak||1); $('#stars').textContent='⭐ '+stars; $('#sndBtn').textContent=S.sound?'🔊':'🔇';
  if(P) $('#who').textContent=P.av+' '+P.name;
  try{ CFG=await api('config'); ME.freeSeconds=CFG.freeSeconds; }catch(e){}
  if(INIT){
    try{ ME=Object.assign({},ME,await api('me')); }
    catch(e){ $('#timer').textContent='⚠️ Server'; }
  } else if(CFG.guestsAllowed){
    ME.used=store.get('guestUsed',0);
  } else {
    $('#gate').classList.remove('hidden'); return;   // Telegramsiz kirish yopiq
  }
  started=true;
  go('home'); refreshBadge(); setInterval(tick,1000);
  document.addEventListener('visibilitychange',()=>{ if(!document.hidden) beat(); });
  if(!P) showProfile();
  if(locked()) openPay(true);
}
boot();
