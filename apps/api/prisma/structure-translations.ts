/**
 * Draft translations for anatomical structure content.
 *
 * Every non-English string here is an unreviewed draft written by translating
 * the existing English record field by field. Nothing was added: if the English
 * description is a placeholder, the translation is a placeholder too. The seed
 * script records each locale as `DRAFT` in `translationReview`, so the API and
 * the UI can say the content still awaits medical review.
 */

export type ContentLocale = 'am' | 'om' | 'ar' | 'fr' | 'es';

export interface StructureTranslation {
  name: string;
  commonName?: string;
  description?: string;
  function?: string;
  clinicalRelevance?: string;
}

export type StructureTranslationMap = Partial<Record<ContentLocale, StructureTranslation>>;
export type TranslationTable = Record<string, StructureTranslationMap>;

export const CONTENT_LOCALES: ContentLocale[] = ['am', 'om', 'ar', 'fr', 'es'];

/** Packs one localized display name per locale. */
export const named = (names: Record<ContentLocale, string>): StructureTranslationMap =>
  Object.fromEntries(CONTENT_LOCALES.map((locale) => [locale, { name: names[locale] }])) as StructureTranslationMap;

export const PROSE_TRANSLATIONS: TranslationTable = {};

/**
 * Heart sub-structures.
 *
 * The English source for these twelve records is itself a placeholder
 * ("The Right receiving chamber is part of the heart." / "Function of the …"),
 * so the drafts below translate exactly that, they do not invent physiology.
 */
const HEART_ORDER = [
  'right-atrium',
  'left-atrium',
  'right-ventricle',
  'left-ventricle',
  'aorta',
  'pulmonary-artery',
  'pulmonary-vein',
  'superior-vena-cava',
  'inferior-vena-cava',
  'atrial-septum',
  'ventricular-septum',
  'cardiac-muscle',
] as const;

interface HeartCopy {
  names: string[];
  /** The name as it reads inside a sentence, article included. */
  inline: string[];
  common: string[];
  partOfHeart: (inline: string) => string;
  functionOf: (inline: string) => string;
}

const HEART_COPY: Record<ContentLocale, HeartCopy> = {
  fr: {
    names: ['Oreillette droite', 'Oreillette gauche', 'Ventricule droit', 'Ventricule gauche', 'Aorte', 'Artère pulmonaire', 'Veine pulmonaire', 'Veine cave supérieure', 'Veine cave inférieure', 'Cloison interauriculaire', 'Cloison interventriculaire', 'Muscle cardiaque'],
    inline: ["l'oreillette droite", "l'oreillette gauche", 'le ventricule droit', 'le ventricule gauche', "l'aorte", "l'artère pulmonaire", 'la veine pulmonaire', 'la veine cave supérieure', 'la veine cave inférieure', 'la cloison interauriculaire', 'la cloison interventriculaire', 'le muscle cardiaque'],
    common: ['Chambre de réception droite', 'Chambre de réception gauche', "Chambre d'éjection droite", "Chambre d'éjection gauche", 'Artère principale quittant le cœur', 'Artère allant aux poumons', 'Veine venant des poumons', 'Veine du haut du corps', 'Veine du bas du corps', 'Séparation entre les oreillettes', 'Séparation entre les ventricules', 'Tissu musculaire du cœur'],
    partOfHeart: (inline) => `${inline.charAt(0).toUpperCase()}${inline.slice(1)} est une partie du cœur.`,
    functionOf: (inline) => `Fonction de ${inline}.`,
  },
  es: {
    names: ['Aurícula derecha', 'Aurícula izquierda', 'Ventrículo derecho', 'Ventrículo izquierdo', 'Aorta', 'Arteria pulmonar', 'Vena pulmonar', 'Vena cava superior', 'Vena cava inferior', 'Tabique interauricular', 'Tabique interventricular', 'Músculo cardíaco'],
    inline: ['la aurícula derecha', 'la aurícula izquierda', 'el ventrículo derecho', 'el ventrículo izquierdo', 'la aorta', 'la arteria pulmonar', 'la vena pulmonar', 'la vena cava superior', 'la vena cava inferior', 'el tabique interauricular', 'el tabique interventricular', 'el músculo cardíaco'],
    common: ['Cámara receptora derecha', 'Cámara receptora izquierda', 'Cámara expulsora derecha', 'Cámara expulsora izquierda', 'Arteria principal que sale del corazón', 'Arteria que va a los pulmones', 'Vena que viene de los pulmones', 'Vena de la parte superior del cuerpo', 'Vena de la parte inferior del cuerpo', 'Separación entre las aurículas', 'Separación entre los ventrículos', 'Tejido muscular del corazón'],
    partOfHeart: (inline) => `${inline.charAt(0).toUpperCase()}${inline.slice(1)} es una parte del corazón.`,
    functionOf: (inline) => `Función de ${inline}.`,
  },
  ar: {
    names: ['الأذين الأيمن', 'الأذين الأيسر', 'البطين الأيمن', 'البطين الأيسر', 'الأبهر', 'الشريان الرئوي', 'الوريد الرئوي', 'الوريد الأجوف العلوي', 'الوريد الأجوف السفلي', 'الحاجز بين الأذينين', 'الحاجز بين البطينين', 'العضلة القلبية'],
    inline: ['الأذين الأيمن', 'الأذين الأيسر', 'البطين الأيمن', 'البطين الأيسر', 'الأبهر', 'الشريان الرئوي', 'الوريد الرئوي', 'الوريد الأجوف العلوي', 'الوريد الأجوف السفلي', 'الحاجز بين الأذينين', 'الحاجز بين البطينين', 'العضلة القلبية'],
    common: ['حجرة الاستقبال اليمنى', 'حجرة الاستقبال اليسرى', 'حجرة الضخ اليمنى', 'حجرة الضخ اليسرى', 'الشريان الرئيسي الخارج من القلب', 'الشريان المتجه إلى الرئتين', 'الوريد القادم من الرئتين', 'وريد الجزء العلوي من الجسم', 'وريد الجزء السفلي من الجسم', 'الفاصل بين الأذينين', 'الفاصل بين البطينين', 'نسيج عضلة القلب'],
    partOfHeart: (inline) => `${inline} جزء من القلب.`,
    functionOf: (inline) => `وظيفة ${inline}.`,
  },
  am: {
    names: ['ቀኝ አትሪየም', 'ግራ አትሪየም', 'ቀኝ ቬንትሪክል', 'ግራ ቬንትሪክል', 'አኦርታ', 'የሳንባ ደም ወሳጅ', 'የሳንባ ደም መላሽ', 'የላይኛው ዋና ደም መላሽ', 'የታችኛው ዋና ደም መላሽ', 'የአትሪየም መለያ', 'የቬንትሪክል መለያ', 'የልብ ጡንቻ'],
    inline: ['ቀኝ አትሪየም', 'ግራ አትሪየም', 'ቀኝ ቬንትሪክል', 'ግራ ቬንትሪክል', 'አኦርታ', 'የሳንባ ደም ወሳጅ', 'የሳንባ ደም መላሽ', 'የላይኛው ዋና ደም መላሽ', 'የታችኛው ዋና ደም መላሽ', 'የአትሪየም መለያ', 'የቬንትሪክል መለያ', 'የልብ ጡንቻ'],
    common: ['የቀኝ መቀበያ ክፍል', 'የግራ መቀበያ ክፍል', 'የቀኝ መግፊያ ክፍል', 'የግራ መግፊያ ክፍል', 'ከልብ የሚወጣው ዋና ደም ወሳጅ', 'ወደ ሳንባ የሚሄድ ደም ወሳጅ', 'ከሳንባ የሚመጣ ደም መላሽ', 'የሰውነት የላይኛው ክፍል ደም መላሽ', 'የሰውነት የታችኛው ክፍል ደም መላሽ', 'በአትሪየሞች መካከል ያለ መለያ', 'በቬንትሪክሎች መካከል ያለ መለያ', 'የልብ ጡንቻ ህብረ ህዋስ'],
    partOfHeart: (inline) => `${inline} የልብ አካል ነው።`,
    functionOf: (inline) => `የ${inline} ተግባር።`,
  },
  om: {
    names: ['Atriiyemii mirgaa', 'Atriiyemii bitaa', 'Veentrikilii mirgaa', 'Veentrikilii bitaa', 'Aortaa', 'Aartarrii sombaa', 'Veynii sombaa', "Veynii kaavaa ol'aanaa", 'Veynii kaavaa gadi aanaa', 'Seektamii atriiyemii', 'Seektamii veentrikilii', 'Maashii onnee'],
    inline: ['atriiyemii mirgaa', 'atriiyemii bitaa', 'veentrikilii mirgaa', 'veentrikilii bitaa', 'aortaa', 'aartarrii sombaa', 'veynii sombaa', "veynii kaavaa ol'aanaa", 'veynii kaavaa gadi aanaa', 'seektamii atriiyemii', 'seektamii veentrikilii', 'maashii onnee'],
    common: ['Kutaa fudhatamaa mirgaa', 'Kutaa fudhatamaa bitaa', 'Kutaa dhiibbaa mirgaa', 'Kutaa dhiibbaa bitaa', 'Aartarrii guddaa onnee keessaa bahu', 'Aartarrii gara sombaatti deemu', 'Veynii sombaa irraa dhufu', "Veynii qaama ol'aanaa", 'Veynii qaama gadi aanaa', 'Seektamii atriiyemii gidduu jiru', 'Seektamii veentrikilii gidduu jiru', 'Hidda maashii onnee'],
    partOfHeart: (inline) => `${inline.charAt(0).toUpperCase()}${inline.slice(1)} kutaa onnee ti.`,
    functionOf: (inline) => `Hojii ${inline}.`,
  },
};

HEART_ORDER.forEach((slug, index) => {
  const map: StructureTranslationMap = {};
  CONTENT_LOCALES.forEach((locale) => {
    const copy = HEART_COPY[locale];
    map[locale] = {
      name: copy.names[index],
      commonName: copy.common[index],
      description: copy.partOfHeart(copy.inline[index]),
      function: copy.functionOf(copy.inline[index]),
    };
  });
  PROSE_TRANSLATIONS[slug] = map;
});

PROSE_TRANSLATIONS.heart = {
  fr: {
    name: 'Cœur',
    commonName: 'Le cœur',
    description: "Le cœur est un organe musculaire en forme de cône, de la taille d'un poing, qui pompe le sang dans tout le corps. Il comporte quatre cavités : deux oreillettes en haut et deux ventricules en bas.",
    function: 'Pompe le sang riche et pauvre en oxygène dans tout le corps par les artères et les veines.',
    clinicalRelevance: "Les maladies cardiaques sont la première cause de décès dans le monde. Comprendre l'anatomie du cœur est essentiel pour diagnostiquer et traiter les pathologies cardiovasculaires.",
  },
  es: {
    name: 'Corazón',
    commonName: 'El corazón',
    description: 'El corazón es un órgano muscular con forma de cono, del tamaño de un puño, que bombea sangre por todo el cuerpo. Tiene cuatro cavidades: dos aurículas arriba y dos ventrículos abajo.',
    function: 'Bombea sangre rica y pobre en oxígeno por todo el cuerpo a través de arterias y venas.',
    clinicalRelevance: 'Las enfermedades cardíacas son la principal causa de muerte en el mundo. Comprender la anatomía del corazón es esencial para diagnosticar y tratar las enfermedades cardiovasculares.',
  },
  ar: {
    name: 'القلب',
    commonName: 'القلب',
    description: 'القلب عضو عضلي مخروطي الشكل بحجم قبضة اليد يضخ الدم في جميع أنحاء الجسم. وله أربع حجرات: أذينان في الأعلى وبطينان في الأسفل.',
    function: 'يضخ الدم الغني بالأكسجين والفقير بالأكسجين في جميع أنحاء الجسم عبر الشرايين والأوردة.',
    clinicalRelevance: 'أمراض القلب هي السبب الرئيسي للوفاة في العالم. وفهم تشريح القلب ضروري لتشخيص الأمراض القلبية الوعائية وعلاجها.',
  },
  am: {
    name: 'ልብ',
    commonName: 'ልብ',
    description: 'ልብ እንደ ቡጢ መጠን ያለው፣ ሾጣጣ ቅርጽ ያለው ጡንቻማ አካል ሲሆን ደምን በሰውነት ሁሉ ያስተላልፋል። አራት ክፍሎች አሉት፦ ሁለት አትሪየሞች ከላይ እና ሁለት ቬንትሪክሎች ከታች።',
    function: 'በደም ወሳጅና ደም መላሽ ቱቦዎች በኩል ኦክስጅን የበዛበትንና ኦክስጅን የቀነሰበትን ደም በሰውነት ሁሉ ያሰራጫል።',
    clinicalRelevance: 'የልብ ሕመም በዓለም ላይ ዋነኛው የሞት መንስኤ ነው። የልብን አካላዊ አወቃቀር መረዳት የልብና የደም ቧንቧ ሕመሞችን ለመመርመርና ለማከም አስፈላጊ ነው።',
  },
  om: {
    name: 'Onnee',
    commonName: 'Onnee',
    description: "Onneen qaama maashii boca shaafii qabu, guddinni isaa qabnaan harkaa fakkaatu, kan dhiiga qaama guutuu keessa dhiibu dha. Kutaa afur qaba: atriiyemiiwwan lamaan ol jiran fi veentrikiliiwwan lamaan gadi jiran.",
    function: "Dhiiga oksijiinii baay'ee fi oksijiinii muraasa qabu aartarrii fi veyniiwwan keessatti qaama guutuu keessa dhiiba.",
    clinicalRelevance: "Dhukkubni onnee addunyaa irratti sababa du'aa jalqabaa ti. Hubannoon caasaa onnee dhukkuboota onnee fi ujummoo dhiigaa adda baasuuf fi yaaluuf barbaachisa.",
  },
};

PROSE_TRANSLATIONS.liver = {
  fr: {
    name: 'Foie',
    commonName: 'Le foie',
    description: "Le foie est le plus grand organe interne et la plus grande glande du corps. Il est situé dans la partie supérieure droite de l'abdomen, sous le diaphragme, et se divise en un lobe droit plus volumineux et un lobe gauche plus petit, avec les lobes caudé et carré entre eux.",
    function: "Transforme les nutriments absorbés par l'intestin, produit la bile nécessaire à la digestion des graisses, stocke le glycogène et les vitamines et détoxifie les médicaments et autres substances transportées par le sang.",
    clinicalRelevance: "Les maladies du foie, comme la cirrhose et l'hépatite virale, peuvent altérer ces fonctions. Comme le foie reçoit le sang du tube digestif par la veine porte, les substances absorbées par l'intestin lui parviennent en premier.",
  },
  es: {
    name: 'Hígado',
    commonName: 'El hígado',
    description: 'El hígado es el órgano interno más grande y la glándula más grande del cuerpo. Se encuentra en la parte superior derecha del abdomen, bajo el diafragma, y se divide en un lóbulo derecho más grande y un lóbulo izquierdo más pequeño, con los lóbulos caudado y cuadrado entre ellos.',
    function: 'Procesa los nutrientes absorbidos por el intestino, produce bilis para la digestión de las grasas, almacena glucógeno y vitaminas y detoxifica los fármacos y otras sustancias transportadas por la sangre.',
    clinicalRelevance: 'Las enfermedades hepáticas, como la cirrosis y la hepatitis viral, pueden alterar estas funciones. Como el hígado recibe sangre del tubo digestivo a través de la vena porta, las sustancias absorbidas por el intestino llegan primero a él.',
  },
  ar: {
    name: 'الكبد',
    commonName: 'الكبد',
    description: 'الكبد هو أكبر عضو داخلي وأكبر غدة في الجسم. يقع في أعلى يمين البطن تحت الحجاب الحاجز، وينقسم إلى فص أيمن أكبر وفص أيسر أصغر، ويقع بينهما الفص المذنّب والفص المربع.',
    function: 'يعالج العناصر الغذائية الممتصة من الأمعاء، وينتج الصفراء لهضم الدهون، ويخزّن الغليكوجين والفيتامينات، ويزيل سمية الأدوية والمواد الأخرى المحمولة في الدم.',
    clinicalRelevance: 'يمكن أن تضعف أمراض الكبد مثل التليف والالتهاب الكبدي الفيروسي هذه الوظائف. ولأن الكبد يتلقى الدم من الجهاز الهضمي عبر الوريد البابي، فإن المواد الممتصة من الأمعاء تصل إليه أولًا.',
  },
  am: {
    name: 'ጉበት',
    commonName: 'ጉበት',
    description: 'ጉበት በሰውነት ውስጥ ትልቁ የውስጥ አካልና ትልቁ ግራንድ ነው። በሆድ የላይኛው ቀኝ ክፍል ከድያፍራም በታች ይገኛል፤ በትልቁ የቀኝ ፍሬና በትንሹ የግራ ፍሬ ይከፈላል፣ በመካከላቸውም ካውዴትና ኳድሬት ፍሬዎች አሉ።',
    function: 'ከአንጀት የተቀበሉ ንጥረ ነገሮችን ያቀናብራል፣ ስብን ለማዋል ሳፍራ (ቢል) ይፈጥራል፣ ግላይኮጅንና ቫይታሚኖችን ያከማቻል፣ በደም የሚጓጓዙ መድኃኒቶችንና ሌሎች ንጥረ ነገሮችንም መርዝ ያስወግዳል።',
    clinicalRelevance: 'እንደ ሲሮሲስና የቫይረስ ሄፓታይተስ ያሉ የጉበት ሕመሞች እነዚህን ተግባራት ያዳክማሉ። ጉበት ከምግብ መፈጨት ቱቦ የሚመጣውን ደም በፖርታል ደም መላሽ ስለሚቀበል፣ ከአንጀት የተቀበሉ ንጥረ ነገሮች መጀመሪያ ወደ ጉበት ይደርሳሉ።',
  },
  om: {
    name: 'Tiruu',
    commonName: 'Tiruu',
    description: "Tiruu qaama keessaa guddaa fi glandii guddaa qaamaa ti. Gara gubbaa mirga garaa jalatti diaphragmii jira; loonii mirgaa guddaa fi loonii bitaa xiqqaatti qoodama, gidduudis looniiwwan kaawdeetii fi kuwaadraatii jiru.",
    function: "Nyaata garaa irraa fudhatame qindeessa, cooma bulchuuf saffara oomisha, gilkoojiinii fi vitaaminiiwwan kuusa, akkasumas qoricha fi wantoota dhiigaan geeffamanii summaa irraa qulqulleessa.",
    clinicalRelevance: "Dhukkubni tiruu akka siroosisii fi hepatitis vaayirasii ta'e hojii kana miidhuu danda'a. Tiruun dhiiga ujummoo nyaataa irraa veynii poortaaliin fudhata waan ta'eef, wantoonni garaa irraa fudhataman dursee isa bira ga'u.",
  },
};

PROSE_TRANSLATIONS['right-lobe-of-liver'] = {
  fr: {
    name: 'Lobe droit du foie',
    description: "Le lobe droit est le plus grand des deux lobes principaux du foie. Dans ce modèle, il est représenté par ses quatre segments droits (antéro-inférieur, antéro-supérieur, postéro-inférieur et postéro-supérieur).",
    function: 'Constitue la majeure partie de la masse fonctionnelle du foie.',
  },
  es: {
    name: 'Lóbulo derecho del hígado',
    description: 'El lóbulo derecho es el mayor de los dos lóbulos principales del hígado. En este modelo está representado por sus cuatro segmentos derechos (anteroinferior, anterosuperior, posteroinferior y posterosuperior).',
    function: 'Constituye la mayor parte de la masa funcional del hígado.',
  },
  ar: {
    name: 'الفص الأيمن من الكبد',
    description: 'الفص الأيمن هو أكبر الفصين الرئيسيين في الكبد. ويُمثَّل في هذا النموذج بأجزائه الأربعة اليمنى (الأمامي السفلي، والأمامي العلوي، والخلفي السفلي، والخلفي العلوي).',
    function: 'يشكّل الجزء الأكبر من الكتلة الوظيفية للكبد.',
  },
  am: {
    name: 'የጉበት ቀኝ ፍሬ',
    description: 'የቀኝ ፍሬ ከሁለቱ ዋና የጉበት ፍሬዎች ትልቁ ነው። በዚህ ሞዴል ውስጥ በአራቱ የቀኝ ክፍሎቹ (የፊት ታች፣ የፊት ላይ፣ የኋላ ታች እና የኋላ ላይ) ይወከላል።',
    function: 'የጉበትን አብዛኛው የተግባር ክብደት ይይዛል።',
  },
  om: {
    name: 'Loonii mirgaa tiruu',
    description: "Loonii mirgaa looniiwwan ijoo tiruu lamaan keessaa guddaa dha. Moodeela kana keessatti kutaa mirgaa afurii (gadiin duraa, ol duraa, gadiin duubaa fi ol duubaa) tiin bakka bu'a.",
    function: 'Hanga hojii tiruu irra caalaa uuma.',
  },
};

PROSE_TRANSLATIONS['left-lobe-of-liver'] = {
  fr: {
    name: 'Lobe gauche du foie',
    description: "Le lobe gauche est le plus petit des lobes principaux du foie. Sur la face antérieure, il est séparé du lobe droit par le ligament falciforme. Dans ce modèle, il est représenté par ses segments latéral et médial.",
    function: 'Contribue aux fonctions sécrétoires et métaboliques du foie.',
  },
  es: {
    name: 'Lóbulo izquierdo del hígado',
    description: 'El lóbulo izquierdo es el más pequeño de los lóbulos principales del hígado. En la cara anterior está separado del lóbulo derecho por el ligamento falciforme. En este modelo está representado por sus segmentos lateral y medial.',
    function: 'Contribuye a las funciones secretoras y metabólicas del hígado.',
  },
  ar: {
    name: 'الفص الأيسر من الكبد',
    description: 'الفص الأيسر هو أصغر الفصين الرئيسيين في الكبد. ينفصل عن الفص الأيمن على السطح الأمامي بالرباط المنجلي. ويُمثَّل في هذا النموذج بأجزائه الوحشية والإنسية.',
    function: 'يساهم في الوظائف الإفرازية والأيضية للكبد.',
  },
  am: {
    name: 'የጉበት ግራ ፍሬ',
    description: 'የግራ ፍሬ ከዋና የጉበት ፍሬዎች ትንሹ ነው። በፊት በኩል ከቀኝ ፍሬ በፋልሲፎርም ጅማት ይለያል። በዚህ ሞዴል ውስጥ በጎንና በመካከለኛ ክፍሎቹ ይወከላል።',
    function: 'ለጉበት የመፍጨትና የሜታቦሊዝም ተግባራት ያገለግላል።',
  },
  om: {
    name: 'Loonii bitaa tiruu',
    description: "Loonii bitaa looniiwwan ijoo tiruu keessaa xiqqaa dha. Fuula duraa irratti loonii mirgaa irraa ligaamentii faalsiifoormiin adda ba'a. Moodeela kana keessatti kutaa cinaachaa fi gidduu tiin bakka bu'a.",
    function: "Hojii dhangala'aa fi metaboolizimii tiruu keessatti gumaacha.",
  },
};

PROSE_TRANSLATIONS['caudate-lobe-of-liver'] = {
  fr: {
    name: 'Lobe caudé du foie',
    description: "Le lobe caudé est un petit lobe de la face postérieure du foie, situé entre la veine cave inférieure et la fissure du ligament veineux.",
    function: "Reçoit le sang des branches gauche et droite de la veine porte et se draine directement dans la veine cave inférieure par ses propres veines hépatiques courtes.",
  },
  es: {
    name: 'Lóbulo caudado del hígado',
    description: 'El lóbulo caudado es un lóbulo pequeño de la cara posterior del hígado, situado entre la vena cava inferior y la fisura del ligamento venoso.',
    function: 'Recibe sangre de las ramas izquierda y derecha de la vena porta y drena directamente en la vena cava inferior a través de sus propias venas hepáticas cortas.',
  },
  ar: {
    name: 'الفص المذنّب من الكبد',
    description: 'الفص المذنّب فص صغير على السطح الخلفي للكبد، يقع بين الوريد الأجوف السفلي وشق الرباط الوريدي.',
    function: 'يتلقى الدم من الفرعين الأيسر والأيمن للوريد البابي ويصبّ مباشرة في الوريد الأجوف السفلي عبر أوردته الكبدية القصيرة.',
  },
  am: {
    name: 'የጉበት ካውዴት ፍሬ',
    description: 'ካውዴት ፍሬ በጉበት የኋላ ገጽ ላይ ያለ ትንሽ ፍሬ ሲሆን በታችኛው ዋና ደም መላሽና በሊጋመንተም ቬኖሱም ስንጥቅ መካከል ይገኛል።',
    function: 'ከፖርታል ደም መላሽ የግራና የቀኝ ቅርንጫፎች ደም ይቀበላል፤ በራሱ አጭር የጉበት ደም መላሾች በቀጥታ ወደ ታችኛው ዋና ደም መላሽ ያፈሳል።',
  },
  om: {
    name: 'Loonii kaawdeetii tiruu',
    description: "Loonii kaawdeetii loonii xiqqaa fuula duubaa tiruu irratti argamu, veynii kaavaa gadi aanaa fi dhodhoo ligaamentii veynoosumii gidduu jiru dha.",
    function: "Dhiiga damee bitaa fi mirga veynii poortaalii irraa fudhata, veeynii gabaabaa tiruu ofii isaatiin kallattiin veynii kaavaa gadi aanaatti dhangalaasa.",
  },
};

PROSE_TRANSLATIONS['quadrate-lobe-of-liver'] = {
  fr: {
    name: 'Lobe carré du foie',
    description: "Le lobe carré est un petit lobe de la face inférieure du foie, limité par la fosse de la vésicule biliaire et la fissure du ligament rond.",
    function: 'Forme une partie de la face viscérale du foie entre la vésicule biliaire et le ligament rond.',
  },
  es: {
    name: 'Lóbulo cuadrado del hígado',
    description: 'El lóbulo cuadrado es un lóbulo pequeño de la cara inferior del hígado, limitado por la fosa de la vesícula biliar y la fisura del ligamento redondo.',
    function: 'Forma parte de la cara visceral del hígado entre la vesícula biliar y el ligamento redondo.',
  },
  ar: {
    name: 'الفص المربع من الكبد',
    description: 'الفص المربع فص صغير على السطح السفلي للكبد، يحده حفرة المرارة وشق الرباط المدوّر.',
    function: 'يشكّل جزءًا من السطح الحشوي للكبد بين المرارة والرباط المدوّر.',
  },
  am: {
    name: 'የጉበት ኳድሬት ፍሬ',
    description: 'ኳድሬት ፍሬ በጉበት የታችኛው ገጽ ላይ ያለ ትንሽ ፍሬ ሲሆን በሰፊው ቢል ከረጢት ጉድጓድና በክብ ጅማት ስንጥቅ ይወሰናል።',
    function: 'በጉበት የውስጥ ገጽ ላይ በቢል ከረጢትና በክብ ጅማት መካከል ያለውን ክፍል ይፈጥራል።',
  },
  om: {
    name: 'Loonii kuwaadraatii tiruu',
    description: "Loonii kuwaadraatii loonii xiqqaa fuula gadi aanaa tiruu irratti argamu, boolla korojoo saffaraa fi dhodhoo ligaamentii geengoo tiin daangeffame dha.",
    function: 'Kutaa fuula keessoo tiruu korojoo saffaraa fi ligaamentii geengoo gidduu jiru uuma.',
  },
};

PROSE_TRANSLATIONS['falciform-ligament'] = {
  fr: {
    name: 'Ligament falciforme',
    description: "Le ligament falciforme est un repli péritonéal qui fixe le foie au diaphragme et à la paroi abdominale antérieure. Son bord libre contient le ligament rond.",
    function: 'Maintient le foie en position et marque la séparation antérieure entre les lobes droit et gauche.',
  },
  es: {
    name: 'Ligamento falciforme',
    description: 'El ligamento falciforme es un pliegue peritoneal que fija el hígado al diafragma y a la pared abdominal anterior. Su borde libre contiene el ligamento redondo.',
    function: 'Mantiene el hígado en su posición y marca la separación anterior entre los lóbulos derecho e izquierdo.',
  },
  ar: {
    name: 'الرباط المنجلي',
    description: 'الرباط المنجلي ثنية صفاقية تثبّت الكبد بالحجاب الحاجز وجدار البطن الأمامي. ويحتوي حافته الحرة على الرباط المدوّر.',
    function: 'يحفظ الكبد في موضعه ويحدد الفصل الأمامي بين الفصين الأيمن والأيسر.',
  },
  am: {
    name: 'ፋልሲፎርም ጅማት',
    description: 'ፋልሲፎርም ጅማት ጉበትን ከድያፍራምና ከሆድ የፊት ግድግዳ ጋር የሚያስር የፔሪቶኒየም እጥፋት ነው። ነፃ ጠርዙ ክብ ጅማትን ይይዛል።',
    function: 'ጉበትን በቦታው ይይዛል፤ በቀኝና በግራ ፍሬዎች መካከል ያለውን የፊት መለያም ያመለክታል።',
  },
  om: {
    name: 'Ligaamentii faalsiifoormii',
    description: 'Ligaamentiin faalsiifoormii dhuunfaa peetirooniyeemii tiruu diaphragmii fi dallaa garaa duraa waliin hidhu dha. Qarqara bilisaa isaa ligaamentii geengoo qaba.',
    function: "Tiruu bakka isaa irratti qabata, adda ba'iinsa fuula duraa loonii mirgaa fi bitaa gidduu jiru mallattoo godha.",
  },
};

PROSE_TRANSLATIONS['round-ligament-of-liver'] = {
  fr: {
    name: 'Ligament rond du foie',
    description: "Le ligament rond est le reste fibreux de la veine ombilicale ; il court dans le bord libre du ligament falciforme, du foie à l'ombilic.",
    function: "Ne transporte plus de sang après la naissance ; il persiste comme un cordon fibreux sur la face viscérale du foie.",
  },
  es: {
    name: 'Ligamento redondo del hígado',
    description: 'El ligamento redondo es el resto fibroso de la vena umbilical; discurre en el borde libre del ligamento falciforme, desde el hígado hasta el ombligo.',
    function: 'Ya no transporta sangre después del nacimiento; persiste como un cordón fibroso en la cara visceral del hígado.',
  },
  ar: {
    name: 'الرباط المدوّر للكبد',
    description: 'الرباط المدوّر هو البقايا الليفية للوريد السري، ويمتد في الحافة الحرة للرباط المنجلي من الكبد إلى السرة.',
    function: 'لم يعد ينقل الدم بعد الولادة؛ ويبقى حبلًا ليفيًا على السطح الحشوي للكبد.',
  },
  am: {
    name: 'የጉበት ክብ ጅማት',
    description: 'ክብ ጅማት የእናት ገመድ ደም መላሽ ፋይብሮስ ቅሪት ነው፤ ከጉበት እስከ እምብርት በፋልሲፎርም ጅማት ነፃ ጠርዝ ውስጥ ይሄዳል።',
    function: 'ከተወለደ በኋላ ደም አያስተላልፍም፤ በጉበት የውስጥ ገጽ ላይ እንደ ፋይብሮስ ገመድ ይቀጥላል።',
  },
  om: {
    name: 'Ligaamentii geengoo tiruu',
    description: 'Ligaamentiin geengoo hafuura veynii bukoo ti; qarqara bilisaa ligaamentii faalsiifoormii keessatti tiruu irraa hanga bukoonni deema.',
    function: "Erga dhaloota booda dhiiga hin geeffamu; fuula keessoo tiruu irratti akka funyoo faayibiroosii ta'ee hafa.",
  },
};

PROSE_TRANSLATIONS['coronary-ligament-of-liver'] = {
  fr: {
    name: 'Ligament coronaire du foie',
    description: 'Le ligament coronaire est le reflet du péritoine entre le foie et le diaphragme qui entoure la zone nue du foie.',
    function: 'Fixe la face postérieure du foie au diaphragme.',
  },
  es: {
    name: 'Ligamento coronario del hígado',
    description: 'El ligamento coronario es el repliegue del peritoneo entre el hígado y el diafragma que rodea la zona desnuda del hígado.',
    function: 'Fija la cara posterior del hígado al diafragma.',
  },
  ar: {
    name: 'الرباط التاجي للكبد',
    description: 'الرباط التاجي هو انعكاس الصفاق بين الكبد والحجاب الحاجز ويحيط بالمنطقة العارية من الكبد.',
    function: 'يثبّت السطح الخلفي للكبد بالحجاب الحاجز.',
  },
  am: {
    name: 'የጉበት ዘውድ ጅማት',
    description: 'ዘውድ ጅማት በጉበትና በድያፍራም መካከል ያለው የፔሪቶኒየም እጥፋት ሲሆን ጉበትን የራቁቱን ክፍል ይከብባል።',
    function: 'የጉበትን የኋላ ገጽ ከድያፍራም ጋር ያስራል።',
  },
  om: {
    name: 'Ligaamentii koonarii tiruu',
    description: "Ligaamentiin koonarii naanna'aa peetirooniyeemii tiruu fi diaphragmii gidduu jiru, bakka qullaa tiruu marsu dha.",
    function: 'Fuula duubaa tiruu diaphragmii waliin hidha.',
  },
};

PROSE_TRANSLATIONS['triangular-ligament-of-liver'] = {
  fr: {
    name: 'Ligament triangulaire du foie',
    description: "Les ligaments triangulaires sont les extrémités latérales pointues du ligament coronaire, aux extrémités droite et gauche du foie.",
    function: 'Ancrent les marges extrêmes droite et gauche du foie au diaphragme.',
  },
  es: {
    name: 'Ligamento triangular del hígado',
    description: 'Los ligamentos triangulares son los extremos laterales puntiagudos del ligamento coronario, en los extremos derecho e izquierdo del hígado.',
    function: 'Anclan los márgenes extremos derecho e izquierdo del hígado al diafragma.',
  },
  ar: {
    name: 'الرباط المثلثي للكبد',
    description: 'الأربطة المثلثية هي الأطراف الجانبية المدببة للرباط التاجي عند الطرفين الأيمن والأيسر للكبد.',
    function: 'تثبّت الحدين الأيمن والأيسر للكبد بالحجاب الحاجز.',
  },
  am: {
    name: 'የጉበት ትሪያንግል ጅማት',
    description: 'ትሪያንግል ጅማቶች በጉበት ቀኝና ግራ ጫፎች ላይ የዘውድ ጅማት ሹል የጎን ጫፎች ናቸው።',
    function: 'የጉበትን የቀኝና የግራ ጫፎች ከድያፍራም ጋር ያስራሉ።',
  },
  om: {
    name: 'Ligaamentii saddeetee tiruu',
    description: "Ligaamentiiwwan saddeetee qarqaroota cinaachaa qarqara ligaamentii koonarii, qarqara mirgaa fi bitaa tiruu irratti argaman, qara yaa'oo qabu dha.",
    function: 'Daangeffannaa mirgaa fi bitaa tiruu diaphragmii waliin hidhu.',
  },
};

PROSE_TRANSLATIONS['ligamentum-venosum'] = {
  fr: {
    name: 'Ligament veineux',
    description: "Le ligament veineux est le reste fibreux du ductus venosus, situé dans la fissure entre le lobe caudé et le lobe gauche.",
    function: "Ne transporte plus de sang après la naissance ; il marque le trajet du ductus venosus depuis la veine ombilicale jusqu'à la veine cave inférieure.",
  },
  es: {
    name: 'Ligamento venoso',
    description: 'El ligamento venoso es el resto fibroso del conducto venoso, situado en la fisura entre el lóbulo caudado y el lóbulo izquierdo.',
    function: 'Ya no transporta sangre después del nacimiento; marca el trayecto del conducto venoso desde la vena umbilical hasta la vena cava inferior.',
  },
  ar: {
    name: 'الرباط الوريدي',
    description: 'الرباط الوريدي هو البقايا الليفية للقناة الوريدية، ويقع في الشق بين الفص المذنّب والفص الأيسر.',
    function: 'لم يعد ينقل الدم بعد الولادة؛ ويحدد مسار القناة الوريدية من الوريد السري إلى الوريد الأجوف السفلي.',
  },
  am: {
    name: 'ሊጋመንተም ቬኖሱም',
    description: 'ሊጋመንተም ቬኖሱም የዱክተስ ቬኖሱስ ፋይብሮስ ቅሪት ሲሆን በካውዴት ፍሬና በግራ ፍሬ መካከል ባለው ስንጥቅ ውስጥ ይገኛል።',
    function: 'ከተወለደ በኋላ ደም አያስተላልፍም፤ ዱክተስ ቬኖሱስ ከእናት ገመድ ደም መላሽ ወደ ታችኛው ዋና ደም መላሽ የሄደበትን መንገድ ያመለክታል።',
  },
  om: {
    name: 'Ligaamentii veynoosumii',
    description: 'Ligaamentiin veynoosumii hafuura duubtoos veynoosusii ti, dhodhoo loonii kaawdeetii fi loonii bitaa gidduu jiru keessa jira.',
    function: 'Erga dhaloota booda dhiiga hin geeffamu; karaa duubtoos veynoosusii veynii bukoo irraa hanga veynii kaavaa gadi aanaatti geessu mallattoo godha.',
  },
};

PROSE_TRANSLATIONS['hepatoduodenal-ligament'] = {
  fr: {
    name: 'Ligament hépatoduodénal',
    description: "Le ligament hépatoduodénal est le bord libre du petit omentum, tendu du hile hépatique à la première partie du duodénum. Il contient la triade portale : la veine porte, l'artère hépatique propre et le canal cholédoque.",
    function: 'Conduit la triade portale entre le foie et le duodénum.',
  },
  es: {
    name: 'Ligamento hepatoduodenal',
    description: 'El ligamento hepatoduodenal es el borde libre del omento menor, que se extiende desde el hilio hepático hasta la primera porción del duodeno. Contiene la tríada portal: la vena porta, la arteria hepática propia y el conducto colédoco.',
    function: 'Conduce la tríada portal entre el hígado y el duodeno.',
  },
  ar: {
    name: 'الرباط الكبدي الاثنا عشري',
    description: 'الرباط الكبدي الاثنا عشري هو الحافة الحرة للثرب الصغير، ويمتد من سرة الكبد إلى الجزء الأول من الاثنا عشري. ويحتوي على الثلاثي البابي: الوريد البابي والشريان الكبدي الأصلي والقناة الصفراوية المشتركة.',
    function: 'ينقل الثلاثي البابي بين الكبد والاثنا عشري.',
  },
  am: {
    name: 'ሄፓቶዱኦዴናል ጅማት',
    description: 'ሄፓቶዱኦዴናል ጅማት የትንሹ ኦሜንተም ነፃ ጠርዝ ሲሆን ከጉበት በር እስከ ዱኦዲነም የመጀመሪያ ክፍል ይዘልቃል። የፖርታል ሶስትዮሽን ይይዛል፦ ፖርታል ደም መላሽ፣ የጉበት ደም ወሳጅና የቢል ቱቦ።',
    function: 'በጉበትና በዱኦዲነም መካከል የፖርታል ሶስትዮሽን ያስተላልፋል።',
  },
  om: {
    name: 'Ligaamentii hepatoduudeenaal',
    description: 'Ligaamentiin hepatoduudeenaal qarqara bilisaa omentum xiqqaa ti, porta hepatis irraa hanga kutaa jalqabaa duudeenamii geessa. Triyaadii poortaalii qaba: veynii poortaalii, aartarrii tiruu fi ujummoo saffaraa.',
    function: 'Triyaadii poortaalii tiruu fi duudeenamii gidduu geessa.',
  },
};

PROSE_TRANSLATIONS.kidney = {
  fr: {
    name: 'Rein',
    commonName: 'Les reins',
    description: "Les reins sont des organes pairs en forme de haricot du système urinaire, situés derrière le péritoine de part et d'autre de la colonne vertébrale. Chaque rein possède un cortex externe et une médulla interne, qui se draine dans le bassinet puis dans l'uretère.",
    function: "Filtrent le sang et éliminent les déchets et l'excès d'eau sous forme d'urine, et aident à réguler l'équilibre hydrique et électrolytique, l'équilibre acido-basique et la pression artérielle.",
    clinicalRelevance: "La fonction rénale peut être réduite par le diabète, l'hypertension et l'inflammation, et des calculs ou une obstruction peuvent bloquer l'écoulement de l'urine. Une perte sévère de fonction est traitée par dialyse ou transplantation.",
  },
  es: {
    name: 'Riñón',
    commonName: 'Los riñones',
    description: 'Los riñones son órganos pares con forma de alubia del sistema urinario que se sitúan detrás del peritoneo, a ambos lados de la columna vertebral. Cada riñón tiene una corteza externa y una médula interna, que drena en la pelvis renal y luego en el uréter.',
    function: 'Filtran la sangre y eliminan los desechos y el exceso de agua en forma de orina, y ayudan a regular el equilibrio de líquidos y electrolitos, el equilibrio ácido-base y la presión arterial.',
    clinicalRelevance: 'La función renal puede reducirse por la diabetes, la hipertensión y la inflamación, y los cálculos o la obstrucción pueden bloquear el flujo de orina. La pérdida grave de función se trata con diálisis o trasplante.',
  },
  ar: {
    name: 'الكلى',
    commonName: 'الكليتان',
    description: 'الكليتان عضوان مزدوجان بشكل حبة الفاصولياء من الجهاز البولي، يقعان خلف الصفاق على جانبي العمود الفقري. ولكل كلية قشرة خارجية ولب داخلي يصبّ في حوض الكلية ثم في الحالب.',
    function: 'تُرشّح الدم وتزيل الفضلات والماء الزائد على شكل بول، وتساعد على تنظيم توازن السوائل والشوارد والتوازن الحمضي القاعدي وضغط الدم.',
    clinicalRelevance: 'قد تتراجع وظيفة الكلى بسبب السكري وارتفاع ضغط الدم والالتهاب، وقد تؤدي الحصيات أو الانسداد إلى إعاقة تدفق البول. ويُعالج الفقدان الشديد للوظيفة بالغسيل الكلوي أو الزرع.',
  },
  am: {
    name: 'ኩላሊት',
    commonName: 'ኩላሊቶች',
    description: 'ኩላሊቶች በአከርካሪ አምድ በሁለቱም በኩል ከፔሪቶኒየም በስተጀርባ የሚገኙ ጥንድ የባቄላ ቅርጽ ያላቸው የሽንት ሥርዓት አካላት ናቸው። እያንዳንዱ ኩላሊት የውጭ ኮርቴክስና የውስጥ ሜዱላ አለው፤ ወደ ኩላሊት ማጠራቀሚያና ከዚያ ወደ ሽንት ቱቦ ያፈሳል።',
    function: 'ደምን ያጣራሉ፤ ቆሻሻና ከመጠን በላይ ውሃን በሽንት መልክ ያስወግዳሉ፤ የፈሳሽና የኤሌክትሮላይት ሚዛን፣ የአሲድ-ቤዝ ሚዛንና የደም ግፊት ቁጥጥር ላይም ይረዳሉ።',
    clinicalRelevance: 'የኩላሊት ተግባር በስኳር በሽታ፣ በደም ግፊትና በእብጠት ሊቀንስ ይችላል፤ ጠጠር ወይም መዘጋት የሽንት ፍሰትን ሊያግድ ይችላል። ከባድ የተግባር መቀነስ በዳያሊሲስ ወይም በኩላሊት ንቅለ ተከላ ይታከማል።',
  },
  om: {
    name: 'Kalee',
    commonName: 'Kaleewwan',
    description: "Kaleewwan qaama urinaa boca baaqelaa qaban, duuba peetirooniyeemii, cinaachaa lafee dugdaa lamaan irratti argaman, dha. Kaleen tokkoon tokkoon korteksii alaa fi medullaa keessaa qaba; gara basonii kalee sana booda gara ujummoo fincaanii dhangala'a.",
    function: "Dhiiga calalu, afuura fi bishaan dhaalaa ta'ee hafe akka fincaaniitti baasu, akkasumas madaallii bishaanii fi elektiroolayitii, madaallii asiidii-beezii fi dhiibbaa dhiigaa toochisuuf gargaaru.",
    clinicalRelevance: "Hojii kalee dhibee sukkaaraa, dhiibbaa dhiigaa ol'aanaa fi ijaarsiin hir'achuu danda'a; dhagaan ykn cufamuummaan yaa'ii fincaanii dhorkuu danda'a. Hojii baay'ee hir'achuu daayalisisiin ykn kuduraa kaleetiin yaalama.",
  },
};

PROSE_TRANSLATIONS.brain = {
  fr: {
    name: 'Cerveau',
    commonName: 'Le cerveau',
    description: "Le cerveau est l'organe du système nerveux central enfermé dans le crâne. Il se compose du cerveau proprement dit (cérébrum), du cervelet et du tronc cérébral, et se continue en bas par la moelle spinale.",
    function: "Reçoit et intègre les informations sensorielles, génère les commandes motrices et soutient la cognition, la mémoire et les émotions, ainsi que la régulation de la respiration, du rythme cardiaque et d'autres fonctions vitales.",
    clinicalRelevance: "Le cerveau dépend d'un apport sanguin constant. Un accident vasculaire cérébral, une hémorragie ou un traumatisme peuvent affecter durablement les fonctions de la région lésée.",
  },
  es: {
    name: 'Cerebro',
    commonName: 'El cerebro',
    description: 'El cerebro es el órgano del sistema nervioso central encerrado en el cráneo. Consta del cerebro (telencéfalo), el cerebelo y el tronco encefálico, y se continúa hacia abajo con la médula espinal.',
    function: 'Recibe e integra la información sensorial, genera órdenes motoras y sostiene la cognición, la memoria y las emociones, así como la regulación de la respiración, la frecuencia cardíaca y otras funciones vitales.',
    clinicalRelevance: 'El cerebro depende de un aporte sanguíneo constante. El ictus, la hemorragia y el traumatismo pueden afectar de forma permanente a las funciones de la región dañada.',
  },
  ar: {
    name: 'الدماغ',
    commonName: 'الدماغ',
    description: 'الدماغ هو عضو الجهاز العصبي المركزي المحصور داخل الجمجمة. ويتكوّن من المخ والمخيخ وجذع الدماغ، ويتصل من الأسفل بالحبل الشوكي.',
    function: 'يستقبل المعلومات الحسية ويكاملها، ويولّد الأوامر الحركية، ويدعم الإدراك والذاكرة والعاطفة، فضلًا عن تنظيم التنفس ونظم القلب وغيرها من الوظائف الحيوية.',
    clinicalRelevance: 'يعتمد الدماغ على إمداد دموي مستمر. ويمكن أن تؤثر السكتة الدماغية والنزف والإصابة الرضية بشكل دائم في وظائف المنطقة المصابة.',
  },
  am: {
    name: 'አንጎል',
    commonName: 'አንጎል',
    description: 'አንጎል በራስ ቅል ውስጥ የተከበበ የማዕከላዊ ነርቭ ሥርዓት አካል ነው። ከሴሬብረም፣ ከሴሬቤለምና ከአንጎል ግንድ የተዋቀረ ሲሆን ከታች ከአከርካሪ ገመድ ጋር ይቀጥላል።',
    function: 'የስሜት መረጃዎችን ይቀበላልና ያቀናጃል፣ የእንቅስቃሴ ትዕዛዞችን ይፈጥራል፣ እውቀት፣ ትውስታና ስሜትን ይደግፋል፤ እንዲሁም የመተንፈስ፣ የልብ ምትና ሌሎች ወሳኝ ተግባራትን ቁጥጥር ያደርጋል።',
    clinicalRelevance: 'አንጎል ያለማቋረጥ የሚመጣ የደም አቅርቦት ይፈልጋል። ስትሮክ፣ የደም መፍሰስና የግጭት ጉዳት የተጎዳውን ክፍል ተግባራት በቋሚነት ሊነኩ ይችላሉ።',
  },
  om: {
    name: 'Sammuu',
    commonName: 'Sammuu',
    description: 'Sammuun qaama sirna nervousii giddugaleessaa, laphee keessa cufamee jiru ti. Cerebrum, cerebelum fi hundee sammuu irraa ijaarama; gadi immoo xiinjiree dugdaa waliin wal qabata.',
    function: 'Odeeffannoo miiraa fudhata, walitti qindeessa, ajaja sochii uuma, beekumsa, yaadannoo fi miira deeggara; akkasumas hargansuu, rukuttaa onnee fi hojiilee jireenyaa biroo toocha.',
    clinicalRelevance: "Sammuun dhiiga yeroo hunda argachuu barbaada. Istirookii, dhiigni dhangala'u fi miidhaan rukuttaa kutaa miidhame hojii isaa dhaabbataan miidhuu danda'a.",
  },
};

PROSE_TRANSLATIONS.skull = {
  fr: {
    name: 'Crâne',
    description: "Le crâne est la charpente osseuse de la tête. Il comprend la boîte crânienne, qui renferme le cerveau, et le squelette facial, qui soutient le visage et forme les orbites, la cavité nasale et les mâchoires.",
    function: "Protège le cerveau et les organes de la vue, de l'ouïe, de l'odorat et du goût, soutient le visage et sert d'insertion aux muscles de la mastication et de l'expression faciale.",
  },
  es: {
    name: 'Cráneo',
    description: 'El cráneo es el armazón óseo de la cabeza. Consta del neurocráneo, que encierra el cerebro, y del esqueleto facial, que sostiene la cara y forma las órbitas, la cavidad nasal y las mandíbulas.',
    function: 'Protege el cerebro y los órganos de la visión, la audición, el olfato y el gusto, sostiene la cara y sirve de inserción a los músculos de la masticación y de la expresión facial.',
  },
  ar: {
    name: 'الجمجمة',
    description: 'الجمجمة هي الهيكل العظمي للرأس. وتتكون من القحف الذي يحيط بالدماغ والهيكل العظمي للوجه الذي يدعم الوجه ويشكّل الحجاجين والتجويف الأنفي والفكين.',
    function: 'تحمي الدماغ وأعضاء البصر والسمع والشم والتذوق، وتدعم الوجه، وتوفر مرتكزًا لعضلات المضغ وتعبيرات الوجه.',
  },
  am: {
    name: 'የራስ ቅል',
    description: 'የራስ ቅል የራስ የአጥንት መዋቅር ነው። አንጎልን የሚሸፍነውን የራስ ቅል ሳጥንና ፊቱን የሚደግፍ፣ የዓይን ጉድጓዶችን፣ የአፍንጫ ክፍልንና መንጋጋዎችን የሚፈጥር የፊት አጥንትን ያካትታል።',
    function: 'አንጎልንና የማየት፣ የመስማት፣ የማሽተትና የመቅመስ አካላትን ይጠብቃል፣ ፊቱን ይደግፋል፣ ለማምጥና ለፊት ገጽታ ጡንቻዎችም መያዣ ይሆናል።',
  },
  om: {
    name: 'Lafee mataa',
    description: 'Lafeen mataa caasaa lafee mataa ti. Sanduuqa lafee mataa sammuu marsu fi lafee fuulaa kan fuula deeggaru, boolla ijaa, boolla funyaanaa fi aantee uumu of keessatti qabata.',
    function: 'Sammuu fi qaama ijaa, dhagahuu, urgaa fi dhandhamuu eega, fuula deeggara, maashii nyaata aannifachuu fi fuulaaf iddoo qabachuu kenna.',
  },
};

PROSE_TRANSLATIONS.femur = {
  fr: {
    name: 'Fémur',
    description: "Le fémur est l'os le plus long et le plus solide du corps. Sa tête s'articule avec l'acétabulum de l'os coxal, et ses condyles distaux forment l'articulation du genou avec le tibia et la patella.",
    function: "Transmet le poids du corps de la hanche au genou et sert d'insertion aux puissants muscles de la hanche et de la cuisse.",
    clinicalRelevance: "Les fractures du col fémoral sont fréquentes chez les personnes âgées, et les fractures de la diaphyse fémorale peuvent entraîner une perte de sang importante.",
  },
  es: {
    name: 'Fémur',
    description: 'El fémur es el hueso más largo y resistente del cuerpo. Su cabeza se articula con el acetábulo del hueso coxal, y sus cóndilos distales forman la articulación de la rodilla con la tibia y la rótula.',
    function: 'Transmite el peso del cuerpo desde la cadera hasta la rodilla y sirve de inserción a los potentes músculos de la cadera y el muslo.',
    clinicalRelevance: 'Las fracturas del cuello femoral son frecuentes en personas mayores, y las fracturas de la diáfisis femoral pueden causar una pérdida de sangre importante.',
  },
  ar: {
    name: 'عظم الفخذ',
    description: 'عظم الفخذ هو أطول وأقوى عظم في الجسم. يتمفصل رأسه مع حُقّ عظم الورك، وتشكّل لُقَمه البعيدة مفصل الركبة مع الظنبوب والرضفة.',
    function: 'ينقل وزن الجسم من الورك إلى الركبة ويوفّر مرتكزًا لعضلات الورك والفخذ القوية.',
    clinicalRelevance: 'كسور عنق الفخذ شائعة عند كبار السن، ويمكن أن تسبب كسور جسم الفخذ فقدانًا كبيرًا للدم.',
  },
  am: {
    name: 'የጭን አጥንት',
    description: 'የጭን አጥንት በሰውነት ውስጥ በጣም ረጅሙና ጠንካራው አጥንት ነው። ራሱ ከዳሌ አጥንት ጉድጓድ (አሲታቡለም) ጋር ይገናኛል፣ የታችኛው ክፍሉ ደግሞ ከቲቢያና ከፓቴላ ጋር የጉልበት መገጣጠሚያ ይፈጥራል።',
    function: 'የሰውነትን ክብደት ከዳሌ ወደ ጉልበት ያስተላልፋል፣ ለዳሌና ለጭን ጠንካራ ጡንቻዎችም መያዣ ይሆናል።',
    clinicalRelevance: 'የፌሙር አንገት ስብራት በአረጋውያን ላይ የተለመደ ነው፤ የፌሙር ሰውነት ስብራት ደግሞ ከፍተኛ የደም መፍሰስ ያስከትላል።',
  },
  om: {
    name: 'Lafee gudeeda',
    description: 'Lafeen gudeedaa lafee caalaa dheeraa fi cimaa qaama keessaa ti. Mataan isaa boolla lafee mudhii (acetabulum) waliin wal qabata, dhiimoonni isaa gara garaa immoo lafee tibiaa fi patellaa waliin kochaa jilba uumu.',
    function: 'Ulfaatina qaamaa mudhii irraa jilbaatti geessa, akkasumas maashii cimaa mudhii fi gudeedaa walitti hidhu.',
    clinicalRelevance: "Cabsaan morma femuriilee keessatti namoota dullooman irratti baay'isee mul'ata; cabsaan qaama femurii immoo dhiigni baay'een dhangala'uu danda'a.",
  },
};

export const NAME_TRANSLATIONS: TranslationTable = {
  skeleton: named({ am: 'የሰው አጥንት ሥርዓት', om: 'Laafee namaa', ar: 'الهيكل العظمي البشري', fr: 'Squelette humain', es: 'Esqueleto humano' }),
  'axial-skeleton': named({ am: 'የአክሲያል አጥንት', om: 'Laafee axialii', ar: 'الهيكل العظمي المحوري', fr: 'Squelette axial', es: 'Esqueleto axial' }),
  'appendicular-skeleton': named({ am: 'የአፔንዲኩላር አጥንት', om: 'Laafee appendikulaarii', ar: 'الهيكل العظمي الطرفي', fr: 'Squelette appendiculaire', es: 'Esqueleto apendicular' }),
  'vertebral-column': named({ am: 'የአከርካሪ አምድ', om: 'Lafee dugda', ar: 'العمود الفقري', fr: 'Colonne vertébrale', es: 'Columna vertebral' }),
  ribs: named({ am: 'የጎድን አጥንቶች', om: 'Lafee cinaachaa', ar: 'الأضلاع', fr: 'Côtes', es: 'Costillas' }),
  sternum: named({ am: 'የደረት አጥንት', om: 'Lafee qomaa', ar: 'القص', fr: 'Sternum', es: 'Esternón' }),
  'hyoid-bone': named({ am: 'የምላስ አጥንት', om: 'Lafee arrabaa', ar: 'العظم اللامي', fr: 'Os hyoïde', es: 'Hueso hioides' }),
  'pectoral-girdle': named({ am: 'የደረት ቀበቶ', om: 'Haguuggii qomaa', ar: 'الحزام الصدري', fr: 'Ceinture pectorale', es: 'Cintura escapular' }),
  'upper-limbs': named({ am: 'የላይኛው እጆች', om: 'Harka', ar: 'الأطراف العلوية', fr: 'Membres supérieurs', es: 'Miembros superiores' }),
  'pelvic-girdle': named({ am: 'የዳሌ ቀበቶ', om: 'Haguuggii mudhii', ar: 'الحزام الحوضي', fr: 'Ceinture pelvienne', es: 'Cintura pélvica' }),
  'lower-limbs': named({ am: 'የታችኛው እግሮች', om: 'Miila', ar: 'الأطراف السفلية', fr: 'Membres inférieurs', es: 'Miembros inferiores' }),

  'frontal-bone': named({ am: 'የግንባር አጥንት', om: 'Lafee adda', ar: 'العظم الجبهي', fr: 'Os frontal', es: 'Hueso frontal' }),
  'parietal-bone': named({ am: 'የጎን አጥንት', om: 'Lafee cinaachaa mataa', ar: 'العظم الجداري', fr: 'Os pariétal', es: 'Hueso parietal' }),
  'temporal-bone': named({ am: 'የጆሮ አጥንት', om: 'Lafee gurraa', ar: 'العظم الصدغي', fr: 'Os temporal', es: 'Hueso temporal' }),
  'occipital-bone': named({ am: 'የራስ ጀርባ አጥንት', om: 'Lafee duubaa mataa', ar: 'العظم القذالي', fr: 'Os occipital', es: 'Hueso occipital' }),
  'sphenoid-bone': named({ am: 'ስፌኖይድ አጥንት', om: 'Lafee spheenoyidii', ar: 'العظم الوتدي', fr: 'Os sphénoïde', es: 'Hueso esfenoides' }),
  'ethmoid-bone': named({ am: 'ኤትሞይድ አጥንት', om: 'Lafee ethmoyidii', ar: 'العظم الغربالي', fr: 'Os ethmoïde', es: 'Hueso etmoides' }),
  vomer: named({ am: 'ቮመር አጥንት', om: 'Lafee vomer', ar: 'العظم الميكعي', fr: 'Vomer', es: 'Vómer' }),
  'lacrimal-bone': named({ am: 'የእንባ አጥንት', om: 'Lafee imaa', ar: 'العظم الدمعي', fr: 'Os lacrymal', es: 'Hueso lagrimal' }),
  'nasal-bone': named({ am: 'የአፍንጫ አጥንት', om: 'Lafee funyaanaa', ar: 'العظم الأنفي', fr: 'Os nasal', es: 'Hueso nasal' }),
  'palatine-bone': named({ am: 'የላንቃ አጥንት', om: 'Lafee afaanii', ar: 'العظم الحنكي', fr: 'Os palatin', es: 'Hueso palatino' }),
  'zygomatic-bone': named({ am: 'የጉንጭ አጥንት', om: 'Lafee mallattoo', ar: 'العظم الوجني', fr: 'Os zygomatique', es: 'Hueso cigomático' }),
  maxilla: named({ am: 'የላይኛው መንጋጋ', om: 'Aantee ol’aanaa', ar: 'الفك العلوي', fr: 'Maxillaire', es: 'Maxilar' }),
  mandible: named({ am: 'የታችኛው መንጋጋ', om: 'Aantee gadi aanaa', ar: 'الفك السفلي', fr: 'Mandibule', es: 'Mandíbula' }),
  'inferior-nasal-concha': named({ am: 'የታችኛው የአፍንጫ ቅርፊት', om: 'Lafee funyaanaa gadi aanaa', ar: 'القرين الأنفي السفلي', fr: 'Cornet nasal inférieur', es: 'Cornete nasal inferior' }),
};

Object.assign(NAME_TRANSLATIONS, {
  clavicle: named({ am: 'የቁርጥማት አጥንት', om: 'Lafee mormaa', ar: 'الترقوة', fr: 'Clavicule', es: 'Clavícula' }),
  scapula: named({ am: 'የትከሻ አጥንት', om: 'Lafee gatiittii', ar: 'العظم الكتفي', fr: 'Scapula', es: 'Escápula' }),
  humerus: named({ am: 'የላይኛው ክንድ አጥንት', om: 'Lafee harkaa ol’aanaa', ar: 'العضد', fr: 'Humérus', es: 'Húmero' }),
  radius: named({ am: 'ራዲየስ አጥንት', om: 'Lafee raadiyasii', ar: 'الكعبرة', fr: 'Radius', es: 'Radio' }),
  ulna: named({ am: 'ኡልና አጥንት', om: 'Lafee ulnaa', ar: 'الزند', fr: 'Ulna', es: 'Cúbito' }),
  'hip-bone': named({ am: 'የዳሌ አጥንት', om: 'Lafee mudhii', ar: 'عظم الورك', fr: 'Os coxal', es: 'Hueso coxal' }),
  patella: named({ am: 'የጉልበት አጥንት', om: 'Lafee jilbaa', ar: 'الرضفة', fr: 'Patella', es: 'Rótula' }),
  tibia: named({ am: 'ቲቢያ', om: 'Lafee tibiaa', ar: 'الظنبوب', fr: 'Tibia', es: 'Tibia' }),
  fibula: named({ am: 'ፋይቡላ', om: 'Lafee fiibulaa', ar: 'الشظية', fr: 'Fibula', es: 'Peroné' }),
  calcaneus: named({ am: 'ካልኬኒየስ አጥንት', om: 'Lafee koomee', ar: 'العقب', fr: 'Calcanéus', es: 'Calcáneo' }),
  talus: named({ am: 'ታለስ አጥንት', om: 'Lafee taalasii', ar: 'العظم الكاحلي', fr: 'Talus', es: 'Astrágalo' }),
  'navicular-bone': named({ am: 'ናቪኩላር አጥንት', om: 'Lafee naavikulaarii', ar: 'العظم الزورقي', fr: 'Os naviculaire', es: 'Hueso navicular' }),
  'cuboid-bone': named({ am: 'ኩቦይድ አጥንት', om: 'Lafee kuuboyidii', ar: 'العظم النردي', fr: 'Os cuboïde', es: 'Hueso cuboides' }),
  'medial-cuneiform-bone': named({ am: 'ሜዲያል ኩኒፎርም አጥንት', om: 'Lafee kuniifoormii mediyaalii', ar: 'العظم الإسفيني الإنسي', fr: 'Os cunéiforme médial', es: 'Hueso cuneiforme medial' }),
  'intermediate-cuneiform-bone': named({ am: 'ኢንተርሚዲያት ኩኒፎርም አጥንት', om: 'Lafee kuniifoormii gidduu', ar: 'العظم الإسفيني الأوسط', fr: 'Os cunéiforme intermédiaire', es: 'Hueso cuneiforme intermedio' }),
  'lateral-cuneiform-bone': named({ am: 'ላተራል ኩኒፎርም አጥንት', om: 'Lafee kuniifoormii cinaachaa', ar: 'العظم الإسفيني الوحشي', fr: 'Os cunéiforme latéral', es: 'Hueso cuneiforme lateral' }),
  scaphoid: named({ am: 'ስካፎይድ አጥንት', om: 'Lafee skaafoyidii', ar: 'العظم الزورقي (الرسغ)', fr: 'Os scaphoïde', es: 'Hueso escafoides' }),
  lunate: named({ am: 'ሉኔት አጥንት', om: 'Lafee luneetii', ar: 'العظم الهلالي', fr: 'Os lunatum', es: 'Hueso semilunar' }),
  'triquetral-bone': named({ am: 'ትሪኩዌትራል አጥንት', om: 'Lafee trikuweetraalii', ar: 'العظم المثلثي', fr: 'Os triquetrum', es: 'Hueso piramidal' }),
  pisiform: named({ am: 'ፒሲፎርም አጥንት', om: 'Lafee pisiifoormii', ar: 'العظم الحمصي', fr: 'Os pisiforme', es: 'Hueso pisiforme' }),
  trapezium: named({ am: 'ትራፔዚየም አጥንት', om: 'Lafee trapeezii', ar: 'العظم شبه المنحرف الكبير', fr: 'Os trapèze', es: 'Hueso trapecio' }),
  trapezoid: named({ am: 'ትራፔዞይድ አጥንት', om: 'Lafee trapeezoyidii', ar: 'العظم شبه المنحرف الصغير', fr: 'Os trapézoïde', es: 'Hueso trapezoide' }),
  capitate: named({ am: 'ካፒቴት አጥንት', om: 'Lafee kapiiteetii', ar: 'العظم الكبير', fr: 'Os capitatum', es: 'Hueso grande' }),
  hamate: named({ am: 'ሃሜት አጥንት', om: 'Lafee hameetii', ar: 'العظم الكلابي', fr: 'Os hamatum', es: 'Hueso ganchoso' }),
  atlas: named({ am: 'አትላስ (C1)', om: 'Atlas (C1)', ar: 'الفقرة الأولى (C1)', fr: 'Atlas (C1)', es: 'Atlas (C1)' }),
  axis: named({ am: 'አክሲስ (C2)', om: 'Axisi (C2)', ar: 'الفقرة الثانية (C2)', fr: 'Axis (C2)', es: 'Axis (C2)' }),
  sacrum: named({ am: 'ሳክረም', om: 'Sakram', ar: 'العجز', fr: 'Sacrum', es: 'Sacro' }),
  'manubrium-of-sternum': named({ am: 'የስተርነም ራስ', om: 'Mataa lafee qomaa', ar: 'قبضة القص', fr: 'Manubrium sternal', es: 'Manubrio esternal' }),
  'body-of-sternum': named({ am: 'የስተርነም ሰውነት', om: 'Qaama lafee qomaa', ar: 'جسم القص', fr: 'Corps du sternum', es: 'Cuerpo del esternón' }),
  'xiphoid-process': named({ am: 'ዚፎይድ ሂደት', om: 'Qarqara lafee qomaa', ar: 'الناتئ الرهابي', fr: 'Processus xiphoïde', es: 'Proceso xifoides' }),
});

/** Feminine and masculine ordinals 1–12, used to build numbered bone names. */
const ORDINALS = {
  fr: ['Première', 'Deuxième', 'Troisième', 'Quatrième', 'Cinquième', 'Sixième', 'Septième', 'Huitième', 'Neuvième', 'Dixième', 'Onzième', 'Douzième'],
  frM: ['Premier', 'Deuxième', 'Troisième', 'Quatrième', 'Cinquième', 'Sixième', 'Septième', 'Huitième', 'Neuvième', 'Dixième', 'Onzième', 'Douzième'],
  es: ['Primera', 'Segunda', 'Tercera', 'Cuarta', 'Quinta', 'Sexta', 'Séptima', 'Octava', 'Novena', 'Décima', 'Undécima', 'Duodécima'],
  esM: ['Primer', 'Segundo', 'Tercero', 'Cuarto', 'Quinto', 'Sexto', 'Séptimo', 'Octavo', 'Noveno', 'Décimo', 'Undécimo', 'Duodécimo'],
  arF: ['الأولى', 'الثانية', 'الثالثة', 'الرابعة', 'الخامسة', 'السادسة', 'السابعة', 'الثامنة', 'التاسعة', 'العاشرة', 'الحادية عشرة', 'الثانية عشرة'],
  arM: ['الأول', 'الثاني', 'الثالث', 'الرابع', 'الخامس', 'السادس', 'السابع', 'الثامن', 'التاسع', 'العاشر', 'الحادي عشر', 'الثاني عشر'],
  am: ['የመጀመሪያው', 'ሁለተኛው', 'ሦስተኛው', 'አራተኛው', 'አምስተኛው', 'ስድስተኛው', 'ሰባተኛው', 'ስምንተኛው', 'ዘጠነኛው', 'አሥረኛው', 'አሥራ አንደኛው', 'አሥራ ሁለተኛው'],
  om: ['jalqabaa', 'lammaffaa', 'sadaffaa', 'afraffaa', 'shanaffaa', 'jaaffaa', 'torbaaffaa', 'saddeettaffaa', 'saglaaffaa', 'kudhaaffaa', 'kudha tokkooffaa', 'kudha lammaffaa'],
};

/** Numbered vertebrae: [slug, first number]. */
const VERTEBRAE: { slugs: string[]; prefix: number; fr: string; es: string; ar: string; am: string; om: string }[] = [
  {
    slugs: ['third-cervical-vertebra', 'fourth-cervical-vertebra', 'fifth-cervical-vertebra', 'sixth-cervical-vertebra', 'seventh-cervical-vertebra'],
    prefix: 3,
    fr: 'vertèbre cervicale',
    es: 'vértebra cervical',
    ar: 'الفقرة العنقية',
    am: 'የአንገት አከርካሪ',
    om: 'Lafee dugda mormaa',
  },
  {
    slugs: ['first-thoracic-vertebra', 'second-thoracic-vertebra', 'third-thoracic-vertebra', 'fourth-thoracic-vertebra', 'fifth-thoracic-vertebra', 'sixth-thoracic-vertebra', 'seventh-thoracic-vertebra', 'eighth-thoracic-vertebra', 'ninth-thoracic-vertebra', 'tenth-thoracic-vertebra', 'eleventh-thoracic-vertebra', 'twelfth-thoracic-vertebra'],
    prefix: 1,
    fr: 'vertèbre thoracique',
    es: 'vértebra torácica',
    ar: 'الفقرة الصدرية',
    am: 'የደረት አከርካሪ',
    om: 'Lafee dugda qomaa',
  },
  {
    slugs: ['first-lumbar-vertebra', 'second-lumbar-vertebra', 'third-lumbar-vertebra', 'fourth-lumbar-vertebra', 'fifth-lumbar-vertebra'],
    prefix: 1,
    fr: 'vertèbre lombaire',
    es: 'vértebra lumbar',
    ar: 'الفقرة القطنية',
    am: 'የወገብ አከርካሪ',
    om: 'Lafee dugda gudeedaa',
  },
];

VERTEBRAE.forEach((group) => {
  const letter = group.fr.includes('cervicale') ? 'C' : group.fr.includes('thoracique') ? 'T' : 'L';
  group.slugs.forEach((slug, index) => {
    const number = index + group.prefix;
    const code = `(${letter}${number})`;
    NAME_TRANSLATIONS[slug] = named({
      fr: `${ORDINALS.fr[index]} ${group.fr} ${code}`,
      es: `${ORDINALS.es[index]} ${group.es} ${code}`,
      ar: `${group.ar} ${ORDINALS.arF[index]} ${code}`,
      am: `${ORDINALS.am[index]} ${group.am} ${code}`,
      om: `${group.om} ${ORDINALS.om[index]} ${code}`,
    });
  });
});

const RIB_SLUGS = ['first-rib', 'second-rib', 'third-rib', 'fourth-rib', 'fifth-rib', 'sixth-rib', 'seventh-rib', 'eighth-rib', 'ninth-rib', 'tenth-rib', 'eleventh-rib', 'twelfth-rib'];
RIB_SLUGS.forEach((slug, index) => {
  NAME_TRANSLATIONS[slug] = named({
    fr: `${ORDINALS.fr[index]} côte`,
    es: `${ORDINALS.es[index]} costilla`,
    ar: `الضلع ${ORDINALS.arM[index]}`,
    am: `${ORDINALS.am[index]} የጎድን አጥንት`,
    om: `Lafee cinaachaa ${ORDINALS.om[index]}`,
  });
});

const MC_SLUGS = ['first-metacarpal-bone', 'second-metacarpal-bone', 'third-metacarpal-bone', 'fourth-metacarpal-bone', 'fifth-metacarpal-bone'];
MC_SLUGS.forEach((slug, index) => {
  NAME_TRANSLATIONS[slug] = named({
    fr: `${ORDINALS.frM[index]} métacarpien`,
    es: `${ORDINALS.esM[index]} metacarpiano`,
    ar: `العظم السنعي ${ORDINALS.arM[index]}`,
    am: `${ORDINALS.am[index]} ሜታካርፓል አጥንት`,
    om: `Lafee metakaarpaalii ${ORDINALS.om[index]}`,
  });
});

const MT_SLUGS = ['first-metatarsal-bone', 'second-metatarsal-bone', 'third-metatarsal-bone', 'fourth-metatarsal-bone', 'fifth-metatarsal-bone'];
MT_SLUGS.forEach((slug, index) => {
  NAME_TRANSLATIONS[slug] = named({
    fr: `${ORDINALS.frM[index]} métatarsien`,
    es: `${ORDINALS.esM[index]} metatarsiano`,
    ar: `العظم المشطي ${ORDINALS.arM[index]}`,
    am: `${ORDINALS.am[index]} ሜታታርሳል አጥንት`,
    om: `Lafee metataarsaalii ${ORDINALS.om[index]}`,
  });
});

interface Digit {
  key: string;
  fr: string;
  es: string;
  ar: string;
  am: string;
  om: string;
  segments: ('proximal' | 'middle' | 'distal')[];
}

const SEGMENT = {
  proximal: { fr: 'proximale', es: 'proximal', ar: 'القريبة', am: 'የቅርብ', om: 'dhihoo' },
  middle: { fr: 'moyenne', es: 'media', ar: 'الوسطى', am: 'የመካከለኛ', om: 'gidduu' },
  distal: { fr: 'distale', es: 'distal', ar: 'البعيدة', am: 'የሩቅ', om: 'fagoo' },
} as const;

const addDigitPhalanges = (digits: Digit[], suffix: 'hand' | 'foot') => {
  digits.forEach((digit) => {
    digit.segments.forEach((segment) => {
      const slug = `${segment}-phalanx-of-${digit.key}`;
      NAME_TRANSLATIONS[slug] = named({
        fr: `Phalange ${SEGMENT[segment].fr} ${digit.fr}`,
        es: `Falange ${SEGMENT[segment].es} ${digit.es}`,
        ar: `السلامى ${SEGMENT[segment].ar} ${digit.ar}`,
        am: `${digit.am} ${SEGMENT[segment].am} ፋላንክስ`,
        om: `Faalaanksii ${SEGMENT[segment].om} ${digit.om} (${suffix === 'hand' ? 'harka' : 'miila'})`,
      });
    });
  });
};

addDigitPhalanges(
  [
    { key: 'thumb', fr: 'du pouce', es: 'del pulgar', ar: 'للإبهام', am: 'የአውራ ጣት', om: 'quba guddaa', segments: ['proximal', 'distal'] },
    { key: 'index-finger', fr: "de l'index", es: 'del índice', ar: 'للسبابة', am: 'የአመልካች ጣት', om: 'quba agarsiisaa', segments: ['proximal', 'middle', 'distal'] },
    { key: 'middle-finger', fr: 'du majeur', es: 'del dedo medio', ar: 'للوسطى', am: 'የመካከለኛው ጣት', om: 'quba gidduu', segments: ['proximal', 'middle', 'distal'] },
    { key: 'ring-finger', fr: "de l'annulaire", es: 'del dedo anular', ar: 'للبنصر', am: 'የቀለበት ጣት', om: 'quba mudaa', segments: ['proximal', 'middle', 'distal'] },
    { key: 'little-finger', fr: "de l'auriculaire", es: 'del meñique', ar: 'للخنصر', am: 'የትንሽ ጣት', om: 'quba xiqqaa', segments: ['proximal', 'middle', 'distal'] },
  ],
  'hand'
);

addDigitPhalanges(
  [
    { key: 'big-toe', fr: 'du gros orteil', es: 'del dedo gordo', ar: 'لإبهام القدم', am: 'የአውራ የእግር ጣት', om: 'quba miilaa guddaa', segments: ['proximal', 'distal'] },
    { key: 'second-toe', fr: 'du deuxième orteil', es: 'del segundo dedo', ar: 'للإصبع الثاني', am: 'የሁለተኛው የእግር ጣት', om: 'quba miilaa lammaffaa', segments: ['proximal', 'middle', 'distal'] },
    { key: 'third-toe', fr: 'du troisième orteil', es: 'del tercer dedo', ar: 'للإصبع الثالث', am: 'የሦስተኛው የእግር ጣት', om: 'quba miilaa sadaffaa', segments: ['proximal', 'middle', 'distal'] },
    { key: 'fourth-toe', fr: 'du quatrième orteil', es: 'del cuarto dedo', ar: 'للإصبع الرابع', am: 'የአራተኛው የእግር ጣት', om: 'quba miilaa afraffaa', segments: ['proximal', 'middle', 'distal'] },
    { key: 'little-toe', fr: 'du cinquième orteil', es: 'del quinto dedo', ar: 'للإصبع الخامس', am: 'የአምስተኛው የእግር ጣት', om: 'quba miilaa shanaffaa', segments: ['proximal', 'middle', 'distal'] },
  ],
  'foot'
);


export const STRUCTURE_TRANSLATIONS: TranslationTable = {
  ...PROSE_TRANSLATIONS,
  ...NAME_TRANSLATIONS,
};
