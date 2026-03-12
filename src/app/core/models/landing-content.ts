export interface NewsItem {
  id: string;
  title: string;
  excerpt: string;
  content: string;
  date: string;
  category: string;
  visible: boolean;
  imageUrl?: string;
}

export interface StatItem {
  id: string;
  label: string;
  value: string;
  icon: string;
}

export interface FeatureItem {
  id: string;
  title: string;
  description: string;
  icon: string;
  imageUrl?: string;
}

export interface LandingContent {
  schoolName: string;
  schoolTagline: string;
  schoolLogoUrl?: string;

  // Onglet Accueil
  heroTitle: string;
  heroSubtitle: string;
  heroButtonText: string;
  heroVisible: boolean;
  heroImageUrl?: string;

  stats: StatItem[];
  statsVisible: boolean;

  // Onglet Actualités
  news: NewsItem[];

  // Onglet Services
  features: FeatureItem[];
  featuresTitle: string;
  featuresSubtitle: string;
  featuresVisible: boolean;

  // Onglet Contact
  contactTitle: string;
  contactAddress: string;
  contactPhone: string;
  contactEmail: string;
  contactHours: string;
  contactVisible: boolean;
}
