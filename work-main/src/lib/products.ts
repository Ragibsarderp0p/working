
import type { Product, Review } from '@/lib/types';

interface ApiProduct {
  name: string;
  price: number;
  pictures: string;
  description: string;
}

interface ApiResponse {
  success: boolean;
  data: {
    picture: ApiProduct[];
  };
}

let cachedProducts: Product[] | null = null;

const ALL_REVIEWS: { author: string; text: string; division: string }[] = [
    // Dhaka Division
    { author: 'সাদিয়া ইসলাম', text: 'অসাধারণ একটি শাড়ি, যেমনটা ছবিতে দেখেছি ঠিক তেমনই। ঢাকার আবহাওয়ার জন্য খুব আরামদায়ক।', division: 'Dhaka' },
    { author: 'আরিফ হোসেন', text: 'আমার স্ত্রীর জন্য কিনেছিলাম, সে খুব খুশি হয়েছে। কাপড়ের মান খুবই উন্নত।', division: 'Dhaka' },
    { author: 'নাসরিন আক্তার', text: 'এই দামে এমন সুন্দর শাড়ি পাওয়া সত্যিই কঠিন। ধন্যবাদ জানাই আপনাদের।', division: 'Dhaka' },
    { author: 'কামরুল হাসান', text: 'ডেলিভারি খুব দ্রুত পেয়েছি। শাড়ির রঙ এবং ডিজাইন দুটোই আমার মন কেড়েছে।', division: 'Dhaka' },
    { author: 'জেসমিন বেগম', text: 'শাড়িটা পরে খুবই আরাম পেয়েছি। অফিসের অনুষ্ঠানে পরার জন্য একদম পারফেক্ট।', division: 'Dhaka' },
    { author: 'সাইফুল ইসলাম', text: 'ডিজাইনটা একদম নতুন এবং আধুনিক। আমার সংগ্রহে রাখার মতো একটি শাড়ি।', division: 'Dhaka' },
    { author: 'তানজিলা রহমান', text: 'প্যাকেজিং খুব সুন্দর ছিল। শাড়িটি উপহার হিসেবে দেওয়ার জন্য খুবই উপযুক্ত।', division: 'Dhaka' },
    { author: 'ইমরান খান', text: 'রঙটা ছবিতে যা দেখেছি তার থেকেও বেশি উজ্জ্বল। আমি পুরোপুরি সন্তুষ্ট।', division: 'Dhaka' },
    { author: 'ফারহানা মিলি', text: 'আমার বান্ধবীর জন্মদিনে দিয়েছি, সে তো অবাক! খুব পছন্দ করেছে।', division: 'Dhaka' },
    { author: 'আলমগীর কবির', text: 'ঐতিহ্য এবং আধুনিকতার এক দারুণ সমন্বয়। এই শাড়িটি সবারই পরা উচিত।', division: 'Dhaka' },
    
    // Chattogram Division
    { author: 'ফাহমিদা ইয়াসমিন', text: 'চট্টগ্রামের আবহাওয়ার জন্য সুতির এই শাড়িটি অসাধারণ। খুব হালকা এবং আরামদায়ক।', division: 'Chattogram' },
    { author: 'ইরফান চৌধুরী', text: 'যেমনটা আশা করেছিলাম, ঠিক তেমনই পেয়েছি। শাড়ির মান নিয়ে কোনো অভিযোগ নেই।', division: 'Chattogram' },
    { author: 'শারমিন সুলতানা', text: 'এই শাড়ির কারুকাজটি আমার সবচেয়ে বেশি ভালো লেগেছে। খুবই নিপুণভাবে করা।', division: 'Chattogram' },
    { author: 'জহিরুল ইসলাম', text: 'পারিবারিক একটি অনুষ্ঠানে পরার জন্য কিনেছি এবং সবাই খুব প্রশংসা করেছে।', division: 'Chattogram' },
    { author: 'রোকসানা পারভীন', text: 'শাড়িটির রঙ একদম পাকা, ধোয়ার পরেও নষ্ট হয়নি। অসাধারণ একটি পণ্য।', division: 'Chattogram' },
    { author: 'মেহেদী হাসান', text: 'আমার মায়ের জন্য সেরা একটি উপহার। তিনি শাড়িটি পেয়ে খুব খুশি হয়েছেন।', division: 'Chattogram' },
    { author: 'নাদিয়া আফরিন', text: 'ডিজাইনটা খুবই মার্জিত এবং রুচিশীল। যেকোনো জায়গায় পরে যাওয়া যায়।', division: 'Chattogram' },
    { author: 'আমজাদ হোসেন', text: 'আপনাদের সেবায় আমি মুগ্ধ। এত দ্রুত এবং নিখুঁত ডেলিভারি পাবো ভাবিনি।', division: 'Chattogram' },
    { author: 'সুরাইয়া জান্নাত', text: 'কাপড়ের মান নিয়ে আমি ১০০% নিশ্চিত। পরেরবারও আপনাদের থেকেই কিনব।', division: 'Chattogram' },
    { author: 'বেলাল উদ্দিন', text: 'এই শাড়িটি তার দামের তুলনায় অনেক বেশি সুন্দর এবং মানসম্মত।', division: 'Chattogram' },

    // Khulna Division
    { author: 'আয়েশা সিদ্দিকা', text: 'খুলনার ঐতিহ্যবাহী অনুষ্ঠানের জন্য শাড়িটি কিনেছি। ডিজাইনটা অসাধারণ।', division: 'Khulna' },
    { author: 'রবিউল ইসলাম', text: 'শাড়িটির বুনন এবং সুতার কাজ আমার খুব ভালো লেগেছে। নিখুঁত একটি কাজ।', division: 'Khulna' },
    { author: 'সালমা খাতুন', text: 'রঙ এবং কাপড়ের সমন্বয়টা খুব ভালো। পরলে দারুণ মানায়।', division: 'Khulna' },
    { author: 'মোশাররফ করিম', text: 'এই শাড়িটা একটা ক্লাসিক লুক দেয়। আমার সংগ্রহে সেরা একটি সংযোজন।', division: 'Khulna' },
    { author: 'লিপি আক্তার', text: 'খুবই আরামদায়ক এবং হালকা। গরমের দিনের জন্য একদম ঠিকঠাক।', division: 'Khulna' },
    { author: 'তারেক আজিজ', text: 'আমার বোনের বিয়ের জন্য কিনেছি। সবাই শাড়িটার দিকে তাকিয়ে ছিল!', division: 'Khulna' },
    { author: 'মমতাজ বেগম', text: 'ডিজাইনটা এত সুন্দর যে চোখ ফেরানো যায় না। আমি খুবই খুশি।', division: 'Khulna' },
    { author: 'আজগর আলী', text: 'আপনাদের কালেকশন আসলেই প্রশংসার যোগ্য। প্রতিটি শাড়িই অনন্য।', division: 'Khulna' },
    { author: 'পারভীন সুলতানা', text: 'শাড়িটি আমার প্রত্যাশার থেকেও বেশি সুন্দর। ধন্যবাদ।', division: 'Khulna' },
    { author: 'এনামুল হক', text: 'গুণগত মান এবং দামের এমন সমন্বয় খুব কমই দেখেছি। অসাধারণ!', division: 'Khulna' },

    // Sylhet Division
    { author: 'ফাতেমা বেগম', text: 'সিলেটের অনুষ্ঠানে পরার জন্য কিনেছি। শাড়ির আভিজাত্যই অন্যরকম।', division: 'Sylhet' },
    { author: 'আব্দুল হামিদ', text: 'শাড়ির নকশাটি ঐতিহ্যবাহী এবং আধুনিকতারผสม। আমার খুব পছন্দ হয়েছে।', division: 'Sylhet' },
    { author: 'শাহনাজ পারভীন', text: 'কাপড়টা খুবই সফট এবং পরতে আরাম। যেকোনো পার্টিতে পরা যাবে।', division: 'Sylhet' },
    { author: 'নুরুল ইসলাম', text: 'আমার মেয়ের খুব পছন্দ হয়েছে। তাকে এই শাড়িতে খুব সুন্দর লাগছিল।', division: 'Sylhet' },
    { author: 'তাসলিমা নাসরিন', text: 'রঙটা একদম ছবিতে যেমন ছিল, তেমনই। কোনো পার্থক্য পাইনি।', division: 'Sylhet' },
    { author: 'সিরাজুল ইসলাম', text: 'এই শাড়িটি একটি আভিজাত্যের প্রতীক। আপনাদের রুচির প্রশংসা করতেই হয়।', division: 'Sylhet' },
    { author: 'রাবেয়া খাতুন', text: 'আমি আমার বান্ধবীদেরও আপনাদের পেজের কথা বলেছি। তারা সবাই কিনতে আগ্রহী।', division: 'Sylhet' },
    { author: 'ওসমান গণি', text: 'ডেলিভারি চার্জসহ দামটা খুবই সাশ্রয়ী মনে হয়েছে। ধন্যবাদ।', division: 'Sylhet' },
    { author: 'বিলকিস বানু', text: 'শাড়িটা এত সুন্দরভাবে প্যাক করা ছিল যে খোলার আগেই মন ভালো হয়ে গেছে।', division: 'Sylhet' },
    { author: 'জামাল উদ্দিন', text: 'আপনাদের থেকে কেনাকাটার অভিজ্ঞতা খুবই ভালো। ভবিষ্যতেও করব।', division: 'Sylhet' },

    // Rajshahi Division
    { author: 'মরিয়ম আক্তার', text: 'রাজশাহীর সিল্কের মতোই মসৃণ এই শাড়িটি। পরলে একটা রাজকীয় অনুভূতি হয়।', division: 'Rajshahi' },
    { author: 'হাসান মাহমুদ', text: 'শাড়িটির ফিনিশিং খুব ভালো। প্রতিটি সুতার কাজ নিখুঁত।', division: 'Rajshahi' },
    { author: 'শিরিন আক্তার', text: 'জমকালো অনুষ্ঠানে পরার জন্য সেরা একটি শাড়ি। সবার নজর কাড়বে নিশ্চিত।', division: 'Rajshahi' },
    { author: 'আকবর হোসেন', text: 'আমার বাজেটের মধ্যেই এত সুন্দর একটা শাড়ি পেয়ে আমি আনন্দিত।', division: 'Rajshahi' },
    { author: 'রেহানা পারভীন', text: 'শাড়িটা খুবই হালকা, কিন্তু দেখতে অনেক গর্জিয়াস। এটাই আমার সবচেয়ে ভালো লেগেছে।', division: 'Rajshahi' },
    { author: 'শফিকুর রহমান', text: 'এই ডিজাইনটা আমি অনেকদিন ধরে খুঁজছিলাম। অবশেষে আপনাদের কাছে পেলাম।', division: 'Rajshahi' },
    { author: 'নাজমা বেগম', text: 'ছবিতে যা দেখা যায়, বাস্তবে তার থেকেও বেশি সুন্দর। আমি মুগ্ধ।', division: 'Rajshahi' },
    { author: 'হারুন-অর-রশিদ', text: 'গুণগত মান বজায় রাখার জন্য আপনাদের ধন্যবাদ। ক্রেতারা সন্তুষ্ট হবে।', division: 'Rajshahi' },
    { author: 'আফসানা মিমি', text: 'শাড়িটা পরে আমি অনেক প্রশংসা পেয়েছি। আপনাদের ধন্যবাদ দিয়ে ছোট করতে চাই না।', division: 'Rajshahi' },
    { author: 'তোফাজ্জল হোসেন', text: 'নিঃসন্দেহে এটি আমার কেনা সেরা শাড়িগুলোর একটি। চমৎকার অভিজ্ঞতা।', division: 'Rajshahi' }
];

const generateUniqueReviewsForProduct = (productId: string): Review[] => {
    const reviews: Review[] = [];
    const usedIndices = new Set<number>();
    // A simple seeding mechanism based on product ID to make the "random" selection deterministic
    let seed = parseInt(productId, 10);

    const getNextRandom = () => {
        seed = (seed * 9301 + 49297) % 233280;
        return seed / 233280;
    };
    
    while (reviews.length < 10) {
        const randomIndex = Math.floor(getNextRandom() * ALL_REVIEWS.length);
        if (!usedIndices.has(randomIndex)) {
            const reviewData = ALL_REVIEWS[randomIndex];
            reviews.push({
                id: `${productId}-${reviews.length + 1}`,
                // Add division to the author's name for display
                author: `${reviewData.author} (${reviewData.division})`,
                rating: 4 + Math.floor(getNextRandom() * 2), // Rating between 4 and 5
                text: reviewData.text,
            });
            usedIndices.add(randomIndex);
        }
    }
    return reviews;
};


const fetchAndTransformProducts = async (): Promise<Product[]> => {
  try {
    const response = await fetch('https://picture.ragibmee.workers.dev/');
    if (!response.ok) {
      throw new Error(`API call failed with status: ${response.status}`);
    }
    const data: ApiResponse = await response.json();

    if (!data.success || !data.data.picture) {
      throw new Error('API response did not indicate success or data is missing.');
    }

    return data.data.picture.map((p, index) => {
      const productId = (index + 1).toString();
      const reviews = generateUniqueReviewsForProduct(productId);
      const averageRating = reviews.reduce((acc, review) => acc + review.rating, 0) / reviews.length;

      return {
        id: productId,
        name: p.name,
        price: p.price,
        description: p.description,
        images: [
          {
            src: p.pictures,
            alt: p.name,
          },
        ],
        category: 'Uncategorized',
        rating: Math.round(averageRating),
        reviews: reviews,
      }
    });
  } catch (error) {
    console.error("Failed to fetch products:", error);
    // Return an empty array or cached data on error to prevent crashes
    return [];
  }
};

export const getProducts = async (): Promise<Product[]> => {
  if (cachedProducts) {
    return cachedProducts;
  }
  cachedProducts = await fetchAndTransformProducts();
  return cachedProducts;
};

export const getProductById = async (id: string): Promise<Product | undefined> => {
  const products = await getProducts();
  return products.find(p => p.id === id);
};

export const getProductsByIds = async (ids: string[]): Promise<Product[]> => {
    const products = await getProducts();
    return products.filter(p => ids.includes(p.id));
}

export const getTrendingProductIds = async (): Promise<string[]> => {
    // Since IDs are dynamically generated, we can just return the first few
    const products = await getProducts();
    return products.slice(0, 4).map(p => p.id);
}
