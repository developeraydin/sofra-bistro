import type { Locale } from "./i18n";

// Speisekarte: eine einzige Datenquelle für Menüseite, Startseite und später die Online-Bestellung.
// Preise sind Annahmen für das Lernprojekt.

type Text = { de: string; en: string; tr: string; rm?: string };
type Allergen = "gluten" | "milk" | "egg" | "nuts" | "sesame";

export type Dish = {
  id: string;
  name: string;
  desc: Text;
  price: number;
  diet?: "vegan" | "vegetarian";
  allergens: Allergen[];
  featured?: boolean;
  photo: Text;
  image?: string;
};

export type Category = { id: string; title: Text; dishes: Dish[] };

const allergenLabels: Record<Allergen, Text> = {
  gluten: { de: "Gluten", en: "Gluten", tr: "Gluten" },
  milk: { de: "Milch", en: "Milk", tr: "Süt" },
  egg: { de: "Ei", en: "Egg", tr: "Yumurta" },
  nuts: { de: "Nüsse", en: "Nuts", tr: "Kuruyemiş" },
  sesame: { de: "Sesam", en: "Sesame", tr: "Susam" },
};

export function t(text: Text, locale: Locale): string {
  return text[locale] ?? text.de;
}

export function allergenList(dish: Dish, locale: Locale): string {
  return dish.allergens.map((a) => t(allergenLabels[a], locale)).join(", ");
}

export function chf(price: number): string {
  return `CHF ${price.toFixed(0)}`;
}

export const menu: Category[] = [
  {
    id: "meze",
    title: { de: "Vorspeisen · Meze", en: "Starters · Meze", tr: "Mezeler" },
    dishes: [
      {
        id: "humus",
        name: "Humus",
        desc: { de: "Kichererbsen, Tahini, Zitrone, Olivenöl", en: "Chickpeas, tahini, lemon, olive oil", tr: "Nohut, tahin, limon, zeytinyağı" },
        price: 9, diet: "vegan", allergens: ["sesame"],
        photo: { de: "Foto: Humus", en: "Photo: hummus", tr: "Fotoğraf: humus" },
      },
      {
        id: "haydari",
        name: "Haydari",
        desc: { de: "Dicker Joghurt, Knoblauch, Minze, Dill", en: "Thick yoghurt, garlic, mint, dill", tr: "Süzme yoğurt, sarımsak, nane, dereotu" },
        price: 9, diet: "vegetarian", allergens: ["milk"],
        photo: { de: "Foto: Haydari", en: "Photo: haydari", tr: "Fotoğraf: haydari" },
      },
      {
        id: "ezme",
        name: "Acılı Ezme",
        desc: { de: "Scharfe Paste aus Tomaten, Peperoni und Walnüssen", en: "Spicy paste of tomato, pepper and walnut", tr: "Domates, biber ve cevizli acılı ezme" },
        price: 9, diet: "vegan", allergens: ["nuts"],
        photo: { de: "Foto: Ezme", en: "Photo: ezme", tr: "Fotoğraf: ezme" },
      },
      {
        id: "sigara",
        name: "Sigara Böreği",
        desc: { de: "Knusprige Teigröllchen mit Schafskäse", en: "Crispy pastry rolls with sheep's cheese", tr: "Beyaz peynirli çıtır börek" },
        price: 12, diet: "vegetarian", allergens: ["gluten", "milk", "egg"],
        photo: { de: "Foto: Sigara Böreği", en: "Photo: sigara böreği", tr: "Fotoğraf: sigara böreği" },
      },
      {
        id: "meze-platte",
        name: "Meze-Platte",
        desc: { de: "Für zwei: Auswahl aus sechs Meze mit warmem Fladenbrot", en: "For two: six meze with warm flatbread", tr: "İki kişilik: altı çeşit meze, sıcak pide ekmeği" },
        price: 24, allergens: ["gluten", "milk", "sesame", "nuts"], featured: true, image: "/images/meze-platte.jpg",
        photo: { de: "Foto: Meze-Platte", en: "Photo: meze platter", tr: "Fotoğraf: meze tabağı" },
      },
    ],
  },
  {
    id: "haupt",
    title: { de: "Hauptgerichte", en: "Mains", tr: "Ana yemekler" },
    dishes: [
      {
        id: "manti",
        name: "Kayseri Mantı",
        desc: { de: "Handgefaltete Teigtaschen, Joghurt, Paprikabutter, Minze", en: "Hand-folded dumplings, yoghurt, paprika butter, mint", tr: "El açması mantı, yoğurt, kırmızı biberli tereyağı, nane" },
        price: 28, allergens: ["gluten", "milk", "egg"], featured: true, image: "/images/manti.jpg",
        photo: { de: "Foto: Kayseri Mantı", en: "Photo: Kayseri mantı", tr: "Fotoğraf: Kayseri mantısı" },
      },
      {
        id: "karniyarik",
        name: "Karnıyarık",
        desc: { de: "Gefüllte Aubergine mit Hackfleisch, Tomate und Reis", en: "Stuffed aubergine with minced meat, tomato and rice", tr: "Kıymalı karnıyarık, domates, pilav" },
        price: 27, allergens: [],
        photo: { de: "Foto: Karnıyarık", en: "Photo: karnıyarık", tr: "Fotoğraf: karnıyarık" },
      },
      {
        id: "hunkar",
        name: "Hünkar Beğendi",
        desc: { de: "Geschmortes Rind auf rauchigem Auberginenpüree", en: "Braised beef on smoky aubergine purée", tr: "Közlenmiş patlıcan beğendi üzerinde dana yahni" },
        price: 34, allergens: ["milk", "gluten"],
        photo: { de: "Foto: Hünkar Beğendi", en: "Photo: hünkar beğendi", tr: "Fotoğraf: hünkar beğendi" },
      },
      {
        id: "tandir",
        name: "Kuzu Tandır",
        desc: { de: "Langsam geschmortes Lamm mit Bulgur", en: "Slow-braised lamb with bulgur", tr: "Ağır ateşte pişmiş kuzu, bulgur pilavı" },
        price: 36, allergens: ["gluten"], featured: true, image: "/images/lamm.jpg",
        photo: { de: "Foto: Kuzu Tandır", en: "Photo: lamb tandır", tr: "Fotoğraf: kuzu tandır" },
      },
    ],
  },
  {
    id: "ofen",
    title: { de: "Aus dem Ofen", en: "From the oven", tr: "Fırından" },
    dishes: [
      {
        id: "kasarli",
        name: "Kaşarlı Pide",
        desc: { de: "Fladenbrot-Schiffchen mit Käse und Butter", en: "Boat-shaped flatbread with cheese and butter", tr: "Kaşarlı, tereyağlı pide" },
        price: 22, diet: "vegetarian", allergens: ["gluten", "milk"],
        photo: { de: "Foto: Pide", en: "Photo: pide", tr: "Fotoğraf: pide" },
      },
      {
        id: "kiymali",
        name: "Kıymalı Pide",
        desc: { de: "Mit Hackfleisch, Tomate und Peperoni", en: "With minced meat, tomato and pepper", tr: "Kıyma, domates ve biberli pide" },
        price: 24, allergens: ["gluten"],
        photo: { de: "Foto: Kıymalı Pide", en: "Photo: kıymalı pide", tr: "Fotoğraf: kıymalı pide" },
      },
      {
        id: "lahmacun",
        name: "Lahmacun",
        desc: { de: "Dünner Teigfladen mit Hackfleisch, dazu Salat und Zitrone", en: "Thin flatbread with minced meat, salad and lemon", tr: "İnce hamur, kıyma, yanında yeşillik ve limon" },
        price: 18, allergens: ["gluten"],
        photo: { de: "Foto: Lahmacun", en: "Photo: lahmacun", tr: "Fotoğraf: lahmacun" },
      },
    ],
  },
  {
    id: "dessert",
    title: { de: "Desserts", en: "Desserts", tr: "Tatlılar" },
    dishes: [
      {
        id: "kunefe",
        name: "Künefe",
        desc: { de: "Warmes Engelshaar-Gebäck mit Käse und Pistazien", en: "Warm shredded-pastry dessert with cheese and pistachio", tr: "Peynirli, antep fıstıklı sıcak künefe" },
        price: 13, diet: "vegetarian", allergens: ["gluten", "milk", "nuts"],
        photo: { de: "Foto: Künefe", en: "Photo: künefe", tr: "Fotoğraf: künefe" },
      },
      {
        id: "sutlac",
        name: "Sütlaç",
        desc: { de: "Gebackener Milchreis mit Zimt", en: "Baked rice pudding with cinnamon", tr: "Fırın sütlaç, tarçın" },
        price: 9, diet: "vegetarian", allergens: ["milk"],
        photo: { de: "Foto: Sütlaç", en: "Photo: sütlaç", tr: "Fotoğraf: sütlaç" },
      },
      {
        id: "baklava",
        name: "Baklava",
        desc: { de: "Mit Pistazien, drei Stück", en: "With pistachio, three pieces", tr: "Fıstıklı, üç dilim" },
        price: 11, diet: "vegetarian", allergens: ["gluten", "milk", "nuts"],
        photo: { de: "Foto: Baklava", en: "Photo: baklava", tr: "Fotoğraf: baklava" },
      },
    ],
  },
];

export const featuredDishes = menu.flatMap((c) => c.dishes).filter((d) => d.featured);
