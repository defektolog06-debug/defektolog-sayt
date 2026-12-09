/* Nutq-Bot: interfeysni o'zbekcha/ruscha almashtirish.
   Defektolog metodikasi ("kitob") ataylab tarjima qilinmaydi. */
(function () {
  'use strict';
  const KEY = 'nb_language';
  const dict = {
    'Nutq mashqlari':'Речевые упражнения','Kattalar bilan birga, ko‘zgu oldida bajaring. Har bir mashq 5–10 soniya.':'Выполняйте вместе со взрослыми перед зеркалом. Каждое упражнение — 5–10 секунд.',
    'Bosh sahifa':'Главная','Mashqlar':'Упражнения','Bosh':'Главная','Ota-ona':'Родители','Ota-ona va o‘qituvchi paneli':'Панель родителей и педагогов',
    'Tanishamiz!':'Давайте познакомимся!','Ism':'Имя','Familiya':'Фамилия','Yoshingiz':'Ваш возраст','O‘zingizga rasm tanlang:':'Выберите себе картинку:','Boshlaymiz!':'Начать!','Ovoz':'Звук',
    'Kim sifatida kirasiz?':'Кем вы входите?','O‘qituvchi':'Педагог','Defektolog / Maxsus pedagog · faqat bot ruxsati bilan':'Дефектолог / Специальный педагог · только с разрешения бота',
    'Bola va ota-ona':'Ребёнок и родитель','Saytdagi hamma mashqlar ochiq':'Все упражнения сайта доступны','Nutq-Botni Telegram orqali oching':'Откройте Nutq-Bot через Telegram',
    'Bu sayt Telegram Mini App sifatida ishlaydi. Botga kirib, «🚀 Saytni ochish» tugmasini bosing.':'Этот сайт работает как Telegram Mini App. Откройте бота и нажмите «🚀 Открыть сайт».',
    'Botga o‘tish':'Перейти в бот','Boshqa yo‘nalishni tanlash':'Выбрать другое направление','O‘qituvchi bo‘limi yopiq':'Раздел педагога закрыт',
    'Holatni tekshirish':'Проверить статус','Premium obuna':'Подписка Premium','Tekin vaqt tugadi':'Бесплатное время закончилось',
    'Davom etish uchun Premium oling.':'Чтобы продолжить, подключите Premium.','Barcha mashqlardan cheksiz foydalaning.':'Пользуйтесь всеми упражнениями без ограничений.',
    'Yopish':'Закрыть','Holatni tekshirish':'Проверить статус','Tekin vaqt':'Бесплатное время','kun':'дней',
    'Kunlik maqsad':'Дневная цель','Bugungi maqsad bajarildi! Barakalla!':'Сегодняшняя цель выполнена! Молодец!',
    'qoldi — mashq qilib yulduz yig‘ing!':'осталось — выполняйте упражнения и собирайте звёзды!','Bugungi':'Сегодняшние','topshiriq':'задания','bajarsangiz':'за выполнение','daraja':'уровень',
    'Salom':'Привет','Yana':'Ещё','Yana urinib ko‘ring':'Попробуйте ещё раз','Bajarildi':'Выполнено','Bosh sahifa':'Главная',
    'Barakalla!':'Молодец!','Ajoyib!':'Отлично!','Zo‘r!':'Здорово!','Juda yaxshi!':'Очень хорошо!','Mukammal!':'Прекрасно!',
    'Tinglash':'Прослушать','Gapiring':'Говорите','Tugatish':'Завершить','Eshitilmoqda… so‘zni ayting':'Слушаем… произнесите слово',
    'Tahlil qilinmoqda…':'Выполняется анализ…','Ovoz eshitilmadi. Telefonni og‘izga yaqinroq tuting va balandroq ayting.':'Голос не услышан. Поднесите телефон ближе ко рту и говорите громче.',
    'Ovoz juda past eshitildi — balandroq ayting.':'Голос слишком тихий — говорите громче.','So‘z juda qisqa aytildi — bo‘g‘inlarni cho‘zibroq ayting.':'Слово произнесено слишком коротко — произносите слоги чуть протяжнее.',
    'Bo‘g‘inlarni ajratib ayting.':'Произносите слоги раздельно.','Yurishlar':'Ходы','juft':'пары','topdingiz':'нашли',
    'Har 10 ⭐ uchun yangi stiker ochiladi. Ochilgan:':'За каждые 10 ⭐ открывается новый стикер. Открыто:',
    'Stikerlarim':'Мои стикеры','Reklama va takliflar':'Реклама и приглашения','Reklama':'Реклама',
    'Yuklanmoqda…':'Загрузка…','Ma’lumotlarni yuklab bo‘lmadi. Telegram ichidan qayta urinib ko‘ring.':'Не удалось загрузить данные. Попробуйте ещё раз из Telegram.',
    'Ovoz va tovush effektlari':'Звук и звуковые эффекты','Ovoz va tovush effektlari':'Звук и звуковые эффекты',
    'Ismingizni yozing.':'Введите имя.','Familiyangizni yozing.':'Введите фамилию.','Yoshingizni tanlang (3–12).':'Выберите возраст (3–12).',
    'Yuklab bo‘lmadi. Ruxsatingiz bekor qilingan bo‘lishi yoki server bilan aloqa yo‘qligi mumkin.':'Не удалось загрузить. Возможно, разрешение отозвано или нет связи с сервером.',
    'Qayta urinish':'Повторить','Qidirish':'Поиск','masalan':'например','O‘rtacha natija':'Средний результат','to‘g‘ri':'правильно',
    'Natijalar':'Результаты','Ota-ona va o‘qituvchi paneli':'Панель родителей и педагогов','Kunlik maqsad':'Дневная цель',
    'Tovush qayerda?':'Где находится звук?','Bo‘g‘inni chapak qil':'Хлопни по слогам','Qatorni davom ettir':'Продолжи ряд',
    'Shakllar':'Фигуры','Qo‘shish':'Сложение','Hayvon ovozi':'Голоса животных','Xotira o‘yini':'Игра на память',
    'Nafas mashqi':'Дыхательное упражнение','Harfni barmoq bilan chizing':'Нарисуйте букву пальцем','Ayt va tekshir':'Скажи и проверь',
    'Artikulyatsion gimnastika':'Артикуляционная гимнастика','Defektolog metodikasi':'Методика дефектолога',
    'O‘qituvchi sifatida ariza':'Заявка на роль педагога','Premium olish':'Подключить Premium','Premium holati':'Статус Premium',
    'Saytga kirish uchun pastdagi katta tugmani bosing.':'Чтобы открыть сайт, нажмите большую кнопку ниже.',
    'Yulduz':'Звезда','Tekin':'Бесплатно','Ovoz juda baland':'Голос слишком громкий'
  };
  const originals = new WeakMap();
  let lang = localStorage.getItem(KEY) || 'uz';
  function inBook(node) {
    const view = document.getElementById('view');
    return !!(view && view.contains(node) && document.querySelector('#nav button.on')?.textContent.includes('Metodika'));
  }
  function translateText(node) {
    if (!node || node.nodeType !== 3 || inBook(node.parentNode)) return;
    if (!originals.has(node)) originals.set(node, node.nodeValue);
    const original = originals.get(node);
    if (lang === 'uz') { if (node.nodeValue !== original) node.nodeValue = original; return; }
    let value = original;
    Object.keys(dict).sort((a,b)=>b.length-a.length).forEach(k => { value = value.split(k).join(dict[k]); });
    node.nodeValue = value;
  }
  function translateElement(el) {
    if (!el || el.nodeType !== 1) return;
    if (inBook(el)) return;
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const nodes=[]; while(walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(translateText);
    ['placeholder','title','aria-label'].forEach(attr => {
      if (!el.hasAttribute(attr)) return;
      if (!el.dataset['orig'+attr]) el.dataset['orig'+attr] = el.getAttribute(attr);
      const orig=el.dataset['orig'+attr];
      el.setAttribute(attr, lang==='ru' ? (dict[orig] || orig) : orig);
    });
  }
  function apply() {
    document.documentElement.lang = lang;
    document.querySelectorAll('body *').forEach(translateElement);
    const b=document.getElementById('langBtn');
    if (b) { b.textContent = lang==='uz' ? 'UZ / RU' : 'RU / UZ'; b.title=lang==='uz'?'Переключить на русский':'O‘zbekchaga o‘tish'; }
  }
  window.toggleLanguage = function () {
    lang = lang==='uz'?'ru':'uz';
    localStorage.setItem(KEY,lang);
    apply();
  };
  const observer = new MutationObserver(records => {
    records.forEach(r => {
      r.addedNodes.forEach(n => { if(n.nodeType===3) translateText(n); else if(n.nodeType===1) translateElement(n); });
      if (r.type==='characterData') translateText(r.target);
    });
  });
  observer.observe(document.body,{childList:true,subtree:true,characterData:true});
  if (document.readyState==='loading') document.addEventListener('DOMContentLoaded',apply); else apply();
})();
