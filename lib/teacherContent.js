'use strict';
/**
 * Defektolog / maxsus pedagog uchun metodik materiallar.
 * Bu kontent statik fayl EMAS: faqat /api/teacher/methods orqali,
 * admin tasdiqlagan o'qituvchilarga beriladi.
 * Eslatma: materiallar metodik yo'riqnoma; tibbiy tashxis o'rnini bosmaydi.
 */
const SECTIONS = [
  {
    id: 'diag', icon: '🔍', title: 'Nutqiy diagnostika',
    summary: 'Bolani tekshirish bosqichlari va nutq kartasi',
    blocks: [
      { h: 'Tekshiruv bosqichlari', items: [
        'Anamnez: ota-onadan homiladorlik va tug‘ruq kechishi, erta rivojlanish, birinchi so‘zlar va gaplar paydo bo‘lgan yosh, oiladagi til muhiti (ikki tillilik), kasalliklar haqida so‘rash.',
        'Mavjud xulosalarni o‘rganish: LOR/surdolog (eshitish), nevrolog, oftalmolog, psixiatr xulosalari.',
        'Artikulyatsion apparat: lab, til (hajmi, til osti pardasi — yuzogi), tanglay, tishlov, jag‘ harakatlari, mushak tonusi, simmetriya.',
        'Tovush talaffuzi: har bir tovush so‘z boshida, o‘rtasida va oxirida; alohida va nutq oqimida; buzilish turi (tushirish, almashtirish, buzib aytish).',
        'Fonematik eshitish: o‘xshash tovush va so‘zlarni farqlash, tovushni so‘zdan ajratish, takrorlash.',
        'So‘zning bo‘g‘in tuzilishi: 1–4 bo‘g‘inli so‘zlarni takrorlash, undosh to‘qnashuvli so‘zlar.',
        'Lug‘at: passiv va faol lug‘at, umumlashtiruvchi so‘zlar, antonim/sinonimlar, belgi va harakat nomlari.',
        'Grammatik qurilish: ko‘plik, egalik, kelishiklar, fe‘l zamonlari, ko‘makchilar, gap tuzish.',
        'Bog‘lanishli nutq: rasm bo‘yicha gap, ketma-ket rasmlar bo‘yicha hikoya, qayta hikoyalash.',
        'Maktab yoshida: o‘qish texnikasi, tushunish, yozma ishlardagi xatolar tahlili.'
      ]},
      { h: 'Nutq kartasi (minimal tarkib)', items: [
        'Bola ismi, tug‘ilgan sana, tekshiruv sanasi, oila haqida qisqa ma‘lumot.',
        'Anamnez va boshqa mutaxassis xulosalari.',
        'Artikulyatsion apparat holati.',
        'Tovush talaffuzi jadvali (tovushlar bo‘yicha: bor / buzilgan / almashtirilgan).',
        'Fonematik eshitish, lug‘at, grammatika, bog‘lanishli nutq natijalari.',
        'Nutqiy xulosa (defektologik baho), korreksiya yo‘nalishlari, davomiyligi.'
      ]},
      { h: 'Muhim', items: [
        'Defektolog tibbiy tashxis qo‘ymaydi: shubha bo‘lsa, bolani tegishli shifokorga yo‘naltiring.',
        'Tekshiruvni o‘yin shaklida, bola charchamaydigan hajmda (15–25 daqiqa) o‘tkazing; kerak bo‘lsa, 2 seansga bo‘ling.',
        'Natijani «tuzatish» emas, kuzatish sifatida yozing — keyingi dinamika bilan solishtirish uchun.'
      ]}
    ]
  },
  {
    id: 'norms', icon: '📈', title: 'Nutq rivojlanishi me‘yorlari',
    summary: 'Yosh bo‘yicha taxminiy ko‘rsatkichlar',
    blocks: [
      { h: 'Taxminiy me‘yorlar (individual farqlar bor)', items: [
        '1 yosh: birinchi ma‘noli so‘zlar (3–10 ta), ko‘rsatish, oddiy iltimoslarni tushunish.',
        '2 yosh: lug‘at taxminan 50 va undan ko‘p so‘z, 2 so‘zli birikmalar, oddiy savollarga javob.',
        '3 yosh: 3–4 so‘zli gaplar, «nima?», «qayerda?» savollari, lug‘at bir necha yuz so‘zdan ming so‘zgacha; yaqinlar tushunadigan nutq.',
        '4 yosh: kengaygan gaplar, qisqa hikoya, boshqalar uchun tushunarli nutq; qiyin tovushlar hali almashtirilishi mumkin.',
        '5 yosh: deyarli barcha tovushlar to‘g‘ri; l, r kabi qiyin tovushlarda kamchilik bo‘lishi mumkin; rasm bo‘yicha hikoya.',
        '6–7 yosh: barcha tovushlar to‘g‘ri, bog‘lanishli hikoya, tovush tahlili, maktabga tayyorlik.'
      ]},
      { h: 'Tovushlar paydo bo‘lish tartibi (umumiy)', items: [
        'Avval unlilar va sodda undoshlar (m, p, b, t, d, n, k, g).',
        'Keyin hushtak tovushlari (s, z), so‘ng shovullovchi (sh, j, ch).',
        'Eng oxirida l va r.'
      ]},
      { h: 'Eslatma', items: [
        'Bu ko‘rsatkichlar yo‘nalish beradi, qat‘iy chegara emas. Ikki tilli oilalarda nutq biroz kechroq shakllanishi mumkin, lekin buni «me‘yor» deb kutib o‘tirmang — baholash kerak.'
      ]}
    ]
  },
  {
    id: 'types', icon: '🧩', title: 'Nutq buzilishlari turlari',
    summary: 'Dislaliya, dizartriya, rinolaliya, alaliya, duduqlanish, NUR',
    blocks: [
      { h: 'Dislaliya', items: [
        'Eshitish va asab tizimi buzilmagan holda tovush talaffuzining buzilishi.',
        'Funksional (artikulyatsion apparat sog‘lom) va mexanik (tish/tishlov, til yuzogi, tanglay nuqsoni) turlari bor.',
        'Korreksiya: artikulyatsiya tayyorlash → tovush qo‘yish → avtomatlashtirish → differensiatsiya. Mexanik turda ortodont/xirurg bilan hamkorlik.'
      ]},
      { h: 'Dizartriya', items: [
        'Markaziy asab tizimi zararlanishi sababli artikulyatsion mushaklar harakati va tonusi buzilishi: nutq xira, «yutilgan», tezligi va ovozi o‘zgargan bo‘lishi mumkin.',
        'Korreksiya: nevrolog bilan birgalikda; artikulyatsion massaj va gimnastika, nafas va ovoz ustida ishlash, mayda motorika, so‘ng tovush ustida ishlash.',
        'Mashg‘ulot muntazam va uzoq muddatli bo‘ladi.'
      ]},
      { h: 'Rinolaliya', items: [
        'Tovush hosil bo‘lishida burun bo‘shlig‘i rezonansining buzilishi (ochiq/yopiq), ko‘pincha tanglay yoki lab yoriqlari bilan bog‘liq.',
        'Operatsiyadan keyin logopedik ish: nafas, tanglay mushaklari, tovushlarni to‘g‘ri yo‘naltirish. Jarroh va ortodont bilan hamkorlik zarur.'
      ]},
      { h: 'Alaliya', items: [
        'Bosh miyaning nutq zonalari zararlanishi tufayli nutqning rivojlanmasligi (motor yoki sensor turlari).',
        'Korreksiya kompleks: nevrolog/psixiatr nazorati, nutqni tushunishni rivojlantirish, lug‘at va grammatika, fonematik eshitish, mayda motorika, uzoq muddatli individual ish.'
      ]},
      { h: 'Duduqlanish', items: [
        'Nutqning tempo-ritmik tashkil etilishi buzilishi: takrorlash, cho‘zish, to‘xtab qolish (talaffuz tutqanoqlari).',
        'Asosiy yo‘nalish: nutq rejimi, xotirjam muhit, nafas, sekin va ritmik nutq, psixologik qo‘llab-quvvatlash.',
        'Nevrolog/psixolog bilan hamkorlikda ishlanadi.'
      ]},
      { h: 'Nutqning umumiy rivojlanmaganligi (NUR)', items: [
        'Eshitish va aql me‘yorida bo‘lsa-da, nutqning barcha tomonlari (tovush, lug‘at, grammatika, bog‘lanishli nutq) shakllanmagan.',
        'Odatda I–IV darajalarga bo‘linadi: I daraja — deyarli nutq yo‘q (imo-ishora, tovush kompleksi); IV darajada — faqat qoldiq kamchiliklar.',
        'Korreksiya nutqning barcha tomonlari bo‘yicha bosqichma-bosqich olib boriladi.'
      ]}
    ]
  },
  {
    id: 'stages', icon: '🛠', title: 'Tovush ustida ishlash bosqichlari',
    summary: 'Tayyorlov → qo‘yish → avtomatlashtirish → differensiatsiya',
    blocks: [
      { h: '1. Tayyorlov bosqichi', items: [
        'Artikulyatsion gimnastika, nafas va ovoz mashqlari.',
        'Fonematik eshitishni rivojlantirish.',
        'Mayda motorika (barmoq gimnastikasi, mozaika, shtrixovka).',
        'Bolada nutqqa qiziqish va motivatsiya hosil qilish.'
      ]},
      { h: '2. Tovushni qo‘yish', items: [
        'Usullar: taqlid asosida, mexanik yordam (shpatel, zond) bilan, aralash.',
        'Odatiy ketma-ketlik: hushtak (s, z) → shovullovchi (sh, j, ch) → l → r. Har bir bolada ketma-ketlik individual belgilanadi.',
        'Bir vaqtning o‘zida 1–2 tovush ustida ishlang; hali mustahkamlanmagan tovushga yangisini qo‘shmang.'
      ]},
      { h: '3. Avtomatlashtirish', items: [
        'Tovush → bo‘g‘in → so‘z (boshida, o‘rtasida, oxirida) → ibora → gap → tez aytish/she‘r → qisqa matn → bog‘lanishli nutq.',
        'Har bosqichda to‘g‘ri aytish barqaror bo‘lgandan keyin keyingisiga o‘ting.',
        'Qiyin tovush undosh to‘qnashuvlarida (masalan, so‘z o‘rtasida) alohida ishlanadi.'
      ]},
      { h: '4. Differensiatsiya', items: [
        'O‘xshash tovushlarni eshitib va aytib farqlash (masalan, s–sh, z–j, l–r).',
        'Bo‘g‘in, so‘z va gaplarda juftlab mashq qilish.'
      ]},
      { h: '5. Kundalik nutqda mustahkamlash', items: [
        'Ota-ona va tarbiyachilar bilan hamkorlik: uyda qisqa va muntazam takrorlash.',
        'Nazorat: bola tovushni o‘z-o‘zidan to‘g‘ri aytayotganini erkin nutqda tekshirish.'
      ]},
      { h: 'Mashg‘ulot rejimi (umumiy tavsiya)', items: [
        'Maktabgacha yoshda individual mashg‘ulot taxminan 15–20 daqiqa, haftasiga 2–3 marta yoki muntazam; uyda kuniga 5–10 daqiqa.',
        'Bola charchaganda mashg‘ulotni to‘xtatib, faoliyat turini almashtiring.'
      ]}
    ]
  },
  {
    id: 'artic', icon: '🗣', title: 'Artikulyatsion gimnastika',
    summary: 'Qoidalar, mashqlar, sifatni baholash',
    blocks: [
      { h: 'Bajarish qoidalari', items: [
        'Ko‘zgu oldida, bola yuzini ko‘rib turganida bajariladi.',
        'Kuniga 5–10 daqiqa, 2–3 mashq tanlanadi; yangi mashq o‘zlashtirilgach qo‘shiladi.',
        'Statik mashqda holat 5–10 soniya ushlab turiladi; dinamik mashqda harakat 5–10 marta takrorlanadi.',
        'Sifat mezonlari: aniqlik, simmetriya, silliqlik, tezlik, ushlab turish, harakatlar almashinuvi.'
      ]},
      { h: 'Lab uchun', items: [
        '«Tabassum» — lablar cho‘ziladi, tishlar ko‘rinadi.',
        '«Xartum» — lablar oldinga naycha qilib cho‘ziladi.',
        '«Tabassum — Xartum» — navbat bilan almashtirish.',
        '«Baliq» — lablarni titratish, chapillatish.'
      ]},
      { h: 'Til uchun', items: [
        '«Kurakcha» — keng, tinch til pastki labda yotadi.',
        '«Ignacha» — til uchi tor, oldinga cho‘ziladi.',
        '«Finjon» — keng til yuqoriga ko‘tarilib, lab-tishlarga tegmasdan finjon shaklini oladi.',
        '«Soat mayatnigi» — til o‘ng–chap lab burchaklariga tegadi.',
        '«Otcha» — til tanglayga chertib uriladi.',
        '«Qo‘ziqorin» — til yuqori tanglayga so‘rib yopishtiriladi.',
        '«Mazali murabbo» — til uchi bilan yuqori labni yalash.',
        '«Do‘mbirachi» — til uchi bilan yuqori tishlarning orqasiga «d-d-d» deb urish.'
      ]},
      { h: 'Jag‘ va yonoq uchun', items: [
        '«Sharcha» — yonoqlarni shishirish.',
        '«Chaynash» — og‘izni yopiq holda chaynash harakatlari.',
        'Jag‘ni sekin ochib-yopish, o‘ng–chapga siljitish.'
      ]},
      { h: 'Muhim', items: [
        'Qiyin yoki og‘riqli mashqni majburlamang. Mushak tonusi buzilgan (dizartriya) bolalarda mashqlarni nevrolog tavsiyasi bilan tanlang.',
        'Gimnastikani o‘yin va tasvirli hikoya shaklida bering.'
      ]}
    ]
  },
  {
    id: 'phon', icon: '👂', title: 'Fonematik eshitishni rivojlantirish',
    summary: 'Nutqsiz tovushlardan tovush tahliligacha',
    blocks: [
      { h: 'Bosqichlar', items: [
        'Nutqsiz tovushlarni farqlash: shovqin o‘yinchoqlari, musiqa asboblari, «nima tovush chiqardi?».',
        'Tovushning balandligi, kuchi va tembrini farqlash (baland–past, baland ovoz–past ovoz).',
        'Nutq tovushlari: o‘xshash bo‘g‘inlarni farqlash (sa–sha–sa), takrorlash.',
        'O‘xshash tovushli so‘zlarni farqlash (masalan: tog‘ – dog‘).',
        'So‘zdan berilgan tovushni ajratish (boshida, oxirida, o‘rtasida).',
        'So‘zning tovush tarkibini tahlil qilish: tovushlar soni va tartibi, tovush sxemalari.'
      ]},
      { h: 'O‘yin namunalari', items: [
        '«Qarsak chal» — berilgan tovushni eshitsa, qarsak chaladi.',
        '«To‘g‘ri aytdimmi?» — o‘qituvchi ataylab xato aytadi, bola topadi.',
        '«Tovushli uycha» — so‘z kartochkalarini tovushiga qarab guruhlash.'
      ]}
    ]
  },
  {
    id: 'vocab', icon: '📚', title: 'Lug‘at va grammatik qurilish',
    summary: 'Lug‘atni boyitish, gap tuzish, grammatika',
    blocks: [
      { h: 'Lug‘at ustida ishlash', items: [
        'Mavzular bo‘yicha: oila, uy, kiyim, oziq-ovqat, hayvonlar, transport, kasblar, fasllar.',
        'Passivdan faol lug‘atga o‘tish: ko‘rsat → ayt → gapda ishlat.',
        'Predmet nomi, belgi (rang, o‘lcham, ta‘m) va harakat so‘zlarini birga o‘rgatish.',
        'Umumlashtiruvchi so‘zlar: «meva», «hayvon», «idish»; antonim va sinonimlar.'
      ]},
      { h: 'Grammatik qurilish', items: [
        'Ko‘plik shakli (-lar), egalik qo‘shimchalari (-im, -ing, -i), kelishik qo‘shimchalari.',
        'Fe‘l zamonlari: o‘tgan, hozirgi, kelasi; buyruq va so‘roq shakllari.',
        'Ko‘makchilar (bilan, uchun, haqida) va bog‘lovchilar.',
        'Gap tuzish: 2 so‘zli → 3–4 so‘zli → kengaytirilgan va murakkab gap.'
      ]},
      { h: 'Usullar', items: [
        'Rasm va tayanch so‘zlar bo‘yicha gap tuzish.',
        'Mnemotexnika: mnemojadval va mnemoiz yordamida so‘z va gaplarni eslab qolish.',
        '«Bitta – ko‘p», «Nima ortiqcha?», «Nima o‘zgardi?» kabi o‘yinlar.'
      ]}
    ]
  },
  {
    id: 'connected', icon: '💬', title: 'Bog‘lanishli nutq',
    summary: 'Dialogdan monologgacha',
    blocks: [
      { h: 'Ish ketma-ketligi', items: [
        'Dialog: savol-javob, oddiy suhbat, rolli o‘yinlar.',
        'Rasm bo‘yicha gap va qisqa tavsif.',
        'Ketma-ket rasmlar bo‘yicha hikoya (3–4 rasmdan boshlab).',
        'Qayta hikoyalash: qisqa ertak yoki hikoyani tayanch rasmlar/mnemojadval bilan.',
        'Tavsiflovchi hikoya (predmet, hayvon, o‘yinchoq tavsifi).',
        'Ijodiy hikoya: o‘zi o‘ylab topgan voqea.'
      ]},
      { h: 'Baholash mezonlari', items: [
        'Voqealar ketma-ketligi, to‘liq gaplar, mantiqiy bog‘lanish, bolaning mustaqilligi (savolsiz aytadimi), lug‘at boyligi.'
      ]}
    ]
  },
  {
    id: 'written', icon: '✍️', title: 'O‘qish va yozish buzilishlari',
    summary: 'Disleksiya, disgrafiya: belgilar va korreksiya',
    blocks: [
      { h: 'Belgilar', items: [
        'Harflarni aralashtirish, tushirish, so‘z ichida o‘rin almashtirish.',
        'O‘xshash harflarni adashtirish (optik), «ko‘zgu» yozuv.',
        'So‘zni bo‘g‘inma-bo‘g‘in o‘qish, tez-tez taxmin qilish, o‘qiganini tushunmaslik.',
        'Maktabdagi imlo xatolari ichida qoidaga bog‘liq bo‘lmagan, tovush tahliliga oid xatolar ko‘p bo‘lishi.'
      ]},
      { h: 'Korreksiya yo‘nalishlari', items: [
        'Fonematik eshitish va tovush-harf tahlilini mustahkamlash.',
        'Optik-fazoviy tasavvurlar: harf elementlari, o‘xshash harflarni farqlash.',
        'Bo‘g‘inlab va so‘zlab o‘qishga bosqichma-bosqich o‘tish; o‘qish texnikasi va tushunish ustida ishlash.',
        'Lug‘at va grammatik qurilishni mustahkamlash.',
        'Xatolarni turlarga ajratib, har bir tur ustida alohida ishlash.'
      ]}
    ]
  },
  {
    id: 'stutter', icon: '🌀', title: 'Duduqlanayotgan bola bilan ishlash',
    summary: 'Nutq rejimi va ota-onalar uchun qoidalar',
    blocks: [
      { h: 'Ish tamoyillari', items: [
        'Xotirjam, shoshilmaydigan muhit; bolaga «sekin gapir», «to‘xta, qayta ayt» deb tuzatmaslik.',
        'Nutq rejimi: yagona sekin tempo, qisqa va oddiy gaplar bilan o‘zingiz namuna bo‘ling.',
        'Nafas mashqlari, ritmik mashqlar, she‘r va qo‘shiq bilan ishlash.',
        'Qisqa to‘g‘ri iboralardan boshlab, bosqichma-bosqich bog‘lanishli nutqqa o‘tish.',
        'Bolani nutq uchun jazolamang va boshqalar oldida gapirishga majburlamang.'
      ]},
      { h: 'Hamkorlik', items: [
        'Nevrolog va bolalar psixologi bilan birga ishlash tavsiya etiladi.',
        'Ota-onaga: kunlik tartib, uyquning yetarliligi, ortiqcha yuklamadan saqlanish haqida maslahat bering.'
      ]}
    ]
  },
  {
    id: 'cognitive', icon: '🧠', title: 'Mayda motorika va kognitiv jarayonlar',
    summary: 'Diqqat, xotira, tafakkur, qo‘l motorikasi',
    blocks: [
      { h: 'Mayda motorika', items: [
        'Barmoq gimnastikasi, sanoq she‘rlari, plastilin, mozaika, tugma-ip, shtrixovka, qaychi bilan ishlash.',
        'Qo‘l motorikasi va nutq markazlari bir-biriga yaqin joylashgan: nutq rivojiga bevosita yordam beradi.'
      ]},
      { h: 'Diqqat va xotira', items: [
        '«Nima o‘zgardi?», «Nima yo‘q bo‘ldi?», xotira o‘yinlari (juft rasmlar).',
        'Eshitib esda saqlash: 2–3 so‘zdan boshlab uzaytirish.'
      ]},
      { h: 'Tafakkur', items: [
        'Tasniflash (ortiqchasini top), ketma-ketlik, o‘xshashlik va farq, sabab-oqibat rasmlari.',
        'Sanash va miqdor tushunchalari, rang va shakl, fazoviy tushunchalar (yuqori–past, o‘ng–chap).'
      ]}
    ]
  },
  {
    id: 'plan', icon: '📝', title: 'Individual korreksion reja va hujjatlar',
    summary: 'Reja tuzilmasi, kuzatuv, hisobot',
    blocks: [
      { h: 'Individual reja tuzilmasi', items: [
        'Bola haqida qisqa ma‘lumot va nutqiy xulosa.',
        'Maqsad (uzoq muddatli) va vazifalar (qisqa muddatli).',
        'Yo‘nalishlar: artikulyatsiya, tovush talaffuzi, fonematik eshitish, lug‘at, grammatika, bog‘lanishli nutq, yozma nutq.',
        'Har bir vazifa uchun usul, mashq, muddat va kutilayotgan natija.',
        'Baholash mezonlari va qayta ko‘rib chiqish muddati.'
      ]},
      { h: 'Kuzatuv va hisobot', items: [
        'Har mashg‘ulotdan keyin qisqa yozuv: qaysi tovush/vazifa, natija (to‘g‘ri / yordam bilan / xato), keyingi qadam.',
        'Dinamikani yilda kamida 2 marta (boshida, o‘rtasida, oxirida) qayta tekshirib solishtiring.',
        'Ota-onaga uy topshirig‘i daftari: sana, mashq, necha marta bajarilgani.'
      ]}
    ]
  },
  {
    id: 'lesson', icon: '🕒', title: 'Mashg‘ulot tuzilmasi',
    summary: 'Individual mashg‘ulotning namunaviy rejasi',
    blocks: [
      { h: 'Namuna (taxminan 20–25 daqiqa)', items: [
        'Tashkiliy qism va motivatsiya — 1–2 daqiqa.',
        'Artikulyatsion gimnastika — 3–5 daqiqa.',
        'Nafas va ovoz mashqi — 2 daqiqa.',
        'Asosiy qism: tovush qo‘yish yoki avtomatlashtirish — 8–10 daqiqa.',
        'Fonematik eshitish, lug‘at yoki grammatika mashqi — 3–5 daqiqa.',
        'Jismoniy daqiqa yoki barmoq gimnastikasi — 1–2 daqiqa.',
        'Yakun: baholash, maqtov, uy topshirig‘ini tushuntirish — 2 daqiqa.'
      ]},
      { h: 'Maslahat', items: [
        'Faoliyat turini har 5–7 daqiqada almashtiring (kichik yoshda).',
        'Har mashg‘ulotda bola muvaffaqiyatga erishadigan topshiriq bo‘lsin.'
      ]}
    ]
  },
  {
    id: 'parents', icon: '👨‍👩‍👧', title: 'Ota-onalar bilan ishlash',
    summary: 'Suhbat, uy topshirig‘i va maslahatlar',
    blocks: [
      { h: 'Ota-onaga tushuntiring', items: [
        'Bolaning nutq holati, maqsad va taxminiy muddat — halol va ishonchli.',
        'Uyda mashq qisqa (5–10 daqiqa), muntazam, o‘yin shaklida bo‘lsin.',
        'Bolaning nutqini kulib yoki masxara qilib qaytarmang; kuchli tuzatishdan saqlaning — to‘g‘ri aytishni o‘zingiz namuna qilib ko‘rsating.',
        'Ekran vaqtini cheklang, bola bilan ko‘proq suhbatlashing, kitob o‘qing, rasm ko‘rib hikoya qiling.',
        'Natijani ko‘rish uchun sabr kerak: muvaffaqiyatni kichik qadamlar bilan baholang.'
      ]},
      { h: 'Hamkorlik shakllari', items: [
        'Individual maslahat, ochiq mashg‘ulot, uy topshirig‘i daftari, ota-onalar uchun qisqa seminar.'
      ]}
    ]
  },
  {
    id: 'refer', icon: '🚨', title: 'Mutaxassisga yo‘naltirish belgilari',
    summary: 'Qachon shifokorga yo‘naltirish kerak',
    blocks: [
      { h: 'Shoshilinch baholash talab qiladigan belgilar', items: [
        'Bolada eshitishga shubha: ismiga javob bermaydi, tovushga reaksiya yo‘q.',
        'Mavjud nutq yoki ko‘nikmalar yo‘qolishi (regress) — istalgan yoshda.',
        'Ko‘z bilan aloqa, mimika, ko‘rsatish yo‘qligi; ijtimoiy muloqotga qiziqmaslik.',
        '1,5 yoshda ma‘noli so‘zlar umuman yo‘q; 2 yoshda ikki so‘zli birikmalar yo‘q.',
        'Ovozning doimiy bo‘g‘iqligi, burun orqali nutq, yutish va so‘lak oqishi bilan bog‘liq muammolar.',
        'Duduqlanish to‘satdan boshlangan yoki bolada qo‘rquv va tik (beixtiyor harakatlar) kuzatiladi.'
      ]},
      { h: 'Qaysi mutaxassisga', items: [
        'Eshitish: LOR / surdolog. Asab tizimi: nevrolog. Xulq-atvor va rivojlanish: bolalar psixiatri/psixologi.',
        'Tish va tishlov: stomatolog/ortodont; tanglay, lab yoriqlari: jarroh.',
        'Ko‘rish: oftalmolog.'
      ]}
    ]
  }
];

module.exports = { SECTIONS };
