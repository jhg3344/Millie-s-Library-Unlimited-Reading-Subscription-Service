export interface BookChapter {
  id: string;
  title: string;
  originalTitle: string;
  author: string;
  coverImage: string;
  quote: string;
  themeColor: string;
  bgHex: string;
  bgLightHex: string;
  featureTitle: string;
  featureDesc: string;
  stats: {
    label: string;
    value: string;
  }[];
  sampleExcerpt: {
    chapterTitle: string;
    paragraphs: string[];
  };
}

export interface PricingPlan {
  id: string;
  name: string;
  price: string;
  period: string;
  discountBadge?: string;
  description: string;
  features: string[];
  recommended?: boolean;
}
