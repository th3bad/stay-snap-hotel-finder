/**
 * Five Senses at Nahrawess: the spa's 2025-26 price list. Prices are [TND, EUR] exactly as the
 * spa prints them; the website's exchange rate is deliberately not applied.
 */
import type { Words } from "@/components/hotel/context";

export type Price = readonly [tnd: number, eur: number];

export const spaEmail = "nahrawess@fivesenses.tn";

export const spaHours: { season: Words; times: string }[] = [
  {
    season: ["May to October", "Mai à octobre", "من ماي إلى أكتوبر"],
    times: "09:00–13:00 · 14:30–19:00",
  },
  {
    season: ["November to April", "Novembre à avril", "من نوفمبر إلى أفريل"],
    times: "09:00–13:00 · 14:30–18:00",
  },
];

const steps = {
  hammam: ["Hammam", "Hammam", "حمام"],
  scrub: ["Body scrub", "Gommage", "تقشير الجسم"],
  blackSoapScrub: ["Black soap scrub", "Gommage au savon noir", "تقشير بالصابون الأسود"],
  sesameScrub: ["Sesame and honey scrub", "Gommage sésame miel", "تقشير بالسمسم والعسل"],
  silkGoldWrap: ["Silk and gold wrap", "Enveloppement soie et or", "لفافة الحرير والذهب"],
  slimWrap: ["Slimming wrap", "Enveloppement minceur", "لفافة التنحيف"],
  coveredSlimWrap: [
    "Slimming wrap under a cover",
    "Enveloppement minceur sous couverture",
    "لفافة التنحيف تحت الغطاء",
  ],
  heatedWrap: [
    "Wrap under a heated blanket",
    "Enveloppement sous couverture chauffante",
    "لفافة تحت غطاء دافئ",
  ],
  cryoWrap: ["Cryotherapy wrap", "Enveloppement cryothérapie", "لفافة التبريد"],
  coolingWrap: ["Cooling wrap", "Enveloppement frigithérapie", "لفافة منعشة باردة"],
  seaweedWrap: ["Seaweed wrap", "Enveloppement aux algues sous couverture", "لفافة الطحالب"],
  soothingSeaweed: [
    "Soothing seaweed wrap",
    "Enveloppement d’algues antalgique",
    "لفافة طحالب مهدئة للآلام",
  ],
  relaxingSeaweed: [
    "Relaxing seaweed wrap",
    "Enveloppement aux algues relaxantes",
    "لفافة طحالب للاسترخاء",
  ],
  mudWrap: ["Marine mud wrap", "Enveloppement à la boue marine", "لفافة الطين البحري"],
  spiceWrap: ["Spice wrap", "Enveloppement aux épices", "لفافة التوابل"],
  ghassoulWrap: ["Ghassoul clay wrap", "Enveloppement au ghassoul", "لفافة الغاسول"],
  relaxingWrap: ["Relaxing wrap", "Enveloppement relaxant", "لفافة الاسترخاء"],
  affusion: ["Affusion shower", "Douche sous affusion", "دوش مائي بالرذاذ"],
  hydroBath: ["Hydromassage bath", "Bain hydro massant", "حمام التدليك المائي"],
  saltBath: [
    "Sea salt hydromassage bath",
    "Bain hydro massant au sel marin",
    "حمام مائي بملح البحر",
  ],
  oilBath: [
    "Essential oil hydromassage bath",
    "Bain hydro massant aux huiles essentielles",
    "حمام مائي بالزيوت العطرية",
  ],
  mandiBath: ["Mandi susu milk bath", "Bain mandi susu", "حمام الحليب (ماندي سوسو)"],
  pressotherapy: ["Pressotherapy", "Pressothérapie", "العلاج بالضغط الهوائي"],
  signature: ["Signature massage", "Massage signature", "تدليك التوقيع"],
  hotStones: ["Hot stone massage", "Massage pierres chaudes", "تدليك بالأحجار الساخنة"],
  abhyanga: [
    "Abhyanga ayurvedic massage",
    "Massage ayurvédique abhyanga",
    "تدليك أبهيانغا الأيورفيدي",
  ],
  candle: ["Ayurvedic candle massage", "Massage ayurvédique à la bougie", "تدليك أيورفيدي بالشمعة"],
  pouches: ["Herbal pouch massage", "Massage aux tampons", "تدليك بكمادات الأعشاب"],
  spicedPouches: ["Spiced pouch massage", "Massage aux tampons épicés", "تدليك بكمادات التوابل"],
  head: ["Head massage", "Massage crânien", "تدليك الرأس"],
  relaxing: ["Relaxing massage", "Massage relaxant", "تدليك استرخائي"],
  californian: ["Californian massage", "Massage californien", "التدليك الكاليفورني"],
  antiCellulite: ["Anti-cellulite massage", "Massage anticellulite", "تدليك ضد السيلوليت"],
  wood: [
    "Anti-cellulite wood therapy",
    "Madérothérapie anticellulite",
    "العلاج بالأدوات الخشبية ضد السيلوليت",
  ],
  legLymph: ["Lymphatic leg drainage", "Drainage lymphatique des jambes", "تصريف لمفاوي للساقين"],
  legCare: ["Light legs treatment", "Soin jambes légères", "عناية الساقين الخفيفتين"],
  legMassage: ["Leg massage", "Massage des jambes", "تدليك الساقين"],
  back: ["Back massage", "Massage spécial dos", "تدليك الظهر"],
  balmMassage: [
    "Soothing balm massage under affusion",
    "Massage sous affusion au baume antalgique",
    "تدليك تحت الرذاذ ببلسم مهدئ",
  ],
  reflexology: ["Foot reflexology", "Réflexologie plantaire", "العلاج الانعكاسي للقدمين"],
  facial: ["Facial", "Soin du visage", "عناية بالوجه"],
  miniFacial: ["Mini facial", "Mini soin du visage", "عناية مصغرة بالوجه"],
  manicure: ["Manicure", "Manucure", "مانيكير"],
  pedicure: ["Pedicure", "Pédicure", "باديكير"],
} satisfies Record<string, Words>;

export type Step = { name: Words; minutes?: number | undefined };
// "relaxing:40" is a 40 minute relaxing massage.
const day = (...list: (keyof typeof steps | `${keyof typeof steps}:${number}`)[]): Step[] =>
  list.map((entry) => {
    const [key, minutes] = entry.split(":") as [keyof typeof steps, string?];
    return { name: steps[key], minutes: minutes ? Number(minutes) : undefined };
  });

export type Cure = { name: Words; prices: Price[]; days: Step[][] };

export const cures: Cure[] = [
  {
    name: ["Grand Luxe Five Senses", "Grand Luxe Five Senses", "الفخامة الكبرى فايف سينسز"],
    prices: [
      [280, 94],
      [510, 170],
      [740, 247],
      [990, 330],
      [1150, 384],
      [1470, 490],
    ],
    days: [
      day("hammam", "blackSoapScrub", "silkGoldWrap", "signature:60"),
      day("saltBath", "seaweedWrap", "hotStones:50"),
      day("affusion", "abhyanga:40", "pressotherapy"),
      day("hammam", "spiceWrap", "reflexology:25", "pouches:40"),
      day("ghassoulWrap", "head:20", "candle:40"),
      day("mandiBath", "relaxing:40", "facial"),
    ],
  },
  {
    name: [
      "A Thousand and One Nights (beauty)",
      "Mille et une nuits (cure beauté)",
      "ألف ليلة وليلة (برنامج الجمال)",
    ],
    prices: [
      [280, 94],
      [500, 167],
      [670, 224],
      [890, 297],
      [1010, 337],
      [1260, 420],
    ],
    days: [
      day("hammam", "sesameScrub", "affusion", "facial"),
      day("ghassoulWrap", "relaxing:40", "pedicure"),
      day("hydroBath", "abhyanga:40", "manicure"),
      day("hammam", "cryoWrap", "pressotherapy", "californian:40"),
      day("relaxingSeaweed", "head:20", "hotStones:30"),
      day("affusion", "spicedPouches:50", "miniFacial"),
    ],
  },
  {
    name: [
      "Beautiful Silhouette (anti-cellulite)",
      "Belle silhouette (anticellulite)",
      "القوام الجميل (ضد السيلوليت)",
    ],
    prices: [
      [220, 74],
      [450, 150],
      [650, 217],
      [850, 284],
      [990, 330],
      [1210, 404],
    ],
    days: [
      day("hammam", "scrub", "slimWrap", "antiCellulite:40"),
      day("affusion", "heatedWrap", "wood:40"),
      day("hammam", "slimWrap", "pressotherapy", "antiCellulite:40"),
      day("coveredSlimWrap", "hydroBath", "wood:40"),
      day("hammam", "slimWrap", "legLymph:30", "antiCellulite:40"),
      day("coveredSlimWrap", "pressotherapy", "wood:40"),
    ],
  },
  {
    name: ["Light Legs", "Spécial jambes légères", "الساقان الخفيفتان"],
    prices: [
      [190, 64],
      [370, 124],
      [550, 184],
      [740, 247],
      [850, 284],
      [1040, 347],
    ],
    days: [
      day("hammam", "blackSoapScrub", "cryoWrap", "legLymph:30"),
      day("hydroBath", "legCare", "legMassage:25"),
      day("seaweedWrap", "pressotherapy", "relaxing:30"),
      day("affusion", "legLymph", "coolingWrap"),
      day("hammam", "cryoWrap", "hydroBath", "legMassage:25"),
      day("seaweedWrap", "pressotherapy", "relaxing:30"),
    ],
  },
  {
    name: ["Back Care", "Spécial dos", "العناية بالظهر"],
    prices: [
      [190, 64],
      [370, 124],
      [530, 177],
      [730, 244],
      [840, 280],
      [1020, 340],
    ],
    days: [
      day("hammam", "scrub", "mudWrap", "back:45"),
      day("soothingSeaweed", "oilBath", "back:45"),
      day("hammam", "cryoWrap", "balmMassage", "relaxing:45"),
      day("mudWrap", "oilBath", "back:45"),
      day("balmMassage", "mudWrap", "back:45"),
      day("hammam", "soothingSeaweed", "oilBath", "relaxing:45"),
    ],
  },
  {
    name: [
      "Dreams from Afar (anti-stress)",
      "Rêves d’ailleurs (antistress)",
      "أحلام من بعيد (ضد التوتر)",
    ],
    prices: [
      [180, 60],
      [380, 127],
      [530, 177],
      [700, 234],
      [820, 274],
      [990, 330],
    ],
    days: [
      day("hammam", "scrub", "ghassoulWrap", "relaxing:30"),
      day("heatedWrap", "affusion", "relaxing:30"),
      day("hydroBath", "reflexology:20", "back:20"),
      day("hammam", "cryoWrap", "relaxing:30", "head:20"),
      day("hydroBath", "affusion", "relaxing:30"),
      day("relaxingWrap", "reflexology:20", "relaxing:30"),
    ],
  },
];

export const couple = {
  name: [
    "Romeo & Juliet (for two)",
    "Roméo & Juliette (spécial couple)",
    "روميو وجولييت (للزوجين)",
  ] as Words,
  text: [
    "A day in a double treatment room.",
    "Une journée en cabine double.",
    "يوم في غرفة علاج مزدوجة.",
  ] as Words,
  price: [580, 194] as Price,
  steps: day("hammam", "blackSoapScrub", "silkGoldWrap", "relaxing:50", "miniFacial"),
};

export type Treatment = {
  name: Words;
  text?: Words;
  options: { minutes?: number; price: Price }[];
  from?: boolean;
};
const item = (name: Words, minutes: number, tnd: number, eur: number, text?: Words): Treatment => ({
  name,
  options: [{ minutes, price: [tnd, eur] }],
  ...(text && { text }),
});

export const rituals: Treatment[] = [
  item(
    ["Signature Hammam Ceremony", "Cérémonie hammam signature", "طقس الحمام المميز"],
    90,
    250,
    84,
    [
      "Seven steps: hair oil bath, black soap, kessa scrub, ghassoul wrap, face mask, tfal clay rinse and a firming grapeseed oil massage.",
      "Sept étapes : bain d’huile capillaire, savon noir, gommage au kessa, ghassoul, masque au barouk, bain au tfal et massage raffermissant aux pépins de raisin.",
      "سبع مراحل: حمام زيت للشعر، صابون أسود، تقشير بالكيسة، غاسول، قناع للوجه، طين الطفل وتدليك شادّ بزيت بذور العنب.",
    ],
  ),
  item(["Five Senses Signature", "Five Senses signature", "توقيع فايف سينسز"], 90, 320, 107, [
    "Milk, sesame and honey: hammam and scrub, mandi susu bath, silk and gold wrap, Balinese massage with spiced pouches (60 min).",
    "Lait, sésame et miel : hammam et gommage, bain mandi susu, enveloppement soie et or, massage balinais aux tampons épicés (60 min).",
    "حليب وسمسم وعسل: حمام وتقشير، حمام الحليب، لفافة الحرير والذهب وتدليك بالي بكمادات التوابل (60 دقيقة).",
  ]),
  item(["Javanese Lulur", "Lulur javanais", "لولور الجاوي"], 110, 250, 84, [
    "For dull, tired skin: hammam, ginger and jasmine spice wrap, affusion massage (20 min) and hot stone massage (50 min).",
    "Pour les peaux ternes : hammam, enveloppement gingembre et jasmin, massage sous affusion (20 min) et pierres chaudes (50 min).",
    "للبشرة الباهتة: حمام، لفافة الزنجبيل والياسمين، تدليك تحت الرذاذ (20 دقيقة) وتدليك بالأحجار الساخنة (50 دقيقة).",
  ]),
  item(["Maharaja Delight", "Délice Maharaja", "متعة المهراجا"], 110, 250, 84, [
    "Sandalwood and sesame oil: hammam and scrub, essential oil hydromassage bath and abhyanga massage (60 min).",
    "Santal et huile de sésame : hammam et gommage, bain hydro massant aux huiles essentielles et massage abhyanga (60 min).",
    "خشب الصندل وزيت السمسم: حمام وتقشير، حمام مائي بالزيوت العطرية وتدليك أبهيانغا (60 دقيقة).",
  ]),
];

export const massages: Treatment[] = [
  item(
    ["Signature “Five Senses”", "Signature « Five Senses »", "تدليك فايف سينسز المميز"],
    60,
    190,
    64,
    [
      "Beeswax balm with bergamot, black jasmine and ylang-ylang, matched to your dosha.",
      "Baume à la cire d’abeille, bergamote, jasmin noir et ylang-ylang, selon votre dosha.",
      "بلسم شمع العسل مع البرغموت والياسمين الأسود والإيلنغ، حسب طبيعة جسمك.",
    ],
  ),
  {
    name: ["Relaxing", "Relaxant", "استرخائي"],
    text: [
      "Gentle kneading and flowing strokes to release tension.",
      "Pétrissages et lissages doux qui dénouent les tensions.",
      "عجن وتمسيد لطيف لفك التوتر.",
    ],
    options: [
      { minutes: 30, price: [80, 27] },
      { minutes: 50, price: [120, 40] },
    ],
  },
  {
    name: ["Sports (golfer)", "Golfeur (spécial sportif)", "الرياضي (لاعب الغولف)"],
    text: [
      "Tones the muscles and eases aches after sport.",
      "Tonifie les muscles et soulage les courbatures.",
      "ينشّط العضلات ويخفف آلام الرياضة.",
    ],
    options: [
      { minutes: 30, price: [80, 27] },
      { minutes: 50, price: [130, 44] },
    ],
  },
  item(["Hot stones", "Pierres chaudes", "الأحجار الساخنة"], 50, 140, 47),
  item(["Spiced pouches", "Tampons épicés", "كمادات التوابل"], 50, 170, 57),
  item(["Californian", "Californien", "كاليفورني"], 50, 130, 44),
  item(
    [
      "Abhyanga (warm sesame oil)",
      "Abhyanga (huile de sésame tiède)",
      "أبهيانغا (زيت السمسم الدافئ)",
    ],
    50,
    140,
    47,
  ),
  item(["Ayurvedic candle", "Ayurvédique à la bougie", "أيورفيدي بالشمعة"], 60, 190, 64),
  item(["Mandara (four hands)", "Mandara (4 mains)", "ماندارا (أربع أيادٍ)"], 50, 190, 64),
  item(["Back", "Dos", "الظهر"], 45, 120, 40),
  item(
    ["Body lymphatic drainage", "Drainage lymphatique du corps", "تصريف لمفاوي للجسم"],
    50,
    120,
    40,
  ),
  item(["Leg drainage", "Drainage des jambes", "تصريف الساقين"], 25, 80, 27),
  item(
    [
      "Wood therapy (anti-cellulite)",
      "Madérothérapie (anticellulite)",
      "العلاج بالخشب (ضد السيلوليت)",
    ],
    40,
    120,
    40,
  ),
  item(["Foot reflexology", "Réflexologie plantaire", "انعكاسية القدمين"], 25, 80, 27),
];

export type PriceGroup = { title: Words; items: Treatment[] };

export const hammamAndWater: PriceGroup[] = [
  {
    title: ["Hammam and body scrub", "Hammam et gommage corporel", "الحمام وتقشير الجسم"],
    items: [
      item(
        [
          "Sensory foam bath: kessa scrub and foam massage",
          "Bain moussant sensoriel : gommage et massage sous mousse",
          "حمام الرغوة: تقشير وتدليك بالرغوة",
        ],
        30,
        100,
        34,
      ),
      item(
        ["Hydrating: sesame and honey", "Hydratant : sésame et miel", "ترطيب: سمسم وعسل"],
        30,
        80,
        27,
      ),
      item(
        [
          "Toning: traditional kessa scrub",
          "Tonifiant : gommage traditionnel (kessa)",
          "تنشيط: تقشير تقليدي بالكيسة",
        ],
        30,
        90,
        30,
      ),
      item(
        [
          "Slimming: coffee grounds and green tea",
          "Minceur : marc de café et thé vert",
          "تنحيف: تفل القهوة والشاي الأخضر",
        ],
        30,
        90,
        30,
      ),
    ],
  },
  {
    title: ["Hammam and body wraps", "Hammam et enveloppements corporels", "الحمام ولفائف الجسم"],
    items: [
      item(
        [
          "Revitalising: seaweed with eucalyptus and thyme",
          "Revitalisant : algues, eucalyptus et thym",
          "منشّط: طحالب مع الأوكالبتوس والزعتر",
        ],
        30,
        80,
        27,
      ),
      item(
        [
          "Detox: seaweed with rose water and peppermint",
          "Détoxifiant : algues, eau de rose et menthe poivrée",
          "منقّي: طحالب مع ماء الورد والنعناع",
        ],
        30,
        90,
        30,
      ),
      item(
        ["Traditional: ghassoul clay", "Traditionnel : au ghassoul", "تقليدي: بالغاسول"],
        30,
        80,
        27,
      ),
    ],
  },
  {
    title: ["Water treatments", "Évasion à l’eau", "العلاج بالماء"],
    items: [
      item(steps.hydroBath, 20, 70, 24),
      item(steps.mandiBath, 20, 90, 30),
      item(["Heated blanket", "Couverture chauffante", "الغطاء الدافئ"], 20, 80, 27),
      item(steps.pressotherapy, 25, 110, 37),
      item(["Jet shower", "Douche à jet", "دوش مائي ضاغط"], 12, 70, 24),
      item(steps.affusion, 20, 90, 30),
    ],
  },
];

export const facials: Treatment[] = [
  item(
    [
      "Kapha: oily to combination skin",
      "Soin Kapha : peau grasse à mixte",
      "كافا: للبشرة الدهنية والمختلطة",
    ],
    50,
    180,
    60,
  ),
  item(
    ["Pitta: sensitive skin", "Soin Pitta : peau sensible", "بيتا: للبشرة الحساسة"],
    50,
    180,
    60,
  ),
  item(["Vata: dry skin", "Soin Vata : peau sèche", "فاتا: للبشرة الجافة"], 60, 240, 80),
  item(
    ["Absolute Lift: mature skin", "Soin Lift Absolu : peau mature", "الشد المطلق: للبشرة الناضجة"],
    40,
    240,
    80,
  ),
  item(
    ["KoBiDo Japanese face lift massage", "KoBiDo, lifting japonais", "كوبيدو: شد الوجه الياباني"],
    30,
    170,
    57,
  ),
  item(["24 carat gold facial", "Soin Gold 24 carats", "عناية الذهب عيار 24"], 60, 260, 87),
];

const plain = (en: string, fr: string, ar: string, tnd: number, eur: number): Treatment => ({
  name: [en, fr, ar],
  options: [{ price: [tnd, eur] }],
});

export const beauty: PriceGroup[] = [
  {
    title: ["Hands", "Beauté des mains", "العناية باليدين"],
    items: [
      plain("Manicure", "Manucure", "مانيكير", 80, 27),
      plain("Nail polish", "Pose vernis", "طلاء الأظافر", 40, 14),
      plain("French", "Pose French", "فرنش", 50, 17),
      plain("French (permanent)", "Pose French (permanent)", "فرنش دائم", 80, 27),
      plain("Permanent polish", "Pose vernis (permanent)", "طلاء دائم", 70, 24),
      plain("Simple capsule and polish", "Capsule simple + pose vernis", "كبسولة وطلاء", 90, 30),
      plain(
        "Gel on natural nails and permanent polish",
        "Gel sur ongles naturels + vernis permanent",
        "جل على الأظافر وطلاء دائم",
        90,
        30,
      ),
      plain("Baby boomer", "Baby boomer", "بيبي بومر", 90, 30),
      plain("Gel capsules", "Pose de capsules gel", "تركيب كبسولات الجل", 100, 34),
      plain("Permanent refill", "Remplissage permanent", "تعبئة دائمة", 90, 30),
      plain("Gel on forms", "Gel au chablon", "جل على القالب", 130, 44),
      plain("Nail design (one nail)", "Design d’un ongle", "رسم على ظفر", 20, 7),
      plain(
        "Gel or permanent polish removal",
        "Dépose gel ou vernis permanent",
        "إزالة الجل أو الطلاء",
        30,
        10,
      ),
      plain(
        "Nail repair (capsule or gel)",
        "Récupération d’un ongle (capsule-gel)",
        "إصلاح ظفر",
        30,
        10,
      ),
    ],
  },
  {
    title: ["Feet", "Beauté des pieds", "العناية بالقدمين"],
    items: [
      plain("Pedicure", "Pédicure", "باديكير", 90, 30),
      plain("Nail polish", "Pose vernis", "طلاء الأظافر", 40, 14),
      plain("French", "Pose French", "فرنش", 50, 17),
      plain("French (permanent)", "Pose French (permanent)", "فرنش دائم", 80, 27),
      plain("Permanent polish", "Pose vernis (permanent)", "طلاء دائم", 70, 24),
      plain("Permanent polish removal", "Dépose vernis permanent", "إزالة الطلاء الدائم", 30, 10),
    ],
  },
  {
    title: ["Waxing", "Épilation à la cire", "إزالة الشعر بالشمع"],
    items: [
      plain("Lip or chin", "Lèvres ou menton", "الشفة أو الذقن", 40, 14),
      plain("Eyebrows", "Sourcils", "الحواجب", 40, 14),
      plain("Face", "Visage", "الوجه", 100, 34),
      plain("Underarms", "Aisselles", "الإبطان", 35, 12),
      plain("Half legs", "Demi-jambes", "نصف الساقين", 50, 17),
      plain("Full legs", "Jambes complètes", "الساقان كاملتين", 60, 20),
      plain("Arms", "Bras", "الذراعان", 50, 17),
      plain("Back", "Dos", "الظهر", 60, 20),
      plain("Bikini", "Maillot", "البكيني", 50, 17),
      plain("Full bikini", "Maillot intégral", "البكيني الكامل", 80, 27),
    ],
  },
  {
    title: ["Braids", "Tresses", "الضفائر"],
    items: [
      plain("Half head, short hair", "Demi-tête, cheveux courts", "نصف الرأس، شعر قصير", 80, 27),
      plain("Half head, long hair", "Demi-tête, cheveux longs", "نصف الرأس، شعر طويل", 80, 27),
      plain(
        "African braids, short hair",
        "Africaine, cheveux courts",
        "ضفائر أفريقية، شعر قصير",
        150,
        50,
      ),
      plain(
        "African braids, long hair",
        "Africaine, cheveux longs",
        "ضفائر أفريقية، شعر طويل",
        180,
        60,
      ),
      plain(
        "With extensions, short hair",
        "Avec extension, cheveux courts",
        "مع وصلات، شعر قصير",
        300,
        100,
      ),
      plain(
        "With extensions, long hair",
        "Avec extension, cheveux longs",
        "مع وصلات، شعر طويل",
        350,
        117,
      ),
    ],
  },
  {
    title: ["Women’s hairdressing", "Coiffure femme", "تصفيف الشعر للسيدات"],
    items: [
      plain(
        "Shampoo and natural drying",
        "Shampooing & séchage naturel",
        "غسل وتجفيف طبيعي",
        20,
        7,
      ),
      plain("Hair mask", "Masque", "قناع للشعر", 20, 7),
      plain("Blow-dry, short hair", "Brushing, cheveux courts", "تمليس، شعر قصير", 45, 15),
      plain("Blow-dry, mid-length hair", "Brushing, cheveux mi-longs", "تمليس، شعر متوسط", 55, 19),
      plain("Blow-dry, long hair", "Brushing, cheveux longs", "تمليس، شعر طويل", 65, 22),
      plain("Cut", "Coupe", "قص", 70, 24),
      plain("Chignon", "Chignon", "تسريحة الكعكة", 100, 34),
      plain("Protein, short hair", "Protéine, cheveux courts", "بروتين، شعر قصير", 250, 84),
      plain(
        "Protein, mid-length hair",
        "Protéine, cheveux mi-longs",
        "بروتين، شعر متوسط",
        300,
        100,
      ),
      plain("Protein, long hair", "Protéine, cheveux longs", "بروتين، شعر طويل", 350, 117),
      plain("Protein, extra dose", "Protéine, dose supplémentaire", "جرعة بروتين إضافية", 80, 27),
    ],
  },
  {
    title: ["Colour", "Couleurs", "الصبغة"],
    items: [
      plain("Root tint", "Teinture racines", "صبغ الجذور", 90, 30),
      plain("Tint, short hair", "Teinture, cheveux courts", "صبغ، شعر قصير", 120, 40),
      plain("Tint, long hair", "Teinture, cheveux longs", "صبغ، شعر طويل", 160, 54),
      plain("Extra tint dose", "Dose supplémentaire (teinture)", "جرعة صبغة إضافية", 50, 17),
      plain("Half head balayage", "Balayage demi-tête", "بالياج نصف الرأس", 130, 44),
      plain("Extra balayage dose", "Dose supplémentaire (balayage)", "جرعة بالياج إضافية", 130, 44),
      plain(
        "Ammonia-free balayage, short hair",
        "Balayage sans ammoniaque, cheveux courts",
        "بالياج بدون أمونيا، شعر قصير",
        270,
        90,
      ),
      plain(
        "Ammonia-free balayage, long hair",
        "Balayage sans ammoniaque, cheveux longs",
        "بالياج بدون أمونيا، شعر طويل",
        390,
        130,
      ),
      { ...plain("Highlights", "Mèches", "خصلات", 200, 67), from: true },
      plain("Dia Light, short hair", "Dia Light, cheveux courts", "ديا لايت، شعر قصير", 110, 37),
      plain("Dia Light, long hair", "Dia Light, cheveux longs", "ديا لايت، شعر طويل", 130, 44),
    ],
  },
  {
    title: ["Men and children", "Coiffure homme / enfant", "الرجال والأطفال"],
    items: [
      plain(
        "Shampoo and natural drying",
        "Shampooing & séchage naturel",
        "غسل وتجفيف طبيعي",
        15,
        5,
      ),
      plain("Hair mask", "Masque", "قناع للشعر", 20, 7),
      plain("Blow-dry", "Brushing", "تمليس", 25, 9),
      plain("Cut", "Coupe", "قص", 50, 17),
      plain("Beard", "Barbe", "اللحية", 40, 14),
    ],
  },
];

export const spaRules: Words[] = [
  [
    "Wellness treatments are neither medical nor therapeutic.",
    "Les soins ne sont ni médicaux ni thérapeutiques.",
    "العلاجات ليست طبية ولا علاجية.",
  ],
  [
    "An advance payment confirms a booking. The full price is paid at the spa reception before the treatment.",
    "Toute réservation est confirmée par une avance. Le solde se règle à la réception du spa avant le soin.",
    "يتطلب تأكيد الحجز دفعة مسبقة، ويدفع كامل السعر في استقبال السبا قبل العلاج.",
  ],
  [
    "Tell the spa about your health when booking, for example pregnancy, sensitive skin, high blood pressure or heart disease.",
    "Signalez votre état de santé à la réservation : grossesse, peau sensible, hypertension, maladie cardiovasculaire.",
    "أخبرنا بحالتك الصحية عند الحجز: الحمل، البشرة الحساسة، ضغط الدم أو أمراض القلب.",
  ],
  [
    "To postpone, contact the spa 24 hours ahead. Refunds apply only to unused treatments cancelled 72 hours before.",
    "Pour reporter, prévenez 24 h à l’avance. Remboursement uniquement des soins non consommés, annulés 72 h avant.",
    "للتأجيل اتصلوا قبل 24 ساعة. يقتصر الاسترداد على العلاجات غير المستعملة الملغاة قبل 72 ساعة.",
  ],
  [
    "Swimwear is compulsory. No phones or smoking in the spa.",
    "Maillot obligatoire. Téléphone et tabac interdits dans le centre.",
    "ملابس السباحة إلزامية. يمنع الهاتف والتدخين داخل المركز.",
  ],
  [
    "Keep valuables in the hotel safe; the spa is not liable for loss or theft.",
    "Gardez vos valeurs au coffre de l’hôtel ; le spa décline toute responsabilité.",
    "احفظوا الأشياء الثمينة في خزنة الفندق؛ المركز غير مسؤول عن الضياع أو السرقة.",
  ],
  [
    "Spa linen stays in the spa; any other use needs a 100 DT deposit.",
    "Le linge reste au spa ; tout autre usage demande une caution de 100 DT.",
    "تبقى المناشف داخل السبا، وأي استعمال آخر يتطلب ضماناً بـ100 دينار.",
  ],
];
