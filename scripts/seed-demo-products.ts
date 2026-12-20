import { and, eq, inArray, like } from 'drizzle-orm'
import { closeDb, getDb } from '../server/db'
import {
  categories,
  categoryTranslations,
  productCategories,
  productTranslations,
  products,
  users,
} from '../server/db/schema'

/**
 * Local development only. Fills the catalogue with demo products so the public
 * pages can be reviewed before the administrative product pages exist.
 *
 *   pnpm db:seed:demo-products            create or refresh the demo data
 *   pnpm db:seed:demo-products -- --clean remove it again
 *
 * Run `pnpm db:create-root` first; the root user owns the demo records.
 */

const DEMO_SKU_PREFIX = 'DEMO-'

interface DemoTranslation {
  name: string
  slug: string
  description: string
}

interface DemoCategory {
  slug: string
  en: DemoTranslation
  ar: DemoTranslation
}

interface DemoProduct {
  sku: string
  brand: string
  category: string
  en: DemoTranslation
  /** Omitting the Arabic translation exercises the English fallback. */
  ar?: DemoTranslation
}

/**
 * Detailed Markdown content stored on the translation rows. Existing content
 * that was edited in the app is preserved when the demo data is re-seeded.
 */
const demoProductContent: Record<
  string,
  Partial<Record<'en' | 'ar', string>>
> = {
  'DEMO-AUR-001': {
    en: `## In the box

- Auris Wireless Headphones
- USB-C charging cable
- Travel case

## How to use

1. Charge the headphones with the USB-C cable before the first use.
2. Hold the power button for two seconds until the indicator light blinks.
3. Open the Bluetooth settings on your phone or computer and select **Auris Wireless Headphones**.
4. Use the left earcup controls to switch noise cancellation modes.

## Use cases

- Daily commuting and office calls.
- Long flights where noise cancellation matters.
- Listening sessions at home with up to 40 hours of battery life.

## Disclaimers

Battery life depends on volume, noise-cancellation mode, and ambient temperature. Do not expose the headphones to water or extreme heat.

## References

- Product user manual, Auris Audio.
- Bluetooth SIG specification for wireless audio devices.`,
    ar: `## محتويات العلبة

- سماعات أوريس اللاسلكية
- كابل شحن USB-C
- حقيبة السفر

## طريقة الاستخدام

1. اشحن السماعات بكابل USB-C قبل الاستخدام الأول.
2. اضغط زر الطاقة لمدة ثانيتين حتى يبدأ ضوء المؤشر بالوميض.
3. افتح إعدادات البلوتوث في هاتفك أو حاسوبك واختر **سماعات أوريس اللاسلكية**.
4. استخدم أزرار الأذن اليسرى للتبديل بين أوضاع إلغاء الضوضاء.

## حالات الاستخدام

- التنقل اليومي والمكالمات في المكتب.
- الرحلات الطويلة التي تحتاج فيها إلى إلغاء الضوضاء.
- جلسات الاستماع في المنزل مع عمر بطارية يصل إلى 40 ساعة.

## إخلاء المسؤولية

يعتمد عمر البطارية على مستوى الصوت ووضع إلغاء الضوضاء ودرجة الحرارة المحيطة. لا تعرّض السماعات للماء أو الحرارة الشديدة.

## المراجع

- دليل المستخدم، أوريس للصوتيات.
- مواصفات Bluetooth SIG لأجهزة الصوت اللاسلكية.`,
  },
  'DEMO-SNA-003': {
    en: `## How to use

1. Shake the bottle before use.
2. Apply a generous amount to exposed skin 15 minutes before sun exposure.
3. Reapply every two hours, and after swimming or sweating.

## Use cases

- Daily protection for face, neck, and hands.
- Outdoor exercise and beach days.
- Layering under makeup because the formula is not greasy.

## Disclaimers

This product does not replace protective clothing, shade, or avoiding the midday sun. Avoid contact with the eyes. Stop using it if irritation develops.

## References

- Product label and ingredient list, Sana Personal Care.
- Local dermatology guidance on broad-spectrum sun protection.`,
    ar: `## طريقة الاستخدام

1. رجّ العبوة قبل الاستخدام.
2. ضع كمية مناسبة على البشرة المعرضة للشمس قبل 15 دقيقة من التعرض.
3. أعد التطبيق كل ساعتين، وبعد السباحة أو التعرق.

## حالات الاستخدام

- الحماية اليومية للوجه والرقبة واليدين.
- الأنشطة الخارجية وأيام الشاطئ.
- الاستخدام تحت المكياج لأن التركيبة غير دهنية.

## إخلاء المسؤولية

لا يغني هذا المنتج عن الملابس الواقية أو الظل أو تجنب شمس منتصف النهار. تجنب ملامسته للعينين. أوقف الاستخدام إذا ظهر تهيج.

## المراجع

- ملصق المنتج وقائمة المكونات، صنا للعناية الشخصية.
- إرشادات طبية محلية حول الحماية الشاملة من أشعة الشمس.`,
  },
  'DEMO-BDR-003': {
    en: `## This is the product guide

![Raccoon washing its hands](https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQWRnr2ZFnTOUZJEUbrE27x6QI2fYzS6JJhnLxpkaQYPQ&s=10)`,
  },
}

const demoCategories: DemoCategory[] = [
  {
    slug: 'electronics',
    en: { name: 'Electronics', slug: 'electronics', description: '' },
    ar: { name: 'الإلكترونيات', slug: 'الإلكترونيات', description: '' },
  },
  {
    slug: 'home-kitchen',
    en: { name: 'Home & Kitchen', slug: 'home-kitchen', description: '' },
    ar: { name: 'المنزل والمطبخ', slug: 'المنزل-والمطبخ', description: '' },
  },
  {
    slug: 'personal-care',
    en: { name: 'Personal Care', slug: 'personal-care', description: '' },
    ar: { name: 'العناية الشخصية', slug: 'العناية-الشخصية', description: '' },
  },
  {
    slug: 'accessories',
    en: { name: 'Accessories', slug: 'accessories', description: '' },
    ar: { name: 'الإكسسوارات', slug: 'الإكسسوارات', description: '' },
  },
]

// Listed newest first, matching the order of the public catalogue.
const demoProducts: DemoProduct[] = [
  {
    sku: 'DEMO-BDR-003',
    brand: 'Bader',
    category: 'accessories',
    en: {
      name: 'Bader Passport Cover',
      slug: 'bader-passport-cover',
      description:
        'A passport cover with slots for a boarding pass and two cards. The interior lining protects against scratches.',
    },
    ar: {
      name: 'غطاء جواز سفر بادر',
      slug: 'غطاء-جواز-سفر-بادر',
      description:
        'غطاء جواز سفر مع جيوب لبطاقة الصعود وبطاقتين. تحمي البطانة الداخلية الجواز من الخدوش.',
    },
  },
  {
    sku: 'DEMO-BDR-002',
    brand: 'Bader',
    category: 'accessories',
    en: {
      name: 'Bader Card Holder',
      slug: 'bader-card-holder',
      description:
        'A slim card holder that carries up to eight cards. The stitched edge keeps its shape after years of use.',
    },
    ar: {
      name: 'حامل بطاقات بادر',
      slug: 'حامل-بطاقات-بادر',
      description:
        'حامل بطاقات نحيف يتسع حتى ثماني بطاقات. تحافظ الحواف المخيطة على شكله بعد سنوات من الاستخدام.',
    },
  },
  {
    sku: 'DEMO-SNA-004',
    brand: 'Sana',
    category: 'personal-care',
    en: {
      name: 'Sana Hand Cream',
      slug: 'sana-hand-cream',
      description:
        'A fast-absorbing hand cream with shea butter and glycerin. It softens dry hands without leaving a greasy feel.',
    },
    ar: {
      name: 'كريم اليدين من صنا',
      slug: 'كريم-اليدين-من-صنا',
      description:
        'كريم يدين سريع الامتصاص يحتوي على زبدة الشيا والغليسرين. يرطب اليدين الجافتين دون ترك إحساس دهني.',
    },
  },
  {
    sku: 'DEMO-SNA-003',
    brand: 'Sana',
    category: 'personal-care',
    en: {
      name: 'Sana Sunscreen SPF 50',
      slug: 'sana-sunscreen-spf-50',
      description:
        'A lightweight, non-greasy sunscreen with SPF 50 protection. It is suitable for daily use on all skin types.',
    },
    ar: {
      name: 'واقي الشمس من صنا عامل 50',
      slug: 'واقي-الشمس-من-صنا-عامل-50',
      description:
        'واقي شمس خفيف وغير دهني بعامل حماية 50. مناسب للاستخدام اليومي لجميع أنواع البشرة.',
    },
  },
  {
    sku: 'DEMO-SNA-002',
    brand: 'Sana',
    category: 'personal-care',
    en: {
      name: 'Sana Vitamin C Serum',
      slug: 'sana-vitamin-c-serum',
      description:
        'A brightening serum with 15% vitamin C and hyaluronic acid. It evens skin tone and reduces the look of dark spots.',
    },
    ar: {
      name: 'سيروم فيتامين سي من صنا',
      slug: 'سيروم-فيتامين-سي-من-صنا',
      description:
        'سيروم مفتح للبشرة يحتوي على 15% فيتامين سي وحمض الهيالورونيك. يوحد لون البشرة ويقلل من مظهر البقع الداكنة.',
    },
  },
  {
    sku: 'DEMO-SNA-001',
    brand: 'Sana',
    category: 'personal-care',
    en: {
      name: 'Sana Argan Hair Oil',
      slug: 'sana-argan-hair-oil',
      description:
        'Cold-pressed argan oil that nourishes dry hair and adds shine without weighing it down. Apply a few drops to damp or dry hair.',
    },
    ar: {
      name: 'زيت الشعر بالأرغان من صنا',
      slug: 'زيت-الشعر-بالأرغان-من-صنا',
      description:
        'زيت أرغان معصور على البارد يغذي الشعر الجاف ويضيف لمعانًا دون أن يثقله. ضع بضع قطرات على الشعر الرطب أو الجاف.',
    },
  },
  {
    sku: 'DEMO-HVN-002',
    brand: 'Haven',
    category: 'home-kitchen',
    en: {
      name: 'Haven Aroma Diffuser',
      slug: 'haven-aroma-diffuser',
      description:
        'An ultrasonic diffuser that releases a fine mist for up to 10 hours. Choose from seven ambient light colours.',
    },
  },
  {
    sku: 'DEMO-HVN-001',
    brand: 'Haven',
    category: 'home-kitchen',
    en: {
      name: 'Haven Cotton Bedsheet Set',
      slug: 'haven-cotton-bedsheet-set',
      description:
        'A four-piece bedsheet set woven from 400-thread-count cotton. It includes a fitted sheet, a flat sheet, and two pillowcases.',
    },
    ar: {
      name: 'طقم أغطية هافن القطنية',
      slug: 'طقم-أغطية-هافن-القطنية',
      description:
        'طقم أغطية من أربع قطع منسوج من قطن بكثافة 400 خيط. يتضمن ملاءة بمطاطات وملاءة مسطحة ووسادتين.',
    },
  },
  {
    sku: 'DEMO-TRA-003',
    brand: 'Terra',
    category: 'home-kitchen',
    en: {
      name: 'Terra Vacuum Flask',
      slug: 'terra-vacuum-flask',
      description:
        'A 750 ml stainless flask that keeps drinks hot for 12 hours or cold for 24 hours. The lid doubles as a cup.',
    },
    ar: {
      name: 'ترمس تيرا الفراغي',
      slug: 'ترمس-تيرا-الفراغي',
      description:
        'ترمس من الستانلس ستيل بسعة 750 مل يحافظ على المشروبات ساخنة لمدة 12 ساعة أو باردة لمدة 24 ساعة. يعمل الغطاء ككوب أيضًا.',
    },
  },
  {
    sku: 'DEMO-TRA-002',
    brand: 'Terra',
    category: 'home-kitchen',
    en: {
      name: 'Terra Stainless Kettle',
      slug: 'terra-stainless-kettle',
      description:
        'A 1.7-litre kettle with a double-wall body that stays cool to the touch. It boils water in about three minutes.',
    },
    ar: {
      name: 'غلاية تيرا من الستانلس ستيل',
      slug: 'غلاية-تيرا-من-الستانلس-ستيل',
      description:
        'غلاية بسعة 1.7 لتر وجسم بجدارين يبقى باردًا عند اللمس. تغلي الماء في نحو ثلاث دقائق.',
    },
  },
  {
    sku: 'DEMO-TRA-001',
    brand: 'Terra',
    category: 'home-kitchen',
    en: {
      name: 'Terra Ceramic Cookware Set',
      slug: 'terra-ceramic-cookware-set',
      description:
        'A ten-piece cookware set with a ceramic non-stick coating that is free of PFOA and PTFE. Every piece works on induction hobs.',
    },
    ar: {
      name: 'طقم أواني تيرا السيراميكية',
      slug: 'طقم-أواني-تيرا-السيراميكية',
      description:
        'طقم من عشرة قطع بأوانٍ مطلية بطبقة سيراميكية مانعة للالتصاق وخالٍ من PFOA وPTFE. جميع القطع تعمل على مواقد الحث.',
    },
  },
  {
    sku: 'DEMO-NMB-002',
    brand: 'Nimbus',
    category: 'electronics',
    en: {
      name: 'Nimbus Fitness Band',
      slug: 'nimbus-fitness-band',
      description:
        'A lightweight band that counts steps, monitors heart rate, and reminds you to move. The battery lasts up to 14 days.',
    },
  },
  {
    sku: 'DEMO-NMB-001',
    brand: 'Nimbus',
    category: 'electronics',
    en: {
      name: 'Nimbus Smart Scale',
      slug: 'nimbus-smart-scale',
      description:
        'A bathroom scale that tracks weight, body fat, and muscle mass and syncs with your phone over Bluetooth.',
    },
    ar: {
      name: 'ميزان نيمبوس الذكي',
      slug: 'ميزان-نيمبوس-الذكي',
      description:
        'ميزان حمام يتتبع الوزن ونسبة الدهون والكتلة العضلية ويتزامن مع هاتفك عبر البلوتوث.',
    },
  },
  {
    sku: 'DEMO-VLT-002',
    brand: 'Volt',
    category: 'electronics',
    en: {
      name: 'Volt 10,000 mAh Power Bank',
      slug: 'volt-10000mah-power-bank',
      description:
        'A slim power bank that fits in a pocket and charges two devices at once. The LED display shows the remaining charge.',
    },
    ar: {
      name: 'بانر طاقة فولت 10000 مللي أمبير',
      slug: 'بانر-طاقة-فولت-10000-مللي-أمبير',
      description:
        'بانر طاقة نحيف يتسع في الجيب ويشحن جهازين في الوقت نفسه. تعرض شاشة LED نسبة الشحن المتبقية.',
    },
  },
  {
    sku: 'DEMO-VLT-001',
    brand: 'Volt',
    category: 'electronics',
    en: {
      name: 'Volt 65W Fast Charger',
      slug: 'volt-65w-fast-charger',
      description:
        'A compact GaN charger with two USB-C ports and one USB-A port. It charges a laptop, tablet, and phone at the same time.',
    },
    ar: {
      name: 'شاحن فولت السريع 65 واط',
      slug: 'شاحن-فولت-السريع-65-واط',
      description:
        'شاحن مدمج بتقنية GaN مع منفذين USB-C ومنفذ USB-A. يشحن الحاسوب والجهاز اللوحي والهاتف في الوقت نفسه.',
    },
  },
  {
    sku: 'DEMO-AUR-002',
    brand: 'Auris',
    category: 'electronics',
    en: {
      name: 'Auris Bluetooth Speaker',
      slug: 'auris-bluetooth-speaker',
      description:
        'A portable speaker with 360-degree sound and a water-resistant body. Pair two speakers for a wider stereo stage.',
    },
    ar: {
      name: 'مكبر صوت أوريس البلوتوث',
      slug: 'مكبر-صوت-أوريس-البلوتوث',
      description:
        'مكبر صوت محمول بصوت بزاوية 360 درجة وهيكل مقاوم للماء. يمكنك توصيل مكبرين للحصول على صوت ستيريو أوسع.',
    },
  },
  {
    sku: 'DEMO-AUR-001',
    brand: 'Auris',
    category: 'electronics',
    en: {
      name: 'Auris Wireless Headphones',
      slug: 'auris-wireless-headphones',
      description:
        'Over-ear wireless headphones with active noise cancellation and up to 40 hours of battery life. A quick 10-minute charge gives you 5 hours of playback.',
    },
    ar: {
      name: 'سماعات أوريس اللاسلكية',
      slug: 'سماعات-أوريس-اللاسلكية',
      description:
        'سماعات لاسلكية فوق الأذن مع إلغاء نشط للضوضاء وبطارية تدوم حتى 40 ساعة. شحنة سريعة لمدة 10 دقائق تمنحك 5 ساعات من التشغيل.',
    },
  },
  {
    sku: 'DEMO-BDR-001',
    brand: 'Bader',
    category: 'accessories',
    en: {
      name: 'Bader Leather Wallet',
      slug: 'bader-leather-wallet',
      description:
        'A bifold wallet cut from full-grain leather with six card slots and a coin pocket. It develops a rich patina over time.',
    },
    ar: {
      name: 'محفظة بادر الجلدية',
      slug: 'محفظة-بادر-الجلدية',
      description:
        'محفظة بثنيتين مصنوعة من جلد طبيعي كامل الحبوب مع ستة جيوب للبطاقات وجيب للنقود المعدنية. تكتسب لمعانًا جميلًا مع الوقت.',
    },
  },
]

const db = getDb()

try {
  if (process.argv.includes('--clean')) {
    await clean()
  } else {
    await seed()
  }
} finally {
  await closeDb()
}

async function seed() {
  const [owner] = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.isRoot, true))
    .limit(1)

  if (!owner) {
    console.error('No root user found. Run `pnpm db:create-root` first.')
    process.exitCode = 1
    return
  }

  await db.transaction(async (tx) => {
    const categoryIds = new Map<string, string>()

    for (const category of demoCategories) {
      const [existing] = await tx
        .select({ id: categories.id })
        .from(categories)
        .innerJoin(
          categoryTranslations,
          eq(categoryTranslations.categoryId, categories.id),
        )
        .where(
          and(
            eq(categoryTranslations.locale, 'en'),
            eq(categoryTranslations.slug, category.slug),
          ),
        )
        .limit(1)

      const id =
        existing?.id ??
        (
          await tx
            .insert(categories)
            .values({ createdBy: owner.id, status: true })
            .returning({ id: categories.id })
        )[0].id

      if (existing) {
        await tx
          .update(categories)
          .set({ status: true })
          .where(eq(categories.id, id))
      }

      categoryIds.set(category.slug, id)

      for (const locale of ['en', 'ar'] as const) {
        await tx
          .delete(categoryTranslations)
          .where(
            and(
              eq(categoryTranslations.categoryId, id),
              eq(categoryTranslations.locale, locale),
            ),
          )

        await tx
          .insert(categoryTranslations)
          .values({ categoryId: id, locale, ...category[locale] })
      }
    }

    for (const [index, product] of demoProducts.entries()) {
      const categoryId = categoryIds.get(product.category)

      if (!categoryId) {
        throw new Error(`Unknown category "${product.category}"`)
      }

      // Staggered timestamps give the catalogue a stable, readable order.
      const createdAt = new Date(Date.now() - index * 60_000)

      const [row] = await tx
        .insert(products)
        .values({
          sku: product.sku,
          brand: product.brand,
          status: true,
          createdBy: owner.id,
          createdAt,
        })
        .onConflictDoUpdate({
          target: products.sku,
          set: { brand: product.brand, status: true },
        })
        .returning({ id: products.id })

      // Detailed content is editorial state; refreshing the demo catalogue
      // preserves content that was edited in the application.
      const previousContents = new Map(
        (
          await tx
            .select({
              locale: productTranslations.locale,
              content: productTranslations.content,
            })
            .from(productTranslations)
            .where(eq(productTranslations.productId, row.id))
        ).map((translation) => [translation.locale, translation.content]),
      )
      const demoContent = demoProductContent[product.sku] ?? {}

      await tx
        .delete(productTranslations)
        .where(eq(productTranslations.productId, row.id))

      await tx.insert(productTranslations).values([
        {
          productId: row.id,
          locale: 'en',
          ...product.en,
          content: previousContents.get('en') ?? demoContent.en ?? null,
        },
        ...(product.ar
          ? [
              {
                productId: row.id,
                locale: 'ar',
                ...product.ar,
                content: previousContents.get('ar') ?? demoContent.ar ?? null,
              },
            ]
          : []),
      ])

      await tx
        .delete(productCategories)
        .where(eq(productCategories.productId, row.id))

      await tx
        .insert(productCategories)
        .values({ productId: row.id, categoryId })
    }
  })

  console.info(
    `Seeded ${demoCategories.length} categories and ${demoProducts.length} products.`,
  )
}

async function clean() {
  await db.transaction(async (tx) => {
    const demoCategoryRows = await tx
      .select({ id: categories.id })
      .from(categories)
      .innerJoin(
        categoryTranslations,
        eq(categoryTranslations.categoryId, categories.id),
      )
      .where(
        and(
          eq(categoryTranslations.locale, 'en'),
          inArray(
            categoryTranslations.slug,
            demoCategories.map((category) => category.slug),
          ),
        ),
      )

    const removedProducts = await tx
      .delete(products)
      .where(like(products.sku, `${DEMO_SKU_PREFIX}%`))
      .returning({ id: products.id })

    // Categories are removed last so the product rows referencing them are gone.
    if (demoCategoryRows.length) {
      await tx.delete(categories).where(
        inArray(
          categories.id,
          demoCategoryRows.map((category) => category.id),
        ),
      )
    }

    console.info(`Removed ${removedProducts.length} demo products.`)
  })
}
