/**
 * Draft translations for the eleven anatomy systems.
 *
 * Each locale follows the same rule as the structure translations: the name and
 * description are translations of the existing English record, nothing is
 * added, and the seed records every locale as `DRAFT`. The English columns stay
 * canonical.
 *
 * `localizedNames` is stored as `{ "fr": "Système squelettique" }` and
 * `localizedDescriptions` as `{ "fr": "Étude des os…" }`.
 */

export type SystemLocale = 'am' | 'om' | 'ar' | 'fr' | 'es';

export const SYSTEM_LOCALES: SystemLocale[] = ['am', 'om', 'ar', 'fr', 'es'];

export interface SystemTranslation {
  name: string;
  description: string;
}

export type SystemTranslationMap = Record<SystemLocale, SystemTranslation>;

export const SYSTEM_TRANSLATIONS: Record<string, SystemTranslationMap> = {
  'skeletal-system': {
    am: {
      name: 'የአጥንት ሥርዓት',
      description: 'የሰውነትን ማዕቀፍ የሚፈጥሩ አጥንቶችን፣ መገጣጠሚያዎችንና ለስላሳ አጥንቶችን የሚያጠና ጥናት።',
    },
    om: {
      name: 'Sirna Laafee',
      description: 'Qorannoo lafee, kochaa fi lafee lallaafaa kan qaama hundeessu.',
    },
    ar: {
      name: 'الجهاز الهيكلي',
      description: 'دراسة العظام والمفاصل والغضاريف التي تشكّل هيكل الجسم.',
    },
    fr: {
      name: 'Système squelettique',
      description: "Étude des os, des articulations et des cartilages qui forment la charpente du corps.",
    },
    es: {
      name: 'Sistema esquelético',
      description: 'Estudio de los huesos, las articulaciones y los cartílagos que forman el armazón del cuerpo.',
    },
  },
  'muscular-system': {
    am: {
      name: 'የጡንቻ ሥርዓት',
      description: 'ለእንቅስቃሴና ለአቀማመጥ ኃላፊነት ያላቸውን ጡንቻዎች የሚያጠና ጥናት።',
    },
    om: {
      name: 'Sirna Maashii',
      description: 'Qorannoo maashii sochii fi dhaabbataaf itti gaafatamoo ta’anii.',
    },
    ar: {
      name: 'الجهاز العضلي',
      description: 'دراسة العضلات المسؤولة عن الحركة والوضعية.',
    },
    fr: {
      name: 'Système musculaire',
      description: 'Étude des muscles responsables du mouvement et de la posture.',
    },
    es: {
      name: 'Sistema muscular',
      description: 'Estudio de los músculos responsables del movimiento y la postura.',
    },
  },
  'nervous-system': {
    am: {
      name: 'የነርቭ ሥርዓት',
      description: 'የሰውነትን ተግባራት የሚቆጣጠሩትን አንጎል፣ የአከርካሪ ገመድና ነርቮች የሚያጠና ጥናት።',
    },
    om: {
      name: 'Sirna Narvii',
      description: 'Qorannoo sammuu, hidda lafee fi narvii hojii qaamaa toʼatanii.',
    },
    ar: {
      name: 'الجهاز العصبي',
      description: 'دراسة الدماغ والحبل الشوكي والأعصاب التي تتحكم في وظائف الجسم.',
    },
    fr: {
      name: 'Système nerveux',
      description: 'Étude du cerveau, de la moelle épinière et des nerfs qui contrôlent les fonctions du corps.',
    },
    es: {
      name: 'Sistema nervioso',
      description: 'Estudio del cerebro, la médula espinal y los nervios que controlan las funciones del cuerpo.',
    },
  },
  'cardiovascular-system': {
    am: {
      name: 'የልብና የደም ቧንቧ ሥርዓት',
      description: 'ደምን የሚያስተላልፉትን ልብና የደም ቧንቧዎች የሚያጠና ጥናት።',
    },
    om: {
      name: 'Sirna Onnee fi Ujummoo Dhiigaa',
      description: 'Qorannoo onnee fi ujummoo dhiigaa kan dhiiga naannaʼu.',
    },
    ar: {
      name: 'جهاز القلب والأوعية الدموية',
      description: 'دراسة القلب والأوعية الدموية التي تنقل الدم.',
    },
    fr: {
      name: 'Système cardiovasculaire',
      description: 'Étude du cœur et des vaisseaux sanguins qui font circuler le sang.',
    },
    es: {
      name: 'Sistema cardiovascular',
      description: 'Estudio del corazón y los vasos sanguíneos que hacen circular la sangre.',
    },
  },
  'respiratory-system': {
    am: {
      name: 'የመተንፈሻ ሥርዓት',
      description: 'ለመተንፈስ ኃላፊነት ያላቸውን ሳምባዎችና የአየር መተላለፊያዎች የሚያጠና ጥናት።',
    },
    om: {
      name: 'Sirna Hafuuraa',
      description: 'Qorannoo sombaa fi daandii qilleensaa kan hafuuraaf itti gaafatamoo.',
    },
    ar: {
      name: 'الجهاز التنفسي',
      description: 'دراسة الرئتين والمجاري الهوائية المسؤولة عن التنفس.',
    },
    fr: {
      name: 'Système respiratoire',
      description: 'Étude des poumons et des voies aériennes responsables de la respiration.',
    },
    es: {
      name: 'Sistema respiratorio',
      description: 'Estudio de los pulmones y las vías respiratorias responsables de la respiración.',
    },
  },
  'digestive-system': {
    am: {
      name: 'የምግብ መፍጫ ሥርዓት',
      description: 'ምግብን የሚበትኑና ንጥረ ነገሮችን የሚወስዱ አካላትን የሚያጠና ጥናት።',
    },
    om: {
      name: 'Sirna Daakuu Nyaataa',
      description: 'Qorannoo qaama nyaata diiguu fi soorata fudhatu.',
    },
    ar: {
      name: 'الجهاز الهضمي',
      description: 'دراسة الأعضاء التي تهضم الطعام وتمتص العناصر الغذائية.',
    },
    fr: {
      name: 'Système digestif',
      description: 'Étude des organes qui décomposent les aliments et absorbent les nutriments.',
    },
    es: {
      name: 'Sistema digestivo',
      description: 'Estudio de los órganos que descomponen los alimentos y absorben los nutrientes.',
    },
  },
  'urinary-system': {
    am: {
      name: 'የሽንት ሥርዓት',
      description: 'ኩላሊቶችንና ከደም ቆሻሻን የሚያስወግዱ አካላትን የሚያጠና ጥናት።',
    },
    om: {
      name: 'Sirna Fincaanii',
      description: 'Qorannoo kalee fi qaama huuba dhiigaa baasu.',
    },
    ar: {
      name: 'الجهاز البولي',
      description: 'دراسة الكليتين والتراكيب التي تزيل الفضلات من الدم.',
    },
    fr: {
      name: 'Système urinaire',
      description: "Étude des reins et des structures qui éliminent les déchets du sang.",
    },
    es: {
      name: 'Sistema urinario',
      description: 'Estudio de los riñones y las estructuras que eliminan los desechos de la sangre.',
    },
  },
  'reproductive-system': {
    am: {
      name: 'የመራቢያ ሥርዓት',
      description: 'ለሰው ልጅ መራባት ኃላፊነት ያላቸውን አካላት የሚያጠና ጥናት።',
    },
    om: {
      name: 'Sirna Walhormaataa',
      description: 'Qorannoo qaama walhormaata namaaf itti gaafatamoo.',
    },
    ar: {
      name: 'الجهاز التناسلي',
      description: 'دراسة الأعضاء المسؤولة عن التكاثر البشري.',
    },
    fr: {
      name: 'Système reproducteur',
      description: 'Étude des organes responsables de la reproduction humaine.',
    },
    es: {
      name: 'Sistema reproductor',
      description: 'Estudio de los órganos responsables de la reproducción humana.',
    },
  },
  'integumentary-system': {
    am: {
      name: 'የቆዳ ሥርዓት',
      description: 'ሰውነትን የሚከላከሉትን ቆዳ፣ ጸጉርና ጥፍሮች የሚያጠና ጥናት።',
    },
    om: {
      name: 'Sirna Gogaa',
      description: 'Qorannoo gogaa, rifeensa fi qeensa kan qaama eegu.',
    },
    ar: {
      name: 'الجهاز الغطائي',
      description: 'دراسة الجلد والشعر والأظافر التي تحمي الجسم.',
    },
    fr: {
      name: 'Système tégumentaire',
      description: 'Étude de la peau, des cheveux et des ongles qui protègent le corps.',
    },
    es: {
      name: 'Sistema tegumentario',
      description: 'Estudio de la piel, el cabello y las uñas que protegen el cuerpo.',
    },
  },
  'endocrine-system': {
    am: {
      name: 'የሆርሞን ሥርዓት',
      description: 'የሰውነትን ተግባራት የሚቆጣጠሩ እጢዎችንና ሆርሞኖችን የሚያጠና ጥናት።',
    },
    om: {
      name: 'Sirna Hormoonii',
      description: 'Qorannoo qanqaloota fi hormoonota hojii qaamaa toʼatanii.',
    },
    ar: {
      name: 'الجهاز الصماوي',
      description: 'دراسة الغدد والهرمونات التي تنظم وظائف الجسم.',
    },
    fr: {
      name: 'Système endocrinien',
      description: 'Étude des glandes et des hormones qui régulent les fonctions du corps.',
    },
    es: {
      name: 'Sistema endocrino',
      description: 'Estudio de las glándulas y las hormonas que regulan las funciones del cuerpo.',
    },
  },
  'lymphatic-system': {
    am: {
      name: 'የሊምፍ ሥርዓት',
      description: 'የሊምፍ ቧንቧዎችን፣ የሊምፍ እጢዎችንና የበሽታ መከላከያን የሚያጠና ጥናት።',
    },
    om: {
      name: 'Sirna Liimfii',
      description: 'Qorannoo ujummoo liimfii, qanqala liimfii fi ittisa dhukkubaa.',
    },
    ar: {
      name: 'الجهاز اللمفي',
      description: 'دراسة أوعية اللمف والعقد اللمفية والدفاع المناعي.',
    },
    fr: {
      name: 'Système lymphatique',
      description: "Étude des vaisseaux lymphatiques, des ganglions lymphatiques et de la défense immunitaire.",
    },
    es: {
      name: 'Sistema linfático',
      description: 'Estudio de los vasos linfáticos, los ganglios linfáticos y la defensa inmunitaria.',
    },
  },
};
