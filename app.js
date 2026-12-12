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
 {w:'it',e:'🐶'},{w:'ot',e:'🐴'},{w:'sigir',e:'🐮'},{w:'qush',e:'🐦'},{w:'avtobus',e:'🚌'},{w:'samolyot',e:'✈️'},
 {w:'limon',e:'🍋'},{w:'nok',e:'🍐'},{w:'gilos',e:'🍒'},{w:'sabzi',e:'🥕'},{w:'pomidor',e:'🍅'},{w:'quyon',e:'🐰'},{w:'tulki',e:'🦊'},
 {w:'ayiq',e:'🐻'},{w:'kapalak',e:'🦋'},{w:'sichqon',e:'🐭'},{w:'baqa',e:'🐸'},{w:'ari',e:'🐝'},{w:'daraxt',e:'🌳'},{w:'yulduz',e:'🌟'},
 {w:'qor',e:'❄️'},{w:'oy',e:'🌙'},{w:'velosiped',e:'🚲'},{w:'telefon',e:'📱'},{w:'soyabon',e:'☂️'},{w:'qovun',e:'🍈'}
];
const SYL = {olma:['ol','ma'],uzum:['u','zum'],baliq:['ba','liq'],mushuk:['mu','shuk'],kitob:['ki','tob'],qalam:['qa','lam'],
 quyosh:['qu','yosh'],mashina:['ma','shi','na'],banan:['ba','nan'],tarvuz:['tar','vuz'],soat:['so','at'],tuxum:['tu','xum'],
 sigir:['si','gir'],avtobus:['av','to','bus'],samolyot:['sa','mo','lyot'],
 limon:['li','mon'],gilos:['gi','los'],sabzi:['sab','zi'],pomidor:['po','mi','dor'],quyon:['qu','yon'],tulki:['tul','ki'],ayiq:['a','yiq'],
 kapalak:['ka','pa','lak'],sichqon:['sich','qon'],daraxt:['da','raxt'],yulduz:['yul','duz'],velosiped:['ve','lo','si','ped'],
 telefon:['te','le','fon'],soyabon:['so','ya','bon'],qovun:['qo','vun']};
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
const STICKERS = ['🦁','🐯','🐼','🦊','🐸','🐵','🦄','🐙','🦋','🐬','🦉','🐢','🐧','🦒','🐘','🦓','🐨','🐰','🦖','🐳','🦜','🐞','🦔','🐝','🦩','🐲','🚀','🌈','🏆','👑'];
const GOAL_DEFAULT = 50;      // kunlik yulduz maqsadi
const LEVEL_STEP = 100;      // har 100 ⭐ — yangi daraja
const AVATARS = ['🐱','🐶','🐰','🦁','🐼','🦊','🐸','🐵'];
const PRAISE = ['Ajoyib!','Barakalla!','Zo‘r!','Juda yaxshi!','Mukammal!','Aqlli bola!'];
const PRAISE_BAND = { mini:['Ura!','Barakalla!','Ajoyib!','Qoyil!','Juda zo‘r!'], mid:PRAISE, big:['Chakki!','A’lo!','Qoyil!','Daho ekansan!','Mukammal!','Ustasan!'] };
// Yoshga mos maqtov; ba'zan ism bilan (matn faqat textContent orqali qo'yiladi)
function praise(){ const p=pick(PRAISE_BAND[band()]||PRAISE)[0], n=P&&P.name?P.name:'';
  return n && Math.random()<.4 ? p.replace(/[!.]$/,'')+', '+n+'!' : p; }
// Kichik bolalar uchun: to'g'ri javobda ekran o'rtasida katta emoji «sakraydi»
function pop(){ if(band()==='big') return; const e=document.createElement('div'); e.className='pop'; e.textContent=pick(STICKERS)[0]; document.body.appendChild(e); setTimeout(()=>e.remove(),1000); }
const ANIMALS = [{e:'🐶',n:'it',s:'vov-vov'},{e:'🐱',n:'mushuk',s:'miyov'},{e:'🐮',n:'sigir',s:'mo‘o'},{e:'🐴',n:'ot',s:'ihaha'},
 {e:'🐦',n:'qush',s:'chirq-chirq'},{e:'🐑',n:'qo‘y',s:'me-e'},{e:'🐸',n:'baqa',s:'qurq-qurq'},{e:'🐔',n:'tovuq',s:'qo‘q-qo‘q'}];
const SHAPES = [{e:'🔴',n:'doira'},{e:'🟦',n:'kvadrat'},{e:'🔺',n:'uchburchak'},{e:'⭐',n:'yulduz'},{e:'❤️',n:'yurak'},{e:'🔶',n:'romb'}];
const RIDDLES = [
 {t:'Sariq va issiq, kunduzi osmonda porlaydi. Bu nima?',a:'quyosh',e:'☀️'},
 {t:'Oppoq va sovuq, qishda yog‘adi. Bu nima?',a:'qor',e:'❄️'},
 {t:'Kechasi osmonda ko‘rinadi, ba’zan yarim, ba’zan to‘lin. Bu nima?',a:'oy',e:'🌙'},
 {t:'Dumaloq, shirin, daraxtda pishadi, qizil yoki yashil. Bu nima?',a:'olma',e:'🍎'},
 {t:'Sariq, uzun, po‘chog‘ini archib yeyiladi. Bu nima?',a:'banan',e:'🍌'},
 {t:'Katta, yo‘l-yo‘l, ichi qizil va shirin, yozda pishadi. Bu nima?',a:'tarvuz',e:'🍉'},
 {t:'Uyda yashaydi, «miyov» deydi, sutni yaxshi ko‘radi. Bu kim?',a:'mushuk',e:'🐱'},
 {t:'«Vov-vov» deydi, uyni qo‘riqlaydi. Bu kim?',a:'it',e:'🐶'},
 {t:'Suvda yashaydi, suzadi, qanoti emas, suzgichi bor. Bu kim?',a:'baliq',e:'🐟'},
 {t:'Uzun quloqli, sabzini yaxshi ko‘radi, sakrab yuradi. Bu kim?',a:'quyon',e:'🐰'},
 {t:'Gullardan asal yig‘adi, «z-z-z» deb uchadi. Bu kim?',a:'ari',e:'🐝'},
 {t:'Qanoti bor, osmonda uchadi, ichida yo‘lovchilar o‘tiradi. Bu nima?',a:'samolyot',e:'✈️'},
 {t:'Ikki g‘ildirakli, pedal bosib yuriladi. Bu nima?',a:'velosiped',e:'🚲'},
 {t:'Ichida rasm va harflar bor, uni o‘qiymiz. Bu nima?',a:'kitob',e:'📖'},
 {t:'«Tik-tak» qiladi, vaqtni ko‘rsatadi. Bu nima?',a:'soat',e:'⏰'},
 {t:'Yomg‘ir yog‘ganda uni ochib, boshimiz ustida tutamiz. Bu nima?',a:'soyabon',e:'☂️'}
];
const PAT_POOL = ['🍎','🍌','🍇','⭐','🔴','🔵','🐱','🐶','🌸','🚗'];

/* ---------- Holat ---------- */
let S = Object.assign({sound:true, opts:'auto', total:'auto', voice:''}, store.get('settings',{}));
let P = store.get('profile', null);
let stars = store.get('stars',0);
let stats = store.get('stats',{});
let timers = [], cleanupFn = null;
const later = (f,ms) => timers.push(setTimeout(f,ms));
const saveS = () => store.set('settings',S);

function stat(key, ok){ const s = stats[key] || (stats[key]={r:0,t:0}); s.t++; if(ok) s.r++; store.set('stats',stats); }
const level = () => Math.floor(stars/LEVEL_STEP)+1;

/* ---------- Yoshga moslash ---------- */
const ageNow = () => (P && P.age) || 6;
const band = () => ageNow()<=4 ? 'mini' : ageNow()<=6 ? 'mid' : 'big';
function optsN(){ if(S.opts==='auto'||!S.opts) return ageNow()<=3?2 : ageNow()<=6?3 : 4; return +S.opts; }
function totalQ(){ if(S.total==='auto'||!S.total) return ageNow()<=4?5 : ageNow()<=6?8 : 10; return +S.total; }
// Kichik bolalarga qisqa (1–2 bo'g'inli) so'zlar, kattalarga hammasi
const WP = () => ageNow()<=4 ? WORDS.filter(w=>Analysis.syllableCount(w.w)<=2) : WORDS;
const sylKeys = () => Object.keys(SYL).filter(k=>ageNow()>=7 || SYL[k].length<=2);
function applyAge(){ document.body.dataset.age = band(); }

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
let VOICE=null, voiceWarned=false;
function voices(){ try{ return speechSynthesis.getVoices()||[]; }catch(e){ return []; } }
function pickVoice(){
  const vs=voices(), L=v=>(v.lang||'').toLowerCase().replace('_','-');
  const by=l=>vs.find(v=>L(v).startsWith(l));
  VOICE = (S.voice && vs.find(v=>v.name===S.voice)) || (I18N.tts().map(by).find(Boolean)) || vs.find(v=>v.default) || vs[0] || null;
  return VOICE;
}
try{ speechSynthesis.addEventListener('voiceschanged',pickVoice); }catch(e){}
function speak(t){ if(!S.sound||!t) return;
  try{
    if(!('speechSynthesis' in window)){ noVoice(); return; }
    if(!VOICE) pickVoice();
    if(!VOICE && !voices().length && !voiceWarned){ noVoice(); }
    const u=new SpeechSynthesisUtterance(I18N.say(t)); u.lang=VOICE?VOICE.lang:I18N.bcp(); if(VOICE) u.voice=VOICE; u.rate=.8; u.pitch=1.1;
    speechSynthesis.cancel(); speechSynthesis.speak(u);
  }catch(e){ noVoice(); } }
function noVoice(){ if(voiceWarned) return; voiceWarned=true; toast('🔇 Bu qurilmada nutq ovozi topilmadi. Telefon sozlamalaridan «Matndan nutq» (TTS) ovozini yoqing.'); }
function toggleSound(){ S.sound=!S.sound; saveS(); $('#sndBtn').textContent=S.sound?'🔊':'🔇'; if(!S.sound) try{speechSynthesis.cancel();}catch(e){} }
function confetti(){ const em=['🎉','⭐','🎈','✨','🌟'];
  for(let i=0;i<26;i++){ const s=document.createElement('span'); s.className='cf'; s.textContent=em[i%em.length];
    s.style.left=Math.random()*100+'vw'; s.style.animationDelay=Math.random()*.6+'s'; s.style.fontSize=(18+Math.random()*22)+'px';
    document.body.appendChild(s); setTimeout(()=>s.remove(),3200); } }
function toast(m){ const d=document.createElement('div'); d.className='toast'; d.textContent=m; document.body.appendChild(d); setTimeout(()=>d.remove(),3000); }

let dst = store.get('dstars',{date:'',n:0,goal:false});
const goalN = () => (CFG && CFG.dailyGoal) || GOAL_DEFAULT;
function dStars(){ if(dst.date!==today()) dst={date:today(),n:0,goal:false}; return dst; }
function updateGoalBadge(){ const d=dStars(), el=$('#goal'); if(el) el.textContent='🎯 '+Math.min(d.n,goalN())+'/'+goalN(); }
let exStars = 0;      // joriy mashqda yig'ilgan yulduzlar (botga hisobot uchun)
function addStar(n=1){
  const prev=stars; stars+=n; exStars+=n; store.set('stars',stars); $('#stars').textContent='⭐ '+stars;
  const d=dStars(); d.n+=n; store.set('dstars',d); updateGoalBadge();
  const a=Math.floor(prev/10), b=Math.floor(stars/10);
  if(b>a && b<=STICKERS.length){ confetti(); sfx('win'); toast('🎁 Yangi stiker: '+STICKERS[b-1]); }
  if(Math.floor(prev/LEVEL_STEP)<Math.floor(stars/LEVEL_STEP)) toast('🏆 Yangi daraja: '+level()+'!');
  if(!d.goal && d.n>=goalN()){ d.goal=true; store.set('dstars',d); confetti(); sfx('win'); toast('🏆 Kunlik maqsad: '+goalN()+' ⭐ bajarildi! +10 ⭐ sovg‘a'); addStar(10); }
}

/* ---------- Kunlik topshiriq ---------- */
function dailyKeys(){
  const pool = orderedKeys().filter(k=>ageNow()>=AGE_MIN[k] && k!=='speech'), L = pool.length, s = Math.floor(Date.now()/864e5) % L;
  return [pool[s], pool[(s+3)%L], pool[(s+7)%L]].filter((k,i,a)=>a.indexOf(k)===i);
}
function getDaily(){ let d=store.get('daily',{}); if(d.date!==today()) d={date:today(),done:[],paid:false}; return d; }
function done(key){ const d=getDaily(), dk=dailyKeys();
  if(dk.includes(key) && !d.done.includes(key)){ d.done.push(key);
    if(dk.every(k=>d.done.includes(k)) && !d.paid){ d.paid=true; store.set('daily',d); addStar(5); confetti(); sfx('win'); toast('🎁 Kunlik topshiriq bajarildi! +5 ⭐'); } }
  store.set('daily',d); }

/* ---------- Natijani botga AVTOMATIK yuborish ---------- */
let exStart = Date.now();
function begin(){ exStart = Date.now(); exStars = 0; }
const pend = () => store.get('pending',[]);
async function sendAct(p){
  let r;
  try{ r = await api('activity','POST',p); }
  catch(e){   // server «profil yo'q» desa — profilni yuborib, bir marta qayta urinamiz
    if(/api 428/.test(e.message)){ await syncProfile(); r = await api('activity','POST',p); } else throw e; }
  if(r && typeof r.todayStars==='number'){ const d=dStars(); if(r.todayStars>d.n){ d.n=r.todayStars; store.set('dstars',d); updateGoalBadge(); } }
}
async function flushPending(){
  if(!INIT||TOK) return;
  let q = pend().filter(x=>Date.now()-x.ts<6*3600e3);
  while(q.length){
    try{ await sendAct(q[0].p); q.shift(); }
    catch(e){ if(/api 4(?!2[89])/.test(e.message)) q.shift(); else break; }
  }
  store.set('pending',q);
}
async function report(key,{correct,total,detail=''}){
  if(TOK||!INIT) return;     // metodika rejimi va Telegramsiz sinov bola natijasi emas
  const p = { key, correct:Math.max(0,Math.min(correct,total)), total:Math.max(1,total), stars:Math.min(40,exStars), secs:Math.min(3600,Math.round((Date.now()-exStart)/1000)), detail };
  try{ await sendAct(p); flushPending(); }
  catch(e){ if(!/api 4/.test(e.message) || /api 4(28|29)/.test(e.message)){ const q=pend(); q.push({p,ts:Date.now()}); store.set('pending',q.slice(-20)); } }
}
function finish(key,res){ done(key); report(key,res); }

/* ---------- Mashqlar ro'yxati va navigatsiya ---------- */
const quizAct = k => () => quiz(k);
const ACTS = {
 speech:['🗣','Nutq mashqlari','Artikulyatsion gimnastika, tovushlar, tez aytish',speech],
 breath:['🎈','Nafas mashqi','Nafasni to‘g‘ri olish va chiqarish',breath],
 record:['🎙','Ayt va tekshir','Ovozingni yoz — dastur tahlil qiladi',record],
 listen:['👂','Eshitib top','So‘zni eshitib rasmni toping',quizAct('listen')],
 animal:['🐾','Kim qanday ovoz chiqaradi?','Hayvon ovozini eshitib toping',quizAct('animal')],
 riddle:['🕵️','Topishmoq','Topishmoqni tinglang va javobini toping',quizAct('riddle')],
 letter:['🔤','Harfni top','Rasm qaysi harf bilan boshlanadi?',quizAct('letter')],
 sndpos:['📍','Tovush qayerda?','Tovush so‘zning boshida, o‘rtasida yoki oxirida',quizAct('sndpos')],
 clap:['👏','Bo‘g‘inni chapak qil','So‘zda nechta bo‘g‘in bor?',clap],
 syll:['🧩','Bo‘g‘in terish','Bo‘g‘inlardan so‘z tuzish',syll],
 anagram:['🔀','So‘z tuz','Aralashgan harflardan so‘z tuzing',anagram],
 missing:['✍️','Harfni to‘ldir','So‘zdagi tushib qolgan harf',quizAct('missing')],
 readword:['📖','So‘zni o‘qi','Rasmga mos so‘zni toping',quizAct('readword')],
 spell:['✅','To‘g‘ri yoz','Imloni tanlab o‘rganish',quizAct('spell')],
 trace:['🖍','Harf yozish','Barmoq bilan harfni chizish',trace],
 odd:['🧐','Ortiqchasini top','Mantiqiy fikrlash',quizAct('odd')],
 pattern:['🔁','Qatorni davom ettir','Qonuniyatni topib davom ettiring',quizAct('pattern')],
 opp:['↔️','Qarama-qarshi so‘z','Katta – kichik, issiq – sovuq...',quizAct('opp')],
 count:['🔢','Sanash','Nechta ekanini sanang',quizAct('count')],
 add:['➕','Qo‘shish','Rasmlarni qo‘shib sanang',quizAct('add')],
 color:['🎨','Ranglar','Ranglarning nomini o‘rganing',quizAct('color')],
 shape:['🔷','Shakllar','Doira, kvadrat, uchburchak...',quizAct('shape')],
 memory:['🧠','Xotira o‘yini','Bir xil rasmlarni toping',()=>memory(6)]
};
// Mashq necha yoshdan tavsiya etiladi
const AGE_MIN = {speech:3,breath:3,record:3,listen:3,animal:3,color:3,shape:3,count:3,memory:3,odd:4,opp:4,clap:4,trace:4,pattern:4,
 letter:4,syll:5,sndpos:5,readword:5,add:5,riddle:5,missing:6,spell:6,anagram:6};
const orderedKeys = () => { const ks=Object.keys(ACTS).filter(k=>!I18N.hidden(k)), a=ageNow(); return ks.filter(k=>a>=AGE_MIN[k]).concat(ks.filter(k=>a<AGE_MIN[k])); };
function goHome(){ go(TOK?'tm':'home'); }
function go(id){
  if(id==='tm' && !TOK) id='home';
  if(id==='admin' && !ADMIN) id='home';
  timers.forEach(clearTimeout); timers=[]; if(cleanupFn){ cleanupFn(); cleanupFn=null; }
  try{ speechSynthesis.cancel(); }catch(e){}
  const acts = orderedKeys().map(k=>[k,ACTS[k][0]+' '+ACTS[k][1]]);
  const tabs = TOK
    ? [['tm','📚 Metodika'],['home','🏠 Mashqlar']].concat(ADMIN?[['admin','🛡 Admin']]:[],acts,[['parent','📊 Natijalar']])
    : [['home','🏠 Bosh']].concat(acts,[['stickers','🎁 Stikerlar'],['referrals','📢 Reklama'],['parent','👨‍👩‍👧 Ota-ona']]);
  $('#nav').innerHTML = tabs.map(([k,l])=>`<button class="${k===id?'on':''}" onclick="go('${k}')">${l}</button>`).join('');
  $('#view').innerHTML='';
  if(ACTS[id]) begin();
  if(id==='tm') teacherPanel(); else if(id==='admin') adminPanel(); else if(id==='home') home(); else if(id==='stickers') stickers(); else if(id==='referrals') referrals(); else if(id==='parent') parent(); else ACTS[id][3]();
  window.scrollTo(0,0);
}

/* ---------- Bosh sahifa ---------- */
function home(){
  const d=getDaily(), dk=dailyKeys(), pct=(stars%LEVEL_STEP)/LEVEL_STEP*100, g=dStars(), gp=Math.min(100,g.n/goalN()*100), a=ageNow();
  $('#view').innerHTML = `<h1>Salom, ${esc(P?P.name:'do‘stim')}! ${P?esc(P.av):'👋'}</h1>
  <div class="goal"><b>🎯 Kunlik maqsad: ${Math.min(g.n,goalN())} / ${goalN()} ⭐</b><div class="bar big"><i style="width:${gp}%"></i></div>
   <small>${g.n>=goalN()?'🏆 Bugungi maqsad bajarildi! Barakalla!':(goalN()-g.n)+' ⭐ qoldi — mashq qilib yulduz yig‘ing!'}</small></div>
  <div class="lvl"><b>🏆 ${level()}-daraja</b><div class="bar"><i style="width:${pct}%"></i></div><small>${LEVEL_STEP-(stars%LEVEL_STEP)} ⭐ qoldi</small></div>
  <div class="daily"><b>🎯 Bugungi ${dk.length} topshiriq (bajarsangiz +5 ⭐):</b><br>
  ${dk.map(k=>`<span class="it ${d.done.includes(k)?'ok':''}" onclick="go('${k}')">${d.done.includes(k)?'✅':ACTS[k][0]} ${ACTS[k][1]}</span>`).join('')}</div>
  <div class="grid">${orderedKeys().map(k=>`<div class="card ${a<AGE_MIN[k]?'soft':''}" onclick="go('${k}')"><div class="em">${ACTS[k][0]}</div><h3>${ACTS[k][1]}</h3><small>${ACTS[k][2]}</small>${a<AGE_MIN[k]?`<div class="agetag">${AGE_MIN[k]}+ yosh</div>`:''}</div>`).join('')}</div>`;
}

/* ---------- Savollar generatori ---------- */
const N = () => optsN();
function qLetter(){
  const x=pick(WP())[0], c=tokens(x.w)[0];
  return {pic:x.e, word:x.w, speak:x.w, opts:shuffle([c,...pick(ALPHA.filter(a=>a!==c),N()-1)]).map(o=>({l:o.toUpperCase()+' '+o,v:o})), ans:c};
}
function qMissing(){
  let x,t,idx;
  do{ x=pick(WP())[0]; t=tokens(x.w); const ok=t.map((s,i)=>s.length===1?i:-1).filter(i=>i>=0); idx=ok.length?pick(ok)[0]:-1; }while(idx<0||t.length<2);
  const c=t[idx];
  return {pic:x.e, word:t.map((s,i)=>i===idx?'_':s).join(' '), speak:x.w, reveal:x.w,
    opts:shuffle([c,...pick(ALPHA.filter(a=>a!==c),N()-1)]).map(o=>({l:o,v:o})), ans:c};
}
function qSpell(){
  const [ok,bad]=pick(SPELL)[0]; const e=(WORDS.find(w=>w.w===ok)||{}).e||'📝';
  return {pic:e, word:'', speak:ok, opts:shuffle([ok,bad]).map(o=>({l:o,v:o})), ans:ok};
}
function qListen(){
  const x=pick(WP())[0];
  return {pic:'👂', word:'Eshiting...', speak:x.w, auto:true, reveal:x.w, big:true,
    opts:shuffle([x,...pick(WP().filter(w=>w!==x),N()-1)]).map(o=>({l:o.e,v:o.w})), ans:x.w};
}
function qReadWord(){
  const x=pick(WP())[0];
  return {pic:x.e, word:'', speak:x.w, opts:shuffle([x,...pick(WP().filter(w=>w!==x),N()-1)]).map(o=>({l:o.w,v:o.w})), ans:x.w};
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
  const max=optsN()>=4?10:6, n=1+(Math.random()*max|0), e=pick(COUNT_EM)[0];
  const others=pick([1,2,3,4,5,6,7,8,9,10].filter(v=>v!==n&&v<=Math.max(max,n+2)),N()-1);
  return {pic:`<span class="pic small">${Array(n).fill(e).join(' ')}</span>`, word:'', speak:'', reveal:n+' ta',
    opts:shuffle([n,...others]).map(o=>({l:o,v:o})), ans:n};
}
function qColor(){
  const names=Object.keys(COLORS), c=pick(names)[0];
  return {pic:`<span class="dot" style="background:${COLORS[c]}"></span>`, word:'', speak:c, reveal:c,
    opts:shuffle([c,...pick(names.filter(n=>n!==c),N()-1)]).map(o=>({l:o,v:o})), ans:c};
}
function qAnimal(){
  const a=pick(ANIMALS)[0];
  return {pic:'🔊', word:a.s, speak:a.s, auto:true, big:true, reveal:a.s+' — '+a.n,
    opts:shuffle([a,...pick(ANIMALS.filter(x=>x!==a),N()-1)]).map(o=>({l:o.e,v:o.n})), ans:a.n};
}
function qShape(){
  const a=pick(SHAPES)[0];
  return {pic:'🔷', word:a.n, speak:a.n, big:true, opts:shuffle([a,...pick(SHAPES.filter(x=>x!==a),N()-1)]).map(o=>({l:o.e,v:o.n})), ans:a.n};
}
function qSndPos(){
  let x,t,once;
  do{ x=pick(WP())[0]; t=tokens(x.w); once=t.filter(c=>t.filter(y=>y===c).length===1); }while(t.length<3||!once.length);
  const c=pick(once)[0], i=t.indexOf(c), ans=i===0?'boshida':(i===t.length-1?'oxirida':'o‘rtasida');
  return {pic:x.e, word:'«'+c.toUpperCase()+'» tovushi: '+x.w, speak:x.w, reveal:'«'+c.toUpperCase()+'» — '+ans,
    opts:shuffle(['boshida','o‘rtasida','oxirida']).map(o=>({l:o,v:o})), ans};
}
function qPattern(){
  const a=ageNow();
  const T = a<=4 ? [[0,1,0,1,0,1]] : a<=6 ? [[0,1,0,1,0,1],[0,0,1,0,0,1],[0,1,2,0,1,2]] : [[0,0,1,0,0,1],[0,1,1,0,1,1],[0,1,2,0,1,2],[0,1,2,2,0,1,2,2]];
  const tpl=pick(T)[0], em=pick(PAT_POOL,Math.max(...tpl)+1), ans=em[tpl[tpl.length-1]];
  const shown=tpl.slice(0,-1).map(i=>em[i]);
  return {pic:`<span class="pic small">${shown.join(' ')} ❓</span>`, word:'', speak:'', big:true,
    opts:shuffle([ans,...pick(PAT_POOL.filter(e=>e!==ans),N()-1)]).map(o=>({l:o,v:o})), ans};
}
function qAdd(){
  const a0=ageNow(), max=a0<=5?5:a0<=6?8:10; let a,b;
  do{ a=1+(Math.random()*(max-1)|0); b=1+(Math.random()*(max-1)|0); }while(a+b>max);
  const e=pick(COUNT_EM)[0], sum=a+b;
  const others=pick([1,2,3,4,5,6,7,8,9,10].filter(v=>v!==sum&&Math.abs(v-sum)<=3),N()-1);
  return {pic:`<span class="pic small">${Array(a).fill(e).join(' ')} ➕ ${Array(b).fill(e).join(' ')}</span>`, word:a+' + '+b+' = ?', speak:'', reveal:a+' + '+b+' = '+sum,
    opts:shuffle([sum,...others]).map(o=>({l:o,v:o})), ans:sum};
}
function qRiddle(){
  const r=pick(RIDDLES)[0], others=pick(RIDDLES.filter(x=>x.a!==r.a),N()-1);
  return {pic:'🕵️', word:esc(r.t), speak:r.t, auto:true, big:false, fast:12000, sayAns:r.a, reveal:r.e+' '+r.a,
    opts:shuffle([r,...others]).map(o=>({l:o.a,v:o.a})), ans:r.a};
}
const QZ = {
 letter:['Rasm qaysi harf bilan boshlanadi?',qLetter], missing:['Yetishmayotgan harfni toping',qMissing],
 spell:["Qaysi so‘z to‘g‘ri yozilgan?",qSpell], listen:['Eshiting va rasmni toping',qListen],
 readword:['Rasmga mos so‘zni toping',qReadWord], odd:['Qaysi biri ortiqcha?',qOdd],
 opp:['Qarama-qarshi so‘zni toping',qOpp], count:['Nechta? Sanang!',qCount], color:['Bu qanday rang?',qColor],
 animal:['Kim bunday ovoz chiqaradi?',qAnimal], shape:['Bu qanday shakl?',qShape], sndpos:['Tovush so‘zning qayerida?',qSndPos],
 pattern:['Qatorni davom ettiring',qPattern], add:['Qo‘shing!',qAdd], riddle:['Topishmoqni toping!',qRiddle]
};

/* ---------- Umumiy test mexanizmi ---------- */
function quiz(key){
  const [title,make]=QZ[key], TOTAL=totalQ(), v=$('#view'); let n=0, good=0, combo=0;
  (function next(){
    if(n>=TOTAL){
      const bonus = good===TOTAL; if(bonus) addStar(3);
      if(good>=TOTAL*.6){ confetti(); } sfx('win'); finish(key,{correct:good,total:TOTAL});
      v.innerHTML=`<div class="q"><div class="done-banner">🎉 Barakalla!<br>${good} / ${TOTAL} to‘g‘ri ${bonus?'<br>🌟 Mukammal! +3 ⭐':''}<br><small>📨 Natija botga yuborildi</small></div>
        <div class="row"><button class="btn" onclick="go('${key}')">Yana o‘ynash</button><button class="btn green" onclick="go('home')">Bosh sahifa</button></div></div>`;
      return;
    }
    const q=make(); n++; let wrong=false, locked=false; const qt=Date.now();
    v.innerHTML=`<div class="prog">${n} / ${TOTAL}</div><div class="bar"><i style="width:${(n-1)/TOTAL*100}%"></i></div>
      <div class="q"><h2>${title}</h2><div class="pic">${q.pic||''}</div><div class="word" id="wd">${q.word||''}</div>
      ${q.speak?'<button class="btn small" id="say">🔊 Tinglash</button>':''}
      <div class="opts">${q.opts.map(o=>`<button class="opt ${q.big?'big':''}">${o.l}</button>`).join('')}</div><div class="fb" id="fb"></div></div>`;
    if(q.speak){ $('#say').onclick=()=>speak(q.speak); if(q.auto) later(()=>speak(q.speak),300); }
    document.querySelectorAll('.opt').forEach((b,i)=>b.onclick=()=>{
      if(locked) return;
      if(q.opts[i].v===q.ans){
        locked=true; b.classList.add('ok'); stat(key,!wrong); if(!wrong){ good++; combo++; addStar(); if(combo%5===0){ addStar(1); toast('🔥 '+combo+' ta ketma-ket! +1 ⭐'); }
          if(band()==='big' && Date.now()-qt<=(q.fast||4000)){ addStar(1); toast('⚡ Tezkor javob! +1 ⭐'); } }
        if(!wrong) pop();
        sfx('ok'); $('#fb').textContent=praise(); if(q.reveal) $('#wd').textContent=q.reveal;
        if(q.speak) speak(q.sayAns||q.speak);
        later(next,1500);
      } else { wrong=true; combo=0; b.classList.add('bad'); sfx('bad'); $('#fb').textContent='Yana urinib ko‘ring 🙂'; $('#fb').style.color='var(--c1)'; }
    });
  })();
}

/* ---------- Bo'g'in terish ---------- */
function syll(){
  let n=0, okc=0; const TOTAL=Math.min(totalQ(),8), v=$('#view');
  (function next(){
    if(n>=TOTAL){ confetti(); sfx('win'); finish('syll',{correct:okc,total:TOTAL});
      v.innerHTML=`<div class="q"><div class="done-banner">🎉 Zo‘r!<br><small>📨 Natija botga yuborildi</small></div><div class="row"><button class="btn" onclick="go('syll')">Yana</button><button class="btn green" onclick="go('home')">Bosh sahifa</button></div></div>`; return; }
    n++; const key=pick(sylKeys())[0], x=WORDS.find(w=>w.w===key), parts=SYL[key]; let built=0, wrong=false;
    v.innerHTML=`<div class="prog">${n} / ${TOTAL}</div><div class="bar"><i style="width:${(n-1)/TOTAL*100}%"></i></div>
      <div class="q"><h2>Bo‘g‘inlarni tartib bilan bosing</h2><div class="pic">${x.e}</div>
      <div class="slots">${parts.map(()=>'<div class="slot"></div>').join('')}</div>
      <div class="opts">${shuffle(parts.map((p,i)=>({p,i}))).map(o=>`<button class="opt" data-i="${o.i}">${o.p}</button>`).join('')}</div>
      <div class="row"><button class="btn small" id="say">🔊 Tinglash</button></div><div class="fb" id="fb"></div></div>`;
    $('#say').onclick=()=>speak(key);
    document.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{
      const i=+b.dataset.i; if(b.disabled) return;
      if(parts[built]===parts[i]){ b.disabled=true; b.classList.add('ok'); document.querySelectorAll('.slot')[built].textContent=parts[i]; built++; sfx('tick');
        if(built===parts.length){ stat('syll',!wrong); if(!wrong) okc++; addStar(wrong?1:2); sfx('ok'); $('#fb').textContent=praise()+' '+key; speak(key); later(next,1600); } }
      else { wrong=true; b.classList.add('bad'); sfx('bad'); setTimeout(()=>b.classList.remove('bad'),500); }
    });
  })();
}

/* ---------- So'z tuz: aralashgan harflardan so'z ---------- */
function anagram(){
  const TOTAL=Math.min(totalQ(),6), lim=ageNow()<=7?[3,5]:[4,8], v=$('#view'); let n=0, okc=0;
  const pool=WORDS.filter(x=>{ const l=tokens(x.w).length; return l>=lim[0]&&l<=lim[1]; });
  (function next(){
    if(n>=TOTAL){ confetti(); sfx('win'); finish('anagram',{correct:okc,total:TOTAL});
      v.innerHTML=`<div class="q"><div class="done-banner">🎉 Zo‘r!<br>${okc} / ${TOTAL} so‘z xatosiz tuzildi<br><small>📨 Natija botga yuborildi</small></div><div class="row"><button class="btn" onclick="go('anagram')">Yana</button><button class="btn green" onclick="go('home')">Bosh sahifa</button></div></div>`; return; }
    n++; const x=pick(pool)[0], t=tokens(x.w); let built=0, wrong=false;
    let order; do{ order=shuffle(t.map((s,i)=>({s,i}))); }while(t.length>1 && order.every((o,k)=>o.i===k));
    v.innerHTML=`<div class="prog">${n} / ${TOTAL}</div><div class="bar"><i style="width:${(n-1)/TOTAL*100}%"></i></div>
      <div class="q"><h2>Harflarni to‘g‘ri tartibda bosing</h2><div class="pic">${x.e}</div>
      <div class="slots">${t.map(()=>'<div class="slot"></div>').join('')}</div>
      <div class="opts">${order.map(o=>`<button class="opt">${esc(o.s.toUpperCase())}</button>`).join('')}</div>
      <div class="row"><button class="btn small" id="say">🔊 Tinglash</button></div><div class="fb" id="fb"></div></div>`;
    $('#say').onclick=()=>speak(x.w);
    const btns=[...document.querySelectorAll('.opt')];
    btns.forEach((b,i)=>b.onclick=()=>{
      if(b.disabled) return;
      if(order[i].s===t[built]){ b.disabled=true; b.classList.add('ok'); document.querySelectorAll('.slot')[built].textContent=order[i].s.toUpperCase(); built++; sfx('tick');
        if(built===t.length){ stat('anagram',!wrong); if(!wrong) okc++; addStar(wrong?1:2); sfx('ok'); pop(); $('#fb').textContent=praise()+' '+x.w; speak(x.w); later(next,1700); } }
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
function gymTick(b){ b.textContent='✔ Bajarildi'; b.disabled=true; addStar(); sfx('ok'); gymCount++; if(gymCount===3) finish('speech',{correct:3,total:3,detail:'Artikulyatsion gimnastika'}); }
function showSound(s){ $('#sw').innerHTML=`<h2>${s}</h2>`+SOUNDS[s].map(w=>`<span class="tag" style="font-size:1.4rem" onclick="speak('${w}');addStar()">🔊 ${w}</span>`).join(''); }

/* ---------- Nafas mashqi ---------- */
function breath(){
  $('#view').innerHTML=`<h1>🎈 Nafas mashqi</h1><p>To‘g‘ri nafas olish va chiqarish tovushlarni aniq aytishga yordam beradi.</p>
  <div class="q"><div class="stage"><div id="bl" class="balloon" style="font-size:4rem;transition:transform 4s ease-in-out">🎈</div></div>
  <h2 id="bt">Tayyormisiz?</h2><button class="btn" id="bgo">Boshlash</button></div>`;
  const bl=$('#bl'), bt=$('#bt'); let c=0;
  function cycle(){
    if(c>=3){ bt.textContent='🎉 Barakalla! 3 marta bajardingiz'; addStar(2); sfx('win'); confetti(); finish('breath',{correct:3,total:3,detail:'Nafas mashqi 3 marta'}); $('#bgo').disabled=false; return; }
    c++; bt.textContent=`${c}/3 · Burun orqali chuqur nafas oling 🌬`; bl.style.transition='transform 4s ease-in-out'; bl.style.transform='scale(2)';
    later(()=>{ bt.textContent='Ushlab turing ✋'; },4000);
    later(()=>{ bt.textContent="Og'iz orqali sekin puflang 💨"; bl.style.transition='transform 5s ease-in-out'; bl.style.transform='scale(1)'; },5000);
    later(cycle,10200);
  }
  $('#bgo').onclick=()=>{ c=0; $('#bgo').disabled=true; cycle(); };
}

/* ---------- Ayt va tekshir: ovozni yozish va TAHLIL qilish ---------- */
const VERDICT = { silent:'Ovoz eshitilmadi', correct:'To‘g‘ri aytildi!', close:'Deyarli to‘g‘ri', different:'Boshqacha eshitildi',
  good:'Juda yaxshi!', ok:'Yomon emas', weak:'Yana bir urinib ko‘ring' };
function record(){
  const ROUNDS=Math.min(totalQ(),5), SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  let round=0, passed=0, sum=0, usedSTT=false;
  let w, expSyl, last=null, busy=false, rec=null, stream=null, ac=null, iv=null, recog=null, recogState='unavailable', alts=[], env=[], chunks=[], url=null, t0=0, recogEnd=()=>{};
  const v=$('#view');
  function stopAll(){
    try{ if(iv) clearInterval(iv); iv=null; if(recog){ try{ recog.abort(); }catch(e){} recog=null; }
      if(rec&&rec.state==='recording') rec.stop(); if(stream) stream.getTracks().forEach(t=>t.stop()); stream=null;
      if(ac&&ac.state!=='closed') ac.close(); ac=null; busy=false; }catch(e){}
  }
  cleanupFn=stopAll;
  function nextWord(){
    if(round>=ROUNDS) return end();
    round++; w=pick(WP())[0]; expSyl=Analysis.syllableCount(w.w); last=null; url=null; draw();
  }
  function draw(){
    v.innerHTML=`<h1>🎙 Ayt va tekshir</h1><div class="prog">${round} / ${ROUNDS}</div><div class="bar"><i style="width:${(round-1)/ROUNDS*100}%"></i></div>
    <p>Namunani tinglang, so‘ng so‘zni baland va aniq ayting. Dastur ovozingizni tahlil qiladi.</p>
    <div class="q"><div class="pic">${w.e}</div><div class="word">${esc(w.w)}</div><div class="sylhint">${'●'.repeat(expSyl)} <small>${expSyl} ta bo‘g‘in</small></div>
    <div class="row"><button class="btn small" id="ref">🔊 Namuna</button><button class="btn mic" id="rc">🎙 Gapiring</button></div>
    <div class="meter"><i id="lvl"></i></div><div id="res" class="res"></div></div>
    <p class="note">${SR?'🧠 So‘z tanish: brauzer ruxsat bersa ishlaydi.':'📊 Bu qurilmada so‘z tanish yo‘q — ovoz kuchi, davomiyligi va bo‘g‘in ritmi tahlil qilinadi.'} Bu taxminiy tahlil bo‘lib, logoped ko‘rigi o‘rnini bosmaydi.</p>`;
    $('#ref').onclick=()=>speak(w.w); $('#rc').onclick=toggle;
    speak(w.w);
  }
  const msg=(h,bad)=>{ const r=$('#res'); if(r){ r.innerHTML=h; r.style.color=bad?'var(--c1)':''; } };
  function toggle(){ if(busy) stopRec(); else startRec(); }
  async function startRec(){
    if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){ msg('Brauzeringiz mikrofondan foydalanishni qo‘llamaydi.',true); return; }
    try{ stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true}}); }
    catch(e){ msg('Mikrofonga ruxsat bering (Telegram yoki brauzer sozlamalarida).',true); return; }
    busy=true; env=[]; alts=[]; chunks=[]; url=null; t0=Date.now();
    try{ speechSynthesis.cancel(); }catch(e){}
    try{
      ac=new (window.AudioContext||window.webkitAudioContext)(); if(ac.state==='suspended') ac.resume();
      const an=ac.createAnalyser(); an.fftSize=1024; ac.createMediaStreamSource(stream).connect(an); const buf=new Float32Array(an.fftSize);
      iv=setInterval(()=>{ an.getFloatTimeDomainData(buf); let q=0; for(let i=0;i<buf.length;i++) q+=buf[i]*buf[i]; const r=Math.sqrt(q/buf.length); env.push(r);
        const l=$('#lvl'); if(l) l.style.width=Math.min(100,r*500)+'%'; },20);
    }catch(e){ stopAll(); msg('Ovozni tahlil qilib bo‘lmadi.',true); return; }
    if(window.MediaRecorder){ try{ rec=new MediaRecorder(stream); rec.ondataavailable=e=>{ if(e.data&&e.data.size) chunks.push(e.data); }; rec.start(); }catch(e){ rec=null; } }
    recogState = SR ? 'none' : 'unavailable';
    if(SR){ try{ recog=new SR(); recog.lang='uz-UZ'; recog.interimResults=false; recog.maxAlternatives=5;
      recog.onresult=e=>{ for(const r of e.results) for(let i=0;i<r.length;i++) alts.push(r[i].transcript); };
      recog.onerror=e=>{ if(['not-allowed','service-not-allowed','language-not-supported'].includes(e.error)) recogState='unavailable'; };
      recog.onend=()=>recogEnd(); recog.start(); }catch(e){ recog=null; recogState='unavailable'; } }
    $('#rc').textContent='⏹ Tugatish'; $('#rc').classList.add('rec'); msg('🎤 Eshitilmoqda… so‘zni ayting');
    later(stopRec,4500);
  }
  function stopRec(){
    if(!busy) return; busy=false; clearInterval(iv); iv=null;
    const elapsed=Date.now()-t0; $('#rc').classList.remove('rec'); $('#rc').textContent='🎙 Gapiring'; msg('⏳ Tahlil qilinmoqda…');
    const recP=new Promise(res=>{ if(rec&&rec.state==='recording'){ rec.onstop=()=>res(); try{ rec.stop(); }catch(e){ res(); } } else res(); });
    const sttP=new Promise(res=>{ if(recog){ recogEnd=res; try{ recog.stop(); }catch(e){ res(); } setTimeout(res,1800); } else res(); });
    Promise.all([recP,sttP]).then(()=>{
      if(stream) stream.getTracks().forEach(t=>t.stop()); stream=null; if(ac&&ac.state!=='closed') ac.close(); ac=null; recog=null;
      if(chunks.length){ try{ url=URL.createObjectURL(new Blob(chunks,{type:(rec&&rec.mimeType)||'audio/webm'})); }catch(e){ url=null; } }
      const frameMs=Math.max(10,Math.min(60,elapsed/Math.max(1,env.length)));
      const an=Analysis.analyzeEnvelope(env,frameMs);
      let heard=null, recognizer=recogState;
      if(alts.length){ heard=Analysis.bestMatch(alts,w.w); recognizer='ok'; usedSTT=true; }
      last=Analysis.scoreVoice({analysis:an,expectedSyl:expSyl,heard,recognizer});
      show(an,heard,recognizer);
    });
  }
  function show(an,heard,recognizer){
    const r=last, lv=an.peak>=.08?'yaxshi':an.peak>=.04?'past':'juda past';
    $('#res').innerHTML=`<div class="resbig">${r.emoji} ${r.score}%</div><b>${VERDICT[r.verdict]||''}</b>
     ${an.voiced?`<ul class="tips"><li>🔈 Ovoz kuchi: ${lv}</li><li>⏱ Davomiylik: ${(an.durationMs/1000).toFixed(1)} s</li><li>🧩 Bo‘g‘in: ${an.syllables} / ${expSyl}</li>${recognizer==='ok'&&heard?`<li>🧠 Eshitilgan: «${esc(heard.text)}» (${Math.round(heard.sim*100)}% o‘xshash)</li>`:''}</ul>`:''}
     ${r.tips.length?`<div class="tipbox">💡 ${r.tips.map(esc).join('<br>💡 ')}</div>`:''}
     <div class="row">${url?'<button class="btn green" id="pl">▶ Eshitish</button>':''}<button class="btn small" id="again">🔁 Qayta</button><button class="btn" id="nx">${round>=ROUNDS?'Tugatish':'Keyingi ➜'}</button></div>`;
    sfx(r.score>=55?'ok':'tick');
    if($('#pl')) $('#pl').onclick=()=>{ try{ new Audio(url).play(); }catch(e){} };
    $('#again').onclick=()=>{ last=null; url=null; msg(''); };
    $('#nx').onclick=()=>{ sum+=r.score; if(r.score>=60) passed++; stat('record',r.score>=60); if(r.stars) addStar(r.stars); nextWord(); };
  }
  function end(){
    const avg=Math.round(sum/ROUNDS); confetti(); sfx('win');
    finish('record',{correct:passed,total:ROUNDS,detail:`O‘rtacha ${avg}% · ${usedSTT?'so‘z tanish + ovoz tahlili':'ovoz tahlili'}`});
    v.innerHTML=`<div class="q"><div class="done-banner">🎉 Barakalla!<br>O‘rtacha natija: ${avg}%<br>${passed} / ${ROUNDS} so‘z yaxshi aytildi<br><small>📨 Natija botga yuborildi</small></div>
      <div class="row"><button class="btn" onclick="go('record')">Yana</button><button class="btn green" onclick="go('home')">Bosh sahifa</button></div></div>`;
  }
  nextWord();
}

/* ---------- Bo'g'inni chapak qil ---------- */
function clap(){
  const TOTAL=Math.min(totalQ(),6), maxSyl=ageNow()<=5?2:3, pool=WORDS.filter(x=>Analysis.syllableCount(x.w)<=maxSyl), v=$('#view'); let n=0, okc=0;
  (function next(){
    if(n>=TOTAL){ confetti(); sfx('win'); finish('clap',{correct:okc,total:TOTAL});
      v.innerHTML=`<div class="q"><div class="done-banner">🎉 Zo‘r!<br>${okc} / ${TOTAL} to‘g‘ri<br><small>📨 Natija botga yuborildi</small></div><div class="row"><button class="btn" onclick="go('clap')">Yana</button><button class="btn green" onclick="go('home')">Bosh sahifa</button></div></div>`; return; }
    n++; const x=pick(pool)[0], syl=Analysis.syllableCount(x.w); let taps=0, wrong=false, lock=false;
    v.innerHTML=`<div class="prog">${n} / ${TOTAL}</div><div class="bar"><i style="width:${(n-1)/TOTAL*100}%"></i></div>
      <div class="q"><h2>Har bir bo‘g‘inda 👏 ni bosing</h2><div class="pic">${x.e}</div><div class="word">${esc(x.w)}</div>
      <button class="btn small" id="say">🔊 Tinglash</button><div class="tapcount" id="tc">0</div>
      <button class="clapbtn" id="cb">👏</button>
      <div class="row"><button class="btn green" id="okb">✅ Tayyor</button><button class="btn small" id="rs">↺ Qaytadan</button></div><div class="fb" id="fb"></div></div>`;
    $('#say').onclick=()=>speak(x.w); speak(x.w);
    $('#cb').onclick=()=>{ if(lock) return; taps++; $('#tc').textContent=taps; if(S.sound) tone(380+taps*70,.09,0,'triangle'); };
    $('#rs').onclick=()=>{ if(lock) return; taps=0; $('#tc').textContent=0; };
    $('#okb').onclick=()=>{
      if(lock||!taps) return;
      if(taps===syl){ lock=true; stat('clap',!wrong); if(!wrong){ okc++; addStar(); } sfx('ok');
        $('#fb').textContent=praise()+' '+(SYL[x.w]?SYL[x.w].join(' – '):syl+' ta bo‘g‘in'); later(next,1700); }
      else { wrong=true; sfx('bad'); taps=0; $('#tc').textContent=0; $('#fb').style.color='var(--c1)'; $('#fb').textContent='Yana urinib ko‘ring 🙂 So‘zni tinglab, bo‘g‘inlarni sanang.'; }
    };
  })();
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
  $('#nx').onclick=()=>{ addStar(); sfx('ok'); count++; if(count===3) finish('trace',{correct:3,total:3,detail:'3 ta harf chizildi'}); setL((i+1)%LETTERS.length); };
  document.querySelectorAll('#lt .tag').forEach(t=>t.onclick=()=>setL(+t.dataset.k));
}

/* ---------- Xotira ---------- */
function memory(pairs){
  begin(); const em=pick(WORDS.map(w=>w.e),pairs), cards=shuffle([...em,...em]); let open=[], found=0, moves=0;
  $('#view').innerHTML=`<h1>🧠 Xotira o‘yini</h1><div class="row">${[4,6,8].map(p=>`<button class="btn small ${p===pairs?'green':''}" onclick="memory(${p})">${p} juft</button>`).join('')}</div>
  <p id="mv">Yurishlar: 0</p><div class="mem">${cards.map((c,i)=>`<div class="mc" data-i="${i}">?</div>`).join('')}</div>`;
  document.querySelectorAll('.mc').forEach(c=>c.onclick=()=>{
    if(open.length>=2||c.classList.contains('open')||c.classList.contains('done')) return;
    c.classList.add('open'); c.textContent=cards[c.dataset.i]; open.push(c); sfx('tick');
    if(open.length===2){ moves++; $('#mv').textContent='Yurishlar: '+moves; const [a,b]=open;
      if(cards[a.dataset.i]===cards[b.dataset.i]){ [a,b].forEach(x=>{x.classList.add('done');x.classList.remove('open');}); open=[]; found++; addStar(); sfx('ok');
        if(found===pairs){ $('#mv').textContent='🎉 Barakalla! '+moves+' yurishda topdingiz'; addStar(2); confetti(); sfx('win'); stat('memory',true); finish('memory',{correct:pairs,total:pairs,detail:moves+' yurishda'}); } }
      else setTimeout(()=>{ [a,b].forEach(x=>{x.classList.remove('open');x.textContent='?';}); open=[]; },800); }
  });
}

/* ---------- Stikerlar ---------- */
function stickers(){
  const un=Math.min(STICKERS.length,Math.floor(stars/10));
  $('#view').innerHTML=`<h1>🎁 Stikerlarim</h1><p>Har 10 ⭐ uchun yangi stiker ochiladi. Ochilgan: <b>${un} / ${STICKERS.length}</b></p>
  <div class="stickers">${STICKERS.map((s,i)=>i<un?`<div class="st">${s}</div>`:`<div class="st lock">${s}<small>${(i+1)*10} ⭐</small></div>`).join('')}</div>`;
}

/* ---------- Taklif orqali reklama ---------- */
async function referrals(){
  $('#view').innerHTML='<h1>📢 Nutq-Botni tavsiya qiling</h1><div class="panel">Yuklanmoqda…</div>';
  try{
    const r=await api('referrals');
    const shareText='Nutq-Bot — bolalar uchun qiziqarli nutq va logopediya mashqlari! Saytga mening havolam orqali kiring:';
    const shareUrl='https://t.me/share/url?url='+encodeURIComponent(r.link)+'&text='+encodeURIComponent(shareText);
    $('#view').innerHTML=`<h1>📢 Reklama va takliflar</h1>
      <div class="panel"><h2>🎁 Do‘stingizni taklif qiling!</h2><p>Shaxsiy havolangizni Telegram, Instagram yoki boshqa joylarda ulashing. Yangi foydalanuvchi havolangiz orqali kirib, profilini to‘ldirsa, sizga <b>+${r.rewardPerInvite} ⭐</b> beriladi.</p>
      ${r.link?`<div class="sharelink" style="overflow-wrap:anywhere;padding:12px;background:var(--soft,#f3f5f8);border-radius:12px;margin:12px 0">${esc(r.link)}</div><div class="row"><button class="btn" onclick="copyReferral('${esc(r.link)}')">🔗 Havolani nusxalash</button><button class="btn green" onclick="shareReferral('${esc(shareUrl)}')">📤 Ulashish</button></div>`:'<p class="note">Bot username sozlanmagan. Railway Variables ichida BOT_USERNAME ni kiriting.</p>'}</div>
      <div class="grid"><div class="panel"><div class="em">👥</div><h2>${r.joined}</h2><p>Taklifingiz orqali qo‘shilganlar</p></div><div class="panel"><div class="em">⭐</div><h2>${r.bonusStars}</h2><p>Jami bonus yulduzlar</p></div></div>
      <div class="panel"><h3>Qanday bonus olasiz?</h3><p>1. Havolani ulashing.</p><p>2. Do‘stingiz havola orqali botga kirsin.</p><p>3. Profilini to‘ldirsin.</p><p>4. Sizga ${r.rewardPerInvite} ⭐ avtomatik qo‘shiladi.</p><small>Har bir yangi foydalanuvchi uchun bonus faqat bir marta beriladi.</small></div>`;
  }catch(e){ $('#view').innerHTML='<h1>📢 Reklama</h1><div class="panel">Ma’lumotlarni yuklab bo‘lmadi. Telegram ichidan qayta urinib ko‘ring.</div>'; }
}
function copyReferral(link){ if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(link).then(()=>toast('Havola nusxalandi!')).catch(()=>toast('Havolani belgilang va nusxalang.')); else toast('Havolani belgilang va nusxalang.'); }
function shareReferral(url){ if(window.Telegram&&Telegram.WebApp&&Telegram.WebApp.openTelegramLink) Telegram.WebApp.openTelegramLink(url); else window.open(url,'_blank'); }

/* ---------- Ota-ona paneli ---------- */
function parent(){
  const keys=Object.keys(ACTS).filter(k=>QZ[k]||['syll','memory','clap','record','anagram'].includes(k));
  const rows=keys.map(k=>{ const s=stats[k]||{r:0,t:0}, p=s.t?Math.round(s.r/s.t*100):0;
    return `<tr><td>${ACTS[k][0]} ${ACTS[k][1]}</td><td>${s.r} / ${s.t}</td><td><div class="pbar"><i style="width:${p}%"></i></div></td><td>${s.t?p+'%':'—'}</td></tr>`; }).join('');
  const weak=keys.filter(k=>stats[k]&&stats[k].t>=5).sort((a,b)=>stats[a].r/stats[a].t-stats[b].r/stats[b].t)[0];
  const adv=weak?`Eng ko‘p xato: <b>${ACTS[weak][1]}</b>. Shu mashqni ko‘proq takrorlang.`:'Tavsiya berish uchun hali yetarli ma’lumot yo‘q. Bolaga mashqlarni o‘ynatib ko‘ring.';
  const g=dStars(), vs=voices();
  const who = P ? esc(P.av)+' '+esc(P.name)+' '+esc(P.surname||'')+(P.age?' · '+P.age+' yosh':'') : '';
  $('#view').innerHTML=`<h1>👨‍👩‍👧 Ota-ona va o‘qituvchi paneli</h1>
  <div class="panel"><b>${who}</b><br>🔥 ${store.get('streak',1)} kun ketma-ket · ⭐ ${stars} · 🏆 ${level()}-daraja · ⏱ ${Math.round(store.get('totalSec',0)/60)} daqiqa o‘ynadi<br>
  🎯 Bugun: <b>${Math.min(g.n,goalN())} / ${goalN()} ⭐</b> ${g.n>=goalN()?'✅':''}
  <div class="row"><button class="btn small" onclick="editProfile()">Profilni o‘zgartirish</button></div>
  <small>📨 Har bir bajarilgan mashq natijasi Telegramdagi botga avtomatik yuboriladi. Bugungi hisobot: botda /natija</small></div>
  <div class="panel"><h2>📊 Natijalar (birinchi urinishda to‘g‘ri)</h2><table>${rows}</table><p>💡 ${adv}</p></div>
  <div class="panel"><h2>⚙️ Sozlamalar</h2>
   <p><label><input type="checkbox" ${S.sound?'checked':''} onchange="S.sound=this.checked;saveS();$('#sndBtn').textContent=S.sound?'🔊':'🔇'"> Ovoz va tovush effektlari</label></p>
   <p>Ovoz (nutq): <select id="vsel" onchange="S.voice=this.value;saveS();pickVoice()"><option value="">Avtomatik</option>${vs.map(x=>`<option value="${esc(x.name)}" ${S.voice===x.name?'selected':''}>${esc(x.name)} (${esc(x.lang)})</option>`).join('')}</select>
    <button class="btn small" onclick="speak('Salom! Men Nutq-Bot. Olma, uzum, non.')">🔊 Sinash</button></p>
   ${vs.length?'':'<p class="note">⚠️ Bu qurilmada nutq ovozi (TTS) topilmadi. Telefon sozlamalaridan «Matndan nutq» ovozini yoqing.</p>'}
   <p>Javob variantlari: <select onchange="S.opts=this.value==='auto'?'auto':+this.value;saveS()"><option value="auto" ${S.opts==='auto'?'selected':''}>Yoshga qarab (tavsiya)</option>${[2,3,4].map(n=>`<option value="${n}" ${S.opts===n?'selected':''}>${n} ta</option>`).join('')}</select></p>
   <p>Har mashqda savollar soni: <select onchange="S.total=this.value==='auto'?'auto':+this.value;saveS()"><option value="auto" ${S.total==='auto'?'selected':''}>Yoshga qarab (tavsiya)</option>${[5,8,10,12].map(n=>`<option value="${n}" ${S.total===n?'selected':''}>${n}</option>`).join('')}</select></p>
   <button class="btn small" onclick="resetAll()" style="background:#e53935;color:#fff">Natijalarni tozalash</button></div>`;
}
function resetAll(){ if(!confirm('Barcha yulduz va natijalar o‘chadi. Davom etasizmi?')) return;
  stars=0; stats={}; dst={date:today(),n:0,goal:false}; store.set('stars',0); store.set('stats',{}); store.set('daily',{}); store.set('dstars',dst); $('#stars').textContent='⭐ 0'; updateGoalBadge(); go('parent'); }

/* ---------- Profil: ism, familiya, yosh ---------- */
let chosenAv=AVATARS[0];
function showProfile(){
  $('#pname').value=P?P.name:''; $('#psurname').value=(P&&P.surname)||''; $('#page').value=(P&&P.age)||''; $('#perr').textContent='';
  chosenAv=P?P.av:AVATARS[0];
  $('#avs').innerHTML=AVATARS.map(a=>`<span class="tag ${a===chosenAv?'on':''}">${a}</span>`).join('');
  document.querySelectorAll('#avs .tag').forEach(t=>t.onclick=()=>{ chosenAv=t.textContent; document.querySelectorAll('#avs .tag').forEach(x=>x.classList.toggle('on',x===t)); });
  $('#profile').classList.remove('hidden');
}
function editProfile(){ showProfile(); }
const cleanName = x => (x||'').normalize('NFC').replace(/[^\p{L}\p{M}\s'‘’ʻʼ`-]/gu,'').replace(/\s+/g,' ').trim().slice(0,30);
async function syncProfile(){
  if(!INIT||TOK||!P||!P.age) return;
  try{ await api('profile','POST',{name:P.name,surname:P.surname,age:P.age,av:P.av}); store.set('profile_sync',true); }
  catch(e){ store.set('profile_sync',false); }
}
function saveProfile(){
  const name=cleanName($('#pname').value), surname=cleanName($('#psurname').value), age=parseInt($('#page').value,10);
  if(!name) return $('#perr').textContent='Ismingizni yozing.';
  if(!surname) return $('#perr').textContent='Familiyangizni yozing.';
  if(!(age>=3&&age<=12)) return $('#perr').textContent='Yoshingizni tanlang (3–12).';
  P={name,surname,age,av:chosenAv}; store.set('profile',P); store.set('profile_sync',false);
  $('#who').textContent=P.av+' '+P.name; $('#profile').classList.add('hidden'); applyAge(); syncProfile().then(async()=>{ try{ const pr=await api('progress'); const serverStars=(pr.totalStars||0)+(pr.bonusStars||0); if(serverStars>stars){ stars=serverStars; store.set('stars',stars); $('#stars').textContent='⭐ '+stars; } }catch(e){} }); go('home');
}

/* ---------- Tekin vaqt va Premium (holat SERVERDA saqlanadi) ---------- */
const TG = window.Telegram && window.Telegram.WebApp;
const INIT = (TG && TG.initData) || '';
let CFG = { botUsername:'', guestsAllowed:false, freeSeconds:300, price:0, days:30, dailyGoal:50 };
let ME = { premium:false, premiumUntil:0, used:0, freeSeconds:300 };
let started = false, lastBeat = 0;
let ROLE = null;      // 'teacher' | 'child' (faqat interfeys; ruxsatni SERVER tekshiradi)
let TOK = false;      // server tasdiqlagan o'qituvchi
let TM = null;        // metodika (faqat tasdiqlangan o'qituvchiga keladi)
let ADMIN = false;    // faqat interfeys; /api/admin/* ni SERVER tekshiradi

async function api(path, method='GET', body){
  const h = INIT ? { Authorization:'tma '+INIT } : {};
  if(body!==undefined) h['Content-Type']='application/json';
  const r = await fetch('/api/'+path, { method, headers:h, body: body!==undefined ? JSON.stringify(body) : undefined });
  if(!r.ok) throw new Error('api '+r.status);
  return r.json();
}
const isPremium = () => ME.premium && ME.premiumUntil > Date.now();
const leftSec = () => ME.freeSeconds - ME.used;
const locked = () => !TOK && !isPremium() && leftSec() <= 0;
const fmt = s => { s=Math.max(0,s); return Math.floor(s/60)+':'+String(s%60).padStart(2,'0'); };

function applyState(st){
  ME = Object.assign({}, ME, st);
  refreshBadge();
  if(locked()) openPay(true);
}
function refreshBadge(){
  if(TOK) return;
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
  if(!INIT || TOK || document.hidden) return;
  try{ applyState(await api('heartbeat','POST')); }catch(e){}
}
function tick(){
  if(TOK) return;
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

/* ---------- O'qituvchi paneli (kontent serverdan, faqat ruxsat bilan) ---------- */
async function teacherPanel(){
  const v=$('#view');
  v.innerHTML='<h1>📚 Defektolog metodikasi</h1><p>Yuklanmoqda…</p>';
  try{ if(!TM) TM=await api('teacher/methods'); }
  catch(e){ TM=null; v.innerHTML='<h1>📚 Metodika</h1><p>Yuklab bo‘lmadi. Ruxsatingiz bekor qilingan bo‘lishi yoki server bilan aloqa yo‘qligi mumkin.</p><button class="btn" onclick="enterTeacher()">Qayta urinish</button>'; return; }
  v.innerHTML=`<h1>📚 Defektolog metodikasi</h1>
  <p>${esc(TM.specialty)} uchun metodik materiallar: diagnostika, korreksiya bosqichlari, mashqlar, hujjatlar.</p>
  <input id="tq" placeholder="🔎 Qidirish (masalan: dizartriya, tovush, reja)">
  <div id="tlist"></div>
  <p class="note">Materiallar metodik yo‘riqnoma bo‘lib, tibbiy tashxis o‘rnini bosmaydi. Bolaning individual holatiga qarab moslang va kerak bo‘lsa shifokorga yo‘naltiring.</p>`;
  const draw=()=>{
    const q=$('#tq').value.trim().toLowerCase();
    const secs=TM.sections.filter(s=>!q||(s.title+' '+s.summary+' '+s.blocks.map(b=>b.h+' '+b.items.join(' ')).join(' ')).toLowerCase().includes(q));
    $('#tlist').innerHTML=secs.length?secs.map(s=>`<details class="tm" ${q?'open':''}><summary><span>${s.icon}</span><b>${esc(s.title)}</b><small>${esc(s.summary)}</small></summary>${
      s.blocks.map(b=>`<h3>${esc(b.h)}</h3><ul>${b.items.map(i=>`<li>${esc(i)}</li>`).join('')}</ul>`).join('')}</details>`).join(''):'<p>Hech narsa topilmadi.</p>';
  };
  $('#tq').oninput=draw; draw();
}

/* ---------- Admin paneli (server faqat ADMIN_TELEGRAM_ID ga beradi) ---------- */
async function adminPanel(){
  const v=$('#view'); v.innerHTML='<h1>🛡 Admin kuzatuvi</h1><p>Yuklanmoqda…</p>';
  const hm = t => { try{ return new Date(t).toLocaleTimeString('uz-UZ',{hour:'2-digit',minute:'2-digit'}); }catch(e){ return ''; } };
  async function load(){
    let d; try{ d=await api('admin/overview'); }catch(e){ v.innerHTML='<h1>🛡 Admin</h1><p>Yuklab bo‘lmadi (ruxsat yo‘q yoki server bilan aloqa yo‘q).</p>'; return; }
    v.innerHTML=`<h1>🛡 Admin kuzatuvi</h1>
    <div class="panel">👧👦 Bolalar: <b>${d.totals.children}</b> · 👩‍🏫 O‘qituvchilar: <b>${d.totals.teachers}</b> · 🏆 Bugun ${d.goal} ⭐ ga yetdi: <b>${d.totals.goals}</b><br>
     📡 Jonli xabarlar: <b>${d.liveOn?'yoqilgan':'o‘chirilgan'}</b> <small>(botda /live on | /live off)</small></div>
    <div class="panel"><h2>📅 Bugun kim nima qildi</h2>${d.today.length?`<table><tr><th>Bola</th><th>⭐</th><th>Mashq</th><th>To‘g‘ri</th><th>So‘nggi</th></tr>${d.today.map(r=>`<tr><td>${esc(r.name)}</td><td>${r.stars}/${d.goal}</td><td>${r.n}</td><td>${r.acc}%</td><td>${hm(r.last)}</td></tr>`).join('')}</table>`:'<p>Bugun hali mashq bajarilmadi.</p>'}</div>
    <div class="panel"><h2>🕘 So‘nggi mashqlar</h2>${d.recent.length?`<table>${d.recent.map(r=>`<tr><td>${hm(r.at)}</td><td>${esc(r.name)}</td><td>${esc(r.title)}</td><td>${r.correct}/${r.total}</td><td>⭐${r.stars}</td></tr>${r.detail?`<tr><td></td><td colspan="4"><small>🔎 ${esc(r.detail)}</small></td></tr>`:''}`).join('')}</table>`:'<p>Hali yozuv yo‘q.</p>'}</div>
    <p class="note">Sahifa har 15 soniyada yangilanadi. Batafsil: botda /report, /children, /child &lt;id&gt;.</p>`;
  }
  await load(); const iv=setInterval(load,15000); cleanupFn=()=>clearInterval(iv);
}

/* ---------- Rol tanlash: 1) O'qituvchi (ruxsat bilan), 2) Bola va ota-ona ---------- */
function chooseRole(r){
  store.set('role',r); $('#role').classList.add('hidden');
  if(r==='teacher') enterTeacher(); else enterChild();
}
function switchRole(){ store.set('role',null); location.reload(); }

function showDenied(status){
  const T={
    none:['O‘qituvchi bo‘limi yopiq','Bu bo‘limga faqat admin ruxsat bergan Defektolog va Maxsus pedagoglar kira oladi. Botga o‘tib, /teacher orqali ariza yuboring.'],
    pending:['Ariza ko‘rib chiqilmoqda ⏳','Arizangiz adminga yuborilgan. Ruxsat berilgach, botdan xabar keladi — keyin «Holatni tekshirish» tugmasini bosing.'],
    rejected:['Ariza tasdiqlanmadi','Ma’lumotlarni to‘liqroq yozib, botda /teacher orqali qayta ariza yuborishingiz mumkin.'],
    revoked:['Ruxsat bekor qilingan','Ruxsat bekor qilingan. Savollar bo‘lsa, admin bilan bog‘laning yoki botda /teacher orqali qayta ariza yuboring.'],
    error:['Server bilan aloqa yo‘q','Holatni tekshirib bo‘lmadi. Birozdan so‘ng qayta urinib ko‘ring.']
  }[status]||['O‘qituvchi bo‘limi yopiq',''];
  $('#tdTitle').textContent=T[0]; $('#tdText').textContent=T[1];
  $('#tdenied').classList.remove('hidden');
}

async function enterTeacher(){
  $('#tdenied').classList.add('hidden');
  let st;
  try{ st=await api('teacher/status'); }catch(e){ showDenied('error'); return; }
  if(st.status!=='approved'){ showDenied(st.status); return; }
  ROLE='teacher'; TOK=true; ADMIN=!!st.admin;
  $('#timer').classList.add('hidden'); $('#premBtn').classList.add('hidden'); $('#pay').classList.add('hidden');
  $('#who').textContent='👩‍🏫 '+st.specialty; $('#who').onclick=()=>go('tm');
  startApp('tm');
}

async function enterChild(){
  ROLE='child'; TOK=false; ADMIN=false;
  if(P) $('#who').textContent=P.av+' '+P.name;
  applyAge();
  if(INIT){
    try{ ME=Object.assign({},ME,await api('me')); }
    catch(e){ $('#timer').textContent='⚠️ Server'; }
    try{   // profil va kunlik yulduzlar serverdan (qurilmalar o'rtasida sinxron)
      const pr=await api('progress');
      if(pr.profile && !(P&&P.age&&P.surname)){ P=pr.profile; store.set('profile',P); $('#who').textContent=P.av+' '+P.name; applyAge(); }
      else if(!pr.profile && P&&P.age&&P.surname) syncProfile();
      const d=dStars(); if(pr.todayStars>d.n){ d.n=pr.todayStars; store.set('dstars',d); }
      const serverStars=(pr.totalStars||0)+(pr.bonusStars||0); if(serverStars>stars){ stars=serverStars; store.set('stars',stars); $('#stars').textContent='⭐ '+stars; }
    }catch(e){}
    flushPending();
  } else if(CFG.guestsAllowed){
    ME.used=store.get('guestUsed',0);
  }
  updateGoalBadge();
  startApp('home');
  if(!(P&&P.name&&P.surname&&P.age)) showProfile();
  if(locked()) openPay(true);
}

function startApp(page){
  if(!started){
    started=true;
    setInterval(tick,1000);
    document.addEventListener('visibilitychange',()=>{ if(!document.hidden) beat(); });
  }
  go(page); refreshBadge();
}

/* ---------- Ishga tushirish ---------- */
async function boot(){
  const t=today(), last=store.get('last',''); let streak=store.get('streak',0);
  if(last!==t){ streak = last===dstr(new Date(Date.now()-864e5)) ? streak+1 : 1; store.set('streak',streak); store.set('last',t); }
  $('#streak').textContent='🔥 '+(streak||1); $('#stars').textContent='⭐ '+stars; $('#sndBtn').textContent=S.sound?'🔊':'🔇'; updateGoalBadge(); applyAge();
  try{ CFG=await api('config'); ME.freeSeconds=CFG.freeSeconds; }catch(e){}
  if(!INIT && !CFG.guestsAllowed){ $('#gate').classList.remove('hidden'); return; }   // Telegramsiz kirish yopiq
  if(!INIT) return enterChild();                                                      // mehmon rejimi (faqat sinov)
  ROLE=store.get('role',null);
  if(ROLE==='teacher') return enterTeacher();
  if(ROLE==='child') return enterChild();
  $('#role').classList.remove('hidden');                                              // yo'nalishni tanlash
}
boot();
