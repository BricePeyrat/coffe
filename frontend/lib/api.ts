const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3112/api';

// Generate or get session ID for anonymous cart tracking
export function getSessionId(): string {
  if (typeof window === 'undefined') return '';

  let sessionId = localStorage.getItem('session_id');
  if (!sessionId) {
    sessionId = 'sess_' + Math.random().toString(36).substring(2, 15) + Date.now().toString(36);
    localStorage.setItem('session_id', sessionId);
  }
  return sessionId;
}

// Stock information per weight variant (legacy - kept for compatibility)
export interface ProductStock {
  id: number;
  weight: string;
  price: string;
  quantity: number;
  enabled: boolean;
  inStock: boolean;
  availableQuantity: number;
}

// New variant-based system
export interface WeightOption {
  id: number;
  label: string;
  weightInGrams: number;
}

export interface ProductVariant {
  id: number;
  sku: string;
  weightOption: WeightOption;
  weight: string;
  weightInGrams: number;
  price: string;
  originalPrice?: string;
  discount?: number;
  enabled: boolean;
  finalPrice: string;
  hasDiscount: boolean;
  inStock: boolean;
  availableQuantity: number;
}

// Roast profile for coffee
export interface RoastProfile {
  acidity?: number;  // 1-10
  body?: number;     // 1-10
  bitterness?: number; // 1-10
  sweetness?: number;  // 1-10
}

// Recommended grind settings
export interface RecommendedGrind {
  espresso?: boolean;
  filter?: boolean;
  french_press?: boolean;
  aeropress?: boolean;
  moka?: boolean;
}

// Detailed ratings for reviews
export interface DetailedRatings {
  taste?: number;  // 1-5
  aroma?: number;  // 1-5
  value?: number;  // 1-5
}

export interface Product {
  id: number;
  sku: string;
  name: string;
  slug: string;
  type: string;
  description: string;
  longDescription: string;
  shortDescription?: string;
  flavorNotes: string[];
  showFlavorNotes?: boolean;  // Toggle visibility on product page
  origin?: string;         // Country of origin
  region?: string;
  variety?: string;
  process?: string;
  species?: string;
  altitude?: string;
  intensity?: number; // 1-5 scale for coffee
  basePrice: string;
  stockQuantity: number;
  images: string[];
  ratingsAverage?: string;
  ratingsCount: number;
  freeShipping: boolean;
  createdAt: string;
  updatedAt: string;
  category: {
    id: number;
    name: string;
    slug: string;
  };
  finalPrice: string;
  discountAmount: string;
  inStock: boolean;
  stocks?: ProductStock[];
  variants?: ProductVariant[];
  stockGrams?: number;
  stockUnit?: string;
  stockDisplay?: string;
  hasWeightVariants?: boolean;
  unlimitedStock?: boolean;

  // ============================================
  // COFFEE-SPECIFIC FIELDS
  // ============================================
  processingMethod?: string;    // e.g. "Lavé (Washed)", "Naturel (Natural)", "Honey"
  roastDate?: string;           // ISO date string
  roastLevel?: 'light' | 'medium-light' | 'medium' | 'medium-dark' | 'dark';
  roastProfile?: RoastProfile;
  recommendedGrind?: RecommendedGrind;
  brewingMethods?: string[];    // ['espresso', 'chemex', 'v60', 'french_press', 'aeropress']
  producerName?: string;
  producerStory?: string;
  harvestYear?: number;
  harvestSeason?: string;       // e.g. "Printemps 2024"
  certifications?: string[];    // ['bio', 'fair_trade', 'rainforest', 'utz']
  isSingleOrigin?: boolean;
  roastFreshness?: 'fresh' | 'good' | 'aging'; // Computed from roastDate
  daysSinceRoast?: number;      // Computed from roastDate

  // ============================================
  // TEA-SPECIFIC FIELDS
  // ============================================
  teaType?: 'green' | 'black' | 'oolong' | 'white' | 'pu-erh' | 'rooibos' | 'herbal' | 'matcha';
  brewingTemperature?: number;  // in Celsius (50-100)
  brewingTime?: string;         // e.g. "2-3 min"
  reinfusionCount?: number;     // 1-10
  brewingTips?: string;         // Detailed brewing advice
  idealMoment?: 'morning' | 'afternoon' | 'evening' | 'anytime' | 'after-meal';
  idealMoments?: string[];      // Multi-select: ['morning', 'afternoon', 'evening', 'anytime', 'after-meal']
  caffeineLevel?: 'none' | 'low' | 'medium' | 'high';
  astringency?: number;         // 1-5
  showAstringency?: boolean;    // Toggle visibility on product page
  leafType?: 'whole_leaf' | 'broken' | 'fannings' | 'dust';
  body?: number;                // 1-5
  showBody?: boolean;           // Toggle visibility on product page
  recommendedTeaware?: string[]; // ['teapot', 'gaiwan', 'kyusu', 'infuser']
  terroir?: string;             // Description of terroir
  showTerroir?: boolean;        // Toggle visibility on product page
}

// ============================================
// FEATURED ORIGIN (Origine du mois)
// ============================================
export interface FeaturedOrigin {
  id: number;
  title: string;
  subtitle?: string;
  description: string;
  image?: string;
  type: 'coffee' | 'tea';
  country?: string;
  region?: string;
  flavorNotes?: string[];
  score?: number;
  month: number;
  year: number;
  isActive: boolean;
  product?: Product;
  createdAt: string;
  updatedAt: string;
}

// ============================================
// ENHANCED REVIEW
// ============================================
export interface Review {
  id: number;
  rating: number;
  title?: string;
  comment: string;
  isVerifiedPurchase: boolean;
  isApproved: boolean;
  brewingMethod?: string;
  helpfulCount: number;
  images?: string[];
  detailedRatings?: DetailedRatings;
  createdAt: string;
  updatedAt: string;
  user?: {
    id: number;
    firstName?: string;
  };
}

// Weight is now dynamic - any string from the API
export type PackagingWeight = string;

// ===== Weight Options API =====

export interface WeightOptionFull {
  id: number;
  label: string;
  weightInGrams: number;
  sortOrder: number;
  isActive: boolean;
}

let cachedWeightOptions: WeightOptionFull[] | null = null;

export async function fetchWeightOptions(forceRefresh = false): Promise<WeightOptionFull[]> {
  if (cachedWeightOptions && !forceRefresh) {
    return cachedWeightOptions;
  }

  try {
    const response = await fetch(`${API_URL}/weight_options`, {
      headers: {
        'Accept': 'application/ld+json',
      },
      cache: 'no-store',
    });

    if (!response.ok) {
      throw new Error('Failed to fetch weight options');
    }

    const data = await response.json();
    const rawOptions = (data['hydra:member'] || data.member || []) as Array<{
      id: number;
      label: string;
      weightInGrams: number;
      sortOrder: number;
      active?: boolean;
      isActive?: boolean;
    }>;
    // Map 'active' from API to 'isActive' for frontend (API Platform uses 'active' for boolean getters prefixed with 'is')
    const options: WeightOptionFull[] = rawOptions.map((opt) => ({
      id: opt.id,
      label: opt.label,
      weightInGrams: opt.weightInGrams,
      sortOrder: opt.sortOrder,
      isActive: opt.active ?? opt.isActive ?? true,
    }));
    // Sort by sortOrder
    cachedWeightOptions = options.sort((a, b) => a.sortOrder - b.sortOrder);
    return cachedWeightOptions;
  } catch (error) {
    console.error('Error fetching weight options:', error);
    // Fallback to default options
    return [
      { id: 1, label: '250g', weightInGrams: 250, sortOrder: 1, isActive: true },
      { id: 2, label: '500g', weightInGrams: 500, sortOrder: 2, isActive: true },
      { id: 3, label: '1kg', weightInGrams: 1000, sortOrder: 3, isActive: true },
    ];
  }
}

export function clearWeightOptionsCache(): void {
  cachedWeightOptions = null;
}

export async function createWeightOption(data: {
  label: string;
  weightInGrams: number;
  sortOrder?: number;
  isActive?: boolean;
}): Promise<{ success: boolean; option?: WeightOptionFull; error?: string }> {
  try {
    const response = await fetch(`${API_URL}/weight_options`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/ld+json',
        'Accept': 'application/ld+json',
      },
      body: JSON.stringify({
        label: data.label,
        weightInGrams: data.weightInGrams,
        sortOrder: data.sortOrder ?? 0,
        isActive: data.isActive ?? true,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      return { success: false, error: errorData.detail || errorData.message || 'Erreur lors de la création' };
    }

    const option = await response.json();
    clearWeightOptionsCache();
    return { success: true, option };
  } catch (error) {
    return { success: false, error: 'Erreur de connexion au serveur' };
  }
}

export async function updateWeightOption(
  id: number,
  data: {
    label?: string;
    weightInGrams?: number;
    sortOrder?: number;
    isActive?: boolean;
  }
): Promise<{ success: boolean; error?: string }> {
  try {
    // Convert isActive to active for API
    const apiData: Record<string, unknown> = { ...data };
    if ('isActive' in apiData) {
      apiData.active = apiData.isActive;
      delete apiData.isActive;
    }
    const response = await fetch(`${API_URL}/weight_options/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/merge-patch+json',
        'Accept': 'application/ld+json',
      },
      body: JSON.stringify(apiData),
    });

    if (!response.ok) {
      const errorData = await response.json();
      return { success: false, error: errorData.detail || errorData.message || 'Erreur lors de la mise à jour' };
    }

    clearWeightOptionsCache();
    return { success: true };
  } catch (error) {
    return { success: false, error: 'Erreur de connexion au serveur' };
  }
}

export async function deleteWeightOption(id: number): Promise<{ success: boolean; error?: string }> {
  try {
    const response = await fetch(`${API_URL}/weight_options/${id}`, {
      method: 'DELETE',
      headers: {
        'Accept': 'application/ld+json',
      },
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      return { success: false, error: errorData.detail || errorData.message || 'Erreur lors de la suppression' };
    }

    clearWeightOptionsCache();
    return { success: true };
  } catch (error) {
    return { success: false, error: 'Erreur de connexion au serveur' };
  }
}

// Helper to get weight in grams from label
export function getWeightInGrams(weightLabel: string, options?: WeightOptionFull[]): number {
  const opt = options?.find(o => o.label === weightLabel);
  if (opt) return opt.weightInGrams;

  // Fallback parsing
  const match = weightLabel.match(/(\d+(?:\.\d+)?)\s*(g|kg)/i);
  if (match) {
    const value = parseFloat(match[1]);
    const unit = match[2].toLowerCase();
    return unit === 'kg' ? value * 1000 : value;
  }
  return 0;
}

// Helper function to extract coffee details from description
export function extractCoffeeDetails(product: Product): {
  region: string | null;
  species: string | null;
  process: string | null;
  altitude: string | null;
} {
  const description = product.description + ' ' + (product.longDescription || '');

  // Extract region
  const regionMatch = description.match(/[Rr][ée]gion\s*[:\-]?\s*([^,\.\n]+)/i);
  const region = product.region || (regionMatch ? regionMatch[1].trim() : null);

  // Extract variety/species
  const varietyMatch = description.match(/[Vv]ari[ée]t[ée]\s*[:\-]?\s*([^,\.\n]+)/i);
  const speciesMatch = description.match(/[Ee]sp[èe]ce\s*[:\-]?\s*([^,\.\n]+)/i);
  const species = product.variety || product.species ||
    (varietyMatch ? varietyMatch[1].trim() : null) ||
    (speciesMatch ? speciesMatch[1].trim() : null);

  // Extract process
  const processMatch = description.match(/[Pp]rocess\s*[:\-]?\s*([^,\.\n]+)/i);
  const laveMatch = description.match(/\b(lav[ée]|nature|honey|semi.?lav[ée])\b/i);
  const process = product.process ||
    (processMatch ? processMatch[1].trim() : null) ||
    (laveMatch ? laveMatch[1] : null);

  // Extract altitude
  const altitudeMatch = description.match(/(\d{3,4}\s*m?\s*[-àa]\s*\d{3,4}\s*m?|\d{3,4}\s*m(?:\s*d'altitude)?)/i);
  const altitude = product.altitude || (altitudeMatch ? altitudeMatch[1].trim() : null);

  return { region, species, process, altitude };
}

// Helper function to extract/estimate tea details from product
export function extractTeaDetails(product: Product): {
  brewingTime: string;
  brewingTemperature: number;
  origin: string | null;
  teaType: string | null;
  reinfusionCount: number;
  caffeineLevel: string | null;
  idealMoment: string | null;
} {
  const name = product.name.toLowerCase();
  const description = (product.description + ' ' + (product.longDescription || '')).toLowerCase();

  // Default values based on tea type
  let brewingTime = '3-4 min';
  let brewingTemperature = 85;
  let origin: string | null = null;
  let teaType: string | null = product.teaType || null;
  let reinfusionCount = product.reinfusionCount || 3;
  let caffeineLevel: string | null = product.caffeineLevel || null;
  let idealMoment: string | null = product.idealMoment || null;

  // Extract origin from region or description
  if (product.region) {
    origin = product.region;
  } else if (product.origin) {
    origin = product.origin;
  } else {
    // Try to extract origin from name/description
    const originPatterns = [
      { pattern: /japon|japanese|sencha|matcha|gyokuro|bancha|genmaicha/i, origin: 'Japon' },
      { pattern: /chine|chinese|oolong|pu.?erh|longjing|tie.?guan.?yin/i, origin: 'Chine' },
      { pattern: /inde|indian|darjeeling|assam|nilgiri/i, origin: 'Inde' },
      { pattern: /ceylan|sri.?lanka|ceylon/i, origin: 'Sri Lanka' },
      { pattern: /taiwan|formose|formosa/i, origin: 'Taiwan' },
      { pattern: /afrique|africa|kenya|rwanda/i, origin: 'Afrique' },
    ];
    for (const { pattern, origin: o } of originPatterns) {
      if (pattern.test(name) || pattern.test(description)) {
        origin = o;
        break;
      }
    }
  }

  // Auto-detect tea type if not set
  if (!teaType) {
    if (name.includes('vert') || name.includes('green') || /sencha|gyokuro|bancha|longjing/i.test(name)) {
      teaType = 'green';
    } else if (/matcha/i.test(name)) {
      teaType = 'matcha';
    } else if (name.includes('blanc') || name.includes('white') || /pai.?mu.?tan|bai.?hao|silver.?needle/i.test(name)) {
      teaType = 'white';
    } else if (/oolong|wu.?long/i.test(name)) {
      teaType = 'oolong';
    } else if (name.includes('noir') || name.includes('black') || /darjeeling|assam|ceylan|ceylon|earl.?grey|breakfast/i.test(name)) {
      teaType = 'black';
    } else if (/pu.?erh|pu.?er/i.test(name)) {
      teaType = 'pu-erh';
    } else if (/rooibos|rooi.?bos/i.test(name)) {
      teaType = 'rooibos';
    } else if (/infusion|tisane|herbal|camomille|menthe|verveine/i.test(name)) {
      teaType = 'herbal';
    }
  }

  // Adjust brewing parameters based on tea type
  if (teaType === 'green' || /sencha|gyokuro|bancha|longjing/i.test(name)) {
    brewingTemperature = 70;
    brewingTime = '2-3 min';
    reinfusionCount = product.reinfusionCount || 3;
    caffeineLevel = caffeineLevel || 'medium';
    idealMoment = idealMoment || 'morning';
  } else if (teaType === 'matcha') {
    brewingTemperature = 70;
    brewingTime = 'Fouetter 30s';
    reinfusionCount = 1;
    caffeineLevel = caffeineLevel || 'high';
    idealMoment = idealMoment || 'morning';
  } else if (teaType === 'white') {
    brewingTemperature = 75;
    brewingTime = '4-5 min';
    reinfusionCount = product.reinfusionCount || 4;
    caffeineLevel = caffeineLevel || 'low';
    idealMoment = idealMoment || 'afternoon';
  } else if (teaType === 'oolong') {
    brewingTemperature = 85;
    brewingTime = '3-5 min';
    reinfusionCount = product.reinfusionCount || 5;
    caffeineLevel = caffeineLevel || 'medium';
    idealMoment = idealMoment || 'afternoon';
  } else if (teaType === 'black') {
    brewingTemperature = 95;
    brewingTime = '3-5 min';
    reinfusionCount = product.reinfusionCount || 2;
    caffeineLevel = caffeineLevel || 'high';
    idealMoment = idealMoment || 'morning';
  } else if (teaType === 'pu-erh') {
    brewingTemperature = 100;
    brewingTime = '4-5 min';
    reinfusionCount = product.reinfusionCount || 8;
    caffeineLevel = caffeineLevel || 'medium';
    idealMoment = idealMoment || 'after-meal';
  } else if (teaType === 'rooibos') {
    brewingTemperature = 100;
    brewingTime = '5-7 min';
    reinfusionCount = product.reinfusionCount || 2;
    caffeineLevel = caffeineLevel || 'none';
    idealMoment = idealMoment || 'evening';
  } else if (teaType === 'herbal') {
    brewingTemperature = 100;
    brewingTime = '5-10 min';
    reinfusionCount = product.reinfusionCount || 1;
    caffeineLevel = caffeineLevel || 'none';
    idealMoment = idealMoment || 'evening';
  }

  // Override with product data if available
  if (product.brewingTime) {
    brewingTime = product.brewingTime;
  }
  if (product.brewingTemperature) {
    brewingTemperature = product.brewingTemperature;
  }

  return { brewingTime, brewingTemperature, origin, teaType, reinfusionCount, caffeineLevel, idealMoment };
}

export interface ApiResponse<T> {
  member?: T[];
  'hydra:member'?: T[];
  totalItems?: number;
  'hydra:totalItems'?: number;
}

export async function fetchProducts(page: number = 1, limit: number = 20, type?: string): Promise<ApiResponse<Product>> {
  try {
    let url = `${API_URL}/products?page=${page}&itemsPerPage=${limit}`;
    if (type) {
      url += `&type=${type}`;
    }
    const response = await fetch(url, {
      headers: {
        'Accept': 'application/ld+json',
      },
      cache: 'no-store',
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('API Error:', response.status, errorText);
      throw new Error(`Failed to fetch products: ${response.status}`);
    }

    const data = await response.json();
    console.log('API Response:', data);
    return data;
  } catch (error) {
    console.error('Fetch error:', error);
    throw error;
  }
}

export async function fetchProduct(id: number): Promise<Product> {
  const response = await fetch(`${API_URL}/products/${id}`, {
    headers: {
      'Accept': 'application/ld+json',
    },
  });

  if (!response.ok) {
    throw new Error('Failed to fetch product');
  }

  return response.json();
}

export async function fetchProductBySlug(slug: string): Promise<Product | null> {
  const response = await fetch(`${API_URL}/products?slug=${slug}`, {
    headers: {
      'Accept': 'application/ld+json',
    },
  });

  if (!response.ok) {
    return null;
  }

  const data: ApiResponse<Product> = await response.json();
  const products = data['hydra:member'] || data.member || [];
  return products[0] || null;
}

// ===== Cart API =====

export interface CartItemFromAPI {
  id: number;
  productId: number;
  productName: string;
  productSlug: string;
  productImages: string[];
  weight: string;
  quantity: number;
  price: string;
  subtotal: string;
  availableStock: number;
}

export interface CartFromAPI {
  items: CartItemFromAPI[];
  subtotal: string;
  itemCount: number;
}

export interface CartAPIError {
  error: string;
  message?: string;
  available?: number;
  requested?: number;
  product?: string;
  weight?: string;
}

function getCartHeaders(): HeadersInit {
  return {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    'X-Session-Id': getSessionId(),
  };
}

export async function fetchCart(): Promise<CartFromAPI> {
  const response = await fetch(`${API_URL}/cart`, {
    headers: getCartHeaders(),
  });

  if (!response.ok) {
    throw new Error('Failed to fetch cart');
  }

  return response.json();
}

export async function addToCart(
  productId: number,
  weight: PackagingWeight,
  quantity: number = 1
): Promise<{ success: boolean; cart?: CartFromAPI; error?: CartAPIError }> {
  const response = await fetch(`${API_URL}/cart/items`, {
    method: 'POST',
    headers: getCartHeaders(),
    body: JSON.stringify({ productId, weight, quantity }),
  });

  const data = await response.json();

  if (!response.ok) {
    return { success: false, error: data };
  }

  return { success: true, cart: data.cart };
}

export async function updateCartItem(
  productId: number,
  weight: PackagingWeight,
  quantity: number
): Promise<{ success: boolean; cart?: CartFromAPI; error?: CartAPIError }> {
  const response = await fetch(`${API_URL}/cart/items/${productId}/${weight}`, {
    method: 'PUT',
    headers: getCartHeaders(),
    body: JSON.stringify({ quantity }),
  });

  const data = await response.json();

  if (!response.ok) {
    return { success: false, error: data };
  }

  return { success: true, cart: data.cart };
}

export async function removeFromCart(
  productId: number,
  weight: PackagingWeight
): Promise<{ success: boolean; cart?: CartFromAPI; error?: CartAPIError }> {
  const response = await fetch(`${API_URL}/cart/items/${productId}/${weight}`, {
    method: 'DELETE',
    headers: getCartHeaders(),
  });

  const data = await response.json();

  if (!response.ok) {
    return { success: false, error: data };
  }

  return { success: true, cart: data.cart };
}

export async function clearCartAPI(): Promise<{ success: boolean }> {
  const response = await fetch(`${API_URL}/cart`, {
    method: 'DELETE',
    headers: getCartHeaders(),
  });

  return { success: response.ok };
}

export async function extendReservations(): Promise<{ success: boolean; expiresAt?: string }> {
  const response = await fetch(`${API_URL}/cart/extend`, {
    method: 'POST',
    headers: getCartHeaders(),
  });

  if (!response.ok) {
    return { success: false };
  }

  const data = await response.json();
  return { success: true, expiresAt: data.expiresAt };
}

export async function checkCartStock(): Promise<{
  valid: boolean;
  items?: Array<{ productId: number; weight: string; available: number; requested: number }>;
}> {
  const response = await fetch(`${API_URL}/cart/check-stock`, {
    method: 'POST',
    headers: getCartHeaders(),
  });

  return response.json();
}

// ===== Admin Stock API =====

export async function updateProductStock(
  stockId: number,
  data: { quantity: number; price: string; enabled: boolean }
): Promise<{ success: boolean; error?: string }> {
  try {
    const response = await fetch(`${API_URL}/product_stocks/${stockId}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/merge-patch+json',
        'Accept': 'application/ld+json',
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const errorData = await response.json();
      return { success: false, error: errorData.message || errorData.detail || 'Erreur lors de la mise à jour du stock' };
    }

    return { success: true };
  } catch (error) {
    return { success: false, error: 'Erreur de connexion au serveur' };
  }
}

// ===== Admin Variant API =====

export async function updateProductVariant(
  variantId: number,
  data: { price?: string; enabled?: boolean; discount?: number | null },
  token?: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const headers: Record<string, string> = {
      'Content-Type': 'application/merge-patch+json',
      'Accept': 'application/ld+json',
    };
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_URL}/product_variants/${variantId}`, {
      method: 'PATCH',
      headers,
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const errorData = await response.json();
      return { success: false, error: errorData.message || errorData.detail || 'Erreur lors de la mise à jour du variant' };
    }

    return { success: true };
  } catch (error) {
    return { success: false, error: 'Erreur de connexion au serveur' };
  }
}

export async function createProductVariant(data: {
  productId: number;
  weightOptionId: number;
  price: string;
  sku?: string;
  enabled?: boolean;
}, token?: string): Promise<{ success: boolean; variant?: ProductVariant; error?: string }> {
  try {
    const headers: Record<string, string> = {
      'Content-Type': 'application/ld+json',
      'Accept': 'application/ld+json',
    };
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_URL}/product_variants`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        product: `/api/products/${data.productId}`,
        weightOption: `/api/weight_options/${data.weightOptionId}`,
        price: data.price,
        sku: data.sku || `PROD${data.productId}-W${data.weightOptionId}`,
        enabled: data.enabled ?? true,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      return { success: false, error: errorData.detail || errorData.message || 'Erreur lors de la création du variant' };
    }

    const variant = await response.json();
    return { success: true, variant };
  } catch (error) {
    return { success: false, error: 'Erreur de connexion au serveur' };
  }
}

export async function deleteProductVariant(variantId: number, token?: string): Promise<{ success: boolean; error?: string }> {
  try {
    const headers: Record<string, string> = {
      'Accept': 'application/ld+json',
    };
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_URL}/product_variants/${variantId}`, {
      method: 'DELETE',
      headers,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      return { success: false, error: errorData.detail || errorData.message || 'Erreur lors de la suppression' };
    }

    return { success: true };
  } catch (error) {
    return { success: false, error: 'Erreur de connexion au serveur' };
  }
}

export async function updateProductStockGrams(
  productId: number,
  stockGrams: number,
  token?: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const headers: Record<string, string> = {
      'Content-Type': 'application/merge-patch+json',
      'Accept': 'application/ld+json',
    };
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_URL}/products/${productId}`, {
      method: 'PATCH',
      headers,
      body: JSON.stringify({ stockGrams }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      return { success: false, error: errorData.message || errorData.detail || 'Erreur lors de la mise à jour du stock' };
    }

    return { success: true };
  } catch (error) {
    return { success: false, error: 'Erreur de connexion au serveur' };
  }
}

// Generic product update function
export interface ProductUpdateData {
  name?: string;
  shortDescription?: string;
  description?: string;
  longDescription?: string;
  origin?: string | null;
  region?: string | null;
  variety?: string | null;
  processingMethod?: string | null;
  altitude?: string | null;
  intensity?: number | null;
  flavorNotes?: string[];
  showFlavorNotes?: boolean | null;
  images?: string[];
  // Coffee fields
  roastDate?: string | null;
  roastLevel?: 'light' | 'medium-light' | 'medium' | 'medium-dark' | 'dark' | null;
  roastProfile?: RoastProfile | null;
  recommendedGrind?: RecommendedGrind | null;
  brewingMethods?: string[] | null;
  // Producer/Origin fields
  producerName?: string | null;
  producerStory?: string | null;
  harvestYear?: number | null;
  harvestSeason?: string | null;
  certifications?: string[] | null;
  isSingleOrigin?: boolean | null;
  // Stock
  unlimitedStock?: boolean | null;
  // Tea fields
  teaType?: 'green' | 'black' | 'oolong' | 'white' | 'pu-erh' | 'rooibos' | 'herbal' | 'matcha' | null;
  brewingTemperature?: number | null;
  brewingTime?: string | null;
  reinfusionCount?: number | null;
  brewingTips?: string | null;
  idealMoment?: 'morning' | 'afternoon' | 'evening' | 'anytime' | null;
  idealMoments?: string[] | null;
  caffeineLevel?: 'none' | 'low' | 'medium' | 'high' | null;
  astringency?: number | null;
  showAstringency?: boolean | null;
  leafType?: 'whole' | 'broken' | 'powder' | null;
  body?: number | null;
  showBody?: boolean | null;
  recommendedTeaware?: string[] | null;
  terroir?: string | null;
  showTerroir?: boolean | null;
}

export async function updateProduct(
  productId: number,
  data: ProductUpdateData,
  token?: string
): Promise<{ success: boolean; product?: Product; error?: string }> {
  try {
    const headers: Record<string, string> = {
      'Content-Type': 'application/merge-patch+json',
      'Accept': 'application/ld+json',
    };
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_URL}/products/${productId}`, {
      method: 'PATCH',
      headers,
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      return { success: false, error: errorData.detail || errorData.message || 'Erreur lors de la mise à jour' };
    }

    const product = await response.json();
    return { success: true, product };
  } catch (error) {
    return { success: false, error: 'Erreur de connexion au serveur' };
  }
}

// Helper function to get stock info for a specific weight (using variants or stocks)
export function getStockForWeight(product: Product, weight: string): {
  price: string;
  enabled: boolean;
  inStock: boolean;
  availableQuantity: number;
  discount?: number;
  finalPrice: string;
} | null {
  // Prefer variants over stocks
  const variant = product.variants?.find(v => v.weight === weight);
  if (variant) {
    return {
      price: variant.price,
      enabled: variant.enabled,
      inStock: variant.inStock,
      availableQuantity: variant.availableQuantity,
      discount: variant.discount,
      finalPrice: variant.finalPrice,
    };
  }

  // Fallback to stocks (legacy)
  const stock = product.stocks?.find(s => s.weight === weight);
  if (stock) {
    return {
      price: stock.price,
      enabled: stock.enabled,
      inStock: stock.inStock,
      availableQuantity: stock.availableQuantity,
      finalPrice: stock.price,
    };
  }

  return null;
}

// ===== Orders API =====

export interface CreateOrderData {
  shippingAddress: {
    firstname: string;
    lastname: string;
    email: string;
    phone: string;
    address1: string;
    address2?: string;
    postalCode: string;
    city: string;
    country: string;
  };
  billingAddress?: {
    firstname: string;
    lastname: string;
    email: string;
    phone: string;
    address1: string;
    address2?: string;
    postalCode: string;
    city: string;
    country: string;
  };
  shippingCost: string;
  discountAmount: string;
  paymentMethod: string;
  paymentIntentId?: string;
  notes?: string;
  promoCode?: string;
}

export interface OrderFromAPI {
  id: number;
  orderNumber: string;
  status: string;
  subtotal: string;
  shippingCost: string;
  discountAmount: string;
  totalAmount: string;
  currency: string;
  createdAt: string;
  items: Array<{
    id: number;
    productId: number;
    productName: string;
    productSku: string;
    quantity: number;
    weight: string;
    price: string;
    subtotal: string;
  }>;
}

// ===== Stripe Payment API =====

export async function createPaymentIntent(amount: number, token: string): Promise<{ clientSecret: string }> {
  const response = await fetch(`${API_URL}/payment-intents`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
    body: JSON.stringify({ amount, currency: 'eur' }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to create payment intent');
  }

  return response.json();
}

export async function createOrder(data: CreateOrderData): Promise<{ success: boolean; order?: OrderFromAPI; error?: string }> {
  try {
    const response = await fetch(`${API_URL}/orders`, {
      method: 'POST',
      headers: getCartHeaders(),
      body: JSON.stringify(data),
    });

    const result = await response.json();

    if (!response.ok) {
      return { success: false, error: result.error || 'Erreur lors de la création de la commande' };
    }

    return { success: true, order: result.order };
  } catch (error) {
    return { success: false, error: 'Erreur de connexion au serveur' };
  }
}

export async function updateAllProductStocks(
  product: Product,
  stocks: { weight: string; quantity: number; price: string; enabled: boolean }[]
): Promise<{ success: boolean; errors?: string[] }> {
  const errors: string[] = [];

  for (const stockUpdate of stocks) {
    // Find the stock ID from the product stocks array
    const existingStock = product.stocks?.find(s => s.weight === stockUpdate.weight);

    if (existingStock) {
      const result = await updateProductStock(existingStock.id, {
        quantity: stockUpdate.quantity,
        price: stockUpdate.price,
        enabled: stockUpdate.enabled,
      });

      if (!result.success) {
        errors.push(`${stockUpdate.weight}: ${result.error}`);
      }
    }
  }

  return {
    success: errors.length === 0,
    errors: errors.length > 0 ? errors : undefined,
  };
}

// ===== Image Upload API =====

export interface UploadResponse {
  success: boolean;
  url?: string;
  filename?: string;
  error?: string;
}

export async function uploadImage(file: File): Promise<UploadResponse> {
  try {
    // Token is stored by Zustand persist under 'auth-storage' key
    let token: string | null = null;
    try {
      const authData = JSON.parse(localStorage.getItem('auth-storage') || '{}');
      token = authData?.state?.token || null;
    } catch { /* ignore */ }

    const formData = new FormData();
    formData.append('image', file);

    const headers: Record<string, string> = {};
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_URL}/upload/image`, {
      method: 'POST',
      headers,
      body: formData,
    });

    const result = await response.json();

    if (!response.ok) {
      return { success: false, error: result.error || 'Erreur lors de l\'upload' };
    }

    return {
      success: true,
      url: result.url,
      filename: result.filename,
    };
  } catch (error) {
    return { success: false, error: 'Erreur de connexion au serveur' };
  }
}

export async function deleteUploadedImage(filename: string): Promise<{ success: boolean; error?: string }> {
  try {
    let token: string | null = null;
    try {
      const authData = JSON.parse(localStorage.getItem('auth-storage') || '{}');
      token = authData?.state?.token || null;
    } catch { /* ignore */ }

    const headers: Record<string, string> = {};
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_URL}/upload/image/${filename}`, {
      method: 'DELETE',
      headers,
    });

    if (!response.ok) {
      const result = await response.json();
      return { success: false, error: result.error || 'Erreur lors de la suppression' };
    }

    return { success: true };
  } catch (error) {
    return { success: false, error: 'Erreur de connexion au serveur' };
  }
}

// ===== Featured Origin API =====

export async function fetchFeaturedOrigin(type: 'coffee' | 'tea' = 'coffee'): Promise<FeaturedOrigin | null> {
  try {
    const now = new Date();
    const month = now.getMonth() + 1;
    const year = now.getFullYear();

    // Try to get the current month's featured origin
    const response = await fetch(
      `${API_URL}/featured_origins?type=${type}&isActive=true&month=${month}&year=${year}`,
      {
        headers: { 'Accept': 'application/ld+json' },
        cache: 'no-store',
      }
    );

    if (!response.ok) {
      return null;
    }

    const data = await response.json();
    const items = data['hydra:member'] || data.member || [];

    if (items.length > 0) {
      return items[0] as FeaturedOrigin;
    }

    // Fallback: get the latest active featured origin
    const fallbackResponse = await fetch(
      `${API_URL}/featured_origins?type=${type}&isActive=true&order[year]=desc&order[month]=desc&itemsPerPage=1`,
      {
        headers: { 'Accept': 'application/ld+json' },
        cache: 'no-store',
      }
    );

    if (!fallbackResponse.ok) {
      return null;
    }

    const fallbackData = await fallbackResponse.json();
    const fallbackItems = fallbackData['hydra:member'] || fallbackData.member || [];

    return fallbackItems.length > 0 ? (fallbackItems[0] as FeaturedOrigin) : null;
  } catch (error) {
    console.error('Error fetching featured origin:', error);
    return null;
  }
}

// ===== Reviews API =====

export async function fetchProductReviews(productId: number): Promise<Review[]> {
  try {
    const response = await fetch(
      `${API_URL}/reviews?product=${productId}&isApproved=true&order[createdAt]=desc`,
      {
        headers: { 'Accept': 'application/ld+json' },
        cache: 'no-store',
      }
    );

    if (!response.ok) {
      return [];
    }

    const data = await response.json();
    return (data['hydra:member'] || data.member || []) as Review[];
  } catch (error) {
    console.error('Error fetching reviews:', error);
    return [];
  }
}

export async function submitReview(data: {
  productId: number;
  rating: number;
  title?: string;
  comment: string;
  brewingMethod?: string;
  detailedRatings?: DetailedRatings;
}, token?: string): Promise<{ success: boolean; review?: Review; error?: string }> {
  try {
    const headers: Record<string, string> = {
      'Content-Type': 'application/ld+json',
      'Accept': 'application/ld+json',
    };
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_URL}/reviews`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        product: `/api/products/${data.productId}`,
        rating: data.rating,
        title: data.title,
        comment: data.comment,
        brewingMethod: data.brewingMethod,
        detailedRatings: data.detailedRatings,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      return { success: false, error: errorData.detail || errorData.message || 'Erreur lors de la soumission de l\'avis' };
    }

    const review = await response.json();
    return { success: true, review };
  } catch (error) {
    return { success: false, error: 'Erreur de connexion au serveur' };
  }
}

export async function markReviewHelpful(reviewId: number): Promise<{ success: boolean; error?: string }> {
  try {
    const response = await fetch(`${API_URL}/reviews/${reviewId}/helpful`, {
      method: 'POST',
      headers: {
        'Accept': 'application/json',
      },
    });

    if (!response.ok) {
      return { success: false, error: 'Erreur lors du vote' };
    }

    return { success: true };
  } catch (error) {
    return { success: false, error: 'Erreur de connexion au serveur' };
  }
}

// ===== Helper functions for display labels =====

export const ROAST_LEVEL_LABELS: Record<string, string> = {
  'light': 'Torréfaction légère',
  'medium-light': 'Torréfaction légère-moyenne',
  'medium': 'Torréfaction moyenne',
  'medium-dark': 'Torréfaction moyenne-foncée',
  'dark': 'Torréfaction foncée',
};

export const TEA_TYPE_LABELS: Record<string, string> = {
  'green': 'Thé vert',
  'black': 'Thé noir',
  'oolong': 'Oolong',
  'white': 'Thé blanc',
  'pu-erh': 'Pu-erh',
  'rooibos': 'Rooibos',
  'herbal': 'Infusion',
  'matcha': 'Matcha',
};

export const IDEAL_MOMENT_LABELS: Record<string, string> = {
  'morning': 'Matin',
  'afternoon': 'Après-midi',
  'evening': 'Soir',
  'anytime': 'Toute la journée',
  'after-meal': 'Après le repas',
};

export const CAFFEINE_LEVEL_LABELS: Record<string, string> = {
  'none': 'Sans caféine',
  'low': 'Faible en caféine',
  'medium': 'Caféine modérée',
  'high': 'Riche en caféine',
};

export const LEAF_TYPE_LABELS: Record<string, string> = {
  'whole_leaf': 'Feuille entière',
  'broken': 'Feuille brisée',
  'fannings': 'Fannings',
  'dust': 'Dust',
};

export const BREWING_METHOD_LABELS: Record<string, string> = {
  'espresso': 'Espresso',
  'chemex': 'Chemex',
  'v60': 'V60',
  'french_press': 'Cafetière à piston',
  'aeropress': 'AeroPress',
  'moka': 'Moka',
  'filter': 'Filtre',
};

export const TEAWARE_LABELS: Record<string, string> = {
  'teapot': 'Théière',
  'gaiwan': 'Gaiwan',
  'kyusu': 'Kyusu',
  'infuser': 'Infuseur',
};

export const CERTIFICATION_LABELS: Record<string, { label: string; icon: string }> = {
  'bio': { label: 'Agriculture Biologique', icon: '🌿' },
  'fair_trade': { label: 'Commerce Équitable', icon: '🤝' },
  'rainforest': { label: 'Rainforest Alliance', icon: '🌳' },
  'utz': { label: 'UTZ Certified', icon: '✓' },
};

// Helper function to get roast freshness display
export function getRoastFreshnessDisplay(freshness: string | undefined): { label: string; color: string } {
  switch (freshness) {
    case 'fresh':
      return { label: 'Fraîchement torréfié', color: 'text-green-600' };
    case 'good':
      return { label: 'Torréfaction récente', color: 'text-yellow-600' };
    case 'aging':
      return { label: 'Torréfaction ancienne', color: 'text-orange-600' };
    default:
      return { label: '', color: '' };
  }
}

// ============================================
// CERTIFICATIONS API
// ============================================

export interface Certification {
  id: number;
  label: string;
  icon: string;
  isActive: boolean;
  appliesTo: 'coffee' | 'tea' | 'both';
  position: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface CertificationCreateData {
  label: string;
  icon: string;
  isActive?: boolean;
  appliesTo: 'coffee' | 'tea' | 'both';
  position?: number;
}

export async function fetchCertifications(): Promise<Certification[]> {
  const response = await fetch(`${API_URL}/certifications`, {
    headers: {
      'Accept': 'application/ld+json',
    },
  });

  if (!response.ok) {
    throw new Error('Failed to fetch certifications');
  }

  const data = await response.json();
  return data['hydra:member'] || data.member || [];
}

export async function fetchCertification(id: number): Promise<Certification> {
  const response = await fetch(`${API_URL}/certifications/${id}`, {
    headers: {
      'Accept': 'application/ld+json',
    },
  });

  if (!response.ok) {
    throw new Error('Failed to fetch certification');
  }

  return response.json();
}

export async function createCertification(data: CertificationCreateData): Promise<Certification> {
  const token = localStorage.getItem('auth_token');

  const response = await fetch(`${API_URL}/certifications`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/ld+json',
      'Accept': 'application/ld+json',
      ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.detail || 'Failed to create certification');
  }

  return response.json();
}

export async function updateCertification(id: number, data: Partial<CertificationCreateData>): Promise<Certification> {
  const token = localStorage.getItem('auth_token');

  const response = await fetch(`${API_URL}/certifications/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/ld+json',
      'Accept': 'application/ld+json',
      ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.detail || 'Failed to update certification');
  }

  return response.json();
}

export async function deleteCertification(id: number): Promise<void> {
  const token = localStorage.getItem('auth_token');

  const response = await fetch(`${API_URL}/certifications/${id}`, {
    method: 'DELETE',
    headers: {
      'Accept': 'application/ld+json',
      ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
    },
  });

  if (!response.ok) {
    throw new Error('Failed to delete certification');
  }
}
