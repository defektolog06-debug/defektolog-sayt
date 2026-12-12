/* i18n.js — til almashtirgich (uz / ru / en): matn + ovoz (TTS) */
(function(){
const L={uz:{f:'🇺🇿',tts:['uz','tr','ru'],bcp:'uz-UZ'},ru:{f:'🇷🇺',tts:['ru'],bcp:'ru-RU'}};
const ORDER=['uz','ru'];
// O'zbek imlosi/talaffuziga bog'liq mashqlar boshqa tilda yashiriladi (tarjima qilib bo'lmaydi)
const ONLY_UZ=['speech','record','letter','sndpos','clap','syll','anagram','missing','spell','trace','riddle'];
const RAW=`Bosh|Главная|Home
Mashqlar|Упражнения|Exercises
Stikerlar|Наклейки|Stickers
Reklama|Реклама|Promo
Ota-ona|Родители|Parents
Natijalar|Результаты|Results
Metodika|Методика|Methods
Ovoz|Звук|Sound
Ketma-ket kunlar|Дни подряд|Day streak
Rolni almashtirish|Сменить роль|Switch role
Salom|Привет|Hi
do'stim|друг|friend
Kunlik maqsad|Дневная цель|Daily goal
qoldi|осталось|left
mashq qilib yulduz yig'ing|занимайтесь и собирайте звёзды|practice and collect stars
Bugungi maqsad bajarildi|Цель на сегодня выполнена|Today's goal is done
daraja|уровень|level
Bugungi|Сегодня|Today's
topshiriq|задания|tasks
bajarsangiz|если выполните|if you finish
yosh|лет|yrs
ta|шт.|pcs
to'g'ri|верно|correct
Natija botga yuborildi|Результат отправлен боту|Result sent to the bot
Yana o'ynash|Играть ещё|Play again
Bosh sahifa|На главную|Home
Yana|Ещё|Again
Tinglash|Слушать|Listen
Eshiting|Слушайте|Listen
Yana urinib ko'ring|Попробуйте ещё раз|Try again
Barakalla|Молодец|Well done
Ajoyib|Отлично|Great
Zo'r|Здорово|Awesome
Juda yaxshi|Очень хорошо|Very good
Mukammal|Безупречно|Perfect
Aqlli bola|Умница|Clever kid
Ura|Ура|Hooray
Qoyil|Браво|Bravo
Juda zo'r|Супер|Super
Chakki|Ловко|Nice one
A'lo|Отлично|Excellent
Ustasan|Мастер|You're a pro
Yangi stiker|Новая наклейка|New sticker
Yangi daraja|Новый уровень|New level
ta ketma-ket|подряд|in a row
Tezkor javob|Быстрый ответ|Quick answer
Tanishamiz|Давайте знакомиться|Let's meet
Ism|Имя|First name
Familiya|Фамилия|Last name
Yoshingiz|Ваш возраст|Your age
O'zingizga rasm tanlang|Выберите картинку|Pick your picture
Boshlaymiz|Начнём|Let's start
Premium obuna|Премиум-подписка|Premium subscription
Holatni tekshirish|Проверить статус|Check status
Botga o'tish|Перейти в бот|Open the bot
Yopish|Закрыть|Close
Kim sifatida kirasiz|Кем вы входите|Who are you
O'qituvchi|Учитель|Teacher
Bola va ota-ona|Ребёнок и родители|Child and parents
Saytdagi hamma mashqlar ochiq|Все упражнения открыты|All exercises are open
Nutq-Botni Telegram orqali oching|Откройте Nutq-Bot через Telegram|Open Nutq-Bot via Telegram
bolalar uchun defektologiya mashqlari|дефектологические упражнения для детей|special-education exercises for kids
defektologiya va logopediya mashqlari|дефектологические и логопедические упражнения|special-education and speech-therapy exercises
Bu qurilmada nutq ovozi topilmadi. Telefon sozlamalaridan «Matndan nutq» (TTS) ovozini yoqing|На этом устройстве нет голоса речи. Включите «Синтез речи» (TTS) в настройках телефона|No speech voice found on this device. Turn on Text-to-speech (TTS) in your phone settings
Nafas mashqi|Дыхательное упражнение|Breathing exercise
Nafasni to'g'ri olish va chiqarish|Правильный вдох и выдох|Breathing in and out correctly
Eshitib top|Услышь и найди|Listen and find
So'zni eshitib rasmni toping|Услышьте слово и найдите картинку|Hear the word and find the picture
Kim qanday ovoz chiqaradi?|Кто как говорит?|Who makes which sound?
Hayvon ovozini eshitib toping|Угадайте животное по звуку|Guess the animal by its sound
So'zni o'qi|Прочти слово|Read the word
Rasmga mos so'zni toping|Найдите слово к картинке|Find the word that matches the picture
Ortiqchasini top|Найди лишнее|Find the odd one out
Mantiqiy fikrlash|Логическое мышление|Logical thinking
Qatorni davom ettir|Продолжи ряд|Continue the pattern
Qonuniyatni topib davom ettiring|Найдите закономерность и продолжите|Find the pattern and continue it
Qarama-qarshi so'z|Противоположности|Opposites
Katta – kichik, issiq – sovuq...|Большой – маленький, горячий – холодный...|Big – small, hot – cold...
Sanash|Счёт|Counting
Nechta ekanini sanang|Посчитайте, сколько их|Count how many
Qo'shish|Сложение|Addition
Rasmlarni qo'shib sanang|Сложите картинки и посчитайте|Add the pictures and count
Ranglar|Цвета|Colors
Ranglarning nomini o'rganing|Учим названия цветов|Learn the names of colors
Shakllar|Фигуры|Shapes
Doira, kvadrat, uchburchak...|Круг, квадрат, треугольник...|Circle, square, triangle...
Xotira o'yini|Игра на память|Memory game
Bir xil rasmlarni toping|Найдите одинаковые картинки|Find matching pictures
olma|яблоко|apple
uzum|виноград|grapes
non|хлеб|bread
sut|молоко|milk
baliq|рыба|fish
mushuk|кошка|cat
kitob|книга|book
qalam|карандаш|pencil
quyosh|солнце|sun
gul|цветок|flower
uy|дом|house
mashina|машина|car
banan|банан|banana
tarvuz|арбуз|watermelon
soat|часы|clock
tuxum|яйцо|egg
it|собака|dog
ot|лошадь|horse
sigir|корова|cow
qush|птица|bird
avtobus|автобус|bus
samolyot|самолёт|airplane
limon|лимон|lemon
nok|груша|pear
gilos|вишня|cherry
sabzi|морковь|carrot
pomidor|помидор|tomato
quyon|заяц|rabbit
tulki|лиса|fox
ayiq|медведь|bear
kapalak|бабочка|butterfly
sichqon|мышь|mouse
baqa|лягушка|frog
ari|пчела|bee
daraxt|дерево|tree
yulduz|звезда|star
qor|снег|snow
oy|луна|moon
velosiped|велосипед|bicycle
telefon|телефон|phone
soyabon|зонт|umbrella
qovun|дыня|melon
qo'y|овца|sheep
tovuq|курица|chicken
vov-vov|гав-гав|woof-woof
miyov|мяу|meow
mo'o|му-у|moo
ihaha|иго-го|neigh
chirq-chirq|чик-чирик|tweet-tweet
me-e|бе-е|baa
qurq-qurq|ква-ква|ribbit
qo'q-qo'q|ко-ко|cluck
qizil|красный|red
sariq|жёлтый|yellow
ko'k|синий|blue
yashil|зелёный|green
oq|белый|white
qora|чёрный|black
pushti|розовый|pink
binafsha|фиолетовый|purple
doira|круг|circle
kvadrat|квадрат|square
uchburchak|треугольник|triangle
yurak|сердце|heart
romb|ромб|diamond
katta|большой|big
kichik|маленький|small
issiq|горячий|hot
sovuq|холодный|cold
uzun|длинный|long
qisqa|короткий|short
tez|быстрый|fast
sekin|медленный|slow
kun|день|day
tun|ночь|night
ochiq|открытый|open
yopiq|закрытый|closed
baland|высокий|tall
past|низкий|low
yaxshi|хороший|good
yomon|плохой|bad
semiz|толстый|fat
oriq|худой|thin
toza|чистый|clean
iflos|грязный|dirty
yengil|лёгкий|light
og'ir|тяжёлый|heavy
quruq|сухой|dry
ho'l|мокрый|wet`;
const nz=s=>String(s).replace(/[‘’ʻʼ`´]/g,"'");
const D={}; RAW.split('\n').forEach(l=>{const p=l.split('|'); if(p.length===3) D[nz(p[0]).toLowerCase()]={ru:p[1],en:p[2]};});
const KEYS=Object.keys(D).filter(k=>k.length>=5).sort((a,b)=>b.length-a.length);
let lang='uz';
function look(c){ const e=D[nz(c).toLowerCase()]; if(!e) return null; let r=e[lang]; if(/^\p{Lu}/u.test(c)) r=r[0].toUpperCase()+r.slice(1); return r; }
function trCore(c){
  let r=look(c); if(r!=null) return r;
  let m=c.match(/^([^,]+), ([\s\S]+)$/); if(m){ const a=look(m[1]); if(a!=null) return a+', '+m[2]; }
  if(/ — | ↔ |: /.test(c)){ let ch=false; const o=c.split(/( — | ↔ |: )/).map(p=>{const t=look(p); if(t!=null){ch=true;return t;} return p;}); if(ch) return o.join(''); }
  if(c.length>80) return c;               // uzun (o'qituvchi) matnlarga tegmaymiz
  let s=nz(c), ch=false;
  KEYS.forEach(k=>{ const re=new RegExp("(?<![\\p{L}'])"+k.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+"(?![\\p{L}'])",'giu'); s=s.replace(re,x=>{ch=true; return look(x);}); });
  return ch?s:c;
}
function tr(s){ if(lang==='uz'||!s) return s; const m=String(s).match(/^([^\p{L}]*)([\s\S]*?)([^\p{L}]*)$/u); if(!m||!m[2]) return s; const r=trCore(m[2]); return r===m[2]?s:m[1]+r+m[3]; }
const rec=new WeakMap();
function doText(n){ const v=n.nodeValue, r=rec.get(n), src=(r&&v===r.out)?r.src:v, out=tr(src);
  if(out!==v) n.nodeValue=out; if(out!==src) rec.set(n,{src,out}); else rec.delete(n); }
function doAttr(el){ ['title','placeholder'].forEach(a=>{ if(!el.hasAttribute||!el.hasAttribute(a)) return;
  const k=el.__i||(el.__i={}), v=el.getAttribute(a), r=k[a], src=(r&&v===r.out)?r.src:v, out=tr(src);
  if(out!==v) el.setAttribute(a,out); k[a]=out!==src?{src,out}:null; }); }
function walk(root){
  const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT), a=[]; while(w.nextNode()) a.push(w.currentNode);
  a.forEach(n=>{ const p=n.parentNode&&n.parentNode.nodeName; if(p!=='SCRIPT'&&p!=='STYLE') doText(n); });
  if(root.querySelectorAll) root.querySelectorAll('[title],[placeholder]').forEach(doAttr); doAttr(root); }
new MutationObserver(ms=>ms.forEach(m=>{
  if(m.type==='characterData') doText(m.target);
  else if(m.type==='attributes') doAttr(m.target);
  else m.addedNodes.forEach(n=>{ if(n.nodeType===3) doText(n); else if(n.nodeType===1) walk(n); });
})).observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['title','placeholder']});
const ORIG_TITLE=document.title;
function btn(){ const b=document.getElementById('langBtn'); if(b) b.textContent=L[lang].f+' '+lang.toUpperCase(); }
function set(l,rerender){
  lang=L[l]?l:'uz';
  try{ localStorage.setItem('nb_lang',JSON.stringify(lang)); }catch(e){}
  document.documentElement.lang=lang; btn();
  try{ if(typeof S==='object'){ S.voice=''; saveS(); } if(typeof pickVoice==='function') pickVoice(); speechSynthesis.cancel(); }catch(e){}
  if(rerender && typeof goHome==='function') goHome();   // menyu va mashqlar ro'yxatini tilga moslab qayta chizadi
  walk(document.body); document.title=tr(ORIG_TITLE);
}
function initial(){
  try{ const v=JSON.parse(localStorage.getItem('nb_lang')); if(L[v]) return v; }catch(e){}
  try{ const c=((window.Telegram.WebApp.initDataUnsafe.user||{}).language_code||'').slice(0,2); if(c==='ru') return c; }catch(e){}
  return 'uz';
}
window.I18N={set,next:()=>set(ORDER[(ORDER.indexOf(lang)+1)%ORDER.length],true),tr,say:t=>tr(t),
  bcp:()=>L[lang].bcp,tts:()=>L[lang].tts,lang:()=>lang,hidden:k=>lang!=='uz'&&ONLY_UZ.includes(k)};
set(initial(),false);
})();
