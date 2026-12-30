import { readFile, readdir } from 'node:fs/promises'
import path from 'node:path'
import { eq } from 'drizzle-orm'
import { mediaConfig } from '../shared/config/media'
import { closeDb, getDb } from '../server/db'
import {
  categories,
  categoryTranslations,
  productCategories,
  productTranslations,
  products,
  reviewCategories,
  reviewProducts,
  reviewTranslations,
  reviews,
  shopItemTranslations,
  shopItems,
  users,
} from '../server/db/schema'
import { findAuthUserById } from '../server/services/auth'
import { uploadMedia } from '../server/services/media'

interface SeedTranslation {
  locale: 'en' | 'ar'
  name: string
  slug: string
  description: string
  content: string
}

interface SeedProduct {
  sku: string
  brand: string
  status: boolean
  imageUrl: string
  imageAlt?: string
  categories: string[]
  translations: SeedTranslation[]
}

interface SeedReview {
  key: string
  imageName: string
  en: { title: string; slug: string; description: string; content: string }
  ar: { title: string; slug: string; description: string; content: string }
  productSkus: string[]
}

interface SeedShopItem {
  key: string
  imageName?: string
  productSku?: string
  type: 'coupon' | 'physical_item'
  price: number
  stock: number
  expiryEnabled: boolean
  expiryDays: number
  en: { name: string; description: string; redemptionInstructions: string }
  ar: { name: string; description: string; redemptionInstructions: string }
}

const seedRoot = path.resolve('presentation')
const assetDirs = [
  path.join(seedRoot, 'seed-assets'),
  '/tmp/opencode/seed-images',
]

const categorySeed = {
  en: {
    locale: 'en' as const,
    name: 'Personal Care',
    slug: 'personal-care',
    description:
      'Skincare, sunscreen, cleansers, and daily personal care essentials.',
  },
  ar: {
    locale: 'ar' as const,
    name: 'العناية الشخصية',
    slug: 'العناية-الشخصية',
    description:
      'العناية بالبشرة وواقيات الشمس والمنظفات ومستلزمات العناية اليومية.',
  },
}

const reviewSeeds: SeedReview[] = [
  {
    key: 'review-1',
    imageName: 'review-1',
    productSkus: [
      'SBM-AC-SOS-KIT',
      'SBM-30D-MIRACLE-START-KIT',
      'SBM-30D-MIRACLE-TONER-150',
    ],
    en: {
      title: 'The 30 Days Miracle Reset That Finally Calmed My Skin',
      slug: '30-days-miracle-reset-review',
      description:
        'How a gentle four-step acid routine helped reduce congestion and calm blemish-prone skin without stripping it.',
      content: `## Why I tried it

My skin is combination with frequent breakouts around the jaw and nose. I wanted a routine that was consistent and gentle enough to use daily, not another harsh peel.

## What stood out

- The travel-sized kit made it easy to test the full routine before committing.
- The toner feels refreshing and never leaves my skin tight.
- The serum layers well under sunscreen and makeup.
- The cream seals everything in without feeling heavy.

## How I used it

I started with the cleansing foam, toner, serum, and cream every evening for two weeks. After that, I moved the routine to morning and evening while keeping sunscreen as the final morning step.

## Verdict

It is not an overnight fix. After four weeks, my skin looked calmer, felt softer, and had fewer visible congested pores. I would repurchase the toner and cream first.`,
    },
    ar: {
      title: 'روتين المعجزة 30 يوماً الذي هدّأ بشرتي أخيراً',
      slug: 'تجربة-مجموعة-المعجزة-30-يوما',
      description:
        'كيف ساعد روتين لطيف من أربع خطوات بأحماض خفيفة على تقليل الانسدادات وتهدئة البشرة المعرضة للحبوب دون جفافها.',
      content: `## لماذا جربته

بشرتي مختلطة مع حبوب متكررة حول الفك والأنف. كنت أبحث عن روتين منتظم ولطيف يمكن استخدامه يومياً بدلاً من تقشير قاسٍ آخر.

## ما لفت انتباهي

- الأحجام الصغيرة جعلت تجربة الروتين كاملاً سهلة قبل شراء الأحجام الكاملة.
- التونر منعش ولا يترك البشرة مشدودة.
- السيروم يتغلغل جيداً تحت واقي الشمس والمكياج.
- الكريم يرطب ويغلق الروتين دون إحساس ثقيل.

## كيف استخدمته

بدأت بغسول الحبوب والتونر والسيروم والكريم مساءً لمدة أسبوعين. بعد ذلك نقلت الروتين إلى الصباح والمساء مع الإبقاء على واقي الشمس في نهاية الروتين الصباحي.

## الخلاصة

النتيجة ليست سحرية في ليلة واحدة. بعد أربعة أسابيع بدت بشرتي أهدأ وأكثر نعومة مع مسام أقل انسداداً. سأعيد شراء التونر والكريم أولاً.`,
    },
  },
  {
    key: 'review-2',
    imageName: 'review-2',
    productSkus: [
      'CLX-PORE-DARKSPOT-SUNSCREEN-50',
      'CLX-BRIGHTENING-SERUM-30',
      'CLX-NONI-ENERGY-AMPOULE-30',
    ],
    en: {
      title: 'Sunscreen and Serum Pairing for Bright, Protected Skin',
      slug: 'sunscreen-serum-bright-skin-routine',
      description:
        'A lightweight daytime pairing for uneven tone: brightening serum, hydrating ampoule, and a smooth sunscreen finish.',
      content: `## The daytime stack

Brightening products only work when sunscreen is consistent. I paired the CELIMAX brightening serum with the pore and dark-spot sunscreen and added the Noni ampoule on days my skin felt dehydrated.

## Texture check

- The serum absorbs quickly and layers without pilling.
- The Noni ampoule adds a comfortable cushion of hydration.
- The sunscreen spreads evenly and leaves a soft satin finish.
- Makeup sits well on top after a short wait.

## Who it suits

This routine is best for dullness, post-blemish marks, and skin that wants hydration without heavy creams. If your skin is very dry, add a moisturizer before sunscreen.

## Verdict

A simple morning combination that feels realistic for busy days. The sunscreen is the standout because it makes daily protection easy to repeat.`,
    },
    ar: {
      title: 'دمج واقي الشمس مع السيروم لبشرة أكثر إشراقاً وحماية',
      slug: 'روتين-واقي-الشمس-والسيروم-للبشرة-المشرقة',
      description:
        'تركيبة صباحية خفيفة لتوحيد اللون: سيروم مفتّح وأمبولة مرطبة وواقي شمس بملمس ناعم.',
      content: `## تركيبة النهار

تعمل المنتجات المفتحة فقط عند الالتزام بواقي الشمس. دمجت سيروم سيليماكس المفتّح مع واقي الشمس للبشرة المعرضة للتصبغات وأضفت أمبولة النوني في الأيام التي تشعر فيها بشرتي بالجفاف.

## الملمس

- السيروم يمتص سريعاً ويتراكب دون تقشر.
- أمبولة النوني تضيف ترطيباً مريحاً.
- واقي الشمس يتوزع بسهولة ويترك لمسة ناعمة.
- المكياج يثبت جيداً بعده بعد انتظار قصير.

## لمن يناسب

مناسب للبشرة الباهتة وآثار الحبوب والبشرة التي تحتاج ترطيباً دون كريمات ثقيلة. إذا كانت بشرتك جافة جداً فأضف مرطباً قبل واقي الشمس.

## الخلاصة

تركيبة صباحية بسيطة وعملية ليوم مزدحم. واقي الشمس هو الأبرز لأنه يجعل الحماية اليومية سهلة التكرار.`,
    },
  },
  {
    key: 'review-3',
    imageName: 'review-3',
    productSkus: [
      'CLX-RETINOL-RETINAL-SET',
      'SBM-BETA-PANTHENOL-KIT',
      'CLX-JOJOBA-CLEANSING-OIL-150',
    ],
    en: {
      title: 'Slow Night Routine: Retinol, Barrier Repair, and Recovery',
      slug: 'slow-night-routine-retinol-barrier-repair',
      description:
        'A cautious evening routine for retinol nights: cleansing oil, barrier-repair Starter Kit, and recovery days between treatments.',
      content: `## Starting slow

Retinol and retinal are powerful, so I kept the schedule minimal: cleansing oil first, then the retinol or retinal set two nights per week, with barrier-focused steps on recovery nights.

## The routine

- Massage the jojoba cleansing oil onto dry skin to break down sunscreen and makeup.
- Follow with a gentle cleanser.
- On treatment nights, use only a thin layer of the retinol or retinal product.
- On recovery nights, use the Beta Panthenol kit to focus on hydration.
- Wear sunscreen every morning without exception.

## What I learned

More is not better. Using the treatment less often reduced peeling and made my skin tolerate it better. The cleansing oil is also excellent for removing stubborn sunscreen without tugging.

## Verdict

A thoughtful nighttime pairing for anyone new to retinoids. Slow and steady gives better results than nightly use.`,
    },
    ar: {
      title: 'روتين ليلي بطيء: ريتينول وإصلاح الحاجز والاستشفاء',
      slug: 'روتين-ليلي-بطيء-ريتينول-وإصلاح-الحاجز',
      description:
        'روتين مسائي حذر لأيام الريتينول: زيت تنظيف ومجموعة بانثينول لإصلاح الحاجز وأيام راحة بين الجلسات.',
      content: `## البدء ببطء

الريتينول من المكونات القوية لذلك أبقيته بسيطاً: زيت التنظيف أولاً، ثم مجموعة الريتينول مرتين أسبوعياً، مع خطوات ترميم الحاجز في الليالي الفاصلة.

## الروتين

- دلكي زيت الجوجوبا على بشرة جافة لإزالة واقي الشمس والمكياج.
- اتبعيه بغسول لطيف.
- في ليالي العلاج، استخدمي طبقة رقيقة من الريتينول فقط.
- في ليالي الاستشفاء، استخدمي مجموعة بانثينول للتركيز على الترطيب.
- استخدمي واقي الشمس كل صباح دون استثناء.

## ما تعلمته

المزيد ليس أفضل. تقليل عدد مرات الاستخدام قلل التقشر وجعل بشرتي تتحمل الريتينول بشكل أفضل. زيت التنظيف أيضاً ممتاز لإزالة واقي الشمس دون شد البشرة.

## الخلاصة

ثنائي ليلي مناسب لمن يبدأ مع الريتينويدات. التدرج أهم من الاستخدام اليومي.`,
    },
  },
]

const shopItemSeeds: SeedShopItem[] = [
  {
    key: 'shop-niceone',
    imageName: 'shop-niceone',
    type: 'coupon',
    price: 500,
    stock: 50,
    expiryEnabled: true,
    expiryDays: 30,
    en: {
      name: 'NiceOne.sa SAR 50 Discount Code',
      description:
        'A SAR 50 discount code for your next beauty order on NiceOne.sa. Demo showcase reward; not affiliated with or redeemable at NiceOne.sa.',
      redemptionInstructions:
        'Redeem this reward to reveal your discount code, then enter it at checkout on NiceOne.sa. Demo code only; it cannot be used for a real purchase.',
    },
    ar: {
      name: 'رمز خصم 50 ريالاً من NiceOne.sa',
      description:
        'رمز خصم بقيمة 50 ريالاً لطلبك القادم من مستحضرات التجميل على NiceOne.sa. مكافأة عرض توضيحي وغير تابعة لـ NiceOne.sa وغير قابلة للاستبدال.',
      redemptionInstructions:
        'استبدل المكافأة لإظهار رمز الخصم ثم أدخله عند الدفع على NiceOne.sa. الرمز للعرض التوضيحي فقط ولا يصلح لشراء حقيقي.',
    },
  },
  {
    key: 'shop-nahdi',
    imageName: 'shop-nahdi',
    type: 'coupon',
    price: 250,
    stock: 100,
    expiryEnabled: true,
    expiryDays: 30,
    en: {
      name: 'Nahdi Pharmacy SAR 25 Coupon',
      description:
        'A SAR 25 pharmacy coupon for health and beauty essentials. Demo showcase reward; not affiliated with or redeemable at Nahdi Pharmacy.',
      redemptionInstructions:
        'Redeem this reward to reveal your coupon code and present it at checkout. Demo coupon only; not valid at Nahdi Pharmacy.',
    },
    ar: {
      name: 'كوبون صيدلية النهدي بقيمة 25 ريالاً',
      description:
        'كوبون بقيمة 25 ريالاً لمستلزمات الصحة والجمال من الصيدلية. مكافأة عرض توضيحي وغير تابعة لصيدلية النهدي وغير قابلة للاستبدال.',
      redemptionInstructions:
        'استبدل المكافأة لإظهار رمز الكوبون وقدمه عند الدفع. الكوبون للعرض التوضيحي فقط ولا يصلح في صيدلية النهدي.',
    },
  },
  {
    key: 'shop-toner',
    productSku: 'SBM-30D-MIRACLE-TONER-150',
    type: 'physical_item',
    price: 750,
    stock: 25,
    expiryEnabled: false,
    expiryDays: 0,
    en: {
      name: 'SOME BY MI AHA-BHA-PHA 30 Days Miracle Toner',
      description:
        'A full-size 150 ml bottle of SOME BY MI AHA-BHA-PHA 30 Days Miracle Toner from our catalogue. Redeem with points and order directly from Verify & Reward with delivery within Saudi Arabia.',
      redemptionInstructions:
        'Redeem this reward to order the toner directly from Verify & Reward. Our team will contact you using your account phone number to arrange delivery within Saudi Arabia.',
    },
    ar: {
      name: 'تونر سوم باي مي AHA-BHA-PHA 30 يوماً المعجزة',
      description:
        'عبوة كاملة 150 مل من تونر سوم باي مي AHA-BHA-PHA 30 يوماً المعجزة من كتالوجنا. استبدلها بالنقاط واطلبها مباشرة من فيريفاي آند ريوورد مع التوصيل داخل السعودية.',
      redemptionInstructions:
        'استبدل المكافأة لطلب التونر مباشرة من فيريفاي آند ريوورد. سيتواصل معك فريقنا عبر رقم هاتف حسابك لترتيب التوصيل داخل السعودية.',
    },
  },
]

const extensionMimeTypes: Record<string, string> = {
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  webp: 'image/webp',
  gif: 'image/gif',
  avif: 'image/avif',
}

async function loadAsset(name: string): Promise<{
  data: Buffer
  fileName: string
  mimeType: string
}> {
  for (const dir of assetDirs) {
    let entries: string[]
    try {
      entries = await readdir(dir)
    } catch {
      continue
    }

    const match = entries.find((entry) => entry.startsWith(`${name}.`))

    if (!match) {
      continue
    }

    const extension = path.extname(match).slice(1).toLowerCase()
    const mimeType = extensionMimeTypes[extension]

    if (!mimeType) {
      continue
    }

    return {
      data: await readFile(path.join(dir, match)),
      fileName: match,
      mimeType,
    }
  }

  throw new Error(
    `Missing generated asset "${name}" in presentation/seed-assets or /tmp/opencode/seed-images.`,
  )
}

async function main(): Promise<void> {
  const db = getDb()
  const [rootRow] = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.isRoot, true))
    .limit(1)

  if (!rootRow) {
    throw new Error('Root user not found. Run pnpm db:create-root first.')
  }

  const actor = await findAuthUserById(rootRow.id)

  if (!actor) {
    throw new Error('Root auth user could not be loaded.')
  }

  const productSeed = JSON.parse(
    await readFile(path.join(seedRoot, 'seeding-products.json'), 'utf8'),
  ) as SeedProduct[]

  // Upload product images first, then reviews, then shop items.
  const productMedia = new Map<string, string>()

  for (const [index, product] of productSeed.entries()) {
    const response = await fetch(product.imageUrl)

    if (!response.ok) {
      throw new Error(
        `Product image download failed for ${product.sku}: ${response.status}`,
      )
    }

    const mimeType = (
      response.headers.get('content-type') ?? 'image/png'
    ).split(';')[0]!
    const extension = mediaConfig.allowedMimeTypes[mimeType] ?? 'png'
    const nameTranslation = product.translations.find(
      (translation) => translation.locale === 'en',
    )
    const uploaded = await uploadMedia(actor, {
      data: new Uint8Array(await response.arrayBuffer()),
      fileName: `${product.sku}.${extension}`,
      mimeType: mediaConfig.allowedMimeTypes[mimeType] ? mimeType : 'image/png',
      title: nameTranslation?.name ?? product.sku,
      alt: product.imageAlt ?? nameTranslation?.name ?? product.sku,
    })

    productMedia.set(product.sku, uploaded.id)
    console.info(
      `Uploaded product image ${index + 1}/${productSeed.length}: ${product.sku}`,
    )
  }

  const reviewMedia = new Map<string, string>()

  for (const review of reviewSeeds) {
    const asset = await loadAsset(review.imageName)
    const uploaded = await uploadMedia(actor, {
      data: new Uint8Array(asset.data),
      fileName: asset.fileName,
      mimeType: asset.mimeType,
      title: review.en.title,
      alt: review.en.title,
    })

    reviewMedia.set(review.key, uploaded.id)
    console.info(`Uploaded review cover: ${review.key}`)
  }

  const shopMedia = new Map<string, string>()

  for (const item of shopItemSeeds) {
    if (item.productSku) {
      const mediaId = productMedia.get(item.productSku)

      if (!mediaId) {
        throw new Error(
          `Shop item "${item.key}" references unknown product "${item.productSku}".`,
        )
      }

      shopMedia.set(item.key, mediaId)
      continue
    }

    if (!item.imageName) {
      throw new Error(`Shop item "${item.key}" needs imageName or productSku.`)
    }

    const asset = await loadAsset(item.imageName)
    const uploaded = await uploadMedia(actor, {
      data: new Uint8Array(asset.data),
      fileName: asset.fileName,
      mimeType: asset.mimeType,
      title: item.en.name,
      alt: item.en.name,
    })

    shopMedia.set(item.key, uploaded.id)
    console.info(`Uploaded shop image: ${item.key}`)
  }

  const now = Date.now()

  await db.transaction(async (tx) => {
    const [category] = await tx
      .insert(categories)
      .values({
        createdBy: actor.id,
        status: true,
        createdAt: new Date(now - 30_000),
        updatedAt: new Date(now - 30_000),
      })
      .returning({ id: categories.id })

    if (!category) {
      throw new Error('Category insert returned no row.')
    }

    await tx.insert(categoryTranslations).values([
      {
        categoryId: category.id,
        ...categorySeed.en,
      },
      {
        categoryId: category.id,
        ...categorySeed.ar,
      },
    ])

    const productIds = new Map<string, string>()

    for (const [index, product] of productSeed.entries()) {
      const createdAt = new Date(now - index * 1_000)
      const [productRow] = await tx
        .insert(products)
        .values({
          createdBy: actor.id,
          sku: product.sku,
          brand: product.brand,
          status: product.status,
          imageMediaId: productMedia.get(product.sku) ?? null,
          createdAt,
          updatedAt: createdAt,
        })
        .returning({ id: products.id })

      if (!productRow) {
        throw new Error(`Product insert returned no row for ${product.sku}.`)
      }

      productIds.set(product.sku, productRow.id)

      await tx.insert(productTranslations).values(
        product.translations.map((translation) => ({
          productId: productRow.id,
          locale: translation.locale,
          name: translation.name,
          slug: translation.slug,
          description: translation.description,
          content: translation.content,
        })),
      )

      await tx.insert(productCategories).values({
        productId: productRow.id,
        categoryId: category.id,
      })
    }

    for (const [index, review] of reviewSeeds.entries()) {
      const publishedAt = new Date(now - index * 86_400_000)
      const [reviewRow] = await tx
        .insert(reviews)
        .values({
          createdBy: actor.id,
          updatedBy: actor.id,
          coverMediaId: reviewMedia.get(review.key) ?? null,
          status: 'published',
          publishedAt,
          publishedBy: actor.id,
          createdAt: publishedAt,
          updatedAt: publishedAt,
        })
        .returning({ id: reviews.id })

      if (!reviewRow) {
        throw new Error(`Review insert returned no row for ${review.key}.`)
      }

      await tx.insert(reviewTranslations).values([
        {
          reviewId: reviewRow.id,
          locale: 'en',
          ...review.en,
        },
        {
          reviewId: reviewRow.id,
          locale: 'ar',
          ...review.ar,
        },
      ])

      await tx.insert(reviewCategories).values({
        reviewId: reviewRow.id,
        categoryId: category.id,
      })

      const linkedProducts = review.productSkus
        .map((sku) => productIds.get(sku))
        .filter((id): id is string => Boolean(id))

      if (linkedProducts.length) {
        await tx.insert(reviewProducts).values(
          linkedProducts.map((productId) => ({
            reviewId: reviewRow.id,
            productId,
          })),
        )
      }
    }

    for (const [index, itemSeed] of shopItemSeeds.entries()) {
      const createdAt = new Date(now - index * 60_000)
      const [itemRow] = await tx
        .insert(shopItems)
        .values({
          createdBy: actor.id,
          updatedBy: actor.id,
          imageMediaId: shopMedia.get(itemSeed.key) ?? null,
          type: itemSeed.type,
          stock: itemSeed.stock,
          price: itemSeed.price,
          expiryEnabled: itemSeed.expiryEnabled,
          expiryDays: itemSeed.expiryEnabled ? itemSeed.expiryDays : 0,
          status: 'active',
          createdAt,
          updatedAt: createdAt,
        })
        .returning({ id: shopItems.id })

      if (!itemRow) {
        throw new Error(`Shop item insert returned no row for ${itemSeed.key}.`)
      }

      await tx.insert(shopItemTranslations).values([
        {
          shopItemId: itemRow.id,
          locale: 'en',
          name: itemSeed.en.name,
          description: itemSeed.en.description,
          redemptionInstructions: itemSeed.en.redemptionInstructions,
        },
        {
          shopItemId: itemRow.id,
          locale: 'ar',
          name: itemSeed.ar.name,
          description: itemSeed.ar.description,
          redemptionInstructions: itemSeed.ar.redemptionInstructions,
        },
      ])
    }
  })

  console.info(
    `Seeded ${productSeed.length} products, ${reviewSeeds.length} reviews, and ${shopItemSeeds.length} shop items.`,
  )
}

try {
  await main()
} finally {
  await closeDb()
}
