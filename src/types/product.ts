export interface ProductCardData {
  id: string;
  slug: string;
  name: string;
  image: string | null;
  defaultVariantId: string | null;
  price: number;
  compareAtPrice: number | null;
  installmentPrice: number | null;
  installmentMonths: number | null;
  rating: number;
  reviewCount: number;
  isOriginal: boolean;
  isNew: boolean;
  hasLowPriceGuarantee: boolean;
  sellerName: string;
  stock: number;
}
