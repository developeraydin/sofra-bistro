import type { Locale } from "./i18n";

// Alle Texte der Website an einem Ort.
// Deutsch ist die Ausgangssprache; die anderen Sprachen werden daraus übersetzt.
// HINWEIS: Die rätoromanischen Texte (Sursilvan) sind ein Entwurf und müssen
// vor der Veröffentlichung von einer Muttersprachlerin / einem Muttersprachler geprüft werden.

const de = {
  meta: {
    title: "Sofra – Anatolische Küche in Chur",
    description:
      "Anatolische Familienrezepte, saisonal gekocht und zum Teilen serviert – mitten in der Churer Altstadt. Tisch reservieren oder Take-away bestellen.",
  },
  nav: {
    menu: "Speisekarte",
    story: "Unsere Geschichte",
    contact: "Kontakt",
    reserve: "Reservieren",
    order: "Bestellen",
    openMenu: "Menü öffnen",
    closeMenu: "Menü schliessen",
    language: "Sprache",
  },
  home: {
    eyebrow: "Anatolische Küche · Churer Altstadt",
    title: "Willkommen an unserer Sofra",
    lead: "Familienrezepte aus Anatolien, saisonal gekocht und zum Teilen serviert.",
    ctaReserve: "Tisch reservieren",
    ctaOrder: "Take-away bestellen",
    whyTitle: "Warum Sofra?",
    why: [
      { title: "Hausgemacht", text: "Teig, Joghurt und Saucen machen wir jeden Tag selbst." },
      { title: "Saisonal", text: "Wir kochen mit dem, was gerade Saison hat – möglichst aus der Region." },
      { title: "Zum Teilen", text: "Bei uns kommt alles in die Mitte. So isst man in Anatolien." },
    ],
    dishesTitle: "Aus unserer Küche",
    fullMenu: "Ganze Speisekarte",
    storyTitle: "Rezepte, die eine Geschichte haben",
    storyText:
      "Unsere Gerichte stammen aus Familienküchen in Anatolien. In Chur kochen wir sie so, wie wir sie kennen – mit Zeit und mit guten Zutaten.",
    storyLink: "Unsere Geschichte",
    groupsTitle: "Gruppen und besondere Anlässe",
    groupsText: "Geburtstag, Firmenessen oder Familienfest ab 8 Personen: Wir planen gerne mit Ihnen.",
    groupsCta: "Anfrage senden",
  },
  info: {
    hoursTitle: "Öffnungszeiten",
    hours: "Dienstag bis Sonntag, mittags und abends",
    hoursDetail: "[ÖFFNUNGSZEITEN]",
    closed: "Montag Ruhetag",
    addressTitle: "Adresse",
    address: "[STRASSE NR.], 7000 Chur",
    phone: "[TELEFON]",
    legalTitle: "Rechtliches",
  },
  menu: {
    title: "Speisekarte",
    intro: "Alle Gerichte frisch zubereitet. Allergene sind bei jedem Gericht angegeben – fragen Sie uns gerne.",
    allergens: "Allergene",
    vegan: "Vegan",
    vegetarian: "Vegetarisch",
    pricesNote: "Preise in CHF, inkl. MwSt.",
  },
  reserve: {
    title: "Tisch reservieren",
    soonTitle: "Online-Reservierung folgt in Kürze",
    soonText: "Bis dahin reservieren Sie Ihren Tisch bitte telefonisch. Wir freuen uns auf Sie.",
    call: "Jetzt anrufen",
  },
  order: {
    title: "Take-away bestellen",
    soonTitle: "Online-Bestellung folgt in Kürze",
    soonText: "Bis dahin nehmen wir Ihre Take-away-Bestellung gerne telefonisch entgegen. Abholung im Restaurant.",
    call: "Jetzt anrufen",
    toMenu: "Zur Speisekarte",
  },
  story: {
    title: "Unsere Geschichte",
    paragraphs: [
      "Eine Sofra ist in Anatolien der Tisch, an dem die ganze Familie zusammenkommt. Man teilt das Essen, die Zeit und die Gespräche.",
      "Unsere Rezepte kommen aus Familienküchen: Mantı, die von Hand gefaltet werden, Lamm, das stundenlang schmort, Börek mit dünn ausgerolltem Teig.",
      "In Chur möchten wir diese Gastfreundschaft weitergeben – einfach, ehrlich und mit Zutaten, die wir kennen.",
    ],
  },
  contact: {
    title: "Kontakt und Anfahrt",
    intro: "Sie finden uns mitten in der Churer Altstadt.",
    mapPlaceholder: "Karte: Standort des Restaurants",
    mapNote: "Beispielstandort in der Churer Altstadt (Martinsplatz)",
    openInMaps: "In Google Maps öffnen",
    transport: "Mit dem Bus: Haltestelle [HALTESTELLE]. Parkplätze: [PARKHAUS].",
    email: "[E-MAIL]",
  },
  legal: {
    imprintTitle: "Impressum",
    imprint: [
      "Betreiber: [FIRMENNAME UND RECHTSFORM]",
      "Adresse: [STRASSE NR.], 7000 Chur, Schweiz",
      "Telefon: [TELEFON] · E-Mail: [E-MAIL]",
      "Verantwortlich für den Inhalt: [NAME]",
      "UID: [UID-NUMMER]",
    ],
    privacyTitle: "Datenschutzerklärung",
    privacy: [
      "Diese Seite ist ein Platzhalter. Vor der Veröffentlichung wird hier die vollständige Datenschutzerklärung nach dem Schweizer Datenschutzgesetz (DSG) eingefügt.",
      "Sie beschreibt, welche Daten bei Reservierungen, Bestellungen und Website-Statistiken erhoben werden, wie lange sie gespeichert werden, an wen sie weitergegeben werden und welche Rechte Besucherinnen und Besucher haben.",
    ],
  },
  footer: {
    note: "Fotos: Platzhalter, werden vor der Eröffnung durch eigene Bilder ersetzt.",
  },
  photo: {
    hero: "Foto: Abendtisch mit Kerzenlicht",
    kitchen: "Foto: Unsere Küche",
  },
};

export type Dictionary = typeof de;

const en: Dictionary = {
  meta: {
    title: "Sofra – Anatolian kitchen in Chur",
    description:
      "Anatolian family recipes, cooked with the seasons and served to share – in the heart of Chur's old town. Book a table or order take-away.",
  },
  nav: {
    menu: "Menu",
    story: "Our story",
    contact: "Contact",
    reserve: "Book",
    order: "Order",
    openMenu: "Open menu",
    closeMenu: "Close menu",
    language: "Language",
  },
  home: {
    eyebrow: "Anatolian kitchen · Chur old town",
    title: "Welcome to our Sofra",
    lead: "Family recipes from Anatolia, cooked with the seasons and served to share.",
    ctaReserve: "Book a table",
    ctaOrder: "Order take-away",
    whyTitle: "Why Sofra?",
    why: [
      { title: "Homemade", text: "We make our dough, yoghurt and sauces fresh every day." },
      { title: "Seasonal", text: "We cook with what is in season – from the region wherever we can." },
      { title: "For sharing", text: "Everything goes in the middle of the table. That is how Anatolia eats." },
    ],
    dishesTitle: "From our kitchen",
    fullMenu: "Full menu",
    storyTitle: "Recipes with a story",
    storyText:
      "Our dishes come from family kitchens in Anatolia. In Chur we cook them the way we know them – with time and good ingredients.",
    storyLink: "Our story",
    groupsTitle: "Groups and special occasions",
    groupsText: "Birthdays, team dinners or family celebrations for 8 or more: we are happy to plan with you.",
    groupsCta: "Send a request",
  },
  info: {
    hoursTitle: "Opening hours",
    hours: "Tuesday to Sunday, lunch and dinner",
    hoursDetail: "[OPENING HOURS]",
    closed: "Closed on Mondays",
    addressTitle: "Address",
    address: "[STREET NO.], 7000 Chur",
    phone: "[PHONE]",
    legalTitle: "Legal",
  },
  menu: {
    title: "Menu",
    intro: "Everything is freshly prepared. Allergens are listed with every dish – just ask us.",
    allergens: "Allergens",
    vegan: "Vegan",
    vegetarian: "Vegetarian",
    pricesNote: "Prices in CHF, VAT included.",
  },
  reserve: {
    title: "Book a table",
    soonTitle: "Online booking coming soon",
    soonText: "Until then, please book your table by phone. We look forward to seeing you.",
    call: "Call now",
  },
  order: {
    title: "Order take-away",
    soonTitle: "Online ordering coming soon",
    soonText: "Until then, we are happy to take your take-away order by phone. Pick-up at the restaurant.",
    call: "Call now",
    toMenu: "See the menu",
  },
  story: {
    title: "Our story",
    paragraphs: [
      "In Anatolia, a sofra is the table where the whole family comes together. You share the food, the time and the conversation.",
      "Our recipes come from family kitchens: mantı folded by hand, lamb braised for hours, börek made with thinly rolled dough.",
      "In Chur we want to pass on this hospitality – simple, honest and with ingredients we know.",
    ],
  },
  contact: {
    title: "Contact and directions",
    intro: "You will find us in the heart of Chur's old town.",
    mapPlaceholder: "Map: restaurant location",
    mapNote: "Sample location in Chur's old town (Martinsplatz)",
    openInMaps: "Open in Google Maps",
    transport: "By bus: stop [BUS STOP]. Parking: [CAR PARK].",
    email: "[EMAIL]",
  },
  legal: {
    imprintTitle: "Legal notice",
    imprint: [
      "Operator: [COMPANY NAME AND LEGAL FORM]",
      "Address: [STREET NO.], 7000 Chur, Switzerland",
      "Phone: [PHONE] · Email: [EMAIL]",
      "Responsible for content: [NAME]",
      "UID: [UID NUMBER]",
    ],
    privacyTitle: "Privacy policy",
    privacy: [
      "This page is a placeholder. Before launch, the full privacy policy under the Swiss Data Protection Act (FADP) will be added here.",
      "It will describe which data is collected for bookings, orders and website statistics, how long it is kept, who it is shared with and what rights visitors have.",
    ],
  },
  footer: {
    note: "Photos: placeholders, to be replaced with our own pictures before opening.",
  },
  photo: {
    hero: "Photo: dinner table by candlelight",
    kitchen: "Photo: our kitchen",
  },
};

const tr: Dictionary = {
  meta: {
    title: "Sofra – Chur'da Anadolu mutfağı",
    description:
      "Anadolu'dan aile tarifleri, mevsiminde pişirilip paylaşmak için servis edilir – Chur eski şehrin kalbinde. Masa ayırtın ya da paket sipariş verin.",
  },
  nav: {
    menu: "Menü",
    story: "Hikayemiz",
    contact: "İletişim",
    reserve: "Rezervasyon",
    order: "Sipariş",
    openMenu: "Menüyü aç",
    closeMenu: "Menüyü kapat",
    language: "Dil",
  },
  home: {
    eyebrow: "Anadolu mutfağı · Chur eski şehir",
    title: "Soframıza hoş geldiniz",
    lead: "Anadolu'dan aile tarifleri, mevsiminde pişirilir ve paylaşmak için sofraya gelir.",
    ctaReserve: "Masa ayırt",
    ctaOrder: "Paket sipariş ver",
    whyTitle: "Neden Sofra?",
    why: [
      { title: "Ev yapımı", text: "Hamuru, yoğurdu ve sosları her gün kendimiz yapıyoruz." },
      { title: "Mevsiminde", text: "Mevsiminde olanla pişiriyoruz – mümkün olduğunca bölgeden." },
      { title: "Paylaşmak için", text: "Bizde her şey sofranın ortasına gelir. Anadolu'da böyle yenir." },
    ],
    dishesTitle: "Mutfağımızdan",
    fullMenu: "Tüm menü",
    storyTitle: "Hikayesi olan tarifler",
    storyText:
      "Yemeklerimiz Anadolu'daki aile mutfaklarından geliyor. Chur'da onları bildiğimiz gibi pişiriyoruz – zaman ayırarak ve iyi malzemeyle.",
    storyLink: "Hikayemiz",
    groupsTitle: "Gruplar ve özel günler",
    groupsText: "8 kişi ve üzeri doğum günü, şirket yemeği ya da aile kutlaması: Sizinle birlikte planlayalım.",
    groupsCta: "Talep gönder",
  },
  info: {
    hoursTitle: "Açılış saatleri",
    hours: "Salı'dan Pazar'a, öğle ve akşam",
    hoursDetail: "[AÇILIŞ SAATLERİ]",
    closed: "Pazartesi kapalı",
    addressTitle: "Adres",
    address: "[SOKAK NO.], 7000 Chur",
    phone: "[TELEFON]",
    legalTitle: "Yasal",
  },
  menu: {
    title: "Menü",
    intro: "Tüm yemekler taze hazırlanır. Alerjenler her yemekte belirtilmiştir – sormaktan çekinmeyin.",
    allergens: "Alerjenler",
    vegan: "Vegan",
    vegetarian: "Vejetaryen",
    pricesNote: "Fiyatlar CHF, KDV dahil.",
  },
  reserve: {
    title: "Masa ayırt",
    soonTitle: "Online rezervasyon çok yakında",
    soonText: "O zamana kadar masanızı lütfen telefonla ayırtın. Sizi bekliyoruz.",
    call: "Hemen ara",
  },
  order: {
    title: "Paket sipariş",
    soonTitle: "Online sipariş çok yakında",
    soonText: "O zamana kadar paket siparişinizi telefonla memnuniyetle alıyoruz. Restorandan teslim alınır.",
    call: "Hemen ara",
    toMenu: "Menüye git",
  },
  story: {
    title: "Hikayemiz",
    paragraphs: [
      "Anadolu'da sofra, bütün ailenin bir araya geldiği yerdir. Yemek de, zaman da, sohbet de paylaşılır.",
      "Tariflerimiz aile mutfaklarından geliyor: Elde kapatılan mantı, saatlerce pişen kuzu, ince açılmış hamurla börek.",
      "Chur'da bu misafirperverliği yaşatmak istiyoruz – sade, samimi ve tanıdığımız malzemelerle.",
    ],
  },
  contact: {
    title: "İletişim ve ulaşım",
    intro: "Bizi Chur eski şehrin tam ortasında bulabilirsiniz.",
    mapPlaceholder: "Harita: restoranın konumu",
    mapNote: "Chur eski şehirde örnek konum (Martinsplatz)",
    openInMaps: "Google Haritalar'da aç",
    transport: "Otobüsle: [DURAK] durağı. Otopark: [OTOPARK].",
    email: "[E-POSTA]",
  },
  legal: {
    imprintTitle: "Künye (Impressum)",
    imprint: [
      "İşletmeci: [ŞİRKET ADI VE HUKUKİ ŞEKLİ]",
      "Adres: [SOKAK NO.], 7000 Chur, İsviçre",
      "Telefon: [TELEFON] · E-posta: [E-POSTA]",
      "İçerikten sorumlu: [AD SOYAD]",
      "UID: [UID NUMARASI]",
    ],
    privacyTitle: "Gizlilik politikası",
    privacy: [
      "Bu sayfa bir yer tutucudur. Yayından önce buraya İsviçre Veri Koruma Kanunu'na (DSG) uygun tam gizlilik politikası eklenecek.",
      "Rezervasyon, sipariş ve site istatistiklerinde hangi verilerin toplandığı, ne kadar saklandığı, kimlerle paylaşıldığı ve ziyaretçilerin hakları burada açıklanacak.",
    ],
  },
  footer: {
    note: "Fotoğraflar: yer tutucu, açılıştan önce kendi fotoğraflarımızla değiştirilecek.",
  },
  photo: {
    hero: "Fotoğraf: mum ışığında akşam sofrası",
    kitchen: "Fotoğraf: mutfağımız",
  },
};

// ENTWURF (Sursilvan) – vor Veröffentlichung von Muttersprachler/in prüfen lassen.
const rm: Dictionary = {
  ...de,
  meta: {
    title: "Sofra – Cuschina anatolica a Cuera",
    description: "Recepts da famiglia dall'Anatolia, cuschinai tenor la stagiun e servi per parter – amiez la vegliadetgna da Cuera.",
  },
  nav: {
    menu: "Carta",
    story: "Nossa historia",
    contact: "Contact",
    reserve: "Reservar",
    order: "Empustar",
    openMenu: "Aviar il menu",
    closeMenu: "Serrar il menu",
    language: "Lungatg",
  },
  home: {
    ...de.home,
    eyebrow: "Cuschina anatolica · Vegliadetgna da Cuera",
    title: "Beinvegni a nossa Sofra",
    lead: "Recepts da famiglia dall'Anatolia, cuschinai tenor la stagiun e servi per parter.",
    ctaReserve: "Reservar ina meisa",
    ctaOrder: "Empustar take-away",
    whyTitle: "Pertgei Sofra?",
    dishesTitle: "Da nossa cuschina",
    fullMenu: "Entira carta",
    storyLink: "Nossa historia",
  },
  info: {
    ...de.info,
    hoursTitle: "Uras d'avertura",
    closed: "Gliendisdis serrau",
    addressTitle: "Adressa",
  },
  menu: { ...de.menu, title: "Carta" },
};

const dictionaries: Record<Locale, Dictionary> = { de, en, tr, rm };

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale];
}
