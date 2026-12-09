/**
 * Draft translations for the anatomy topics that exist today.
 *
 * Each entry translates the existing English title and description field by
 * field. No topic, objective or explanation is added, and the seed records every
 * locale as `DRAFT`. Content (`content`), status and publication dates are never
 * written, so a DRAFT topic stays a DRAFT topic.
 */

export type TopicLocale = 'am' | 'om' | 'ar' | 'fr' | 'es';

export const TOPIC_LOCALES: TopicLocale[] = ['am', 'om', 'ar', 'fr', 'es'];

export interface TopicTranslation {
  title: string;
  description: string;
}

export const TOPIC_TRANSLATIONS: Record<string, Record<TopicLocale, TopicTranslation>> = {
  'intro-skeletal-system': {
    am: {
      title: 'የአጥንት ሥርዓት መግቢያ',
      description: 'ስለ አጥንቶች፣ ተግባሮቻቸውና ምድባቸው አጠቃላይ እይታ።',
    },
    om: {
      title: 'Seensa Sirna Laafee',
      description: 'Ilaalcha waliigalaa lafee, hojii isaanii fi ramaddii isaanii.',
    },
    ar: {
      title: 'مقدمة في الجهاز الهيكلي',
      description: 'نظرة عامة على العظام ووظائفها وتصنيفها.',
    },
    fr: {
      title: 'Introduction au système squelettique',
      description: 'Aperçu des os, de leurs fonctions et de leur classification.',
    },
    es: {
      title: 'Introducción al sistema esquelético',
      description: 'Visión general de los huesos, sus funciones y su clasificación.',
    },
  },
  'axial-skeleton': {
    am: {
      title: 'የአክሲያል አጥንት',
      description: 'የራስ ቅል፣ የአከርካሪ ዓምድና የደረት ጎድጓዳ ሳጥን ጥናት።',
    },
    om: {
      title: 'Laafee Aksiyaalii',
      description: 'Qorannoo mataa, hidda lafee fi saanduqa qomaa.',
    },
    ar: {
      title: 'الهيكل العظمي المحوري',
      description: 'دراسة الجمجمة والعمود الفقري والقفص الصدري.',
    },
    fr: {
      title: 'Squelette axial',
      description: 'Étude du crâne, de la colonne vertébrale et de la cage thoracique.',
    },
    es: {
      title: 'Esqueleto axial',
      description: 'Estudio del cráneo, la columna vertebral y la caja torácica.',
    },
  },
  'appendicular-skeleton': {
    am: {
      title: 'የአፐንዲኩላር አጥንት',
      description: 'የእጅና የእግር ክፍሎችንና ደጋፊ አወቃቀሮቻቸውን ጥናት።',
    },
    om: {
      title: 'Laafee Appendiikulaarii',
      description: 'Qorannoo miila fi caasaa isaan deeggaru.',
    },
    ar: {
      title: 'الهيكل العظمي الطرفي',
      description: 'دراسة الأطراف والتراكيب الداعمة لها.',
    },
    fr: {
      title: 'Squelette appendiculaire',
      description: 'Étude des membres et de leurs structures de soutien.',
    },
    es: {
      title: 'Esqueleto apendicular',
      description: 'Estudio de los miembros y sus estructuras de sostén.',
    },
  },
};
