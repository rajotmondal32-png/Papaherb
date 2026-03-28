export interface Product {
  id: string;
  name: string;
  price: number;
  description: string;
  image: string;
  category: string;
  createdAt?: any;
}

export interface SiteConfig {
  heroTitle: string;
  heroSubtitle: string;
  heroBadge: string;
  newsletterTitle: string;
  newsletterSubtitle: string;
}

export interface CartItem extends Product {
  quantity: number;
}

export interface CustomerDetails {
  uid?: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  postcode: string;
}

export interface Order {
  id: string;
  customer: CustomerDetails;
  items: CartItem[];
  total: number;
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  createdAt: any;
}
