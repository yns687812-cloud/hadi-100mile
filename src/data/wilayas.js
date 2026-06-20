/**
 * ============================================================
 * WILAYAS.JS — Données des Wilayas et Communes d'Algérie
 * ============================================================
 * Liste simplifiée des principales wilayas avec quelques communes.
 * Ajoutez ou modifiez selon les besoins du client.
 * ============================================================
 */

const wilayasData = [
  {
    id: 1,
    name: "Adrar",
    communes: ["Adrar", "Reggane", "Timimoun", "In Salah", "Aoulef"]
  },
  {
    id: 2,
    name: "Chlef",
    communes: ["Chlef", "Ténès", "El Karimia", "Oued Fodda", "Boukadir"]
  },
  {
    id: 3,
    name: "Laghouat",
    communes: ["Laghouat", "Aflou", "Ksar El Hirane", "Hassi R'Mel"]
  },
  {
    id: 4,
    name: "Oum El Bouaghi",
    communes: ["Oum El Bouaghi", "Aïn Beïda", "Aïn M'lila", "Sigus"]
  },
  {
    id: 5,
    name: "Batna",
    communes: ["Batna", "Barika", "Aïn Touta", "N'Gaous", "Merouana"]
  },
  {
    id: 6,
    name: "Béjaïa",
    communes: ["Béjaïa", "Akbou", "El Kseur", "Sidi Aïch", "Kherrata"]
  },
  {
    id: 7,
    name: "Biskra",
    communes: ["Biskra", "Tolga", "Ouled Djellal", "Sidi Okba"]
  },
  {
    id: 8,
    name: "Béchar",
    communes: ["Béchar", "Kenadsa", "Abadla", "Beni Ounif"]
  },
  {
    id: 9,
    name: "Blida",
    communes: ["Blida", "Boufarik", "Bougara", "Mouzaïa", "El Affroun"]
  },
  {
    id: 10,
    name: "Bouira",
    communes: ["Bouira", "Lakhdaria", "Sour El Ghozlane", "M'Chedallah"]
  },
  {
    id: 15,
    name: "Tizi Ouzou",
    communes: ["Tizi Ouzou", "Azazga", "Draâ El Mizan", "Larbaâ Nath Irathen", "Aïn El Hammam"]
  },
  {
    id: 16,
    name: "Alger",
    communes: ["Alger Centre", "Bab El Oued", "Bir Mourad Raïs", "El Harrach", "Hussein Dey", "Kouba", "Sidi M'Hamed", "Bab Ezzouar", "Dar El Beïda", "Chéraga", "Draria", "Dély Ibrahim", "El Biar", "Hydra", "Ben Aknoun"]
  },
  {
    id: 17,
    name: "Djelfa",
    communes: ["Djelfa", "Messaad", "Aïn Oussara", "Hassi Bahbah"]
  },
  {
    id: 19,
    name: "Sétif",
    communes: ["Sétif", "El Eulma", "Aïn Oulmene", "Aïn Arnat", "Bougaa"]
  },
  {
    id: 23,
    name: "Annaba",
    communes: ["Annaba", "El Bouni", "Berrahal", "El Hadjar"]
  },
  {
    id: 25,
    name: "Constantine",
    communes: ["Constantine", "El Khroub", "Aïn Smara", "Hamma Bouziane", "Didouche Mourad"]
  },
  {
    id: 26,
    name: "Médéa",
    communes: ["Médéa", "Berrouaghia", "Ksar El Boukhari", "Tablat"]
  },
  {
    id: 27,
    name: "Mostaganem",
    communes: ["Mostaganem", "Aïn Tédelès", "Hassi Mameche"]
  },
  {
    id: 29,
    name: "Mascara",
    communes: ["Mascara", "Sig", "Tighennif", "Mohammadia"]
  },
  {
    id: 31,
    name: "Oran",
    communes: ["Oran", "Es Sénia", "Bir El Djir", "Aïn El Turk", "Arzew", "Gdyel"]
  },
  {
    id: 34,
    name: "Bordj Bou Arréridj",
    communes: ["Bordj Bou Arréridj", "Ras El Oued", "Bordj Ghedir", "El M'hir"]
  },
  {
    id: 35,
    name: "Boumerdès",
    communes: ["Boumerdès", "Khemis El Khechna", "Bordj Menaïel", "Dellys", "Boudouaou"]
  },
  {
    id: 36,
    name: "El Tarf",
    communes: ["El Tarf", "El Kala", "Dréan", "Ben M'Hidi"]
  },
  {
    id: 38,
    name: "Tissemsilt",
    communes: ["Tissemsilt", "Theniet El Had", "Bordj Bounâama"]
  },
  {
    id: 39,
    name: "El Oued",
    communes: ["El Oued", "Guemar", "Robbah", "Bayadha"]
  },
  {
    id: 41,
    name: "Souk Ahras",
    communes: ["Souk Ahras", "Sedrata", "Taoura"]
  },
  {
    id: 42,
    name: "Tipaza",
    communes: ["Tipaza", "Koléa", "Hadjout", "Cherchell", "Fouka"]
  },
  {
    id: 43,
    name: "Mila",
    communes: ["Mila", "Ferdjioua", "Chelghoum Laïd", "Grarem Gouga"]
  },
  {
    id: 44,
    name: "Aïn Defla",
    communes: ["Aïn Defla", "Khemis Miliana", "El Attaf", "Miliana"]
  },
  {
    id: 46,
    name: "Aïn Témouchent",
    communes: ["Aïn Témouchent", "El Malah", "Hammam Bouhadjar", "Beni Saf"]
  },
  {
    id: 47,
    name: "Ghardaïa",
    communes: ["Ghardaïa", "El Ménéa", "Berriane", "Metlili"]
  },
  {
    id: 48,
    name: "Relizane",
    communes: ["Relizane", "Oued Rhiou", "Mazouna", "Yellel"]
  }
];

export default wilayasData;
