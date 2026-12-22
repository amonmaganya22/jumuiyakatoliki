export type SupportedLocale = "sw" | "en" | "fr" | "la";

export type Dictionary = {
  localeName: string;
  appName: string;
  common: {
    loading: string;
    save: string;
    cancel: string;
    confirm: string;
    search: string;
    back: string;
    continue: string;
    actions: string;
  };
  navigation: {
    dashboard: string;
    myArea: string;
    meetings: string;
    prayerBook: string;
    finance: string;
    leadership: string;
    parish: string;
  };
  auth: {
    signIn: string;
    phoneOrEmail: string;
    password: string;
    passwordPlaceholder: string;
    invalidCredentials: string;
  };
  dashboard: {
    context: string;
    activeContext: string;
  };
  meetings: {
    openingPrayer: string;
    gospelReading: string;
    reflection: string;
    attendance: string;
    closingPrayer: string;
    announcements: string;
    carryOver: string;
  };
  finance: {
    personalHistory: string;
    internalFund: string;
    parishRemittance: string;
    confirmReceipt: string;
  };
  empty: {
    noResults: string;
  };
};

const sw: Dictionary = {
  localeName: "Kiswahili",
  appName: "Jumuiya Ndogo za Kikristo",
  common: {
    loading: "Inapakia taarifa...",
    save: "Hifadhi",
    cancel: "Ghairi",
    confirm: "Thibitisha",
    search: "Tafuta",
    back: "Rudi",
    continue: "Endelea",
    actions: "Vitendo",
  },
  navigation: {
    dashboard: "Dashibodi",
    myArea: "Eneo Langu",
    meetings: "Kikao & Matangazo",
    prayerBook: "Kitabu cha Sala",
    finance: "Fedha",
    leadership: "Uongozi",
    parish: "Parokia",
  },
  auth: {
    signIn: "Ingia",
    phoneOrEmail: "Simu au barua pepe",
    password: "Nywila",
    passwordPlaceholder: "Weka nywila yako",
    invalidCredentials: "Taarifa za kuingia si sahihi.",
  },
  dashboard: {
    context: "Chagua eneo",
    activeContext: "Eneo lililochaguliwa",
  },
  meetings: {
    openingPrayer: "Sala ya Mwanzo",
    gospelReading: "Injili",
    reflection: "Tafakari",
    attendance: "Mahudhurio",
    closingPrayer: "Sala ya Mwisho",
    announcements: "Matangazo",
    carryOver: "Hamisha Matangazo Yasiyotatuliwa",
  },
  finance: {
    personalHistory: "Historia Yangu",
    internalFund: "Mfuko wa Jumuiya",
    parishRemittance: "Uwasilishaji wa Parokia",
    confirmReceipt: "Thibitisha Upokeaji",
  },
  empty: { noResults: "Hakuna taarifa zilizopatikana." },
};

const en: Dictionary = {
  localeName: "English",
  appName: "Small Christian Communities",
  common: {
    loading: "Loading...",
    save: "Save",
    cancel: "Cancel",
    confirm: "Confirm",
    search: "Search",
    back: "Back",
    continue: "Continue",
    actions: "Actions",
  },
  navigation: {
    dashboard: "Dashboard",
    myArea: "My Area",
    meetings: "Meetings & Announcements",
    prayerBook: "Prayer Book",
    finance: "Finance",
    leadership: "Leadership",
    parish: "Parish",
  },
  auth: {
    signIn: "Sign in",
    phoneOrEmail: "Phone or email",
    password: "Password",
    passwordPlaceholder: "Enter your password",
    invalidCredentials: "Invalid sign-in details.",
  },
  dashboard: {
    context: "Select context",
    activeContext: "Active context",
  },
  meetings: {
    openingPrayer: "Opening Prayer",
    gospelReading: "Gospel Reading",
    reflection: "Reflection",
    attendance: "Attendance",
    closingPrayer: "Closing Prayer",
    announcements: "Announcements",
    carryOver: "Carry Over Unresolved Announcements",
  },
  finance: {
    personalHistory: "My History",
    internalFund: "Community Fund",
    parishRemittance: "Parish Remittance",
    confirmReceipt: "Confirm Receipt",
  },
  empty: { noResults: "No records found." },
};

const fr: Dictionary = {
  localeName: "Français",
  appName: "Petites Communautés chrétiennes",
  common: {
    loading: "Chargement...",
    save: "Enregistrer",
    cancel: "Annuler",
    confirm: "Confirmer",
    search: "Rechercher",
    back: "Retour",
    continue: "Continuer",
    actions: "Actions",
  },
  navigation: {
    dashboard: "Tableau de bord",
    myArea: "Ma zone",
    meetings: "Réunions et annonces",
    prayerBook: "Livre de prières",
    finance: "Finances",
    leadership: "Direction",
    parish: "Paroisse",
  },
  auth: {
    signIn: "Se connecter",
    phoneOrEmail: "Téléphone ou adresse électronique",
    password: "Mot de passe",
    passwordPlaceholder: "Saisissez votre mot de passe",
    invalidCredentials: "Informations de connexion invalides.",
  },
  dashboard: {
    context: "Choisir le contexte",
    activeContext: "Contexte actif",
  },
  meetings: {
    openingPrayer: "Prière d'ouverture",
    gospelReading: "Lecture de l'Évangile",
    reflection: "Réflexion",
    attendance: "Présences",
    closingPrayer: "Prière de clôture",
    announcements: "Annonces",
    carryOver: "Reporter les annonces non résolues",
  },
  finance: {
    personalHistory: "Mon historique",
    internalFund: "Fonds communautaire",
    parishRemittance: "Versement paroissial",
    confirmReceipt: "Confirmer la réception",
  },
  empty: { noResults: "Aucun enregistrement trouvé." },
};

const la: Dictionary = {
  localeName: "Latina",
  appName: "Parvae Communitates Christianae",
  common: {
    loading: "Onus imponitur...",
    save: "Serva",
    cancel: "Abroga",
    confirm: "Confirmare",
    search: "Quaere",
    back: "Redi",
    continue: "Perge",
    actions: "Acta",
  },
  navigation: {
    dashboard: "Tabula",
    myArea: "Area Mea",
    meetings: "Conventus et Nuntii",
    prayerBook: "Liber Precum",
    finance: "Res Pecuniariae",
    leadership: "Cura",
    parish: "Parochia",
  },
  auth: {
    signIn: "Intrare",
    phoneOrEmail: "Telephonum vel inscriptio electronica",
    password: "Tessera",
    passwordPlaceholder: "Tesseram tuam inscribe",
    invalidCredentials: "Notae aditum invalidae sunt.",
  },
  dashboard: {
    context: "Contextum elige",
    activeContext: "Contextus activus",
  },
  meetings: {
    openingPrayer: "Oratio Initialis",
    gospelReading: "Lectio Evangelii",
    reflection: "Meditatio",
    attendance: "Praesentia",
    closingPrayer: "Oratio Finalis",
    announcements: "Nuntii",
    carryOver: "Nuntios Non Solutos Transferre",
  },
  finance: {
    personalHistory: "Historia Mea",
    internalFund: "Fiscus Communitatis",
    parishRemittance: "Translatio Parochialis",
    confirmReceipt: "Receptionem Confirmare",
  },
  empty: { noResults: "Nullae tabulae inventae sunt." },
};

export const dictionaries: Record<SupportedLocale, Dictionary> = {
  sw,
  en,
  fr,
  la,
};
