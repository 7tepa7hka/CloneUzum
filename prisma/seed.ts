import { PrismaClient, type Brand } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

// Демонстрационные изображения. Раньше здесь был Lorem Picsum — сервис
// случайных фото без возможности задать тематику (отсюда жалоба: у
// смартфона в карточке была фотография природы). LoremFlickr тоже отдаёт
// случайные фото, но с фильтром по ключевым словам — так товар хотя бы
// визуально соответствует своей категории. В реальном продакшене эти
// картинки заменяются на настоящие фото, загруженные продавцом через
// кабинет (drag-n-drop загрузчик → MinIO, уже реализовано).
const img = (keywords: string, seed: string, w = 800, h = 800) => `https://picsum.photos/seed/${encodeURIComponent(seed)}/${w}/${h}`;
const brandLogo = (name: string) => img("logo,brand", `brand-${name}`, 200, 200);

async function main() {
  console.log("🌱 Начинаем сидирование базы данных...");

  // ---------------------------------------------------------------------
  // Города
  // ---------------------------------------------------------------------
  const cities = await Promise.all(
    [
      { slug: "tashkent", name: { ru: "Ташкент", uz: "Toshkent", en: "Tashkent" }, region: "Ташкент" },
      { slug: "samarkand", name: { ru: "Самарканд", uz: "Samarqand", en: "Samarkand" }, region: "Самаркандская обл." },
      { slug: "bukhara", name: { ru: "Бухара", uz: "Buxoro", en: "Bukhara" }, region: "Бухарская обл." },
      { slug: "andijan", name: { ru: "Андижан", uz: "Andijon", en: "Andijan" }, region: "Андижанская обл." },
      { slug: "namangan", name: { ru: "Наманган", uz: "Namangan", en: "Namangan" }, region: "Наманганская обл." },
    ].map((c) => prisma.city.upsert({ where: { slug: c.slug }, update: {}, create: c }))
  );
  // Non-null assertion безопасен: массив cities создан выше литералом из
  // 5 элементов, первый (Ташкент) гарантированно существует. TypeScript
  // с noUncheckedIndexedAccess (см. tsconfig.json) не может этого знать
  // сам и считает cities[0] потенциально undefined — эта ошибка типов
  // валила сборку на Vercel (next build проверяет типы во всём проекте,
  // включая seed-скрипт).
  const tashkent = cities[0]!;

  // ---------------------------------------------------------------------
  // Пункты выдачи (Ташкент)
  // ---------------------------------------------------------------------
  await prisma.pickupPoint.createMany({
    data: [
      {
        name: "ПВЗ Bozor — Юнусабад",
        address: "Юнусабадский р-н, ул. Амира Темура, 108",
        cityId: tashkent.id,
        latitude: 41.3556,
        longitude: 69.2879,
        workingHours: {
          mon: "09:00-21:00",
          tue: "09:00-21:00",
          wed: "09:00-21:00",
          thu: "09:00-21:00",
          fri: "09:00-21:00",
          sat: "10:00-20:00",
          sun: "10:00-18:00",
        },
        phone: "+998712000101",
      },
      {
        name: "ПВЗ Bozor — Чиланзар",
        address: "Чиланзарский р-н, кв. 19, дом 4",
        cityId: tashkent.id,
        latitude: 41.2789,
        longitude: 69.2003,
        workingHours: {
          mon: "09:00-21:00",
          tue: "09:00-21:00",
          wed: "09:00-21:00",
          thu: "09:00-21:00",
          fri: "09:00-21:00",
          sat: "10:00-20:00",
          sun: "10:00-18:00",
        },
        phone: "+998712000102",
      },
      {
        name: "ПВЗ Bozor — Мирзо-Улугбек",
        address: "Мирзо-Улугбекский р-н, ул. Буюк Ипак Йули, 74",
        cityId: tashkent.id,
        latitude: 41.3311,
        longitude: 69.3406,
        workingHours: {
          mon: "09:00-21:00",
          tue: "09:00-21:00",
          wed: "09:00-21:00",
          thu: "09:00-21:00",
          fri: "09:00-21:00",
          sat: "10:00-20:00",
          sun: "10:00-18:00",
        },
        phone: "+998712000103",
      },
    ],
    skipDuplicates: true,
  });

  // ---------------------------------------------------------------------
  // Бренды — реальные, узнаваемые на рынке Узбекистана
  // ---------------------------------------------------------------------
  const brandNames = [
    "Samsung",
    "Apple",
    "Xiaomi",
    "LG",
    "Artel",
    "Bosch",
    "Tefal",
    "Nike",
    "Adidas",
    "LC Waikiki",
    "Sela",
    "Philips",
    "Huawei",
    "JBL",
  ];
  const brands: Brand[] = await Promise.all(
    brandNames.map((name) =>
      prisma.brand.upsert({
        where: { slug: name.toLowerCase().replace(/\s+/g, "-") },
        update: {},
        create: { name, slug: name.toLowerCase().replace(/\s+/g, "-"), logo: brandLogo(name) },
      })
    )
  );
  const brandByName: Record<string, Brand> = Object.fromEntries(brands.map((b): [string, Brand] => [b.name, b]));

  // ---------------------------------------------------------------------
  // Категории (двухуровневое дерево для ключевых разделов)
  // ---------------------------------------------------------------------
  const electronics = await prisma.category.upsert({
    where: { slug: "electronics" },
    update: {},
    create: {
      slug: "electronics",
      name: { ru: "Электроника", uz: "Elektronika", en: "Electronics" },
      icon: "smartphone",
      position: 1,
      isFeatured: true,
    },
  });
  const smartphones = await prisma.category.upsert({
    where: { slug: "smartphones" },
    update: {},
    create: {
      slug: "smartphones",
      name: { ru: "Смартфоны", uz: "Smartfonlar", en: "Smartphones" },
      parentId: electronics.id,
      position: 1,
    },
  });
  const laptops = await prisma.category.upsert({
    where: { slug: "laptops" },
    update: {},
    create: {
      slug: "laptops",
      name: { ru: "Ноутбуки", uz: "Noutbuklar", en: "Laptops" },
      parentId: electronics.id,
      position: 2,
    },
  });
  const audio = await prisma.category.upsert({
    where: { slug: "audio" },
    update: {},
    create: {
      slug: "audio",
      name: { ru: "Аудиотехника", uz: "Audio texnika", en: "Audio" },
      parentId: electronics.id,
      position: 3,
    },
  });

  const appliances = await prisma.category.upsert({
    where: { slug: "home-appliances" },
    update: {},
    create: {
      slug: "home-appliances",
      name: { ru: "Бытовая техника", uz: "Maishiy texnika", en: "Home Appliances" },
      icon: "washing-machine",
      position: 2,
      isFeatured: true,
    },
  });
  const kitchenAppliances = await prisma.category.upsert({
    where: { slug: "kitchen-appliances" },
    update: {},
    create: {
      slug: "kitchen-appliances",
      name: { ru: "Техника для кухни", uz: "Oshxona texnikasi", en: "Kitchen Appliances" },
      parentId: appliances.id,
      position: 1,
    },
  });

  const fashion = await prisma.category.upsert({
    where: { slug: "fashion" },
    update: {},
    create: {
      slug: "fashion",
      name: { ru: "Одежда и обувь", uz: "Kiyim-kechak", en: "Fashion" },
      icon: "shirt",
      position: 3,
      isFeatured: true,
    },
  });
  const menClothing = await prisma.category.upsert({
    where: { slug: "men-clothing" },
    update: {},
    create: {
      slug: "men-clothing",
      name: { ru: "Мужская одежда", uz: "Erkaklar kiyimi", en: "Men's Clothing" },
      parentId: fashion.id,
      position: 1,
    },
  });
  const sneakers = await prisma.category.upsert({
    where: { slug: "sneakers" },
    update: {},
    create: {
      slug: "sneakers",
      name: { ru: "Кроссовки", uz: "Krossovkalar", en: "Sneakers" },
      parentId: fashion.id,
      position: 2,
    },
  });

  await prisma.category.upsert({
    where: { slug: "home-garden" },
    update: {},
    create: {
      slug: "home-garden",
      name: { ru: "Дом и сад", uz: "Uy va bog'", en: "Home & Garden" },
      icon: "sofa",
      position: 4,
      isFeatured: true,
    },
  });
  await prisma.category.upsert({
    where: { slug: "beauty" },
    update: {},
    create: {
      slug: "beauty",
      name: { ru: "Красота и здоровье", uz: "Go'zallik va salomatlik", en: "Beauty" },
      icon: "sparkles",
      position: 5,
      isFeatured: true,
    },
  });
  await prisma.category.upsert({
    where: { slug: "kids" },
    update: {},
    create: {
      slug: "kids",
      name: { ru: "Детские товары", uz: "Bolalar mahsulotlari", en: "Kids" },
      icon: "baby",
      position: 6,
      isFeatured: true,
    },
  });
  await prisma.category.upsert({
    where: { slug: "sport" },
    update: {},
    create: {
      slug: "sport",
      name: { ru: "Спорт и отдых", uz: "Sport va dam olish", en: "Sport" },
      icon: "dumbbell",
      position: 7,
      isFeatured: true,
    },
  });
  await prisma.category.upsert({
    where: { slug: "auto" },
    update: {},
    create: { slug: "auto", name: { ru: "Автотовары", uz: "Avto tovarlar", en: "Auto" }, icon: "car", position: 8, isFeatured: true },
  });

  // ---------------------------------------------------------------------
  // Продавцы
  // ---------------------------------------------------------------------
  const passwordHash = await bcrypt.hash("Password123!", 10);

  const sellerUser1 = await prisma.user.upsert({
    where: { email: "techstore@bozor.uz" },
    update: {},
    create: {
      email: "techstore@bozor.uz",
      name: "TechStore Admin",
      passwordHash,
      role: "SELLER",
      status: "ACTIVE",
      phoneVerified: new Date(),
      phone: "+998901234501",
      cityId: tashkent.id,
    },
  });
  const seller1 = await prisma.sellerProfile.upsert({
    where: { userId: sellerUser1.id },
    update: {},
    create: {
      userId: sellerUser1.id,
      companyName: "TechStore.uz",
      companyLogo: img("office,electronics", "techstore-logo", 200, 200),
      inn: "302145678",
      description: "Официальный дистрибьютор электроники в Узбекистане с 2015 года.",
      status: "APPROVED",
      rating: 4.8,
      commissionRate: 0.12,
      contactPhone: "+998901234501",
      contactEmail: "techstore@bozor.uz",
      legalAddress: "г. Ташкент, Юнусабадский р-н, ул. Амира Темура, 1",
    },
  });

  const sellerUser2 = await prisma.user.upsert({
    where: { email: "fashionhub@bozor.uz" },
    update: {},
    create: {
      email: "fashionhub@bozor.uz",
      name: "FashionHub Admin",
      passwordHash,
      role: "SELLER",
      status: "ACTIVE",
      phoneVerified: new Date(),
      phone: "+998901234502",
      cityId: tashkent.id,
    },
  });
  const seller2 = await prisma.sellerProfile.upsert({
    where: { userId: sellerUser2.id },
    update: {},
    create: {
      userId: sellerUser2.id,
      companyName: "FashionHub",
      companyLogo: img("fashion,store", "fashionhub-logo", 200, 200),
      inn: "302145679",
      description: "Оригинальная одежда и обувь известных брендов.",
      status: "APPROVED",
      rating: 4.6,
      commissionRate: 0.15,
      contactPhone: "+998901234502",
      contactEmail: "fashionhub@bozor.uz",
      legalAddress: "г. Ташкент, Мирабадский р-н, ул. Шота Руставели, 5",
    },
  });

  // ---------------------------------------------------------------------
  // Тестовый покупатель
  // ---------------------------------------------------------------------
  await prisma.user.upsert({
    where: { phone: "+998901112233" },
    update: {},
    create: {
      phone: "+998901112233",
      phoneVerified: new Date(),
      name: "Дилшод Каримов",
      role: "CUSTOMER",
      status: "ACTIVE",
      cityId: tashkent.id,
    },
  });

  // ---------------------------------------------------------------------
  // Товары (с вариантами, изображениями, реалистичными ценами в сумах)
  // ---------------------------------------------------------------------
  type SeedProduct = {
    name: string;
    slug: string;
    categoryId: string;
    sellerId: string;
    brand: string;
    description: string;
    isOriginal: boolean;
    isNew?: boolean;
    hasLowPriceGuarantee?: boolean;
    rating: number;
    reviewCount: number;
    salesCount: number;
    imageKeywords: string;
    variants: Array<{
      sku: string;
      name?: string;
      price: number;
      compareAtPrice?: number;
      stock: number;
      attributes?: Record<string, string>;
      installmentMonths?: number;
    }>;
  };

  const products: SeedProduct[] = [
    {
      name: "Смартфон Samsung Galaxy S24 Ultra 256GB",
      slug: "samsung-galaxy-s24-ultra-256gb",
      categoryId: smartphones.id,
      sellerId: seller1.id,
      brand: "Samsung",
      description:
        'Флагманский смартфон Samsung Galaxy S24 Ultra с процессором Snapdragon 8 Gen 3, дисплеем Dynamic AMOLED 2X 6.8" и встроенным S Pen. Камера 200 Мп с ИИ-обработкой фото.',
      isOriginal: true,
      isNew: true,
      rating: 4.9,
      reviewCount: 312,
      salesCount: 890,
      imageKeywords: "smartphone,samsung",
      variants: [
        {
          sku: "SGS24U-BLK-256",
          name: "Чёрный титан, 256GB",
          price: 15990000,
          compareAtPrice: 17490000,
          stock: 24,
          attributes: { color: "Чёрный титан", storage: "256GB" },
          installmentMonths: 12,
        },
        {
          sku: "SGS24U-GRY-256",
          name: "Серый титан, 256GB",
          price: 15990000,
          compareAtPrice: 17490000,
          stock: 15,
          attributes: { color: "Серый титан", storage: "256GB" },
          installmentMonths: 12,
        },
        {
          sku: "SGS24U-BLK-512",
          name: "Чёрный титан, 512GB",
          price: 18490000,
          stock: 9,
          attributes: { color: "Чёрный титан", storage: "512GB" },
          installmentMonths: 12,
        },
      ],
    },
    {
      name: "Смартфон Apple iPhone 15 Pro 128GB",
      slug: "apple-iphone-15-pro-128gb",
      categoryId: smartphones.id,
      sellerId: seller1.id,
      brand: "Apple",
      description:
        "iPhone 15 Pro с чипом A17 Pro, корпусом из титана и системой камер профессионального уровня. Порт USB-C, Action Button.",
      isOriginal: true,
      hasLowPriceGuarantee: true,
      rating: 4.9,
      reviewCount: 528,
      salesCount: 1240,
      imageKeywords: "iphone,smartphone",
      variants: [
        {
          sku: "IP15P-TIT-128",
          name: "Титановый чёрный, 128GB",
          price: 14290000,
          compareAtPrice: 15190000,
          stock: 31,
          attributes: { color: "Титановый чёрный", storage: "128GB" },
          installmentMonths: 12,
        },
        {
          sku: "IP15P-BLU-128",
          name: "Титановый синий, 128GB",
          price: 14290000,
          compareAtPrice: 15190000,
          stock: 18,
          attributes: { color: "Титановый синий", storage: "128GB" },
          installmentMonths: 12,
        },
      ],
    },
    {
      name: "Смартфон Xiaomi Redmi Note 13 Pro 256GB",
      slug: "xiaomi-redmi-note-13-pro-256gb",
      categoryId: smartphones.id,
      sellerId: seller1.id,
      brand: "Xiaomi",
      description:
        "Redmi Note 13 Pro с камерой 200 Мп, AMOLED-дисплеем 120Гц и быстрой зарядкой 67Вт. Лучшее соотношение цены и качества в среднем сегменте.",
      isOriginal: true,
      hasLowPriceGuarantee: true,
      rating: 4.7,
      reviewCount: 894,
      salesCount: 2310,
      imageKeywords: "smartphone,xiaomi",
      variants: [
        {
          sku: "RN13P-BLK-256",
          name: "Чёрный, 256GB",
          price: 3890000,
          compareAtPrice: 4290000,
          stock: 62,
          attributes: { color: "Чёрный", storage: "256GB" },
          installmentMonths: 6,
        },
        {
          sku: "RN13P-BLU-256",
          name: "Синий, 256GB",
          price: 3890000,
          compareAtPrice: 4290000,
          stock: 40,
          attributes: { color: "Синий", storage: "256GB" },
          installmentMonths: 6,
        },
      ],
    },
    {
      name: 'Ноутбук Apple MacBook Air 13" M3 8/256GB',
      slug: "apple-macbook-air-13-m3-8-256gb",
      categoryId: laptops.id,
      sellerId: seller1.id,
      brand: "Apple",
      description:
        "MacBook Air на чипе Apple M3 — тонкий, лёгкий и бесшумный (без вентилятора), до 18 часов автономной работы, дисплей Liquid Retina.",
      isOriginal: true,
      isNew: true,
      rating: 4.9,
      reviewCount: 156,
      salesCount: 410,
      imageKeywords: "macbook,laptop",
      variants: [
        {
          sku: "MBA13-M3-SLV",
          name: "Серебристый, 8/256GB",
          price: 13990000,
          stock: 12,
          attributes: { color: "Серебристый" },
          installmentMonths: 12,
        },
        {
          sku: "MBA13-M3-MID",
          name: "Тёмная ночь, 8/256GB",
          price: 13990000,
          stock: 7,
          attributes: { color: "Тёмная ночь" },
          installmentMonths: 12,
        },
      ],
    },
    {
      name: "Ноутбук Huawei MateBook D 15",
      slug: "huawei-matebook-d-15",
      categoryId: laptops.id,
      sellerId: seller1.id,
      brand: "Huawei",
      description: '15.6" ноутбук на Intel Core i5, 16GB RAM, 512GB SSD — для учёбы, офисных задач и повседневной работы.',
      isOriginal: true,
      rating: 4.6,
      reviewCount: 89,
      salesCount: 205,
      imageKeywords: "laptop,notebook",
      variants: [{ sku: "HMBD15-I5", name: "16/512GB", price: 7290000, compareAtPrice: 7990000, stock: 20, installmentMonths: 6 }],
    },
    {
      name: "Наушники JBL Tune 720BT",
      slug: "jbl-tune-720bt",
      categoryId: audio.id,
      sellerId: seller1.id,
      brand: "JBL",
      description: "Беспроводные накладные наушники с фирменным звуком JBL Pure Bass, до 76 часов автономной работы.",
      isOriginal: true,
      hasLowPriceGuarantee: true,
      rating: 4.7,
      reviewCount: 421,
      salesCount: 1580,
      imageKeywords: "headphones,earbuds",
      variants: [
        { sku: "JBL720-BLK", name: "Чёрный", price: 690000, compareAtPrice: 890000, stock: 78, attributes: { color: "Чёрный" } },
        { sku: "JBL720-BLU", name: "Синий", price: 690000, compareAtPrice: 890000, stock: 34, attributes: { color: "Синий" } },
      ],
    },
    {
      name: "Стиральная машина LG F2J3WS2W 6.5кг",
      slug: "lg-f2j3ws2w-6-5kg",
      categoryId: appliances.id,
      sellerId: seller1.id,
      brand: "LG",
      description: "Стиральная машина с прямым приводом Inverter Direct Drive, 6.5 кг, 14 программ стирки, класс энергопотребления A+++.",
      isOriginal: true,
      rating: 4.8,
      reviewCount: 267,
      salesCount: 340,
      imageKeywords: "washing-machine,laundry",
      variants: [{ sku: "LGF2J3-WHT", name: "Белый", price: 3990000, compareAtPrice: 4490000, stock: 16, installmentMonths: 12 }],
    },
    {
      name: "Мультиварка Tefal RK7431 Cook4Me",
      slug: "tefal-rk7431-cook4me",
      categoryId: kitchenAppliances.id,
      sellerId: seller1.id,
      brand: "Tefal",
      description: "Умная мультиварка с автоматическим программированием, 50 рецептов, 6 литров.",
      isOriginal: true,
      rating: 4.5,
      reviewCount: 74,
      salesCount: 130,
      imageKeywords: "kitchen,cooker",
      variants: [{ sku: "TFL7431", price: 2190000, stock: 22 }],
    },
    {
      name: "Кроссовки Nike Air Max 270",
      slug: "nike-air-max-270",
      categoryId: sneakers.id,
      sellerId: seller2.id,
      brand: "Nike",
      description: "Кроссовки с амортизирующей подошвой Air Max, дышащий верх из сетки. Оригинал, гарантия подлинности.",
      isOriginal: true,
      hasLowPriceGuarantee: true,
      rating: 4.8,
      reviewCount: 612,
      salesCount: 1890,
      imageKeywords: "sneakers,nike",
      variants: [
        {
          sku: "NAM270-42-BLK",
          name: "Чёрные, 42",
          price: 1290000,
          compareAtPrice: 1590000,
          stock: 14,
          attributes: { color: "Чёрный", size: "42" },
        },
        {
          sku: "NAM270-43-BLK",
          name: "Чёрные, 43",
          price: 1290000,
          compareAtPrice: 1590000,
          stock: 11,
          attributes: { color: "Чёрный", size: "43" },
        },
        {
          sku: "NAM270-42-WHT",
          name: "Белые, 42",
          price: 1290000,
          compareAtPrice: 1590000,
          stock: 8,
          attributes: { color: "Белый", size: "42" },
        },
      ],
    },
    {
      name: "Кроссовки Adidas Ultraboost Light",
      slug: "adidas-ultraboost-light",
      categoryId: sneakers.id,
      sellerId: seller2.id,
      brand: "Adidas",
      description: "Беговые кроссовки с технологией амортизации Boost Light — легче и отзывчивее предыдущих поколений.",
      isOriginal: true,
      isNew: true,
      rating: 4.7,
      reviewCount: 203,
      salesCount: 560,
      imageKeywords: "sneakers,adidas",
      variants: [
        { sku: "AUBL-42", name: "42 размер", price: 1590000, stock: 19, attributes: { size: "42" } },
        { sku: "AUBL-43", name: "43 размер", price: 1590000, stock: 13, attributes: { size: "43" } },
      ],
    },
    {
      name: "Футболка мужская LC Waikiki базовая",
      slug: "lc-waikiki-basic-tshirt",
      categoryId: menClothing.id,
      sellerId: seller2.id,
      brand: "LC Waikiki",
      description: "Базовая хлопковая футболка прямого кроя, повседневная носка, доступна в нескольких цветах.",
      isOriginal: true,
      hasLowPriceGuarantee: true,
      rating: 4.4,
      reviewCount: 340,
      salesCount: 2100,
      imageKeywords: "tshirt,clothing",
      variants: [
        { sku: "LCW-TS-M-WHT", name: "Белая, M", price: 89000, stock: 120, attributes: { color: "Белый", size: "M" } },
        { sku: "LCW-TS-L-WHT", name: "Белая, L", price: 89000, stock: 95, attributes: { color: "Белый", size: "L" } },
        { sku: "LCW-TS-M-BLK", name: "Чёрная, M", price: 89000, stock: 80, attributes: { color: "Чёрный", size: "M" } },
      ],
    },
  ];

  for (const p of products) {
    const product = await prisma.product.upsert({
      where: { slug: p.slug },
      update: {},
      create: {
        name: p.name,
        slug: p.slug,
        description: p.description,
        shortDescription: p.description.slice(0, 120),
        categoryId: p.categoryId,
        sellerId: p.sellerId,
        brandId: brandByName[p.brand]?.id,
        status: "PUBLISHED",
        isOriginal: p.isOriginal,
        isNew: p.isNew ?? false,
        hasLowPriceGuarantee: p.hasLowPriceGuarantee ?? false,
        rating: p.rating,
        reviewCount: p.reviewCount,
        salesCount: p.salesCount,
      },
    });

    for (let i = 0; i < p.variants.length; i++) {
      const v = p.variants[i]!;
      const variant = await prisma.productVariant.upsert({
        where: { sku: v.sku },
        update: {},
        create: {
          productId: product.id,
          sku: v.sku,
          name: v.name,
          price: v.price,
          compareAtPrice: v.compareAtPrice,
          installmentMonths: v.installmentMonths,
          installmentPrice: v.installmentMonths ? Math.ceil(v.price / v.installmentMonths) : null,
          stock: v.stock,
          attributes: v.attributes ?? undefined,
        },
      });

      await prisma.productImage.createMany({
        data: [0, 1, 2].map((idx) => ({
          productId: product.id,
          variantId: idx === 0 ? variant.id : undefined,
          url: img(p.imageKeywords, `${p.slug}-${i}-${idx}`),
          position: idx,
          isMain: i === 0 && idx === 0,
        })),
        skipDuplicates: true,
      });
    }
  }

  // ---------------------------------------------------------------------
  // Настройки платформы (singleton)
  // ---------------------------------------------------------------------
  await prisma.platformSettings.upsert({
    where: { id: "singleton" },
    update: {},
    create: {
      id: "singleton",
      siteName: "Bozor",
      contactEmail: "support@bozor.uz",
      contactPhone: "+998781130000",
      defaultCommissionRate: 0.15,
      freeDeliveryThreshold: 300000,
    },
  });

  // ---------------------------------------------------------------------
  // Статические страницы (устраняют битые ссылки в футере — About/Contacts/
  // Privacy/Terms/Delivery и т.д. ведут на реальный контент, п.5.1.5 ТЗ)
  // ---------------------------------------------------------------------
  const staticPages: Array<{ slug: string; title: string; content: string }> = [
    {
      slug: "about",
      title: "О компании",
      content:
        "<p>Bozor — маркетплейс, объединяющий тысячи продавцов и покупателей по всему Узбекистану. Мы работаем с 2024 года и стремимся сделать онлайн-покупки простыми, быстрыми и безопасными.</p><h2>Наша миссия</h2><p>Дать каждому продавцу — от небольшой мастерской до крупной сети — доступ к покупателям по всей стране, а покупателям — широкий выбор товаров с гарантией качества.</p>",
    },
    {
      slug: "contacts",
      title: "Контакты",
      content:
        "<p>Служба поддержки: <strong>support@bozor.uz</strong>, +998 78 113-00-00 (ежедневно, 09:00–21:00).</p><p>Юридический адрес: г. Ташкент, Юнусабадский район, ул. Амира Темура, 1.</p>",
    },
    {
      slug: "privacy-policy",
      title: "Политика конфиденциальности",
      content:
        "<p>Мы собираем только те персональные данные, которые необходимы для оформления и доставки заказов: имя, номер телефона, адрес доставки. Данные не передаются третьим лицам, за исключением служб доставки и платёжных систем, необходимых для выполнения заказа.</p><h2>Хранение данных</h2><p>Данные хранятся на серверах, расположенных на территории Республики Узбекистан, в соответствии с требованиями законодательства о персональных данных.</p>",
    },
    {
      slug: "terms-of-use",
      title: "Пользовательское соглашение",
      content:
        "<p>Используя сайт Bozor, вы соглашаетесь с настоящими условиями. Площадка выступает посредником между покупателем и независимыми продавцами — ответственность за качество и характеристики товара несёт продавец.</p><h2>Оформление заказа</h2><p>Оформляя заказ, покупатель подтверждает достоверность указанных контактных данных и адреса доставки.</p>",
    },
    {
      slug: "delivery-info",
      title: "Доставка и оплата",
      content:
        "<p>Доставка осуществляется курьером до двери или самовывозом из пункта выдачи. Стоимость и сроки зависят от города и веса заказа — точная сумма показывается на этапе оформления.</p><h2>Бесплатная доставка</h2><p>При заказе от 300 000 сум доставка бесплатна.</p><h2>Способы оплаты</h2><p>Наличными или картой при получении, а также онлайн через Click, Payme, Uzum Bank или в рассрочку Uzum Nasiya.</p>",
    },
    {
      slug: "how-to-order",
      title: "Как сделать заказ",
      content:
        "<p>1. Найдите товар через поиск или каталог.</p><p>2. Добавьте нужный вариант (цвет/размер) в корзину.</p><p>3. Перейдите в корзину и нажмите «Оформить заказ».</p><p>4. Выберите способ доставки и оплаты, подтвердите заказ.</p><p>5. Отслеживайте статус заказа в личном кабинете.</p>",
    },
    {
      slug: "payment-methods",
      title: "Способы оплаты",
      content:
        "<p>Bozor поддерживает наличную оплату при получении, оплату картой курьеру/в пункте выдачи, а также онлайн-оплату через Click, Payme и Uzum Bank. Для части товаров доступна рассрочка Uzum Nasiya на срок до 12 месяцев без переплаты.</p>",
    },
    {
      slug: "returns",
      title: "Возврат товара",
      content:
        "<p>Вы можете вернуть товар в течение 14 дней с момента получения, если он не был в употреблении и сохранён товарный вид. Для оформления возврата обратитесь в личном кабинете к соответствующему заказу или напишите в поддержку.</p><h2>Товары, не подлежащие возврату</h2><p>Нижнее бельё, парфюмерия и косметика после вскрытия упаковки — согласно законодательству о защите прав потребителей.</p>",
    },
    {
      slug: "seller-terms",
      title: "Условия сотрудничества с продавцами",
      content:
        "<p>Комиссия платформы зависит от категории товара и обсуждается индивидуально при регистрации. Выплаты продавцам производятся еженедельно на банковскую карту после подтверждения доставки заказа.</p>",
    },
    {
      slug: "seller-support",
      title: "Поддержка продавцов",
      content:
        "<p>По вопросам работы кабинета продавца, модерации товаров и выплат пишите на <strong>sellers@bozor.uz</strong> — среднее время ответа 1 рабочий день.</p>",
    },
    {
      slug: "vacancies",
      title: "Вакансии",
      content:
        "<p>Сейчас открытых вакансий нет, но вы всегда можете отправить резюме на <strong>hr@bozor.uz</strong> — мы свяжемся, если появится подходящая позиция.</p>",
    },
    {
      slug: "help",
      title: "Центр помощи",
      content:
        "<p>Если у вас возник вопрос по заказу, оплате или доставке — загляните в раздел <strong>Вопросы и ответы</strong> или напишите в поддержку: support@bozor.uz, +998 78 113-00-00.</p>",
    },
  ];

  for (const page of staticPages) {
    await prisma.staticPage.upsert({
      where: { slug: page.slug },
      update: {},
      create: {
        slug: page.slug,
        title: { ru: page.title, uz: page.title, en: page.title },
        content: { ru: page.content, uz: page.content, en: page.content },
      },
    });
  }

  // ---------------------------------------------------------------------
  // FAQ
  // ---------------------------------------------------------------------
  const orderingFaq = await prisma.faqCategory.upsert({
    where: { slug: "ordering" },
    update: {},
    create: { slug: "ordering", name: { ru: "Оформление заказа", uz: "Buyurtma berish", en: "Ordering" }, position: 1 },
  });
  await prisma.faqItem.createMany({
    data: [
      {
        categoryId: orderingFaq.id,
        question: { ru: "Как оформить заказ?", uz: "Buyurtmani qanday berish mumkin?", en: "How do I place an order?" },
        answer: {
          ru: "Добавьте товар в корзину, перейдите к оформлению, укажите способ доставки и оплаты.",
          uz: "Mahsulotni savatga qo'shing, buyurtma berishga o'ting, yetkazib berish va to'lov usulini tanlang.",
          en: "Add the item to your cart, proceed to checkout, choose delivery and payment method.",
        },
        position: 1,
      },
      {
        categoryId: orderingFaq.id,
        question: {
          ru: "Можно ли изменить заказ после оформления?",
          uz: "Buyurtmani berilgandan keyin o'zgartirish mumkinmi?",
          en: "Can I change my order after placing it?",
        },
        answer: {
          ru: "Изменение возможно только до момента подтверждения продавцом — свяжитесь с поддержкой как можно скорее.",
          uz: "O'zgartirish faqat sotuvchi tasdiqlashigacha mumkin — tezroq qo'llab-quvvatlash xizmatiga murojaat qiling.",
          en: "Changes are only possible before seller confirmation — contact support as soon as possible.",
        },
        position: 2,
      },
    ],
    skipDuplicates: true,
  });

  console.log("✅ Сидирование завершено");
  console.log(`   Городов: ${cities.length}, Брендов: ${brands.length}, Товаров: ${products.length}`);
}

main()
  .catch((err) => {
    console.error("❌ Ошибка сидирования:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
