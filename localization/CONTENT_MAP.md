# Content Map

Bilingual working copy for all marketing, UI, and documentation copy in the platform.

This map contains **2,673 copy entries** per locale (English and Arabic), grouped into 7 parts and 38 sections. English and Arabic are shown one after the other for each key.

Non-copy documentation structure values (`id`, `type`, and `tone`) are intentionally left out of this map and stay unchanged in the JSON files.

## How to edit and import

- Edit only the text inside the `text` blocks. Keep the English and Arabic blocks in their existing order.
- Do not rename, remove, reorder, or duplicate headings, key paths, locale labels, or fence lines.
- Keep placeholders such as `{count}`, `{name}`, and `{locale}` intact; the importer rejects missing or added placeholders.
- Validate edits without writing JSON: `pnpm content:check`
- Write the map back to `localization/en.json` and `localization/ar.json`: `pnpm content:import`
- Rebuild this map from the JSON files (overwrites edits in this file): `pnpm content:export`

## Contents

- [Part 1: Global shell and shared UI](#part-1-global-shell-and-shared-ui)
  - [`app`](#app) — Application name and description (2 entries)
  - [`navigation`](#navigation) — Navigation, sidebar, menu groups, and breadcrumb labels (50 entries)
  - [`footer`](#footer) — Public footer and copyright copy (11 entries)
  - [`languageSwitcher`](#languageswitcher) — Language switcher labels (2 entries)
  - [`locales`](#locales) — Locale display names (2 entries)
  - [`appearance`](#appearance) — Appearance menu, color mode, and theme presets (14 entries)
  - [`common`](#common) — Shared actions such as retry, cancel, loading, and close (4 entries)
  - [`errors`](#errors) — Shared error messages (5 entries)
  - [`placeholders`](#placeholders) — Reusable empty states and placeholders (11 entries)
  - [`editor`](#editor) — Markdown editor toolbar commands (13 entries)
  - [`adminResources`](#adminresources) — Shared admin list, export, pagination, and filter controls (23 entries)
- [Part 2: Public storefront and content](#part-2-public-storefront-and-content)
  - [`home`](#home) — Public home page (37 entries)
  - [`about`](#about) — Public about page (26 entries)
  - [`products`](#products) — Public and admin product content, forms, filters, and errors (111 entries)
  - [`reviews`](#reviews) — Public and admin review content, lifecycle, forms, and errors (124 entries)
  - [`categories`](#categories) — Public and admin category content, forms, and lifecycle (88 entries)
  - [`verify`](#verify) — Public product verification and claim flow (48 entries)
- [Part 3: Authentication and customer account](#part-3-authentication-and-customer-account)
  - [`auth`](#auth) — Login, OTP verification, registration states, and auth errors (35 entries)
  - [`account`](#account) — Customer account overview (10 entries)
  - [`profile`](#profile) — Profile details, actions, dialogs, and feedback (53 entries)
- [Part 4: Production, verification and enforcement](#part-4-production-verification-and-enforcement)
  - [`batches`](#batches) — Batch management, forms, cards, and errors (58 entries)
  - [`items`](#items) — Batch item management (29 entries)
  - [`segments`](#segments) — Segments, security codes, replacements, confirmations, and export (130 entries)
  - [`claims`](#claims) — Claim management, details, revocation, and bulk actions (74 entries)
  - [`invalidations`](#invalidations) — Invalidation management, reasons, details, and bulk actions (53 entries)
  - [`verifications`](#verifications) — Verification history, table, filters, and export (40 entries)
- [Part 5: Loyalty shop](#part-5-loyalty-shop)
  - [`shop`](#shop) — Public loyalty shop, item details, account inventory, and redemption (131 entries)
  - [`adminShop`](#adminshop) — Loyalty shop administration for overview, items, orders, inventory, transactions, and stock (237 entries)
- [Part 6: Administration, access and site operations](#part-6-administration-access-and-site-operations)
  - [`admin`](#admin) — Admin dashboard, quick access, and navigation groups (58 entries)
  - [`permissions`](#permissions) — Permission resource and action labels (65 entries)
  - [`roles`](#roles) — Role management, permissions editor, and errors (50 entries)
  - [`users`](#users) — User management, forms, filters, and errors (70 entries)
  - [`notifications`](#notifications) — In-app notification center, types, and actions (36 entries)
  - [`announcements`](#announcements) — Announcement management, audiences, fields, and feedback (34 entries)
  - [`media`](#media) — Media library, upload form, picker, and feedback (67 entries)
  - [`siteControl`](#sitecontrol) — Site states, service ribbon, status fields, and admin form (43 entries)
  - [`bulk`](#bulk) — Central bulk CSV operation templates, results, and errors (46 entries)
- [Part 7: In-app documentation](#part-7-in-app-documentation)
  - [`docs`](#docs) — In-app admin and developer documentation content (783 entries)

---

## Part 1: Global shell and shared UI

Application identity, navigation, shared actions, feedback, appearance, and reusable UI copy.

**137 entries** across 11 sections.

### app

Application name and description.

2 entries.

#### `app.name`

**English (en)**

```text
Verify & Reward
```

**Arabic (ar)**

```text
تحقق واربح
```

#### `app.description`

**English (en)**

```text
Counterfeit protection, product verification, and customer loyalty.
```

**Arabic (ar)**

```text
الحماية من التقليد والتحقق من المنتجات وولاء العملاء.
```

### navigation

Navigation, sidebar, menu groups, and breadcrumb labels.

50 entries.

#### `navigation.home`

**English (en)**

```text
Home
```

**Arabic (ar)**

```text
الرئيسية
```

#### `navigation.skipToContent`

**English (en)**

```text
Skip to content
```

**Arabic (ar)**

```text
انتقل إلى المحتوى
```

#### `navigation.menu`

**English (en)**

```text
Menu
```

**Arabic (ar)**

```text
القائمة
```

#### `navigation.openMenu`

**English (en)**

```text
Open navigation menu
```

**Arabic (ar)**

```text
فتح قائمة التنقل
```

#### `navigation.login`

**English (en)**

```text
Log in
```

**Arabic (ar)**

```text
تسجيل الدخول
```

#### `navigation.logout`

**English (en)**

```text
Log out
```

**Arabic (ar)**

```text
تسجيل الخروج
```

#### `navigation.user`

**English (en)**

```text
User
```

**Arabic (ar)**

```text
المستخدم
```

#### `navigation.customer`

**English (en)**

```text
Customer
```

**Arabic (ar)**

```text
عميل
```

#### `navigation.staff`

**English (en)**

```text
Staff
```

**Arabic (ar)**

```text
موظف
```

#### `navigation.root`

**English (en)**

```text
Root
```

**Arabic (ar)**

```text
مسؤول رئيسي
```

#### `navigation.collapseSidebar`

**English (en)**

```text
Collapse sidebar
```

**Arabic (ar)**

```text
طي الشريط الجانبي
```

#### `navigation.expandSidebar`

**English (en)**

```text
Expand sidebar
```

**Arabic (ar)**

```text
توسيع الشريط الجانبي
```

#### `navigation.notifications`

**English (en)**

```text
Notifications
```

**Arabic (ar)**

```text
الإشعارات
```

#### `navigation.items.home`

**English (en)**

```text
Home
```

**Arabic (ar)**

```text
الرئيسية
```

#### `navigation.items.products`

**English (en)**

```text
Products
```

**Arabic (ar)**

```text
المنتجات
```

#### `navigation.items.reviews`

**English (en)**

```text
Reviews
```

**Arabic (ar)**

```text
المراجعات
```

#### `navigation.items.about`

**English (en)**

```text
About
```

**Arabic (ar)**

```text
حول
```

#### `navigation.items.shop`

**English (en)**

```text
Shop
```

**Arabic (ar)**

```text
المتجر
```

#### `navigation.items.account`

**English (en)**

```text
Account
```

**Arabic (ar)**

```text
الحساب
```

#### `navigation.items.dashboard`

**English (en)**

```text
Dashboard
```

**Arabic (ar)**

```text
لوحة التحكم
```

#### `navigation.items.batches`

**English (en)**

```text
Batches
```

**Arabic (ar)**

```text
الدفعات
```

#### `navigation.items.verifications`

**English (en)**

```text
Verifications
```

**Arabic (ar)**

```text
عمليات التحقق
```

#### `navigation.items.users`

**English (en)**

```text
Users
```

**Arabic (ar)**

```text
المستخدمون
```

#### `navigation.items.roles`

**English (en)**

```text
Roles
```

**Arabic (ar)**

```text
الأدوار
```

#### `navigation.items.categories`

**English (en)**

```text
Categories
```

**Arabic (ar)**

```text
الفئات
```

#### `navigation.items.announcements`

**English (en)**

```text
Announcements
```

**Arabic (ar)**

```text
الإعلانات
```

#### `navigation.items.claims`

**English (en)**

```text
Claims
```

**Arabic (ar)**

```text
المطالبات
```

#### `navigation.items.invalidations`

**English (en)**

```text
Invalidations
```

**Arabic (ar)**

```text
الإبطالات
```

#### `navigation.items.media`

**English (en)**

```text
Media
```

**Arabic (ar)**

```text
الوسائط
```

#### `navigation.items.profile`

**English (en)**

```text
Profile
```

**Arabic (ar)**

```text
الملف الشخصي
```

#### `navigation.items.shopItems`

**English (en)**

```text
Shop items
```

**Arabic (ar)**

```text
عناصر المتجر
```

#### `navigation.items.shopOrders`

**English (en)**

```text
Shop orders
```

**Arabic (ar)**

```text
طلبات المتجر
```

#### `navigation.items.shopInventory`

**English (en)**

```text
Customer inventory
```

**Arabic (ar)**

```text
مخزون العملاء
```

#### `navigation.items.shopTransactions`

**English (en)**

```text
Loyalty transactions
```

**Arabic (ar)**

```text
معاملات الولاء
```

#### `navigation.items.shopStock`

**English (en)**

```text
Shop stock
```

**Arabic (ar)**

```text
مخزون المتجر
```

#### `navigation.items.contact`

**English (en)**

```text
Contact
```

**Arabic (ar)**

```text
تواصل معنا
```

#### `navigation.items.siteControl`

**English (en)**

```text
Site control
```

**Arabic (ar)**

```text
التحكم بالموقع
```

#### `navigation.groups.home`

**English (en)**

```text
Home
```

**Arabic (ar)**

```text
الرئيسية
```

#### `navigation.groups.catalog`

**English (en)**

```text
Catalog
```

**Arabic (ar)**

```text
الكتالوج
```

#### `navigation.groups.content`

**English (en)**

```text
Content
```

**Arabic (ar)**

```text
المحتوى
```

#### `navigation.groups.administration`

**English (en)**

```text
Administration
```

**Arabic (ar)**

```text
الإدارة
```

#### `navigation.groups.loyalty`

**English (en)**

```text
Loyalty
```

**Arabic (ar)**

```text
الولاء
```

#### `navigation.groups.settings`

**English (en)**

```text
Settings
```

**Arabic (ar)**

```text
الإعدادات
```

#### `navigation.groups.publicPages`

**English (en)**

```text
Public pages
```

**Arabic (ar)**

```text
الصفحات العامة
```

#### `navigation.groups.verification`

**English (en)**

```text
Verification process
```

**Arabic (ar)**

```text
عملية التحقق
```

#### `navigation.groups.documentation`

**English (en)**

```text
Documentation
```

**Arabic (ar)**

```text
التوثيق
```

#### `navigation.groups.site`

**English (en)**

```text
Site control
```

**Arabic (ar)**

```text
التحكم بالموقع
```

#### `navigation.settings.language`

**English (en)**

```text
Language
```

**Arabic (ar)**

```text
اللغة
```

#### `navigation.notificationsWithCount`

**English (en)**

```text
Notifications, {count} unseen
```

**Arabic (ar)**

```text
الإشعارات، {count} غير مقروء
```

#### `navigation.breadcrumb`

**English (en)**

```text
Breadcrumb
```

**Arabic (ar)**

```text
مسار التنقل
```

### footer

Public footer and copyright copy.

11 entries.

#### `footer.tagline`

**English (en)**

```text
Product verification, expert reviews, and loyalty rewards in one place.
```

**Arabic (ar)**

```text
التحقق من المنتجات ومراجعات الخبراء ومكافآت الولاء في مكان واحد.
```

#### `footer.sitemapLabel`

**English (en)**

```text
Footer sitemap
```

**Arabic (ar)**

```text
خريطة الموقع في التذييل
```

#### `footer.columns.explore`

**English (en)**

```text
Explore
```

**Arabic (ar)**

```text
استكشف
```

#### `footer.columns.company`

**English (en)**

```text
Company
```

**Arabic (ar)**

```text
المنصة
```

#### `footer.columns.account`

**English (en)**

```text
Customer account
```

**Arabic (ar)**

```text
حساب العميل
```

#### `footer.columns.staff`

**English (en)**

```text
Staff
```

**Arabic (ar)**

```text
الموظفون
```

#### `footer.links.rewards`

**English (en)**

```text
My rewards
```

**Arabic (ar)**

```text
مكافآتي
```

#### `footer.links.points`

**English (en)**

```text
Points history
```

**Arabic (ar)**

```text
سجل النقاط
```

#### `footer.links.dashboard`

**English (en)**

```text
Dashboard
```

**Arabic (ar)**

```text
لوحة التحكم
```

#### `footer.links.docs`

**English (en)**

```text
Documentation
```

**Arabic (ar)**

```text
الدليل
```

#### `footer.copyright`

**English (en)**

```text
© {year} {name}. All rights reserved.
```

**Arabic (ar)**

```text
© {year} {name}. جميع الحقوق محفوظة.
```

### languageSwitcher

Language switcher labels.

2 entries.

#### `languageSwitcher.label`

**English (en)**

```text
Language selection
```

**Arabic (ar)**

```text
اختيار اللغة
```

#### `languageSwitcher.switchTo`

**English (en)**

```text
Switch to {locale}
```

**Arabic (ar)**

```text
التبديل إلى {locale}
```

### locales

Locale display names.

2 entries.

#### `locales.en`

**English (en)**

```text
English
```

**Arabic (ar)**

```text
الإنجليزية
```

#### `locales.ar`

**English (en)**

```text
Arabic
```

**Arabic (ar)**

```text
العربية
```

### appearance

Appearance menu, color mode, and theme presets.

14 entries.

#### `appearance.title`

**English (en)**

```text
Appearance
```

**Arabic (ar)**

```text
المظهر
```

#### `appearance.description`

**English (en)**

```text
Personalize the interface theme and color mode.
```

**Arabic (ar)**

```text
خصّص سمة الواجهة ووضع الألوان.
```

#### `appearance.open`

**English (en)**

```text
Appearance settings
```

**Arabic (ar)**

```text
إعدادات المظهر
```

#### `appearance.mode.legend`

**English (en)**

```text
Mode
```

**Arabic (ar)**

```text
الوضع
```

#### `appearance.mode.light`

**English (en)**

```text
Light
```

**Arabic (ar)**

```text
فاتح
```

#### `appearance.mode.dark`

**English (en)**

```text
Dark
```

**Arabic (ar)**

```text
داكن
```

#### `appearance.mode.system`

**English (en)**

```text
System
```

**Arabic (ar)**

```text
النظام
```

#### `appearance.themes.legend`

**English (en)**

```text
Theme
```

**Arabic (ar)**

```text
السمة
```

#### `appearance.themes.aegis.name`

**English (en)**

```text
Aegis
```

**Arabic (ar)**

```text
إيجيس
```

#### `appearance.themes.aegis.description`

**English (en)**

```text
Trustworthy sky-blue tones for a secure, modern feel.
```

**Arabic (ar)**

```text
درجات زرقاء سماوية موثوقة تمنح إحساساً بالأمان والحداثة.
```

#### `appearance.themes.lumiere.name`

**English (en)**

```text
Lumière
```

**Arabic (ar)**

```text
لوميير
```

#### `appearance.themes.lumiere.description`

**English (en)**

```text
Soft rose and ivory tones for a clean, modern beauty look.
```

**Arabic (ar)**

```text
درجات وردية ناعمة وعاجية لمظهر جمالي عصري وأنيق.
```

#### `appearance.themes.monolith.name`

**English (en)**

```text
Monolith
```

**Arabic (ar)**

```text
مونوليث
```

#### `appearance.themes.monolith.description`

**English (en)**

```text
Stark black-and-white geometric styling with hard edges and subtle utility color hints.
```

**Arabic (ar)**

```text
تصميم هندسي صارم بالأسود والأبيض وحواف حادة مع لمسات خفيفة من ألوان الحالات.
```

### common

Shared actions such as retry, cancel, loading, and close.

4 entries.

#### `common.retry`

**English (en)**

```text
Try again
```

**Arabic (ar)**

```text
حاول مرة أخرى
```

#### `common.cancel`

**English (en)**

```text
Cancel
```

**Arabic (ar)**

```text
إلغاء
```

#### `common.loading`

**English (en)**

```text
Loading...
```

**Arabic (ar)**

```text
جارٍ التحميل...
```

#### `common.close`

**English (en)**

```text
Close
```

**Arabic (ar)**

```text
إغلاق
```

### errors

Shared error messages.

5 entries.

#### `errors.generic`

**English (en)**

```text
Something went wrong. Please try again.
```

**Arabic (ar)**

```text
حدث خطأ. حاول مرة أخرى.
```

#### `errors.validation`

**English (en)**

```text
Check the entered values and try again.
```

**Arabic (ar)**

```text
تحقق من القيم المدخلة وحاول مرة أخرى.
```

#### `errors.forbidden`

**English (en)**

```text
You do not have permission to do that.
```

**Arabic (ar)**

```text
ليست لديك صلاحية للقيام بذلك.
```

#### `errors.rateLimited`

**English (en)**

```text
Too many requests. Please wait a moment and try again.
```

**Arabic (ar)**

```text
طلبات كثيرة جداً. يرجى الانتظار قليلاً والمحاولة مرة أخرى.
```

#### `errors.requestBodyTooLarge`

**English (en)**

```text
The request is too large. Reduce its size and try again.
```

**Arabic (ar)**

```text
الطلب كبير جداً. قلّل حجمه وحاول مرة أخرى.
```

### placeholders

Reusable empty states and placeholders.

11 entries.

#### `placeholders.reviews.title`

**English (en)**

```text
Reviews
```

**Arabic (ar)**

```text
المراجعات
```

#### `placeholders.reviews.description`

**English (en)**

```text
Expert-written reviews will be available here.
```

**Arabic (ar)**

```text
ستتوفر مراجعات الخبراء هنا.
```

#### `placeholders.shop.title`

**English (en)**

```text
Loyalty shop
```

**Arabic (ar)**

```text
متجر الولاء
```

#### `placeholders.shop.description`

**English (en)**

```text
Reward redemption with loyalty points will be available here.
```

**Arabic (ar)**

```text
سيتوفر استبدال النقاط بمكافآت هنا.
```

#### `placeholders.admin.title`

**English (en)**

```text
Admin section
```

**Arabic (ar)**

```text
قسم الإدارة
```

#### `placeholders.admin.description`

**English (en)**

```text
This administrative section is not implemented yet.
```

**Arabic (ar)**

```text
هذا القسم الإداري قيد الإنشاء.
```

#### `placeholders.account.title`

**English (en)**

```text
Account section
```

**Arabic (ar)**

```text
قسم الحساب
```

#### `placeholders.account.description`

**English (en)**

```text
This account section is not implemented yet.
```

**Arabic (ar)**

```text
هذا القسم من حسابك قيد الإنشاء.
```

#### `placeholders.contact.eyebrow`

**English (en)**

```text
Coming soon
```

**Arabic (ar)**

```text
قريباً
```

#### `placeholders.contact.title`

**English (en)**

```text
Contact us
```

**Arabic (ar)**

```text
تواصل معنا
```

#### `placeholders.contact.description`

**English (en)**

```text
Our contact page is coming soon. In the meantime, explore the product catalogue and expert reviews, or sign in to your account.
```

**Arabic (ar)**

```text
صفحة التواصل قيد الإنشاء وستتوفر قريباً. في هذه الأثناء، تصفح كتالوج المنتجات ومراجعات الخبراء أو سجّل الدخول إلى حسابك.
```

### editor

Markdown editor toolbar commands.

13 entries.

#### `editor.toolbarLabel`

**English (en)**

```text
Formatting toolbar
```

**Arabic (ar)**

```text
شريط التنسيق
```

#### `editor.heading2`

**English (en)**

```text
Heading 2
```

**Arabic (ar)**

```text
عنوان 2
```

#### `editor.heading3`

**English (en)**

```text
Heading 3
```

**Arabic (ar)**

```text
عنوان 3
```

#### `editor.bold`

**English (en)**

```text
Bold
```

**Arabic (ar)**

```text
غامق
```

#### `editor.italic`

**English (en)**

```text
Italic
```

**Arabic (ar)**

```text
مائل
```

#### `editor.strike`

**English (en)**

```text
Strikethrough
```

**Arabic (ar)**

```text
يتوسطه خط
```

#### `editor.bulletList`

**English (en)**

```text
Bulleted list
```

**Arabic (ar)**

```text
قائمة نقطية
```

#### `editor.orderedList`

**English (en)**

```text
Numbered list
```

**Arabic (ar)**

```text
قائمة مرقمة
```

#### `editor.blockquote`

**English (en)**

```text
Quote
```

**Arabic (ar)**

```text
اقتباس
```

#### `editor.codeBlock`

**English (en)**

```text
Code block
```

**Arabic (ar)**

```text
كتلة شيفرة
```

#### `editor.horizontalRule`

**English (en)**

```text
Divider
```

**Arabic (ar)**

```text
فاصل
```

#### `editor.undo`

**English (en)**

```text
Undo
```

**Arabic (ar)**

```text
تراجع
```

#### `editor.redo`

**English (en)**

```text
Redo
```

**Arabic (ar)**

```text
إعادة
```

### adminResources

Shared admin list, export, pagination, and filter controls.

23 entries.

#### `adminResources.export.filtered`

**English (en)**

```text
Export filtered
```

**Arabic (ar)**

```text
تصدير المصفّاة
```

#### `adminResources.export.all`

**English (en)**

```text
Export all
```

**Arabic (ar)**

```text
تصدير الكل
```

#### `adminResources.export.filteredAria`

**English (en)**

```text
Export filtered records to a spreadsheet
```

**Arabic (ar)**

```text
تصدير السجلات المصفّاة إلى جدول بيانات
```

#### `adminResources.export.allAria`

**English (en)**

```text
Export all records to a spreadsheet
```

**Arabic (ar)**

```text
تصدير جميع السجلات إلى جدول بيانات
```

#### `adminResources.export.errorTitle`

**English (en)**

```text
Export failed
```

**Arabic (ar)**

```text
فشل التصدير
```

#### `adminResources.export.downloadError`

**English (en)**

```text
The spreadsheet could not be downloaded.
```

**Arabic (ar)**

```text
تعذر تنزيل جدول البيانات.
```

#### `adminResources.pagination.label`

**English (en)**

```text
Record pagination
```

**Arabic (ar)**

```text
ترقيم السجلات
```

#### `adminResources.pagination.previous`

**English (en)**

```text
Previous range
```

**Arabic (ar)**

```text
النطاق السابق
```

#### `adminResources.pagination.next`

**English (en)**

```text
Next range
```

**Arabic (ar)**

```text
النطاق التالي
```

#### `adminResources.pagination.rangeAria`

**English (en)**

```text
Showing records {start} to {end} of {total}. Change visible range.
```

**Arabic (ar)**

```text
عرض السجلات من {start} إلى {end} من أصل {total}. تغيير النطاق المرئي.
```

#### `adminResources.pagination.changeRangeTitle`

**English (en)**

```text
Change visible range
```

**Arabic (ar)**

```text
تغيير النطاق المرئي
```

#### `adminResources.pagination.changeRangeDescription`

**English (en)**

```text
Choose the first and last record numbers to show.
```

**Arabic (ar)**

```text
اختر رقم أول سجل ورقم آخر سجل لعرضهما.
```

#### `adminResources.pagination.start`

**English (en)**

```text
From record
```

**Arabic (ar)**

```text
من السجل
```

#### `adminResources.pagination.end`

**English (en)**

```text
To record
```

**Arabic (ar)**

```text
إلى السجل
```

#### `adminResources.pagination.totalRecords`

**English (en)**

```text
Total records: {total}
```

**Arabic (ar)**

```text
إجمالي السجلات: {total}
```

#### `adminResources.pagination.apply`

**English (en)**

```text
Apply range
```

**Arabic (ar)**

```text
تطبيق النطاق
```

#### `adminResources.pagination.showAll`

**English (en)**

```text
Show all
```

**Arabic (ar)**

```text
عرض الكل
```

#### `adminResources.pagination.rangeInvalid`

**English (en)**

```text
Enter valid record numbers between 1 and {total}.
```

**Arabic (ar)**

```text
أدخل أرقام سجلات صالحة بين 1 و{total}.
```

#### `adminResources.pagination.rangeOrder`

**English (en)**

```text
The last record must be greater than or equal to the first record.
```

**Arabic (ar)**

```text
يجب أن يكون رقم آخر سجل أكبر من أو يساوي رقم أول سجل.
```

#### `adminResources.pagination.rangeTooLarge`

**English (en)**

```text
You can show up to {max} records at once.
```

**Arabic (ar)**

```text
يمكنك عرض حتى {max} سجلاً في المرة الواحدة.
```

#### `adminResources.filters.label`

**English (en)**

```text
Search and filter controls
```

**Arabic (ar)**

```text
عناصر البحث والتصفية
```

#### `adminResources.filters.fromDate`

**English (en)**

```text
From date
```

**Arabic (ar)**

```text
من تاريخ
```

#### `adminResources.filters.toDate`

**English (en)**

```text
To date
```

**Arabic (ar)**

```text
إلى تاريخ
```

## Part 2: Public storefront and content

Public-facing pages and the shared public/admin copy for products, reviews, categories, and product verification.

**434 entries** across 6 sections.

### home

Public home page.

37 entries.

#### `home.meta.title`

**English (en)**

```text
Product verification, reviews & loyalty rewards
```

**Arabic (ar)**

```text
التحقق من المنتجات والمراجعات ومكافآت الولاء
```

#### `home.meta.description`

**English (en)**

```text
Verify authentic products, read expert reviews, and earn and redeem loyalty points in one multilingual platform.
```

**Arabic (ar)**

```text
تحقق من أصالة المنتجات واقرأ مراجعات الخبراء واكسب نقاط الولاء واستبدلها في منصة واحدة متعددة اللغات.
```

#### `home.categories.title`

**English (en)**

```text
Browse by category
```

**Arabic (ar)**

```text
تصفح حسب الفئة
```

#### `home.categories.description`

**English (en)**

```text
Jump straight into a product category.
```

**Arabic (ar)**

```text
انتقل مباشرة إلى فئة منتجات.
```

#### `home.categories.browseAll`

**English (en)**

```text
All products
```

**Arabic (ar)**

```text
جميع المنتجات
```

#### `home.categories.errorTitle`

**English (en)**

```text
Categories could not be loaded
```

**Arabic (ar)**

```text
تعذر تحميل الفئات
```

#### `home.categories.errorDescription`

**English (en)**

```text
Something went wrong while loading the categories.
```

**Arabic (ar)**

```text
حدث خطأ أثناء تحميل الفئات.
```

#### `home.explore.title`

**English (en)**

```text
Explore the platform
```

**Arabic (ar)**

```text
استكشف المنصة
```

#### `home.explore.description`

**English (en)**

```text
Shortcuts to the main customer areas.
```

**Arabic (ar)**

```text
اختصارات إلى أقسام العملاء الرئيسية.
```

#### `home.explore.open`

**English (en)**

```text
Open
```

**Arabic (ar)**

```text
فتح
```

#### `home.explore.items.products.title`

**English (en)**

```text
Products
```

**Arabic (ar)**

```text
المنتجات
```

#### `home.explore.items.products.description`

**English (en)**

```text
Browse the protected product catalogue.
```

**Arabic (ar)**

```text
تصفح كتالوج المنتجات المحمية.
```

#### `home.explore.items.reviews.title`

**English (en)**

```text
Reviews
```

**Arabic (ar)**

```text
المراجعات
```

#### `home.explore.items.reviews.description`

**English (en)**

```text
Read expert reviews on products and categories.
```

**Arabic (ar)**

```text
اقرأ مراجعات الخبراء عن المنتجات والفئات.
```

#### `home.explore.items.shop.title`

**English (en)**

```text
Loyalty shop
```

**Arabic (ar)**

```text
متجر الولاء
```

#### `home.explore.items.shop.description`

**English (en)**

```text
Redeem your loyalty points for rewards.
```

**Arabic (ar)**

```text
استبدل نقاط الولاء بالمكافآت.
```

#### `home.explore.items.account.title`

**English (en)**

```text
Your account
```

**Arabic (ar)**

```text
حسابك
```

#### `home.explore.items.account.description`

**English (en)**

```text
Track your points, claims, and rewards.
```

**Arabic (ar)**

```text
تابع نقاطك ومطالباتك ومكافآتك.
```

#### `home.hero.eyebrow`

**English (en)**

```text
Authenticity, reviews, and rewards
```

**Arabic (ar)**

```text
الأصالة والمراجعات والمكافآت
```

#### `home.hero.title`

**English (en)**

```text
Trust every product. Reward every customer.
```

**Arabic (ar)**

```text
ثِق بكل منتج. واكافئ كل عميل.
```

#### `home.hero.description`

**English (en)**

```text
Verify authentic products, learn from expert reviews, and turn every genuine purchase into loyalty points and rewards.
```

**Arabic (ar)**

```text
تحقق من أصالة المنتجات واستفد من مراجعات الخبراء وحوّل كل عملية شراء أصلية إلى نقاط ولاء ومكافآت.
```

#### `home.hero.primaryAction`

**English (en)**

```text
Browse products
```

**Arabic (ar)**

```text
تصفح المنتجات
```

#### `home.hero.secondaryAction`

**English (en)**

```text
Read reviews
```

**Arabic (ar)**

```text
اقرأ المراجعات
```

#### `home.highlights.title`

**English (en)**

```text
Built around trust
```

**Arabic (ar)**

```text
مبنية على الثقة
```

#### `home.highlights.description`

**English (en)**

```text
Three simple steps connect product authenticity with the rewards you earn.
```

**Arabic (ar)**

```text
ثلاث خطوات بسيطة تربط أصالة المنتج بالمكافآت التي تكسبها.
```

#### `home.highlights.items.verify.title`

**English (en)**

```text
Scan and verify
```

**Arabic (ar)**

```text
امسح وتحقق
```

#### `home.highlights.items.verify.description`

**English (en)**

```text
Every protected product carries a QR code and a six-character security code to confirm its authenticity.
```

**Arabic (ar)**

```text
يحمل كل منتج محمي رمز QR ورمز أمان مكوناً من ستة أحرف لتأكيد أصالته.
```

#### `home.highlights.items.claim.title`

**English (en)**

```text
Claim and earn
```

**Arabic (ar)**

```text
طالب واكسب
```

#### `home.highlights.items.claim.description`

**English (en)**

```text
Verify and claim your product with your phone to collect loyalty points on authentic purchases.
```

**Arabic (ar)**

```text
تحقق من منتجك وطالب به عبر هاتفك لتجمع نقاط الولاء على عمليات الشراء الأصلية.
```

#### `home.highlights.items.redeem.title`

**English (en)**

```text
Redeem rewards
```

**Arabic (ar)**

```text
استبدل المكافآت
```

#### `home.highlights.items.redeem.description`

**English (en)**

```text
Spend your points in the loyalty shop on coupons, vouchers, gift cards, and more.
```

**Arabic (ar)**

```text
استبدل نقاطك في متجر الولاء بقسائم وهدايا وبطاقات هدايا والمزيد.
```

#### `home.products.title`

**English (en)**

```text
Featured products
```

**Arabic (ar)**

```text
منتجات مختارة
```

#### `home.products.description`

**English (en)**

```text
Explore a selection of protected products from our catalogue.
```

**Arabic (ar)**

```text
استكشف مجموعة من المنتجات المحمية من كتالوجنا.
```

#### `home.products.viewAll`

**English (en)**

```text
View all products
```

**Arabic (ar)**

```text
عرض جميع المنتجات
```

#### `home.reviews.title`

**English (en)**

```text
Latest expert reviews
```

**Arabic (ar)**

```text
أحدث مراجعات الخبراء
```

#### `home.reviews.description`

**English (en)**

```text
In-depth reviews to help you choose with confidence.
```

**Arabic (ar)**

```text
مراجعات معمقة تساعدك على الاختيار بثقة.
```

#### `home.reviews.viewAll`

**English (en)**

```text
View all reviews
```

**Arabic (ar)**

```text
عرض جميع المراجعات
```

### about

Public about page.

26 entries.

#### `about.meta.title`

**English (en)**

```text
About
```

**Arabic (ar)**

```text
حول المنصة
```

#### `about.meta.description`

**English (en)**

```text
Learn how product verification, expert reviews, and loyalty rewards work together.
```

**Arabic (ar)**

```text
تعرّف على كيفية تكامل التحقق من المنتجات ومراجعات الخبراء ومكافآت الولاء.
```

#### `about.hero.eyebrow`

**English (en)**

```text
About the platform
```

**Arabic (ar)**

```text
حول المنصة
```

#### `about.hero.title`

**English (en)**

```text
Authenticity you can check. Rewards you can use.
```

**Arabic (ar)**

```text
أصالة يمكنك التحقق منها. ومكافآت يمكنك استخدامها.
```

#### `about.hero.description`

**English (en)**

```text
Verify & Reward brings product authenticity, expert editorial reviews, and customer loyalty together in one multilingual experience for English and Arabic shoppers.
```

**Arabic (ar)**

```text
تجمع Verify & Reward بين أصالة المنتجات ومراجعات الخبراء التحريرية وولاء العملاء في تجربة واحدة متعددة اللغات للمتسوقين بالعربية والإنجليزية.
```

#### `about.hero.browseProducts`

**English (en)**

```text
Browse products
```

**Arabic (ar)**

```text
تصفح المنتجات
```

#### `about.hero.readReviews`

**English (en)**

```text
Read expert reviews
```

**Arabic (ar)**

```text
اقرأ مراجعات الخبراء
```

#### `about.pillars.title`

**English (en)**

```text
What the platform offers
```

**Arabic (ar)**

```text
ما تقدمه المنصة
```

#### `about.pillars.description`

**English (en)**

```text
Everything you need to shop protected products with confidence.
```

**Arabic (ar)**

```text
كل ما تحتاجه للتسوق من منتجات محمية بثقة.
```

#### `about.pillars.items.verify.title`

**English (en)**

```text
Product verification
```

**Arabic (ar)**

```text
التحقق من المنتجات
```

#### `about.pillars.items.verify.description`

**English (en)**

```text
Each protected product has a unique QR code and security code so you can confirm authenticity before use.
```

**Arabic (ar)**

```text
يحمل كل منتج محمي رمز QR فريداً ورمز أمان يمكنك من خلالهما تأكيد الأصالة قبل الاستخدام.
```

#### `about.pillars.items.reviews.title`

**English (en)**

```text
Expert reviews
```

**Arabic (ar)**

```text
مراجعات الخبراء
```

#### `about.pillars.items.reviews.description`

**English (en)**

```text
Read detailed editorial reviews on products, categories, and related subjects before you choose.
```

**Arabic (ar)**

```text
اقرأ مراجعات تحريرية مفصلة عن المنتجات والفئات والموضوعات ذات الصلة قبل الاختيار.
```

#### `about.pillars.items.rewards.title`

**English (en)**

```text
Loyalty rewards
```

**Arabic (ar)**

```text
مكافآت الولاء
```

#### `about.pillars.items.rewards.description`

**English (en)**

```text
Earn points on authentic purchases and redeem them in the loyalty shop for rewards.
```

**Arabic (ar)**

```text
اكسب النقاط على عمليات الشراء الأصلية واستبدلها في متجر الولاء للحصول على مكافآت.
```

#### `about.how.title`

**English (en)**

```text
How verification works
```

**Arabic (ar)**

```text
كيف يعمل التحقق
```

#### `about.how.description`

**English (en)**

```text
Verification connects the product in your hands to the platform in three straightforward steps.
```

**Arabic (ar)**

```text
يربط التحقق المنتج الذي بين يديك بالمنصة عبر ثلاث خطوات واضحة.
```

#### `about.how.steps.scan.title`

**English (en)**

```text
Scan the QR code
```

**Arabic (ar)**

```text
امسح رمز QR
```

#### `about.how.steps.scan.description`

**English (en)**

```text
Open the QR code printed on the product to start verification.
```

**Arabic (ar)**

```text
افتح رمز QR المطبوع على المنتج لبدء عملية التحقق.
```

#### `about.how.steps.verify.title`

**English (en)**

```text
Enter the security code
```

**Arabic (ar)**

```text
أدخل رمز الأمان
```

#### `about.how.steps.verify.description`

**English (en)**

```text
Enter the six-character security code printed with the product to confirm it is authentic.
```

**Arabic (ar)**

```text
أدخل رمز الأمان المكون من ستة أحرف المطبوع مع المنتج لتأكيد أصالته.
```

#### `about.how.steps.claim.title`

**English (en)**

```text
Claim and collect points
```

**Arabic (ar)**

```text
طالب واجمع النقاط
```

#### `about.how.steps.claim.description`

**English (en)**

```text
Sign in with your phone to claim the product and add loyalty points to your account.
```

**Arabic (ar)**

```text
سجّل الدخول برقم هاتفك للمطالبة بالمنتج وإضافة نقاط الولاء إلى حسابك.
```

#### `about.contact.title`

**English (en)**

```text
Questions or feedback?
```

**Arabic (ar)**

```text
لديك سؤال أو ملاحظة؟
```

#### `about.contact.description`

**English (en)**

```text
Our contact page is coming soon. You can explore the catalogue and expert reviews right now.
```

**Arabic (ar)**

```text
صفحة التواصل قيد الإنشاء وستتوفر قريباً. يمكنك تصفح الكتالوج ومراجعات الخبراء الآن.
```

#### `about.contact.action`

**English (en)**

```text
Go to contact
```

**Arabic (ar)**

```text
الانتقال إلى صفحة التواصل
```

### products

Public and admin product content, forms, filters, and errors.

111 entries.

#### `products.meta.title`

**English (en)**

```text
Products
```

**Arabic (ar)**

```text
المنتجات
```

#### `products.meta.description`

**English (en)**

```text
Browse the product catalogue and open a product to see its details and related reviews.
```

**Arabic (ar)**

```text
تصفح كتالوج المنتجات وافتح أي منتج لعرض تفاصيله والمراجعات ذات الصلة.
```

#### `products.hero.title`

**English (en)**

```text
Our products
```

**Arabic (ar)**

```text
منتجاتنا
```

#### `products.hero.description`

**English (en)**

```text
Every product we protect is listed here. Open a product to see its details and the expert reviews written about its category.
```

**Arabic (ar)**

```text
كل منتج نحميه مدرج هنا. افتح أي منتج لعرض تفاصيله والمراجعات التي كتبها الخبراء عن فئته.
```

#### `products.fallbackBadge`

**English (en)**

```text
{locale} version
```

**Arabic (ar)**

```text
النسخة {locale}
```

#### `products.fallbackNotice`

**English (en)**

```text
This page is not available in this language yet, so it is showing the {locale} version.
```

**Arabic (ar)**

```text
هذه الصفحة غير متاحة بهذه اللغة بعد، لذلك يتم عرض النسخة {locale}.
```

#### `products.card.categoriesLabel`

**English (en)**

```text
Categories
```

**Arabic (ar)**

```text
الفئات
```

#### `products.list.label`

**English (en)**

```text
Product list
```

**Arabic (ar)**

```text
قائمة المنتجات
```

#### `products.list.loading`

**English (en)**

```text
Loading products…
```

**Arabic (ar)**

```text
جارٍ تحميل المنتجات…
```

#### `products.list.errorTitle`

**English (en)**

```text
Products could not be loaded
```

**Arabic (ar)**

```text
تعذر تحميل المنتجات
```

#### `products.list.errorDescription`

**English (en)**

```text
Something went wrong while loading the products.
```

**Arabic (ar)**

```text
حدث خطأ أثناء تحميل المنتجات.
```

#### `products.list.loadErrorTitle`

**English (en)**

```text
More products could not be loaded
```

**Arabic (ar)**

```text
تعذر تحميل المزيد من المنتجات
```

#### `products.list.emptyTitle`

**English (en)**

```text
No products yet
```

**Arabic (ar)**

```text
لا توجد منتجات بعد
```

#### `products.list.emptyDescription`

**English (en)**

```text
Products will appear here as soon as they are available.
```

**Arabic (ar)**

```text
ستظهر المنتجات هنا فور توفرها.
```

#### `products.list.end`

**English (en)**

```text
You have reached the end of the list.
```

**Arabic (ar)**

```text
وصلت إلى نهاية القائمة.
```

#### `products.detail.back`

**English (en)**

```text
All products
```

**Arabic (ar)**

```text
جميع المنتجات
```

#### `products.detail.categoriesLabel`

**English (en)**

```text
Categories
```

**Arabic (ar)**

```text
الفئات
```

#### `products.detail.content.title`

**English (en)**

```text
More about this product
```

**Arabic (ar)**

```text
المزيد عن هذا المنتج
```

#### `products.detail.content.edit`

**English (en)**

```text
Edit detailed content
```

**Arabic (ar)**

```text
تعديل المحتوى التفصيلي
```

#### `products.detail.content.editorLabel`

**English (en)**

```text
Detailed product content
```

**Arabic (ar)**

```text
المحتوى التفصيلي للمنتج
```

#### `products.detail.content.placeholder`

**English (en)**

```text
Write the detailed product content using Markdown…
```

**Arabic (ar)**

```text
اكتب المحتوى التفصيلي للمنتج باستخدام Markdown…
```

#### `products.detail.content.save`

**English (en)**

```text
Save content
```

**Arabic (ar)**

```text
حفظ المحتوى
```

#### `products.detail.content.cancel`

**English (en)**

```text
Cancel
```

**Arabic (ar)**

```text
إلغاء
```

#### `products.detail.content.saved`

**English (en)**

```text
Product content was saved.
```

**Arabic (ar)**

```text
تم حفظ محتوى المنتج.
```

#### `products.detail.content.loadError`

**English (en)**

```text
The detailed content could not be loaded.
```

**Arabic (ar)**

```text
تعذر تحميل المحتوى التفصيلي.
```

#### `products.detail.reviews.title`

**English (en)**

```text
Related reviews
```

**Arabic (ar)**

```text
مراجعات ذات صلة
```

#### `products.detail.reviews.description`

**English (en)**

```text
Expert reviews about this product and others in its category.
```

**Arabic (ar)**

```text
مراجعات الخبراء عن هذا المنتج وغيره من المنتجات في فئته.
```

#### `products.detail.reviews.viewMore`

**English (en)**

```text
View more reviews
```

**Arabic (ar)**

```text
عرض المزيد من المراجعات
```

#### `products.detail.reviews.emptyTitle`

**English (en)**

```text
No reviews yet
```

**Arabic (ar)**

```text
لا توجد مراجعات بعد
```

#### `products.detail.reviews.emptyDescription`

**English (en)**

```text
Expert reviews about this product and its category will appear here once they are published.
```

**Arabic (ar)**

```text
ستظهر هنا مراجعات الخبراء عن هذا المنتج وفئته فور نشرها.
```

#### `products.detail.aside.label`

**English (en)**

```text
Product details and links
```

**Arabic (ar)**

```text
تفاصيل المنتج وروابط ذات صلة
```

#### `products.detail.aside.detailsTitle`

**English (en)**

```text
At a glance
```

**Arabic (ar)**

```text
نظرة سريعة
```

#### `products.detail.aside.brandLabel`

**English (en)**

```text
Brand
```

**Arabic (ar)**

```text
العلامة التجارية
```

#### `products.detail.aside.tipTitle`

**English (en)**

```text
Verify authenticity
```

**Arabic (ar)**

```text
تحقق من الأصالة
```

#### `products.detail.aside.tipDescription`

**English (en)**

```text
Scan the QR code on the product and enter its six-character security code to confirm it is genuine.
```

**Arabic (ar)**

```text
امسح رمز QR على المنتج وأدخل رمز الأمان المكون من ستة أحرف لتأكيد أصالته.
```

#### `products.detail.aside.exploreTitle`

**English (en)**

```text
Keep exploring
```

**Arabic (ar)**

```text
تابع الاستكشاف
```

#### `products.management.eyebrow`

**English (en)**

```text
Content management
```

**Arabic (ar)**

```text
إدارة المحتوى
```

#### `products.management.title`

**English (en)**

```text
Product content
```

**Arabic (ar)**

```text
محتوى المنتجات
```

#### `products.management.description`

**English (en)**

```text
Manage each product's translations, catalogue details, and detailed Markdown content.
```

**Arabic (ar)**

```text
أدر ترجمات كل منتج وبيانات الكتالوج ومحتواه التفصيلي المكتوب بصيغة Markdown.
```

#### `products.management.searchPlaceholder`

**English (en)**

```text
Search by name, SKU, brand, slug, or category…
```

**Arabic (ar)**

```text
ابحث بالاسم أو رمز SKU أو العلامة أو الرابط أو الفئة…
```

#### `products.management.errorTitle`

**English (en)**

```text
Products could not be loaded
```

**Arabic (ar)**

```text
تعذر تحميل المنتجات
```

#### `products.management.emptyTitle`

**English (en)**

```text
No products yet
```

**Arabic (ar)**

```text
لا توجد منتجات بعد
```

#### `products.management.emptyDescription`

**English (en)**

```text
Products will appear here once they are created.
```

**Arabic (ar)**

```text
ستظهر المنتجات هنا بعد إنشائها.
```

#### `products.management.noResultsTitle`

**English (en)**

```text
No matching products
```

**Arabic (ar)**

```text
لا توجد منتجات مطابقة
```

#### `products.management.noResultsDescription`

**English (en)**

```text
Try changing your search or filters.
```

**Arabic (ar)**

```text
جرّب تغيير البحث أو عوامل التصفية.
```

#### `products.management.sku`

**English (en)**

```text
SKU
```

**Arabic (ar)**

```text
رمز SKU
```

#### `products.management.brand`

**English (en)**

```text
Brand
```

**Arabic (ar)**

```text
العلامة التجارية
```

#### `products.management.status`

**English (en)**

```text
Status
```

**Arabic (ar)**

```text
الحالة
```

#### `products.management.active`

**English (en)**

```text
Active
```

**Arabic (ar)**

```text
نشط
```

#### `products.management.archived`

**English (en)**

```text
Archived
```

**Arabic (ar)**

```text
مؤرشف
```

#### `products.management.noTranslations`

**English (en)**

```text
No translations
```

**Arabic (ar)**

```text
لا توجد ترجمات
```

#### `products.management.edit`

**English (en)**

```text
Manage content
```

**Arabic (ar)**

```text
إدارة المحتوى
```

#### `products.management.updated`

**English (en)**

```text
Last updated {date}
```

**Arabic (ar)**

```text
آخر تحديث {date}
```

#### `products.management.name`

**English (en)**

```text
Name
```

**Arabic (ar)**

```text
الاسم
```

#### `products.management.slug`

**English (en)**

```text
Slug
```

**Arabic (ar)**

```text
الرابط
```

#### `products.management.shortDescription`

**English (en)**

```text
Short description
```

**Arabic (ar)**

```text
الوصف المختصر
```

#### `products.management.saved`

**English (en)**

```text
Product translations were saved.
```

**Arabic (ar)**

```text
تم حفظ ترجمات المنتج.
```

#### `products.management.detailedContent`

**English (en)**

```text
Detailed Markdown content
```

**Arabic (ar)**

```text
محتوى Markdown التفصيلي
```

#### `products.management.detailedContentHint`

**English (en)**

```text
Shown on the public product page. Staff with the products_update permission can also edit it directly from that page.
```

**Arabic (ar)**

```text
يظهر في صفحة المنتج العامة. ويمكن للموظفين الحاصلين على صلاحية products_update تعديله مباشرةً من تلك الصفحة.
```

#### `products.management.imageTitle`

**English (en)**

```text
Product image
```

**Arabic (ar)**

```text
صورة المنتج
```

#### `products.management.imageDescription`

**English (en)**

```text
Choose an image from the media library, or upload a new one there.
```

**Arabic (ar)**

```text
اختر صورة من مكتبة الوسائط أو ارفع صورة جديدة فيها.
```

#### `products.actions.create`

**English (en)**

```text
New product
```

**Arabic (ar)**

```text
منتج جديد
```

#### `products.actions.cancel`

**English (en)**

```text
Cancel
```

**Arabic (ar)**

```text
إلغاء
```

#### `products.fields.brandPlaceholder`

**English (en)**

```text
Choose an existing brand or type a new one…
```

**Arabic (ar)**

```text
اختر علامة تجارية موجودة أو اكتب علامة جديدة…
```

#### `products.fields.categories`

**English (en)**

```text
Categories
```

**Arabic (ar)**

```text
الفئات
```

#### `products.fields.categoriesPlaceholder`

**English (en)**

```text
Select categories
```

**Arabic (ar)**

```text
اختر الفئات
```

#### `products.fields.categoriesSearch`

**English (en)**

```text
Search categories…
```

**Arabic (ar)**

```text
ابحث في الفئات…
```

#### `products.fields.translationHint`

**English (en)**

```text
Fill in every field to include this translation, or leave all fields blank to omit it.
```

**Arabic (ar)**

```text
املأ كل الحقول لتضمين هذه الترجمة، أو اترك جميع الحقول فارغة لاستبعادها.
```

#### `products.fields.contentPlaceholder`

**English (en)**

```text
Write the detailed product content using Markdown…
```

**Arabic (ar)**

```text
اكتب المحتوى التفصيلي للمنتج باستخدام Markdown…
```

#### `products.form.invalidBase`

**English (en)**

```text
Enter an SKU and brand.
```

**Arabic (ar)**

```text
أدخل رمز SKU والعلامة التجارية.
```

#### `products.form.invalidTranslation`

**English (en)**

```text
Complete the name, slug, and short description for the {locale} translation, or clear all of its fields.
```

**Arabic (ar)**

```text
أكمل الاسم والرابط والوصف المختصر لترجمة {locale}، أو امسح جميع حقولها.
```

#### `products.form.translationRequired`

**English (en)**

```text
Add at least one translation before saving the product.
```

**Arabic (ar)**

```text
أضف ترجمة واحدة على الأقل قبل حفظ المنتج.
```

#### `products.form.englishRequired`

**English (en)**

```text
An English translation is required.
```

**Arabic (ar)**

```text
الترجمة الإنجليزية مطلوبة.
```

#### `products.create.title`

**English (en)**

```text
New product
```

**Arabic (ar)**

```text
منتج جديد
```

#### `products.create.description`

**English (en)**

```text
Create a product with its SKU, brand, categories, image, and translations.
```

**Arabic (ar)**

```text
أنشئ منتجًا برمز SKU والعلامة التجارية والفئات والصورة والترجمات.
```

#### `products.create.submit`

**English (en)**

```text
Create product
```

**Arabic (ar)**

```text
إنشاء المنتج
```

#### `products.edit.title`

**English (en)**

```text
Edit product
```

**Arabic (ar)**

```text
تعديل المنتج
```

#### `products.edit.description`

**English (en)**

```text
Update the product's details, categories, image, and translations.
```

**Arabic (ar)**

```text
حدّث بيانات المنتج وفئاته وصورته وترجماته.
```

#### `products.edit.submit`

**English (en)**

```text
Save changes
```

**Arabic (ar)**

```text
حفظ التغييرات
```

#### `products.filters.searchLabel`

**English (en)**

```text
Search products
```

**Arabic (ar)**

```text
بحث المنتجات
```

#### `products.filters.brandLabel`

**English (en)**

```text
Brand
```

**Arabic (ar)**

```text
العلامة التجارية
```

#### `products.filters.categoryLabel`

**English (en)**

```text
Category
```

**Arabic (ar)**

```text
الفئة
```

#### `products.filters.statusLabel`

**English (en)**

```text
Status
```

**Arabic (ar)**

```text
الحالة
```

#### `products.filters.localeLabel`

**English (en)**

```text
Translation
```

**Arabic (ar)**

```text
الترجمة
```

#### `products.filters.imageLabel`

**English (en)**

```text
Image
```

**Arabic (ar)**

```text
الصورة
```

#### `products.filters.allBrands`

**English (en)**

```text
All brands
```

**Arabic (ar)**

```text
كل العلامات التجارية
```

#### `products.filters.allCategories`

**English (en)**

```text
All categories
```

**Arabic (ar)**

```text
كل الفئات
```

#### `products.filters.allStatuses`

**English (en)**

```text
All statuses
```

**Arabic (ar)**

```text
كل الحالات
```

#### `products.filters.allLocales`

**English (en)**

```text
All translations
```

**Arabic (ar)**

```text
كل الترجمات
```

#### `products.filters.allImages`

**English (en)**

```text
Any image
```

**Arabic (ar)**

```text
أي صورة
```

#### `products.filters.withImage`

**English (en)**

```text
Has image
```

**Arabic (ar)**

```text
تتضمن صورة
```

#### `products.filters.withoutImage`

**English (en)**

```text
No image
```

**Arabic (ar)**

```text
بدون صورة
```

#### `products.errors.notFound`

**English (en)**

```text
This product does not exist.
```

**Arabic (ar)**

```text
هذا المنتج غير موجود.
```

#### `products.errors.slugTaken`

**English (en)**

```text
This slug is already used by another product in the same language.
```

**Arabic (ar)**

```text
هذا الرابط مستخدم لمنتج آخر باللغة نفسها.
```

#### `products.errors.translationNotFound`

**English (en)**

```text
This product has no translation in the selected language.
```

**Arabic (ar)**

```text
لا توجد ترجمة لهذا المنتج باللغة المحددة.
```

#### `products.errors.translationRequired`

**English (en)**

```text
An English translation is required.
```

**Arabic (ar)**

```text
الترجمة الإنجليزية مطلوبة.
```

#### `products.errors.mediaInvalid`

**English (en)**

```text
One or more selected media images are not available.
```

**Arabic (ar)**

```text
واحدة أو أكثر من صور الوسائط المختارة غير متاحة.
```

#### `products.errors.skuTaken`

**English (en)**

```text
This SKU is already used by another product.
```

**Arabic (ar)**

```text
رمز SKU هذا مستخدم بالفعل لمنتج آخر.
```

#### `products.errors.categoryInvalid`

**English (en)**

```text
One or more selected categories are not available.
```

**Arabic (ar)**

```text
واحدة أو أكثر من الفئات المختارة غير متاحة.
```

#### `products.errors.optionsUnavailable`

**English (en)**

```text
Product options could not be loaded
```

**Arabic (ar)**

```text
تعذر تحميل خيارات المنتج
```

#### `products.sidebar.label`

**English (en)**

```text
Catalogue sidebar
```

**Arabic (ar)**

```text
الشريط الجانبي للكتالوج
```

#### `products.sidebar.categoriesTitle`

**English (en)**

```text
Browse by category
```

**Arabic (ar)**

```text
تصفح حسب الفئة
```

#### `products.sidebar.categoriesDescription`

**English (en)**

```text
Explore products grouped by category.
```

**Arabic (ar)**

```text
استكشف المنتجات مرتبة حسب الفئة.
```

#### `products.sidebar.categoriesError`

**English (en)**

```text
Categories could not be loaded.
```

**Arabic (ar)**

```text
تعذر تحميل الفئات.
```

#### `products.sidebar.categoriesEmpty`

**English (en)**

```text
No categories yet.
```

**Arabic (ar)**

```text
لا توجد فئات بعد.
```

#### `products.sidebar.reviewsTitle`

**English (en)**

```text
Expert reviews
```

**Arabic (ar)**

```text
مراجعات الخبراء
```

#### `products.sidebar.reviewsDescription`

**English (en)**

```text
In-depth editorial reviews on products, categories, and related subjects.
```

**Arabic (ar)**

```text
مراجعات تحريرية معمقة عن المنتجات والفئات والموضوعات ذات الصلة.
```

#### `products.sidebar.reviewsAction`

**English (en)**

```text
Read reviews
```

**Arabic (ar)**

```text
اقرأ المراجعات
```

#### `products.sidebar.shopTitle`

**English (en)**

```text
Loyalty shop
```

**Arabic (ar)**

```text
متجر الولاء
```

#### `products.sidebar.shopDescription`

**English (en)**

```text
Turn your loyalty points into rewards, vouchers, and more.
```

**Arabic (ar)**

```text
حوّل نقاط الولاء إلى مكافآت وقسائم والمزيد.
```

#### `products.sidebar.shopAction`

**English (en)**

```text
Visit shop
```

**Arabic (ar)**

```text
زيارة المتجر
```

### reviews

Public and admin review content, lifecycle, forms, and errors.

124 entries.

#### `reviews.meta.title`

**English (en)**

```text
Reviews
```

**Arabic (ar)**

```text
المراجعات
```

#### `reviews.meta.description`

**English (en)**

```text
Browse expert-written reviews on products, categories, and related subjects.
```

**Arabic (ar)**

```text
تصفح مراجعات الخبراء حول المنتجات والفئات والموضوعات ذات الصلة.
```

#### `reviews.hero.title`

**English (en)**

```text
Expert reviews
```

**Arabic (ar)**

```text
مراجعات الخبراء
```

#### `reviews.hero.description`

**English (en)**

```text
Explore in-depth reviews written by experts about our products, categories, and the subjects that matter to you.
```

**Arabic (ar)**

```text
استكشف مراجعات معمقة يكتبها الخبراء حول منتجاتنا وفئاتها والموضوعات التي تهمك.
```

#### `reviews.fallbackBadge`

**English (en)**

```text
{locale} version
```

**Arabic (ar)**

```text
النسخة {locale}
```

#### `reviews.fallbackNotice`

**English (en)**

```text
This review is not available in this language yet, so it is showing the {locale} version.
```

**Arabic (ar)**

```text
هذه المراجعة غير متاحة بهذه اللغة بعد، لذلك يتم عرض النسخة {locale}.
```

#### `reviews.filters.label`

**English (en)**

```text
Filter reviews
```

**Arabic (ar)**

```text
تصفية المراجعات
```

#### `reviews.filters.searchLabel`

**English (en)**

```text
Search reviews
```

**Arabic (ar)**

```text
البحث في المراجعات
```

#### `reviews.filters.searchPlaceholder`

**English (en)**

```text
Search reviews…
```

**Arabic (ar)**

```text
ابحث في المراجعات…
```

#### `reviews.filters.categoryLabel`

**English (en)**

```text
Filter by category
```

**Arabic (ar)**

```text
التصفية حسب الفئة
```

#### `reviews.filters.allCategories`

**English (en)**

```text
All categories
```

**Arabic (ar)**

```text
كل الفئات
```

#### `reviews.filters.clear`

**English (en)**

```text
Clear filters
```

**Arabic (ar)**

```text
مسح عوامل التصفية
```

#### `reviews.list.label`

**English (en)**

```text
Reviews list
```

**Arabic (ar)**

```text
قائمة المراجعات
```

#### `reviews.list.loading`

**English (en)**

```text
Loading reviews…
```

**Arabic (ar)**

```text
جارٍ تحميل المراجعات…
```

#### `reviews.list.errorTitle`

**English (en)**

```text
Reviews could not be loaded
```

**Arabic (ar)**

```text
تعذر تحميل المراجعات
```

#### `reviews.list.emptyTitle`

**English (en)**

```text
No reviews yet
```

**Arabic (ar)**

```text
لا توجد مراجعات بعد
```

#### `reviews.list.emptyDescription`

**English (en)**

```text
Expert reviews will appear here once they are published.
```

**Arabic (ar)**

```text
ستظهر مراجعات الخبراء هنا بمجرد نشرها.
```

#### `reviews.list.noResultsTitle`

**English (en)**

```text
No matching reviews
```

**Arabic (ar)**

```text
لا توجد مراجعات مطابقة
```

#### `reviews.list.noResultsDescription`

**English (en)**

```text
Try a different search term or category.
```

**Arabic (ar)**

```text
جرّب كلمة بحث أو فئة مختلفة.
```

#### `reviews.list.count`

**English (en)**

```text
Reviews: {count}
```

**Arabic (ar)**

```text
المراجعات: {count}
```

#### `reviews.card.published`

**English (en)**

```text
Published {date}
```

**Arabic (ar)**

```text
نُشرت في {date}
```

#### `reviews.card.categoriesLabel`

**English (en)**

```text
Categories
```

**Arabic (ar)**

```text
الفئات
```

#### `reviews.card.read`

**English (en)**

```text
Read review
```

**Arabic (ar)**

```text
اقرأ المراجعة
```

#### `reviews.detail.back`

**English (en)**

```text
All reviews
```

**Arabic (ar)**

```text
كل المراجعات
```

#### `reviews.detail.categoriesLabel`

**English (en)**

```text
Categories
```

**Arabic (ar)**

```text
الفئات
```

#### `reviews.detail.published`

**English (en)**

```text
Published {date}
```

**Arabic (ar)**

```text
نُشرت في {date}
```

#### `reviews.detail.edit`

**English (en)**

```text
Edit review
```

**Arabic (ar)**

```text
تعديل المراجعة
```

#### `reviews.detail.relatedProducts.title`

**English (en)**

```text
Related products
```

**Arabic (ar)**

```text
منتجات ذات صلة
```

#### `reviews.detail.relatedProducts.description`

**English (en)**

```text
Products connected to this review.
```

**Arabic (ar)**

```text
منتجات مرتبطة بهذه المراجعة.
```

#### `reviews.detail.relatedProducts.browse`

**English (en)**

```text
View product
```

**Arabic (ar)**

```text
عرض المنتج
```

#### `reviews.detail.aside.label`

**English (en)**

```text
Review details and links
```

**Arabic (ar)**

```text
تفاصيل المراجعة وروابط ذات صلة
```

#### `reviews.detail.aside.detailsTitle`

**English (en)**

```text
Review details
```

**Arabic (ar)**

```text
تفاصيل المراجعة
```

#### `reviews.detail.aside.publishedLabel`

**English (en)**

```text
Published
```

**Arabic (ar)**

```text
تاريخ النشر
```

#### `reviews.detail.aside.exploreTitle`

**English (en)**

```text
Explore more
```

**Arabic (ar)**

```text
استكشف المزيد
```

#### `reviews.status.draft`

**English (en)**

```text
Draft
```

**Arabic (ar)**

```text
مسودة
```

#### `reviews.status.published`

**English (en)**

```text
Published
```

**Arabic (ar)**

```text
منشورة
```

#### `reviews.status.archived`

**English (en)**

```text
Archived
```

**Arabic (ar)**

```text
مؤرشفة
```

#### `reviews.statusDescription.draft`

**English (en)**

```text
Draft reviews are only visible to staff.
```

**Arabic (ar)**

```text
المراجعات المسودة مرئية للموظفين فقط.
```

#### `reviews.statusDescription.published`

**English (en)**

```text
Published reviews are visible on the public website.
```

**Arabic (ar)**

```text
المراجعات المنشورة مرئية على الموقع العام.
```

#### `reviews.statusDescription.archived`

**English (en)**

```text
Archived reviews are hidden from the public website.
```

**Arabic (ar)**

```text
المراجعات المؤرشفة مخفية عن الموقع العام.
```

#### `reviews.actions.create`

**English (en)**

```text
New review
```

**Arabic (ar)**

```text
مراجعة جديدة
```

#### `reviews.actions.view`

**English (en)**

```text
View review
```

**Arabic (ar)**

```text
عرض المراجعة
```

#### `reviews.actions.edit`

**English (en)**

```text
Edit review
```

**Arabic (ar)**

```text
تعديل المراجعة
```

#### `reviews.actions.delete`

**English (en)**

```text
Delete review
```

**Arabic (ar)**

```text
حذف المراجعة
```

#### `reviews.actions.publish`

**English (en)**

```text
Publish review
```

**Arabic (ar)**

```text
نشر المراجعة
```

#### `reviews.actions.archive`

**English (en)**

```text
Archive review
```

**Arabic (ar)**

```text
أرشفة المراجعة
```

#### `reviews.actions.cancel`

**English (en)**

```text
Cancel
```

**Arabic (ar)**

```text
إلغاء
```

#### `reviews.actions.back`

**English (en)**

```text
All reviews
```

**Arabic (ar)**

```text
كل المراجعات
```

#### `reviews.actions.viewPublic`

**English (en)**

```text
View public page
```

**Arabic (ar)**

```text
عرض الصفحة العامة
```

#### `reviews.fields.coverImageUrl`

**English (en)**

```text
Cover image
```

**Arabic (ar)**

```text
صورة الغلاف
```

#### `reviews.fields.coverImageUrlPlaceholder`

**English (en)**

```text
https://example.com/cover.jpg
```

**Arabic (ar)**

```text
https://example.com/cover.jpg
```

#### `reviews.fields.categories`

**English (en)**

```text
Categories
```

**Arabic (ar)**

```text
الفئات
```

#### `reviews.fields.categoriesPlaceholder`

**English (en)**

```text
Select categories
```

**Arabic (ar)**

```text
اختر الفئات
```

#### `reviews.fields.categoriesSearch`

**English (en)**

```text
Search categories…
```

**Arabic (ar)**

```text
ابحث في الفئات…
```

#### `reviews.fields.products`

**English (en)**

```text
Related products
```

**Arabic (ar)**

```text
المنتجات ذات الصلة
```

#### `reviews.fields.productsPlaceholder`

**English (en)**

```text
Select products
```

**Arabic (ar)**

```text
اختر المنتجات
```

#### `reviews.fields.productsSearch`

**English (en)**

```text
Search products…
```

**Arabic (ar)**

```text
ابحث في المنتجات…
```

#### `reviews.fields.translationHint`

**English (en)**

```text
Fill in every field to include this translation, or leave all fields blank to omit it.
```

**Arabic (ar)**

```text
املأ كل الحقول لتضمين هذه الترجمة، أو اترك جميع الحقول فارغة لاستبعادها.
```

#### `reviews.fields.title`

**English (en)**

```text
Title
```

**Arabic (ar)**

```text
العنوان
```

#### `reviews.fields.slug`

**English (en)**

```text
Slug
```

**Arabic (ar)**

```text
المعرّف
```

#### `reviews.fields.description`

**English (en)**

```text
Short description
```

**Arabic (ar)**

```text
الوصف المختصر
```

#### `reviews.fields.content`

**English (en)**

```text
Editorial content
```

**Arabic (ar)**

```text
المحتوى التحريري
```

#### `reviews.fields.contentPlaceholder`

**English (en)**

```text
Write the review content using Markdown…
```

**Arabic (ar)**

```text
اكتب محتوى المراجعة باستخدام Markdown…
```

#### `reviews.create.title`

**English (en)**

```text
New review
```

**Arabic (ar)**

```text
مراجعة جديدة
```

#### `reviews.create.description`

**English (en)**

```text
Write the review in one or more languages, choose its categories and related products, then save it as a draft. You can publish it from the review page.
```

**Arabic (ar)**

```text
اكتب المراجعة بلغة واحدة أو أكثر، واختر فئاتها ومنتجاتها ذات الصلة، ثم احفظها كمسودة. يمكنك نشرها من صفحة المراجعة.
```

#### `reviews.create.submit`

**English (en)**

```text
Create review
```

**Arabic (ar)**

```text
إنشاء المراجعة
```

#### `reviews.edit.title`

**English (en)**

```text
Edit review
```

**Arabic (ar)**

```text
تعديل المراجعة
```

#### `reviews.edit.description`

**English (en)**

```text
Update the review's metadata, translations, categories, and related products.
```

**Arabic (ar)**

```text
حدّث بيانات المراجعة وترجماتها وفئاتها ومنتجاتها ذات الصلة.
```

#### `reviews.edit.submit`

**English (en)**

```text
Save changes
```

**Arabic (ar)**

```text
حفظ التغييرات
```

#### `reviews.delete.title`

**English (en)**

```text
Delete review
```

**Arabic (ar)**

```text
حذف المراجعة
```

#### `reviews.delete.description`

**English (en)**

```text
Delete "{title}"? This cannot be undone.
```

**Arabic (ar)**

```text
حذف "{title}"؟ لا يمكن التراجع عن هذا الإجراء.
```

#### `reviews.delete.submit`

**English (en)**

```text
Delete review
```

**Arabic (ar)**

```text
حذف المراجعة
```

#### `reviews.management.eyebrow`

**English (en)**

```text
Content
```

**Arabic (ar)**

```text
المحتوى
```

#### `reviews.management.title`

**English (en)**

```text
Reviews
```

**Arabic (ar)**

```text
المراجعات
```

#### `reviews.management.description`

**English (en)**

```text
Write, publish, and manage editorial reviews across languages.
```

**Arabic (ar)**

```text
اكتب المراجعات التحريرية وانشرها وأدرها بجميع اللغات.
```

#### `reviews.management.untitledReview`

**English (en)**

```text
Untitled review
```

**Arabic (ar)**

```text
مراجعة بدون عنوان
```

#### `reviews.management.searchPlaceholder`

**English (en)**

```text
Search by title, slug, category, or product…
```

**Arabic (ar)**

```text
ابحث بالعنوان أو المعرّف أو الفئة أو المنتج…
```

#### `reviews.management.statusFilterLabel`

**English (en)**

```text
Status
```

**Arabic (ar)**

```text
الحالة
```

#### `reviews.management.categoryFilterLabel`

**English (en)**

```text
Category
```

**Arabic (ar)**

```text
الفئة
```

#### `reviews.management.allStatuses`

**English (en)**

```text
All statuses
```

**Arabic (ar)**

```text
كل الحالات
```

#### `reviews.management.allCategories`

**English (en)**

```text
All categories
```

**Arabic (ar)**

```text
كل الفئات
```

#### `reviews.management.errorTitle`

**English (en)**

```text
Reviews could not be loaded
```

**Arabic (ar)**

```text
تعذر تحميل المراجعات
```

#### `reviews.management.emptyTitle`

**English (en)**

```text
No reviews yet
```

**Arabic (ar)**

```text
لا توجد مراجعات بعد
```

#### `reviews.management.emptyDescription`

**English (en)**

```text
Create the first review to start publishing editorial content.
```

**Arabic (ar)**

```text
أنشئ أول مراجعة لبدء نشر المحتوى التحريري.
```

#### `reviews.management.noResultsTitle`

**English (en)**

```text
No matching reviews
```

**Arabic (ar)**

```text
لا توجد مراجعات مطابقة
```

#### `reviews.management.noResultsDescription`

**English (en)**

```text
Try changing your search or filters.
```

**Arabic (ar)**

```text
جرّب تغيير البحث أو عوامل التصفية.
```

#### `reviews.management.updated`

**English (en)**

```text
Last updated {date}
```

**Arabic (ar)**

```text
آخر تحديث {date}
```

#### `reviews.management.noTranslations`

**English (en)**

```text
No translations
```

**Arabic (ar)**

```text
لا توجد ترجمات
```

#### `reviews.management.productsCount`

**English (en)**

```text
Related products: {count}
```

**Arabic (ar)**

```text
المنتجات ذات الصلة: {count}
```

#### `reviews.management.detail.publishingTitle`

**English (en)**

```text
Publishing
```

**Arabic (ar)**

```text
النشر
```

#### `reviews.management.detail.created`

**English (en)**

```text
Created
```

**Arabic (ar)**

```text
تاريخ الإنشاء
```

#### `reviews.management.detail.updated`

**English (en)**

```text
Last updated
```

**Arabic (ar)**

```text
آخر تحديث
```

#### `reviews.management.detail.published`

**English (en)**

```text
Published
```

**Arabic (ar)**

```text
تاريخ النشر
```

#### `reviews.management.detail.notPublished`

**English (en)**

```text
Not published yet
```

**Arabic (ar)**

```text
لم تُنشر بعد
```

#### `reviews.management.detail.coverImage`

**English (en)**

```text
Cover image
```

**Arabic (ar)**

```text
صورة الغلاف
```

#### `reviews.management.detail.taxonomyTitle`

**English (en)**

```text
Categories and products
```

**Arabic (ar)**

```text
الفئات والمنتجات
```

#### `reviews.management.detail.categoriesTitle`

**English (en)**

```text
Categories
```

**Arabic (ar)**

```text
الفئات
```

#### `reviews.management.detail.noCategories`

**English (en)**

```text
No categories linked.
```

**Arabic (ar)**

```text
لا توجد فئات مرتبطة.
```

#### `reviews.management.detail.productsTitle`

**English (en)**

```text
Related products
```

**Arabic (ar)**

```text
المنتجات ذات الصلة
```

#### `reviews.management.detail.noProducts`

**English (en)**

```text
No related products linked.
```

**Arabic (ar)**

```text
لا توجد منتجات ذات صلة.
```

#### `reviews.management.detail.translationsTitle`

**English (en)**

```text
Translations
```

**Arabic (ar)**

```text
الترجمات
```

#### `reviews.management.detail.contentLength`

**English (en)**

```text
Content length: {count} characters
```

**Arabic (ar)**

```text
طول المحتوى: {count} حرفًا
```

#### `reviews.management.detail.noTranslation`

**English (en)**

```text
No {locale} translation.
```

**Arabic (ar)**

```text
لا توجد ترجمة {locale}.
```

#### `reviews.messages.saved`

**English (en)**

```text
Review saved.
```

**Arabic (ar)**

```text
تم حفظ المراجعة.
```

#### `reviews.messages.published`

**English (en)**

```text
Review published.
```

**Arabic (ar)**

```text
تم نشر المراجعة.
```

#### `reviews.messages.archived`

**English (en)**

```text
Review archived.
```

**Arabic (ar)**

```text
تمت أرشفة المراجعة.
```

#### `reviews.messages.deleted`

**English (en)**

```text
Review deleted.
```

**Arabic (ar)**

```text
تم حذف المراجعة.
```

#### `reviews.form.invalidTranslation`

**English (en)**

```text
Complete the title, slug, description, and content for the {locale} translation, or clear all of its fields.
```

**Arabic (ar)**

```text
أكمل العنوان والمعرّف والوصف والمحتوى لترجمة {locale}، أو امسح جميع حقولها.
```

#### `reviews.form.translationRequired`

**English (en)**

```text
Add at least one translation before saving the review.
```

**Arabic (ar)**

```text
أضف ترجمة واحدة على الأقل قبل حفظ المراجعة.
```

#### `reviews.form.invalidCoverImage`

**English (en)**

```text
Enter a valid http(s) image URL for the cover image.
```

**Arabic (ar)**

```text
أدخل رابط صورة صالحًا يبدأ بـ http(s) لصورة الغلاف.
```

#### `reviews.errors.notFound`

**English (en)**

```text
This review does not exist.
```

**Arabic (ar)**

```text
هذه المراجعة غير موجودة.
```

#### `reviews.errors.slugTaken`

**English (en)**

```text
This slug is already used by another review in the same language.
```

**Arabic (ar)**

```text
هذا المعرّف مستخدم بالفعل لمراجعة أخرى باللغة نفسها.
```

#### `reviews.errors.categoryInvalid`

**English (en)**

```text
One or more selected categories are not available.
```

**Arabic (ar)**

```text
واحدة أو أكثر من الفئات المختارة غير متاحة.
```

#### `reviews.errors.productInvalid`

**English (en)**

```text
One or more selected products are not available.
```

**Arabic (ar)**

```text
واحد أو أكثر من المنتجات المختارة غير متاحة.
```

#### `reviews.errors.translationRequired`

**English (en)**

```text
Publish requires an English translation with complete content.
```

**Arabic (ar)**

```text
يتطلب النشر ترجمة إنجليزية بمحتوى مكتمل.
```

#### `reviews.errors.optionsUnavailable`

**English (en)**

```text
Review options could not be loaded
```

**Arabic (ar)**

```text
تعذر تحميل خيارات المراجعة
```

#### `reviews.errors.mediaInvalid`

**English (en)**

```text
The selected cover image is not available.
```

**Arabic (ar)**

```text
صورة الغلاف المختارة غير متاحة.
```

#### `reviews.sidebar.label`

**English (en)**

```text
Reviews sidebar
```

**Arabic (ar)**

```text
الشريط الجانبي للمراجعات
```

#### `reviews.sidebar.categoriesTitle`

**English (en)**

```text
Filter by category
```

**Arabic (ar)**

```text
التصفية حسب الفئة
```

#### `reviews.sidebar.categoriesDescription`

**English (en)**

```text
Choose a category to narrow down the reviews.
```

**Arabic (ar)**

```text
اختر فئة لتضييق نطاق المراجعات.
```

#### `reviews.sidebar.categoriesError`

**English (en)**

```text
Categories could not be loaded.
```

**Arabic (ar)**

```text
تعذر تحميل الفئات.
```

#### `reviews.sidebar.categoriesEmpty`

**English (en)**

```text
No categories yet.
```

**Arabic (ar)**

```text
لا توجد فئات بعد.
```

#### `reviews.sidebar.exploreTitle`

**English (en)**

```text
Explore the platform
```

**Arabic (ar)**

```text
استكشف المنصة
```

#### `reviews.sidebar.exploreDescription`

**English (en)**

```text
Browse the catalogue or discover rewards in the loyalty shop.
```

**Arabic (ar)**

```text
تصفح الكتالوج أو اكتشف المكافآت في متجر الولاء.
```

### categories

Public and admin category content, forms, and lifecycle.

88 entries.

#### `categories.meta.title`

**English (en)**

```text
Categories
```

**Arabic (ar)**

```text
الفئات
```

#### `categories.meta.description`

**English (en)**

```text
Browse products and expert reviews by category.
```

**Arabic (ar)**

```text
تصفح المنتجات ومراجعات الخبراء حسب الفئة.
```

#### `categories.detail.back`

**English (en)**

```text
All products
```

**Arabic (ar)**

```text
جميع المنتجات
```

#### `categories.detail.fallbackBadge`

**English (en)**

```text
{locale} version
```

**Arabic (ar)**

```text
نسخة {locale}
```

#### `categories.detail.fallbackNotice`

**English (en)**

```text
This category is not available in this language yet, so it is showing the {locale} version.
```

**Arabic (ar)**

```text
هذه الفئة غير متاحة بهذه اللغة بعد، لذا تُعرض نسخة {locale}.
```

#### `categories.detail.productsTitle`

**English (en)**

```text
Products in this category
```

**Arabic (ar)**

```text
منتجات هذه الفئة
```

#### `categories.detail.productsDescription`

**English (en)**

```text
Browse the products assigned to this category.
```

**Arabic (ar)**

```text
تصفح المنتجات المرتبطة بهذه الفئة.
```

#### `categories.detail.emptyProductsTitle`

**English (en)**

```text
No products yet
```

**Arabic (ar)**

```text
لا توجد منتجات بعد
```

#### `categories.detail.emptyProductsDescription`

**English (en)**

```text
Products will appear here once they are assigned to this category.
```

**Arabic (ar)**

```text
ستظهر المنتجات هنا بعد ربطها بهذه الفئة.
```

#### `categories.detail.reviewsTitle`

**English (en)**

```text
Reviews in this category
```

**Arabic (ar)**

```text
مراجعات هذه الفئة
```

#### `categories.detail.reviewsDescription`

**English (en)**

```text
Expert reviews connected to this category.
```

**Arabic (ar)**

```text
مراجعات الخبراء المرتبطة بهذه الفئة.
```

#### `categories.detail.emptyReviewsTitle`

**English (en)**

```text
No reviews yet
```

**Arabic (ar)**

```text
لا توجد مراجعات بعد
```

#### `categories.detail.emptyReviewsDescription`

**English (en)**

```text
Expert reviews for this category will appear here once they are published.
```

**Arabic (ar)**

```text
ستظهر هنا مراجعات الخبراء لهذه الفئة فور نشرها.
```

#### `categories.management.eyebrow`

**English (en)**

```text
Catalog management
```

**Arabic (ar)**

```text
إدارة الكتالوج
```

#### `categories.management.title`

**English (en)**

```text
Categories
```

**Arabic (ar)**

```text
الفئات
```

#### `categories.management.description`

**English (en)**

```text
Manage category translations, archive categories, and review linked products and reviews.
```

**Arabic (ar)**

```text
أدر ترجمات الفئات وأرشف الفئات واستعرض المنتجات والمراجعات المرتبطة بها.
```

#### `categories.management.searchPlaceholder`

**English (en)**

```text
Search by name or slug…
```

**Arabic (ar)**

```text
ابحث بالاسم أو الرابط…
```

#### `categories.management.statusFilterLabel`

**English (en)**

```text
Status
```

**Arabic (ar)**

```text
الحالة
```

#### `categories.management.allStatuses`

**English (en)**

```text
All statuses
```

**Arabic (ar)**

```text
جميع الحالات
```

#### `categories.management.active`

**English (en)**

```text
Active
```

**Arabic (ar)**

```text
نشطة
```

#### `categories.management.archived`

**English (en)**

```text
Archived
```

**Arabic (ar)**

```text
مؤرشفة
```

#### `categories.management.errorTitle`

**English (en)**

```text
Categories could not be loaded
```

**Arabic (ar)**

```text
تعذر تحميل الفئات
```

#### `categories.management.emptyTitle`

**English (en)**

```text
No categories yet
```

**Arabic (ar)**

```text
لا توجد فئات بعد
```

#### `categories.management.emptyDescription`

**English (en)**

```text
Create the first category to organize products and reviews.
```

**Arabic (ar)**

```text
أنشئ الفئة الأولى لتنظيم المنتجات والمراجعات.
```

#### `categories.management.noResultsTitle`

**English (en)**

```text
No matching categories
```

**Arabic (ar)**

```text
لا توجد فئات مطابقة
```

#### `categories.management.noResultsDescription`

**English (en)**

```text
Try a different search term or status.
```

**Arabic (ar)**

```text
جرّب كلمة بحث أو حالة مختلفة.
```

#### `categories.management.updated`

**English (en)**

```text
Last updated {date}
```

**Arabic (ar)**

```text
آخر تحديث {date}
```

#### `categories.management.noTranslations`

**English (en)**

```text
No translations
```

**Arabic (ar)**

```text
لا توجد ترجمات
```

#### `categories.management.productCount`

**English (en)**

```text
Products: {count}
```

**Arabic (ar)**

```text
المنتجات: {count}
```

#### `categories.management.reviewCount`

**English (en)**

```text
Reviews: {count}
```

**Arabic (ar)**

```text
المراجعات: {count}
```

#### `categories.management.translations`

**English (en)**

```text
Translations
```

**Arabic (ar)**

```text
الترجمات
```

#### `categories.management.detail.created`

**English (en)**

```text
Created
```

**Arabic (ar)**

```text
أُنشئت
```

#### `categories.management.detail.updated`

**English (en)**

```text
Last updated
```

**Arabic (ar)**

```text
آخر تحديث
```

#### `categories.management.detail.statusTitle`

**English (en)**

```text
Status
```

**Arabic (ar)**

```text
الحالة
```

#### `categories.management.detail.productsTitle`

**English (en)**

```text
Products
```

**Arabic (ar)**

```text
المنتجات
```

#### `categories.management.detail.productsDescription`

**English (en)**

```text
Products assigned to this category.
```

**Arabic (ar)**

```text
المنتجات المرتبطة بهذه الفئة.
```

#### `categories.management.detail.noProducts`

**English (en)**

```text
No products linked.
```

**Arabic (ar)**

```text
لا توجد منتجات مرتبطة.
```

#### `categories.management.detail.reviewsTitle`

**English (en)**

```text
Reviews
```

**Arabic (ar)**

```text
المراجعات
```

#### `categories.management.detail.reviewsDescription`

**English (en)**

```text
Reviews assigned to this category.
```

**Arabic (ar)**

```text
المراجعات المرتبطة بهذه الفئة.
```

#### `categories.management.detail.noReviews`

**English (en)**

```text
No reviews linked.
```

**Arabic (ar)**

```text
لا توجد مراجعات مرتبطة.
```

#### `categories.management.detail.translationsTitle`

**English (en)**

```text
Translations
```

**Arabic (ar)**

```text
الترجمات
```

#### `categories.management.detail.noTranslation`

**English (en)**

```text
No {locale} translation.
```

**Arabic (ar)**

```text
لا توجد ترجمة {locale}.
```

#### `categories.actions.create`

**English (en)**

```text
New category
```

**Arabic (ar)**

```text
فئة جديدة
```

#### `categories.actions.view`

**English (en)**

```text
View category
```

**Arabic (ar)**

```text
عرض الفئة
```

#### `categories.actions.edit`

**English (en)**

```text
Edit category
```

**Arabic (ar)**

```text
تعديل الفئة
```

#### `categories.actions.archive`

**English (en)**

```text
Archive category
```

**Arabic (ar)**

```text
أرشفة الفئة
```

#### `categories.actions.delete`

**English (en)**

```text
Delete category
```

**Arabic (ar)**

```text
حذف الفئة
```

#### `categories.actions.cancel`

**English (en)**

```text
Cancel
```

**Arabic (ar)**

```text
إلغاء
```

#### `categories.actions.back`

**English (en)**

```text
All categories
```

**Arabic (ar)**

```text
جميع الفئات
```

#### `categories.actions.viewPublic`

**English (en)**

```text
View public page
```

**Arabic (ar)**

```text
عرض الصفحة العامة
```

#### `categories.actions.save`

**English (en)**

```text
Save category
```

**Arabic (ar)**

```text
حفظ الفئة
```

#### `categories.fields.name`

**English (en)**

```text
Name
```

**Arabic (ar)**

```text
الاسم
```

#### `categories.fields.slug`

**English (en)**

```text
Slug
```

**Arabic (ar)**

```text
الرابط
```

#### `categories.fields.description`

**English (en)**

```text
Description
```

**Arabic (ar)**

```text
الوصف
```

#### `categories.fields.products`

**English (en)**

```text
Products
```

**Arabic (ar)**

```text
المنتجات
```

#### `categories.fields.productsPlaceholder`

**English (en)**

```text
Link products to this category
```

**Arabic (ar)**

```text
اربط منتجات بهذه الفئة
```

#### `categories.fields.productsSearch`

**English (en)**

```text
Search products…
```

**Arabic (ar)**

```text
ابحث في المنتجات…
```

#### `categories.fields.reviews`

**English (en)**

```text
Reviews
```

**Arabic (ar)**

```text
المراجعات
```

#### `categories.fields.reviewsPlaceholder`

**English (en)**

```text
Link reviews to this category
```

**Arabic (ar)**

```text
اربط مراجعات بهذه الفئة
```

#### `categories.fields.reviewsSearch`

**English (en)**

```text
Search reviews…
```

**Arabic (ar)**

```text
ابحث في المراجعات…
```

#### `categories.fields.associationsTitle`

**English (en)**

```text
Linked content
```

**Arabic (ar)**

```text
المحتوى المرتبط
```

#### `categories.fields.associationsHint`

**English (en)**

```text
Selected products and reviews are linked to this category. Public pages only show active products and published reviews.
```

**Arabic (ar)**

```text
تُربط المنتجات والمراجعات المختارة بهذه الفئة. تعرض الصفحات العامة المنتجات النشطة والمراجعات المنشورة فقط.
```

#### `categories.fields.translationHint`

**English (en)**

```text
Fill in the name and slug to include this translation; description is optional. Leave all fields blank to omit the translation. An English translation is required for public visibility.
```

**Arabic (ar)**

```text
أدخل الاسم والرابط لتضمين هذه الترجمة؛ الوصف اختياري. اترك جميع الحقول فارغة لاستبعاد الترجمة. الترجمة الإنجليزية مطلوبة للظهور العام.
```

#### `categories.create.title`

**English (en)**

```text
New category
```

**Arabic (ar)**

```text
فئة جديدة
```

#### `categories.create.description`

**English (en)**

```text
Add a category with English and optional Arabic translations.
```

**Arabic (ar)**

```text
أضف فئة بترجمة إنجليزية وترجمة عربية اختيارية.
```

#### `categories.create.submit`

**English (en)**

```text
Create category
```

**Arabic (ar)**

```text
إنشاء الفئة
```

#### `categories.edit.title`

**English (en)**

```text
Edit category
```

**Arabic (ar)**

```text
تعديل الفئة
```

#### `categories.edit.description`

**English (en)**

```text
Update this category's translations.
```

**Arabic (ar)**

```text
حدّث ترجمات هذه الفئة.
```

#### `categories.edit.submit`

**English (en)**

```text
Save changes
```

**Arabic (ar)**

```text
حفظ التغييرات
```

#### `categories.archive.title`

**English (en)**

```text
Archive category
```

**Arabic (ar)**

```text
أرشفة الفئة
```

#### `categories.archive.description`

**English (en)**

```text
Archive "{name}"? Archived categories are hidden from public pages and cannot be selected for new products or reviews. Existing links are preserved.
```

**Arabic (ar)**

```text
أرشفة "{name}"؟ ستُخفى الفئات المؤرشفة من الصفحات العامة ولن يمكن اختيارها للمنتجات أو المراجعات الجديدة. ستبقى الروابط الحالية محفوظة.
```

#### `categories.archive.submit`

**English (en)**

```text
Archive category
```

**Arabic (ar)**

```text
أرشفة الفئة
```

#### `categories.delete.title`

**English (en)**

```text
Delete category
```

**Arabic (ar)**

```text
حذف الفئة
```

#### `categories.delete.description`

**English (en)**

```text
Delete "{name}"? This cannot be undone.
```

**Arabic (ar)**

```text
حذف "{name}"؟ لا يمكن التراجع عن هذا الإجراء.
```

#### `categories.delete.submit`

**English (en)**

```text
Delete category
```

**Arabic (ar)**

```text
حذف الفئة
```

#### `categories.messages.saved`

**English (en)**

```text
Category saved.
```

**Arabic (ar)**

```text
تم حفظ الفئة.
```

#### `categories.messages.archived`

**English (en)**

```text
Category archived.
```

**Arabic (ar)**

```text
تمت أرشفة الفئة.
```

#### `categories.messages.deleted`

**English (en)**

```text
Category deleted.
```

**Arabic (ar)**

```text
تم حذف الفئة.
```

#### `categories.form.invalidTranslation`

**English (en)**

```text
Enter the name and slug for the {locale} translation, or clear all of its fields.
```

**Arabic (ar)**

```text
أدخل الاسم والرابط لترجمة {locale}، أو امسح جميع حقولها.
```

#### `categories.form.translationRequired`

**English (en)**

```text
Add at least one translation, including English.
```

**Arabic (ar)**

```text
أضف ترجمة واحدة على الأقل، بما في ذلك الإنجليزية.
```

#### `categories.form.englishRequired`

**English (en)**

```text
An English translation is required for public visibility.
```

**Arabic (ar)**

```text
الترجمة الإنجليزية مطلوبة للظهور العام.
```

#### `categories.errors.notFound`

**English (en)**

```text
This category does not exist.
```

**Arabic (ar)**

```text
هذه الفئة غير موجودة.
```

#### `categories.errors.slugTaken`

**English (en)**

```text
This slug is already used by another category in the same language.
```

**Arabic (ar)**

```text
هذا الرابط مستخدم لفئة أخرى باللغة نفسها.
```

#### `categories.errors.translationRequired`

**English (en)**

```text
An English translation is required for this category.
```

**Arabic (ar)**

```text
الترجمة الإنجليزية مطلوبة لهذه الفئة.
```

#### `categories.errors.productInvalid`

**English (en)**

```text
One or more selected products are not available.
```

**Arabic (ar)**

```text
واحد أو أكثر من المنتجات المختارة غير متاح.
```

#### `categories.errors.reviewInvalid`

**English (en)**

```text
One or more selected reviews are not available.
```

**Arabic (ar)**

```text
واحدة أو أكثر من المراجعات المختارة غير متاحة.
```

#### `categories.errors.inUse`

**English (en)**

```text
This category is still linked to products or reviews. Remove those links before deleting it.
```

**Arabic (ar)**

```text
لا تزال هذه الفئة مرتبطة بمنتجات أو مراجعات. أزل تلك الروابط قبل حذفها.
```

#### `categories.errors.optionsUnavailable`

**English (en)**

```text
Category options could not be loaded
```

**Arabic (ar)**

```text
تعذر تحميل خيارات الفئة
```

### verify

Public product verification and claim flow.

48 entries.

#### `verify.meta.title`

**English (en)**

```text
Verify a product
```

**Arabic (ar)**

```text
التحقق من المنتج
```

#### `verify.meta.description`

**English (en)**

```text
Verify a product's security code, view its scan history, and claim it for the loyalty program when eligible.
```

**Arabic (ar)**

```text
تحقق من رمز أمان المنتج، واطّلع على سجل فحوصاته، وطالب به ضمن برنامج الولاء عند التأهل.
```

#### `verify.eyebrow`

**English (en)**

```text
Product verification
```

**Arabic (ar)**

```text
التحقق من المنتج
```

#### `verify.backProducts`

**English (en)**

```text
Browse all products
```

**Arabic (ar)**

```text
تصفح جميع المنتجات
```

#### `verify.fallbackNotice`

**English (en)**

```text
This product is not available in this language yet, so its {locale} details are shown.
```

**Arabic (ar)**

```text
هذا المنتج غير متاح بهذه اللغة بعد، لذلك يتم عرض تفاصيله بالنسخة {locale}.
```

#### `verify.inactive.title`

**English (en)**

```text
Verification unavailable
```

**Arabic (ar)**

```text
التحقق غير متاح
```

#### `verify.inactive.description`

**English (en)**

```text
Verification for this product has been deactivated, so it can no longer be verified or claimed.
```

**Arabic (ar)**

```text
تم تعطيل التحقق من هذا المنتج، لذا لم يعد بالإمكان التحقق منه أو المطالبة به.
```

#### `verify.form.title`

**English (en)**

```text
Verify your product
```

**Arabic (ar)**

```text
تحقق من منتجك
```

#### `verify.form.description`

**English (en)**

```text
Enter the six-character security code printed on your product to check whether it is genuine.
```

**Arabic (ar)**

```text
أدخل رمز الأمان المكوّن من ستة أحرف المطبوع على منتجك للتأكد من أنه أصلي.
```

#### `verify.form.label`

**English (en)**

```text
Security code
```

**Arabic (ar)**

```text
رمز الأمان
```

#### `verify.form.placeholder`

**English (en)**

```text
K8Q2M4
```

**Arabic (ar)**

```text
K8Q2M4
```

#### `verify.form.hint`

**English (en)**

```text
Six characters from A-Z and 0-9.
```

**Arabic (ar)**

```text
ستة أحرف من A-Z و 0-9.
```

#### `verify.form.submit`

**English (en)**

```text
Verify product
```

**Arabic (ar)**

```text
تحقق من المنتج
```

#### `verify.form.empty`

**English (en)**

```text
Enter the six-character security code.
```

**Arabic (ar)**

```text
أدخل رمز الأمان المكوّن من ستة أحرف.
```

#### `verify.result.successTitle`

**English (en)**

```text
Original product verified
```

**Arabic (ar)**

```text
تم التحقق من المنتج الأصلي
```

#### `verify.result.successDescription`

**English (en)**

```text
This security code matches a genuine product unit.
```

**Arabic (ar)**

```text
رمز الأمان هذا يطابق وحدة منتج أصلية.
```

#### `verify.result.scanAlert.warningTitle`

**English (en)**

```text
Original product, scanned many times
```

**Arabic (ar)**

```text
منتج أصلي، لكنه فُحص مرات عديدة
```

#### `verify.result.scanAlert.warningDescription`

**English (en)**

```text
This product is still original, but this unit has been scanned more than 10 times ({count} scans). Frequent scans can mean the code was copied or the packaging was opened before.
```

**Arabic (ar)**

```text
هذا المنتج ما زال أصليًا، لكن تم فحص هذه الوحدة أكثر من 10 مرات ({count} فحصًا). كثرة الفحوص قد تعني أنه تم نسخ الرمز أو فتح العبوة سابقًا.
```

#### `verify.result.scanAlert.highTitle`

**English (en)**

```text
Scanned excessively
```

**Arabic (ar)**

```text
فحوص مفرطة
```

#### `verify.result.scanAlert.highDescription`

**English (en)**

```text
This product might be original, but this unit has been scanned more than 50 times ({count} scans). It might be a fake product using a stolen code. Contact support before using or claiming it.
```

**Arabic (ar)**

```text
قد يكون هذا المنتج أصليًا، لكن تم فحص هذه الوحدة أكثر من 50 مرة ({count} فحصًا). قد يكون منتجًا مقلدًا يستخدم رمزًا مسروقًا. تواصل مع الدعم قبل استخدامه أو المطالبة به.
```

#### `verify.result.scanHistoryTitle`

**English (en)**

```text
Scan history
```

**Arabic (ar)**

```text
سجل الفحص
```

#### `verify.result.scanCount`

**English (en)**

```text
Number of scans for this unit: {count}
```

**Arabic (ar)**

```text
عدد مرات فحص هذه الوحدة: {count}
```

#### `verify.result.scanDates`

**English (en)**

```text
Scan dates
```

**Arabic (ar)**

```text
تواريخ الفحص
```

#### `verify.result.failureTitle`

**English (en)**

```text
Product not verified
```

**Arabic (ar)**

```text
لم يتم التحقق من المنتج
```

#### `verify.result.failure.invalid_security_code`

**English (en)**

```text
The security code is not valid for this product.
```

**Arabic (ar)**

```text
رمز الأمان غير صالح لهذا المنتج.
```

#### `verify.result.failure.invalid_segment`

**English (en)**

```text
This product verification link is not valid.
```

**Arabic (ar)**

```text
رابط التحقق من هذا المنتج غير صالح.
```

#### `verify.result.failure.invalidated_segment`

**English (en)**

```text
Verification for this product has been deactivated.
```

**Arabic (ar)**

```text
تم تعطيل التحقق من هذا المنتج.
```

#### `verify.result.failure.invalidated_unit`

**English (en)**

```text
This product unit has been invalidated.
```

**Arabic (ar)**

```text
تم إبطال وحدة المنتج هذه.
```

#### `verify.result.verifyAnother`

**English (en)**

```text
Verify another code
```

**Arabic (ar)**

```text
التحقق برمز آخر
```

#### `verify.claim.title`

**English (en)**

```text
Join the loyalty program
```

**Arabic (ar)**

```text
انضم إلى برنامج الولاء
```

#### `verify.claim.description`

**English (en)**

```text
Enter your Saudi mobile number to receive a verification code and claim this product.
```

**Arabic (ar)**

```text
أدخل رقم هاتفك المحمول السعودي لاستلام رمز تحقق والمطالبة بهذا المنتج.
```

#### `verify.claim.phone.label`

**English (en)**

```text
Phone number
```

**Arabic (ar)**

```text
رقم الهاتف
```

#### `verify.claim.phone.placeholder`

**English (en)**

```text
+9665XXXXXXXX
```

**Arabic (ar)**

```text
+9665XXXXXXXX
```

#### `verify.claim.phone.hint`

**English (en)**

```text
Saudi mobile numbers only.
```

**Arabic (ar)**

```text
أرقام الهواتف المحمولة السعودية فقط.
```

#### `verify.claim.phone.submit`

**English (en)**

```text
Send verification code
```

**Arabic (ar)**

```text
إرسال رمز التحقق
```

#### `verify.claim.otp.title`

**English (en)**

```text
Enter verification code
```

**Arabic (ar)**

```text
أدخل رمز التحقق
```

#### `verify.claim.otp.description`

**English (en)**

```text
We sent a 6-digit code to {identifier}. Verify it to claim this product and sign in.
```

**Arabic (ar)**

```text
أرسلنا رمزًا مكوّنًا من 6 أرقام إلى {identifier}. أكّده للمطالبة بهذا المنتج وتسجيل الدخول.
```

#### `verify.claim.otp.label`

**English (en)**

```text
Verification code
```

**Arabic (ar)**

```text
رمز التحقق
```

#### `verify.claim.otp.placeholder`

**English (en)**

```text
000000
```

**Arabic (ar)**

```text
000000
```

#### `verify.claim.otp.submit`

**English (en)**

```text
Verify and claim
```

**Arabic (ar)**

```text
تحقق وطالب
```

#### `verify.claim.otp.resend`

**English (en)**

```text
Resend code
```

**Arabic (ar)**

```text
إعادة إرسال الرمز
```

#### `verify.claim.otp.change`

**English (en)**

```text
Use a different phone number
```

**Arabic (ar)**

```text
استخدام رقم هاتف آخر
```

#### `verify.claim.otp.devHint`

**English (en)**

```text
In development, the verification code is printed in the server logs.
```

**Arabic (ar)**

```text
في بيئة التطوير يظهر رمز التحقق في سجل الخادم.
```

#### `verify.claim.otp.resendIn`

**English (en)**

```text
Resend available in {seconds}s
```

**Arabic (ar)**

```text
إعادة الإرسال متاحة خلال {seconds} ثانية
```

#### `verify.claim.info.codeResent`

**English (en)**

```text
A new verification code was sent.
```

**Arabic (ar)**

```text
تم إرسال رمز تحقق جديد.
```

#### `verify.claim.successTitle`

**English (en)**

```text
Congratulations!
```

**Arabic (ar)**

```text
تهانينا!
```

#### `verify.claim.successDescription`

**English (en)**

```text
You won {points} loyalty points.
```

**Arabic (ar)**

```text
لقد ربحت {points} نقطة ولاء.
```

#### `verify.claim.successNoPoints`

**English (en)**

```text
Your product was claimed successfully.
```

**Arabic (ar)**

```text
تمت المطالبة بمنتجك بنجاح.
```

## Part 3: Authentication and customer account

Login, OTP verification, account pages, and profile management.

**98 entries** across 3 sections.

### auth

Login, OTP verification, registration states, and auth errors.

35 entries.

#### `auth.meta.title`

**English (en)**

```text
Log in
```

**Arabic (ar)**

```text
تسجيل الدخول
```

#### `auth.meta.description`

**English (en)**

```text
Sign in to your account.
```

**Arabic (ar)**

```text
سجّل الدخول إلى حسابك.
```

#### `auth.identifier.title`

**English (en)**

```text
Log in
```

**Arabic (ar)**

```text
تسجيل الدخول
```

#### `auth.identifier.label`

**English (en)**

```text
Email or phone number
```

**Arabic (ar)**

```text
البريد الإلكتروني أو رقم الهاتف
```

#### `auth.identifier.placeholder`

**English (en)**

```text
Email address or +9665XXXXXXXX
```

**Arabic (ar)**

```text
البريد الإلكتروني أو +9665XXXXXXXX
```

#### `auth.identifier.submit`

**English (en)**

```text
Send verification code
```

**Arabic (ar)**

```text
إرسال رمز التحقق
```

#### `auth.otp.title`

**English (en)**

```text
Enter verification code
```

**Arabic (ar)**

```text
أدخل رمز التحقق
```

#### `auth.otp.description`

**English (en)**

```text
Code sent to {identifier}.
```

**Arabic (ar)**

```text
أُرسل الرمز إلى {identifier}.
```

#### `auth.otp.label`

**English (en)**

```text
Verification code
```

**Arabic (ar)**

```text
رمز التحقق
```

#### `auth.otp.placeholder`

**English (en)**

```text
000000
```

**Arabic (ar)**

```text
000000
```

#### `auth.otp.submit`

**English (en)**

```text
Verify and sign in
```

**Arabic (ar)**

```text
تحقق وسجّل الدخول
```

#### `auth.otp.resend`

**English (en)**

```text
Resend code
```

**Arabic (ar)**

```text
إعادة إرسال الرمز
```

#### `auth.otp.change`

**English (en)**

```text
Use a different email or phone
```

**Arabic (ar)**

```text
استخدام بريد أو رقم آخر
```

#### `auth.otp.resendIn`

**English (en)**

```text
Resend available in {seconds}s
```

**Arabic (ar)**

```text
إعادة الإرسال متاحة خلال {seconds} ثانية
```

#### `auth.info.codeResent`

**English (en)**

```text
A new verification code was sent.
```

**Arabic (ar)**

```text
تم إرسال رمز تحقق جديد.
```

#### `auth.otpEmail.subject`

**English (en)**

```text
Your verification code
```

**Arabic (ar)**

```text
رمز التحقق الخاص بك
```

#### `auth.otpEmail.intro`

**English (en)**

```text
Use this verification code to continue:
```

**Arabic (ar)**

```text
استخدم رمز التحقق التالي للمتابعة:
```

#### `auth.otpEmail.expiry`

**English (en)**

```text
This code is valid for {minutes} minutes.
```

**Arabic (ar)**

```text
هذا الرمز صالح لمدة {minutes} دقائق.
```

#### `auth.otpEmail.ignore`

**English (en)**

```text
If you did not request this code, you can ignore this email.
```

**Arabic (ar)**

```text
إذا لم تطلب هذا الرمز، يمكنك تجاهل هذه الرسالة.
```

#### `auth.errors.identifierInvalid`

**English (en)**

```text
Enter a valid email address or Saudi mobile number.
```

**Arabic (ar)**

```text
أدخل بريدًا إلكترونيًا صالحًا أو رقم هاتف سعوديًا صالحًا.
```

#### `auth.errors.accountNotFound`

**English (en)**

```text
No account matches this email or phone number.
```

**Arabic (ar)**

```text
لا يوجد حساب يطابق هذا البريد أو رقم الهاتف.
```

#### `auth.errors.accountInactive`

**English (en)**

```text
This account is not active. Contact support.
```

**Arabic (ar)**

```text
هذا الحساب غير نشط. تواصل مع الدعم.
```

#### `auth.errors.otpInvalid`

**English (en)**

```text
The verification code is incorrect.
```

**Arabic (ar)**

```text
رمز التحقق غير صحيح.
```

#### `auth.errors.otpExpired`

**English (en)**

```text
The verification code expired. Request a new one.
```

**Arabic (ar)**

```text
انتهت صلاحية رمز التحقق. اطلب رمزًا جديدًا.
```

#### `auth.errors.otpAttemptsExceeded`

**English (en)**

```text
Too many incorrect attempts. Request a new code.
```

**Arabic (ar)**

```text
محاولات غير صحيحة كثيرة. اطلب رمزًا جديدًا.
```

#### `auth.errors.otpDeliveryFailed`

**English (en)**

```text
We could not send the verification code. Please try again later.
```

**Arabic (ar)**

```text
تعذر إرسال رمز التحقق. حاول مرة أخرى لاحقًا.
```

#### `auth.errors.generic`

**English (en)**

```text
We could not complete the request. Please try again.
```

**Arabic (ar)**

```text
تعذر إكمال الطلب. حاول مرة أخرى.
```

#### `auth.errors.otpResendCooldown`

**English (en)**

```text
Please wait before requesting another verification code.
```

**Arabic (ar)**

```text
يرجى الانتظار قبل طلب رمز تحقق آخر.
```

#### `auth.errors.rateLimited`

**English (en)**

```text
Too many requests. Please wait a moment and try again.
```

**Arabic (ar)**

```text
طلبات كثيرة جداً. يرجى الانتظار قليلاً والمحاولة مرة أخرى.
```

#### `auth.status.active`

**English (en)**

```text
Active
```

**Arabic (ar)**

```text
نشط
```

#### `auth.status.suspended`

**English (en)**

```text
Suspended
```

**Arabic (ar)**

```text
موقوف
```

#### `auth.status.disabled`

**English (en)**

```text
Disabled
```

**Arabic (ar)**

```text
معطل
```

#### `auth.registrationStatus.provisional`

**English (en)**

```text
Provisional
```

**Arabic (ar)**

```text
مبدئي
```

#### `auth.registrationStatus.registered`

**English (en)**

```text
Registered
```

**Arabic (ar)**

```text
مسجل
```

#### `auth.backHome`

**English (en)**

```text
Back to home
```

**Arabic (ar)**

```text
العودة إلى الرئيسية
```

### account

Customer account overview.

10 entries.

#### `account.meta.title`

**English (en)**

```text
Account
```

**Arabic (ar)**

```text
الحساب
```

#### `account.meta.description`

**English (en)**

```text
Customer account and loyalty points overview.
```

**Arabic (ar)**

```text
نظرة عامة على حساب العميل ونقاط الولاء.
```

#### `account.eyebrow`

**English (en)**

```text
Customer account
```

**Arabic (ar)**

```text
حساب العميل
```

#### `account.title`

**English (en)**

```text
Welcome, {name}
```

**Arabic (ar)**

```text
مرحبًا، {name}
```

#### `account.description`

**English (en)**

```text
This is your account area. Orders, rewards, and claims will be added here.
```

**Arabic (ar)**

```text
هذه مساحة حسابك. ستُضاف الطلبات والمكافآت والمطالبات هنا.
```

#### `account.labels.points`

**English (en)**

```text
Loyalty points
```

**Arabic (ar)**

```text
نقاط الولاء
```

#### `account.labels.phone`

**English (en)**

```text
Phone number
```

**Arabic (ar)**

```text
رقم الهاتف
```

#### `account.labels.registration`

**English (en)**

```text
Registration status
```

**Arabic (ar)**

```text
حالة التسجيل
```

#### `account.values.notSet`

**English (en)**

```text
Not set
```

**Arabic (ar)**

```text
غير محدد
```

#### `account.profileAction`

**English (en)**

```text
View profile
```

**Arabic (ar)**

```text
عرض الملف الشخصي
```

### profile

Profile details, actions, dialogs, and feedback.

53 entries.

#### `profile.meta.title`

**English (en)**

```text
Profile
```

**Arabic (ar)**

```text
الملف الشخصي
```

#### `profile.meta.description`

**English (en)**

```text
View and update your profile information.
```

**Arabic (ar)**

```text
اعرض معلومات ملفك الشخصي وحدّثها.
```

#### `profile.eyebrow`

**English (en)**

```text
Account
```

**Arabic (ar)**

```text
الحساب
```

#### `profile.title`

**English (en)**

```text
Your profile
```

**Arabic (ar)**

```text
ملفك الشخصي
```

#### `profile.description`

**English (en)**

```text
Manage your personal information and contact details.
```

**Arabic (ar)**

```text
إدارة معلوماتك الشخصية وبيانات التواصل.
```

#### `profile.back`

**English (en)**

```text
Back to account
```

**Arabic (ar)**

```text
العودة إلى الحساب
```

#### `profile.sections.picture.title`

**English (en)**

```text
Profile picture
```

**Arabic (ar)**

```text
صورة الملف الشخصي
```

#### `profile.sections.picture.description`

**English (en)**

```text
Choose an image from the media library or upload a new one. Profile pictures are available for staff accounts only.
```

**Arabic (ar)**

```text
اختر صورة من مكتبة الوسائط أو ارفع صورة جديدة. صور الملفات الشخصية متاحة لحسابات الموظفين فقط.
```

#### `profile.sections.personal.title`

**English (en)**

```text
Personal information
```

**Arabic (ar)**

```text
المعلومات الشخصية
```

#### `profile.sections.personal.description`

**English (en)**

```text
Update your name and, for staff accounts, your job title.
```

**Arabic (ar)**

```text
حدّث اسمك، ولموظفي النظام، مسمّاك الوظيفي.
```

#### `profile.sections.contact.title`

**English (en)**

```text
Contact details
```

**Arabic (ar)**

```text
بيانات التواصل
```

#### `profile.sections.contact.description`

**English (en)**

```text
Changing your email address or phone number requires verifying the new identifier first.
```

**Arabic (ar)**

```text
يتطلب تغيير البريد الإلكتروني أو رقم الهاتف التحقق من القيمة الجديدة أولاً.
```

#### `profile.sections.contact.descriptionPhoneOnly`

**English (en)**

```text
Customers sign in and earn loyalty with their phone number only. Changing your phone number requires verifying the new number first.
```

**Arabic (ar)**

```text
يسجّل العملاء الدخول ويكسبون نقاط الولاء برقم الهاتف فقط. يتطلب تغيير رقم الهاتف التحقق من الرقم الجديد أولاً.
```

#### `profile.fields.fullName`

**English (en)**

```text
Full name
```

**Arabic (ar)**

```text
الاسم الكامل
```

#### `profile.fields.fullNamePlaceholder`

**English (en)**

```text
Sara Ahmed
```

**Arabic (ar)**

```text
سارة أحمد
```

#### `profile.fields.jobTitle`

**English (en)**

```text
Job title
```

**Arabic (ar)**

```text
المسمى الوظيفي
```

#### `profile.fields.jobTitlePlaceholder`

**English (en)**

```text
Operations coordinator
```

**Arabic (ar)**

```text
منسق العمليات
```

#### `profile.fields.email`

**English (en)**

```text
Email address
```

**Arabic (ar)**

```text
البريد الإلكتروني
```

#### `profile.fields.phone`

**English (en)**

```text
Phone number
```

**Arabic (ar)**

```text
رقم الهاتف
```

#### `profile.fields.notSet`

**English (en)**

```text
Not set
```

**Arabic (ar)**

```text
غير محدد
```

#### `profile.actions.save`

**English (en)**

```text
Save changes
```

**Arabic (ar)**

```text
حفظ التغييرات
```

#### `profile.actions.changeEmail`

**English (en)**

```text
Change email
```

**Arabic (ar)**

```text
تغيير البريد الإلكتروني
```

#### `profile.actions.addEmail`

**English (en)**

```text
Add email
```

**Arabic (ar)**

```text
إضافة بريد إلكتروني
```

#### `profile.actions.changePhone`

**English (en)**

```text
Change phone
```

**Arabic (ar)**

```text
تغيير رقم الهاتف
```

#### `profile.actions.addPhone`

**English (en)**

```text
Add phone
```

**Arabic (ar)**

```text
إضافة رقم هاتف
```

#### `profile.actions.sendCode`

**English (en)**

```text
Send verification code
```

**Arabic (ar)**

```text
إرسال رمز التحقق
```

#### `profile.actions.verify`

**English (en)**

```text
Verify and update
```

**Arabic (ar)**

```text
تحقق وحدّث
```

#### `profile.actions.resend`

**English (en)**

```text
Resend code
```

**Arabic (ar)**

```text
إعادة إرسال الرمز
```

#### `profile.actions.changeIdentifier`

**English (en)**

```text
Use a different value
```

**Arabic (ar)**

```text
استخدام قيمة مختلفة
```

#### `profile.actions.cancel`

**English (en)**

```text
Cancel
```

**Arabic (ar)**

```text
إلغاء
```

#### `profile.dialogs.requestEmailTitle`

**English (en)**

```text
Change email address
```

**Arabic (ar)**

```text
تغيير البريد الإلكتروني
```

#### `profile.dialogs.requestEmailDescription`

**English (en)**

```text
Enter the new email address. We will send a verification code to it before applying the change.
```

**Arabic (ar)**

```text
أدخل عنوان البريد الإلكتروني الجديد. سنرسل إليه رمز تحقق قبل تطبيق التغيير.
```

#### `profile.dialogs.requestPhoneTitle`

**English (en)**

```text
Change phone number
```

**Arabic (ar)**

```text
تغيير رقم الهاتف
```

#### `profile.dialogs.requestPhoneDescription`

**English (en)**

```text
Enter the new Saudi mobile number. We will send a verification code before applying the change.
```

**Arabic (ar)**

```text
أدخل رقم الجوال السعودي الجديد. سنرسل رمز تحقق قبل تطبيق التغيير.
```

#### `profile.dialogs.newEmailLabel`

**English (en)**

```text
New email address
```

**Arabic (ar)**

```text
البريد الإلكتروني الجديد
```

#### `profile.dialogs.newPhoneLabel`

**English (en)**

```text
New phone number
```

**Arabic (ar)**

```text
رقم الهاتف الجديد
```

#### `profile.dialogs.verifyEmailTitle`

**English (en)**

```text
Verify your new email address
```

**Arabic (ar)**

```text
تحقق من البريد الإلكتروني الجديد
```

#### `profile.dialogs.verifyPhoneTitle`

**English (en)**

```text
Verify your new phone number
```

**Arabic (ar)**

```text
تحقق من رقم الهاتف الجديد
```

#### `profile.dialogs.verifyEmailDescription`

**English (en)**

```text
Enter the 6-digit code sent to {identifier}.
```

**Arabic (ar)**

```text
أدخل الرمز المكوّن من 6 أرقام المرسل إلى {identifier}.
```

#### `profile.dialogs.verifyPhoneDescription`

**English (en)**

```text
Enter the 6-digit code sent for {identifier}.
```

**Arabic (ar)**

```text
أدخل الرمز المكوّن من 6 أرقام المرسل بخصوص {identifier}.
```

#### `profile.dialogs.codeLabel`

**English (en)**

```text
Verification code
```

**Arabic (ar)**

```text
رمز التحقق
```

#### `profile.dialogs.codePlaceholder`

**English (en)**

```text
000000
```

**Arabic (ar)**

```text
000000
```

#### `profile.dialogs.resendIn`

**English (en)**

```text
Resend available in {seconds}s
```

**Arabic (ar)**

```text
إعادة الإرسال متاحة خلال {seconds} ثانية
```

#### `profile.messages.saved`

**English (en)**

```text
Profile updated.
```

**Arabic (ar)**

```text
تم تحديث الملف الشخصي.
```

#### `profile.messages.codeSent`

**English (en)**

```text
Verification code sent.
```

**Arabic (ar)**

```text
تم إرسال رمز التحقق.
```

#### `profile.messages.codeResent`

**English (en)**

```text
A new verification code was sent.
```

**Arabic (ar)**

```text
تم إرسال رمز تحقق جديد.
```

#### `profile.messages.emailChanged`

**English (en)**

```text
Email address updated.
```

**Arabic (ar)**

```text
تم تحديث البريد الإلكتروني.
```

#### `profile.messages.phoneChanged`

**English (en)**

```text
Phone number updated.
```

**Arabic (ar)**

```text
تم تحديث رقم الهاتف.
```

#### `profile.errors.identifierInvalid`

**English (en)**

```text
Enter a valid email address or Saudi mobile number.
```

**Arabic (ar)**

```text
أدخل بريداً إلكترونياً صحيحاً أو رقم جوال سعودي صحيح.
```

#### `profile.errors.identifierUnchanged`

**English (en)**

```text
Enter a different email address or phone number.
```

**Arabic (ar)**

```text
أدخل بريداً إلكترونياً أو رقم هاتف مختلفاً.
```

#### `profile.errors.emailTaken`

**English (en)**

```text
This email address is already used by another account.
```

**Arabic (ar)**

```text
هذا البريد الإلكتروني مستخدم بالفعل في حساب آخر.
```

#### `profile.errors.phoneTaken`

**English (en)**

```text
This phone number is already used by another account.
```

**Arabic (ar)**

```text
رقم الهاتف هذا مستخدم بالفعل في حساب آخر.
```

#### `profile.errors.codeRequired`

**English (en)**

```text
Enter the 6-digit verification code.
```

**Arabic (ar)**

```text
أدخل رمز التحقق المكوّن من 6 أرقام.
```

## Part 4: Production, verification and enforcement

Batches, items, segments, security codes, claims, invalidations, and verification history.

**384 entries** across 6 sections.

### batches

Batch management, forms, cards, and errors.

58 entries.

#### `batches.eyebrow`

**English (en)**

```text
Production
```

**Arabic (ar)**

```text
الإنتاج
```

#### `batches.status.active`

**English (en)**

```text
Active
```

**Arabic (ar)**

```text
نشط
```

#### `batches.status.archived`

**English (en)**

```text
Archived
```

**Arabic (ar)**

```text
مؤرشف
```

#### `batches.actions.create`

**English (en)**

```text
New batch
```

**Arabic (ar)**

```text
دفعة جديدة
```

#### `batches.actions.cancel`

**English (en)**

```text
Cancel
```

**Arabic (ar)**

```text
إلغاء
```

#### `batches.actions.back`

**English (en)**

```text
All batches
```

**Arabic (ar)**

```text
جميع الدفعات
```

#### `batches.list.title`

**English (en)**

```text
Batches
```

**Arabic (ar)**

```text
الدفعات
```

#### `batches.list.description`

**English (en)**

```text
Each batch is one production run. Open a batch to add products and generate its verification segments.
```

**Arabic (ar)**

```text
كل دفعة تمثل عملية إنتاج واحدة. افتح الدفعة لإضافة المنتجات وإنشاء مقاطع التحقق الخاصة بها.
```

#### `batches.list.errorTitle`

**English (en)**

```text
Batches could not be loaded
```

**Arabic (ar)**

```text
تعذر تحميل الدفعات
```

#### `batches.list.emptyTitle`

**English (en)**

```text
No batches yet
```

**Arabic (ar)**

```text
لا توجد دفعات بعد
```

#### `batches.list.emptyDescription`

**English (en)**

```text
Create a batch to start a production run.
```

**Arabic (ar)**

```text
أنشئ دفعة لبدء عملية إنتاج.
```

#### `batches.card.number`

**English (en)**

```text
Batch #{number}
```

**Arabic (ar)**

```text
دفعة رقم {number}
```

#### `batches.card.items`

**English (en)**

```text
Items
```

**Arabic (ar)**

```text
المنتجات
```

#### `batches.card.units`

**English (en)**

```text
Units
```

**Arabic (ar)**

```text
الوحدات
```

#### `batches.card.segments`

**English (en)**

```text
Segments
```

**Arabic (ar)**

```text
المقاطع
```

#### `batches.card.created`

**English (en)**

```text
Created {date}
```

**Arabic (ar)**

```text
أُنشئت في {date}
```

#### `batches.create.title`

**English (en)**

```text
New batch
```

**Arabic (ar)**

```text
دفعة جديدة
```

#### `batches.create.description`

**English (en)**

```text
Products can be added to the batch after it is created.
```

**Arabic (ar)**

```text
يمكن إضافة المنتجات إلى الدفعة بعد إنشائها.
```

#### `batches.create.label`

**English (en)**

```text
Batch label
```

**Arabic (ar)**

```text
وصف الدفعة
```

#### `batches.create.labelPlaceholder`

**English (en)**

```text
Spring production run
```

**Arabic (ar)**

```text
تشغيل إنتاج الربيع
```

#### `batches.create.number`

**English (en)**

```text
Batch number
```

**Arabic (ar)**

```text
رقم الدفعة
```

#### `batches.create.numberHint`

**English (en)**

```text
Must be unique.
```

**Arabic (ar)**

```text
يجب أن يكون فريدًا.
```

#### `batches.create.numberPlaceholder`

**English (en)**

```text
For example 1001
```

**Arabic (ar)**

```text
مثل 1001
```

#### `batches.create.submit`

**English (en)**

```text
Create batch
```

**Arabic (ar)**

```text
إنشاء الدفعة
```

#### `batches.detail.created`

**English (en)**

```text
Created {date}
```

**Arabic (ar)**

```text
أُنشئت في {date}
```

#### `batches.detail.updated`

**English (en)**

```text
Last updated {date}
```

**Arabic (ar)**

```text
آخر تحديث {date}
```

#### `batches.detail.archivedNotice`

**English (en)**

```text
This batch is archived, so its products can no longer be changed.
```

**Arabic (ar)**

```text
هذه الدفعة مؤرشفة، لذا لا يمكن تغيير منتجاتها.
```

#### `batches.detail.itemsTitle`

**English (en)**

```text
Products in this batch
```

**Arabic (ar)**

```text
المنتجات في هذه الدفعة
```

#### `batches.detail.emptyTitle`

**English (en)**

```text
No products yet
```

**Arabic (ar)**

```text
لا توجد منتجات بعد
```

#### `batches.detail.emptyDescription`

**English (en)**

```text
Add a product to generate its verification segments.
```

**Arabic (ar)**

```text
أضف منتجًا لإنشاء مقاطع التحقق الخاصة به.
```

#### `batches.addItem.title`

**English (en)**

```text
Add a product
```

**Arabic (ar)**

```text
إضافة منتج
```

#### `batches.addItem.description`

**English (en)**

```text
The quantity is split into segments of up to {max} units. Each segment has its own QR identity.
```

**Arabic (ar)**

```text
يُقسَّم العدد إلى مقاطع لا يتجاوز كل منها {max} وحدة. لكل مقطع هوية QR خاصة به.
```

#### `batches.addItem.product`

**English (en)**

```text
Product
```

**Arabic (ar)**

```text
المنتج
```

#### `batches.addItem.productPlaceholder`

**English (en)**

```text
Select a product
```

**Arabic (ar)**

```text
اختر منتجًا
```

#### `batches.addItem.quantity`

**English (en)**

```text
Quantity
```

**Arabic (ar)**

```text
العدد
```

#### `batches.addItem.loyalty`

**English (en)**

```text
Loyalty program
```

**Arabic (ar)**

```text
برنامج الولاء
```

#### `batches.addItem.loyaltyPoints`

**English (en)**

```text
Points per claim
```

**Arabic (ar)**

```text
النقاط لكل مطالبة
```

#### `batches.addItem.preview`

**English (en)**

```text
This creates {count} segments: {quantities}.
```

**Arabic (ar)**

```text
سيؤدي هذا إلى إنشاء {count} مقاطع: {quantities}.
```

#### `batches.addItem.submit`

**English (en)**

```text
Add product
```

**Arabic (ar)**

```text
إضافة المنتج
```

#### `batches.addItem.success`

**English (en)**

```text
{name} was added with {count} segments.
```

**Arabic (ar)**

```text
تمت إضافة {name} مع {count} مقاطع.
```

#### `batches.addItem.redundancy`

**English (en)**

```text
Redundancy codes
```

**Arabic (ar)**

```text
أكواد الاحتياط
```

#### `batches.addItem.redundancyPercentage`

**English (en)**

```text
Redundancy percentage
```

**Arabic (ar)**

```text
نسبة الاحتياط
```

#### `batches.addItem.codesPreview`

**English (en)**

```text
Total security codes: {codes} (including {reserve} reserve).
```

**Arabic (ar)**

```text
إجمالي أكواد الأمان: {codes} (منها {reserve} احتياط).
```

#### `batches.item.quantity`

**English (en)**

```text
{quantity} units
```

**Arabic (ar)**

```text
{quantity} وحدة
```

#### `batches.item.segments`

**English (en)**

```text
{count} segments
```

**Arabic (ar)**

```text
{count} مقاطع
```

#### `batches.item.loyaltyOn`

**English (en)**

```text
{points} loyalty points per claim
```

**Arabic (ar)**

```text
{points} نقطة ولاء لكل مطالبة
```

#### `batches.item.loyaltyOff`

**English (en)**

```text
Loyalty program not enabled
```

**Arabic (ar)**

```text
برنامج الولاء غير مفعّل
```

#### `batches.item.open`

**English (en)**

```text
View segments
```

**Arabic (ar)**

```text
عرض المقاطع
```

#### `batches.item.redundancyOn`

**English (en)**

```text
{percentage}% reserve codes
```

**Arabic (ar)**

```text
أكواد احتياط {percentage}%
```

#### `batches.item.redundancyOff`

**English (en)**

```text
Redundancy disabled
```

**Arabic (ar)**

```text
الاحتياط غير مفعّل
```

#### `batches.form.invalid`

**English (en)**

```text
Enter a batch label and a batch number greater than zero.
```

**Arabic (ar)**

```text
أدخل وصف الدفعة ورقم دفعة أكبر من صفر.
```

#### `batches.form.invalidItem`

**English (en)**

```text
Select a product and enter a quantity greater than zero.
```

**Arabic (ar)**

```text
اختر منتجًا وأدخل عددًا أكبر من صفر.
```

#### `batches.errors.numberTaken`

**English (en)**

```text
Another batch already uses this batch number.
```

**Arabic (ar)**

```text
هناك دفعة أخرى تستخدم رقم الدفعة هذا بالفعل.
```

#### `batches.errors.notFound`

**English (en)**

```text
This batch does not exist.
```

**Arabic (ar)**

```text
هذه الدفعة غير موجودة.
```

#### `batches.errors.archived`

**English (en)**

```text
This batch is archived and cannot be changed.
```

**Arabic (ar)**

```text
هذه الدفعة مؤرشفة ولا يمكن تعديلها.
```

#### `batches.errors.productUnavailable`

**English (en)**

```text
This product cannot be added. Choose an active product with an English translation.
```

**Arabic (ar)**

```text
لا يمكن إضافة هذا المنتج. اختر منتجًا نشطًا يتضمن ترجمة إنجليزية.
```

#### `batches.errors.loyaltyPointsRequired`

**English (en)**

```text
Loyalty points per claim must be greater than zero when the loyalty program is enabled.
```

**Arabic (ar)**

```text
يجب أن تكون نقاط الولاء لكل مطالبة أكبر من صفر عند تفعيل برنامج الولاء.
```

#### `batches.errors.redundancyPercentageRequired`

**English (en)**

```text
Enter a redundancy percentage between 1 and 100 when redundancy is enabled.
```

**Arabic (ar)**

```text
أدخل نسبة احتياط بين 1 و100 عند تفعيل الاحتياط.
```

### items

Batch item management.

29 entries.

#### `items.meta.title`

**English (en)**

```text
Production item
```

**Arabic (ar)**

```text
عنصر الإنتاج
```

#### `items.eyebrow`

**English (en)**

```text
Production item
```

**Arabic (ar)**

```text
عنصر إنتاج
```

#### `items.back`

**English (en)**

```text
Back to batch
```

**Arabic (ar)**

```text
العودة إلى الدفعة
```

#### `items.batch`

**English (en)**

```text
Batch #{number}
```

**Arabic (ar)**

```text
دفعة رقم {number}
```

#### `items.quantity`

**English (en)**

```text
{quantity} units
```

**Arabic (ar)**

```text
{quantity} وحدة
```

#### `items.loyaltyOn`

**English (en)**

```text
{points} loyalty points per claim
```

**Arabic (ar)**

```text
{points} نقطة ولاء لكل مطالبة
```

#### `items.loyaltyOff`

**English (en)**

```text
Loyalty program not enabled
```

**Arabic (ar)**

```text
برنامج الولاء غير مفعّل
```

#### `items.segmentsTitle`

**English (en)**

```text
Verification segments
```

**Arabic (ar)**

```text
مقاطع التحقق
```

#### `items.segmentsDescription`

**English (en)**

```text
Each segment is one QR identity. Deactivate a segment to stop all of its units from verifying. Segments cannot be deleted directly.
```

**Arabic (ar)**

```text
كل مقطع يمثل هوية QR واحدة. عطّل المقطع لإيقاف تحقق جميع وحداته. لا يمكن حذف المقاطع مباشرة.
```

#### `items.actions.downloadCodes`

**English (en)**

```text
Download all QR & codes
```

**Arabic (ar)**

```text
تنزيل جميع رموز QR والأكواد
```

#### `items.actions.delete`

**English (en)**

```text
Delete item
```

**Arabic (ar)**

```text
حذف العنصر
```

#### `items.deleteBlocked`

**English (en)**

```text
This item has verification history, so it cannot be deleted.
```

**Arabic (ar)**

```text
لهذا العنصر سجل تحقق، لذا لا يمكن حذفه.
```

#### `items.deleteArchived`

**English (en)**

```text
Items in an archived batch cannot be deleted.
```

**Arabic (ar)**

```text
لا يمكن حذف عناصر الدفعة المؤرشفة.
```

#### `items.confirm.deleteTitle`

**English (en)**

```text
Delete this item?
```

**Arabic (ar)**

```text
حذف هذا العنصر؟
```

#### `items.confirm.deleteDescription`

**English (en)**

```text
The item and all of its segments will be permanently removed. This cannot be undone.
```

**Arabic (ar)**

```text
سيُحذف العنصر وجميع مقاطعه نهائيًا. لا يمكن التراجع عن ذلك.
```

#### `items.confirm.product`

**English (en)**

```text
Product
```

**Arabic (ar)**

```text
المنتج
```

#### `items.confirm.segments`

**English (en)**

```text
Segments
```

**Arabic (ar)**

```text
المقاطع
```

#### `items.confirm.submitDelete`

**English (en)**

```text
Delete item
```

**Arabic (ar)**

```text
حذف العنصر
```

#### `items.stats.segments`

**English (en)**

```text
Segments
```

**Arabic (ar)**

```text
المقاطع
```

#### `items.stats.activeSegments`

**English (en)**

```text
Active segments
```

**Arabic (ar)**

```text
المقاطع النشطة
```

#### `items.stats.units`

**English (en)**

```text
Segment units
```

**Arabic (ar)**

```text
وحدات المقاطع
```

#### `items.stats.activeUnits`

**English (en)**

```text
Active units
```

**Arabic (ar)**

```text
الوحدات النشطة
```

#### `items.emptyTitle`

**English (en)**

```text
No segments
```

**Arabic (ar)**

```text
لا توجد مقاطع
```

#### `items.emptyDescription`

**English (en)**

```text
This item has no verification segments.
```

**Arabic (ar)**

```text
هذا العنصر لا يحتوي على مقاطع تحقق.
```

#### `items.errors.notFound`

**English (en)**

```text
This item does not exist.
```

**Arabic (ar)**

```text
هذا العنصر غير موجود.
```

#### `items.errors.hasRecords`

**English (en)**

```text
This item has claims, verifications, invalidations, or code replacement history on its segments, so it cannot be deleted.
```

**Arabic (ar)**

```text
لهذا العنصر مطالبات أو عمليات تحقق أو إلغاء أو سجل استبدال رموز على مقاطعه، لذا لا يمكن حذفه.
```

#### `items.errors.batchArchived`

**English (en)**

```text
This batch is archived, so its items cannot be deleted.
```

**Arabic (ar)**

```text
هذه الدفعة مؤرشفة، لذا لا يمكن حذف عناصرها.
```

#### `items.redundancyOn`

**English (en)**

```text
{percentage}% reserve codes
```

**Arabic (ar)**

```text
أكواد احتياط {percentage}%
```

#### `items.redundancyOff`

**English (en)**

```text
Redundancy disabled
```

**Arabic (ar)**

```text
الاحتياط غير مفعّل
```

### segments

Segments, security codes, replacements, confirmations, and export.

130 entries.

#### `segments.status.active`

**English (en)**

```text
Active
```

**Arabic (ar)**

```text
نشط
```

#### `segments.status.invalidated`

**English (en)**

```text
Invalidated
```

**Arabic (ar)**

```text
ملغى
```

#### `segments.labels.id`

**English (en)**

```text
Segment ID
```

**Arabic (ar)**

```text
معرّف المقطع
```

#### `segments.labels.quantity`

**English (en)**

```text
{quantity} units
```

**Arabic (ar)**

```text
{quantity} وحدة
```

#### `segments.labels.quantityLabel`

**English (en)**

```text
Units
```

**Arabic (ar)**

```text
الوحدات
```

#### `segments.labels.created`

**English (en)**

```text
Created {date}
```

**Arabic (ar)**

```text
أُنشئ في {date}
```

#### `segments.labels.keyVersion`

**English (en)**

```text
Key v{version}
```

**Arabic (ar)**

```text
المفتاح v{version}
```

#### `segments.labels.algorithmVersion`

**English (en)**

```text
Algorithm v{version}
```

**Arabic (ar)**

```text
الخوارزمية v{version}
```

#### `segments.labels.references`

**English (en)**

```text
Verification history
```

**Arabic (ar)**

```text
سجل التحقق
```

#### `segments.labels.codeQuantity`

**English (en)**

```text
{quantity} code slots
```

**Arabic (ar)**

```text
{quantity} خانة رمز
```

#### `segments.references.claims`

**English (en)**

```text
{count} claims
```

**Arabic (ar)**

```text
{count} مطالبات
```

#### `segments.references.verifications`

**English (en)**

```text
{count} verifications
```

**Arabic (ar)**

```text
{count} عمليات تحقق
```

#### `segments.references.invalidations`

**English (en)**

```text
{count} invalidations
```

**Arabic (ar)**

```text
{count} عمليات إلغاء
```

#### `segments.references.codeAssignments`

**English (en)**

```text
{count} code assignments
```

**Arabic (ar)**

```text
{count} إسنادات رموز
```

#### `segments.references.replacementBatches`

**English (en)**

```text
{count} code replacements
```

**Arabic (ar)**

```text
{count} دفعات استبدال رموز
```

#### `segments.references.none`

**English (en)**

```text
No claims, verifications, invalidations, or code replacement history.
```

**Arabic (ar)**

```text
لا توجد مطالبات أو عمليات تحقق أو إلغاء أو سجل استبدال رموز.
```

#### `segments.actions.downloadCodes`

**English (en)**

```text
Download QR & codes
```

**Arabic (ar)**

```text
تنزيل رمز QR والأكواد
```

#### `segments.actions.deactivate`

**English (en)**

```text
Deactivate
```

**Arabic (ar)**

```text
تعطيل
```

#### `segments.actions.cancel`

**English (en)**

```text
Cancel
```

**Arabic (ar)**

```text
إلغاء
```

#### `segments.actions.details`

**English (en)**

```text
Segment details
```

**Arabic (ar)**

```text
تفاصيل الجزء
```

#### `segments.confirm.deactivateTitle`

**English (en)**

```text
Deactivate this segment?
```

**Arabic (ar)**

```text
تعطيل هذا المقطع؟
```

#### `segments.confirm.deactivateDescription`

**English (en)**

```text
Every unit in this segment will stop verifying. Existing claims and verification history are kept.
```

**Arabic (ar)**

```text
ستتوقف جميع وحدات هذا المقطع عن التحقق. ستبقى المطالبات وسجل التحقق محفوظة.
```

#### `segments.confirm.submitDeactivate`

**English (en)**

```text
Deactivate segment
```

**Arabic (ar)**

```text
تعطيل المقطع
```

#### `segments.messages.deactivated`

**English (en)**

```text
The segment was deactivated.
```

**Arabic (ar)**

```text
تم تعطيل المقطع.
```

#### `segments.permissionNotice`

**English (en)**

```text
You do not have permission to change segments.
```

**Arabic (ar)**

```text
ليست لديك صلاحية لتغيير المقاطع.
```

#### `segments.errors.notFound`

**English (en)**

```text
This segment does not exist.
```

**Arabic (ar)**

```text
هذا المقطع غير موجود.
```

#### `segments.errors.invalidSecurityCode`

**English (en)**

```text
The security code is not valid for this product.
```

**Arabic (ar)**

```text
رمز الأمان غير صالح لهذا المنتج.
```

#### `segments.errors.noReplacementCodes`

**English (en)**

```text
The file does not contain any security codes to replace.
```

**Arabic (ar)**

```text
لا يحتوي الملف على أي رموز أمان للاستبدال.
```

#### `segments.errors.tooManyReplacementCodes`

**English (en)**

```text
The file contains too many security codes. Upload at most 500 codes.
```

**Arabic (ar)**

```text
يحتوي الملف على رموز أمان كثيرة جداً. ارفع 500 رمز كحد أقصى.
```

#### `segments.errors.inactive`

**English (en)**

```text
This segment has been deactivated and cannot be changed.
```

**Arabic (ar)**

```text
تم تعطيل هذا الجزء ولا يمكن تعديله.
```

#### `segments.errors.unitInvalid`

**English (en)**

```text
Enter a valid unit number within this segment.
```

**Arabic (ar)**

```text
أدخل رقم وحدة صالحاً داخل هذا الجزء.
```

#### `segments.errors.noReserveCodes`

**English (en)**

```text
No unused reserve security codes remain for this segment.
```

**Arabic (ar)**

```text
لم تبق رموز أمان احتياطية غير مستخدمة لهذا الجزء.
```

#### `segments.errors.revokedSecurityCode`

**English (en)**

```text
This security code has been revoked or replaced.
```

**Arabic (ar)**

```text
تم إلغاء رمز الأمان هذا أو استبداله.
```

#### `segments.errors.replacementNotActive`

**English (en)**

```text
This replacement is no longer active and cannot be deleted.
```

**Arabic (ar)**

```text
هذا الاستبدال لم يعد نشطًا ولا يمكن حذفه.
```

#### `segments.errors.replaceCodeNotFound`

**English (en)**

```text
The code you are trying to replace does not exist.
```

**Arabic (ar)**

```text
الرمز الذي تحاول استبداله غير موجود.
```

#### `segments.errors.replacementNotFound`

**English (en)**

```text
The replacement you are trying to remove does not exist or is no longer active.
```

**Arabic (ar)**

```text
الاستبدال الذي تحاول إزالته غير موجود أو لم يعد نشطًا.
```

#### `segments.errors.replacementBatchNotFound`

**English (en)**

```text
The replacement batch does not exist.
```

**Arabic (ar)**

```text
دفعة الاستبدال غير موجودة.
```

#### `segments.codes.title`

**English (en)**

```text
Codes & replacements
```

**Arabic (ar)**

```text
الرموز والاستبدال
```

#### `segments.codes.inactiveNotice`

**English (en)**

```text
This segment is deactivated. Its codes no longer verify and replacement codes cannot be assigned.
```

**Arabic (ar)**

```text
هذا الجزء معطّل. لم تعد رموزه تُتحقق ولا يمكن تعيين رموز بديلة.
```

#### `segments.codes.permissionNotice`

**English (en)**

```text
You need permission to revoke tokens to assign replacement codes.
```

**Arabic (ar)**

```text
تحتاج إلى صلاحية إلغاء الرموز لتعيين رموز بديلة.
```

#### `segments.codes.segmentLabel`

**English (en)**

```text
Segment {id}
```

**Arabic (ar)**

```text
الجزء {id}
```

#### `segments.codes.stats.units`

**English (en)**

```text
Physical units
```

**Arabic (ar)**

```text
الوحدات الفعلية
```

#### `segments.codes.stats.reserve`

**English (en)**

```text
Reserve codes
```

**Arabic (ar)**

```text
الرموز الاحتياطية
```

#### `segments.codes.stats.available`

**English (en)**

```text
Available reserve
```

**Arabic (ar)**

```text
الاحتياطي المتاح
```

#### `segments.codes.stats.codes`

**English (en)**

```text
Total code slots
```

**Arabic (ar)**

```text
إجمالي خانات الرموز
```

#### `segments.codes.replaceTitle`

**English (en)**

```text
Replace a code
```

**Arabic (ar)**

```text
استبدال رمز
```

#### `segments.codes.replaceDescription`

**English (en)**

```text
Enter the current six-character security code printed on the product. The server resolves it to the physical unit and assigns the next unused reserve code; the old code stops authenticating.
```

**Arabic (ar)**

```text
أدخل رمز الأمان الحالي المكون من ستة أحرف المطبوع على المنتج. يحوّله الخادم إلى الوحدة الفعلية ويعيّن أول رمز احتياطي غير مستخدم؛ يتوقف الرمز القديم عن العمل.
```

#### `segments.codes.unitNumber`

**English (en)**

```text
Physical unit number
```

**Arabic (ar)**

```text
رقم الوحدة الفعلية
```

#### `segments.codes.unitPlaceholder`

**English (en)**

```text
Enter unit number
```

**Arabic (ar)**

```text
أدخل رقم الوحدة
```

#### `segments.codes.replaceSubmit`

**English (en)**

```text
Generate replacement code
```

**Arabic (ar)**

```text
إنشاء رمز بديل
```

#### `segments.codes.resultTitle`

**English (en)**

```text
Replacement code for unit {unit}
```

**Arabic (ar)**

```text
رمز بديل للوحدة {unit}
```

#### `segments.codes.resultBadge`

**English (en)**

```text
Active code
```

**Arabic (ar)**

```text
رمز نشط
```

#### `segments.codes.resultDescription`

**English (en)**

```text
This code now verifies as the physical unit. The previous code no longer authenticates.
```

**Arabic (ar)**

```text
هذا الرمز يُتحقق الآن كالوحدة الفعلية. الرمز السابق لم يعد يعمل.
```

#### `segments.codes.resultSlot`

**English (en)**

```text
Reserve slot {slot}
```

**Arabic (ar)**

```text
خانة احتياطية {slot}
```

#### `segments.codes.assignmentsTitle`

**English (en)**

```text
Replacement assignment history
```

**Arabic (ar)**

```text
سجل تعيينات الاستبدال
```

#### `segments.codes.assignmentsDescription`

**English (en)**

```text
Reserve-code assignments for this segment, including revoked replacement codes.
```

**Arabic (ar)**

```text
تعيينات الرموز الاحتياطية لهذا الجزء، بما في ذلك الرموز الملغاة.
```

#### `segments.codes.emptyAssignments`

**English (en)**

```text
No replacement codes assigned
```

**Arabic (ar)**

```text
لم تُعيّن رموز بديلة
```

#### `segments.codes.emptyAssignmentsDescription`

**English (en)**

```text
Reserve codes assigned to physical units will appear here.
```

**Arabic (ar)**

```text
ستظهر الرموز الاحتياطية المعيّنة للوحدات هنا.
```

#### `segments.codes.assignmentUnit`

**English (en)**

```text
Unit {unit}
```

**Arabic (ar)**

```text
الوحدة {unit}
```

#### `segments.codes.assignmentSlot`

**English (en)**

```text
Reserve code slot {slot}
```

**Arabic (ar)**

```text
خانة الرمز الاحتياطي {slot}
```

#### `segments.codes.assignmentStatus.active`

**English (en)**

```text
Active
```

**Arabic (ar)**

```text
نشط
```

#### `segments.codes.assignmentStatus.revoked`

**English (en)**

```text
Revoked
```

**Arabic (ar)**

```text
ملغى
```

#### `segments.codes.assignmentCreated`

**English (en)**

```text
Assigned {date}
```

**Arabic (ar)**

```text
عُيّن في {date}
```

#### `segments.codes.assignmentCreatedBy`

**English (en)**

```text
Assigned by
```

**Arabic (ar)**

```text
عيّنه
```

#### `segments.codes.assignmentRevoked`

**English (en)**

```text
Revoked
```

**Arabic (ar)**

```text
أُلغي
```

#### `segments.codes.unknownUser`

**English (en)**

```text
Unknown user
```

**Arabic (ar)**

```text
مستخدم غير معروف
```

#### `segments.codes.errors.unitInvalid`

**English (en)**

```text
Enter a valid unit number within this segment.
```

**Arabic (ar)**

```text
أدخل رقم وحدة صالحاً داخل هذا الجزء.
```

#### `segments.codes.errors.securityCodeInvalid`

**English (en)**

```text
The security code is not valid for this product.
```

**Arabic (ar)**

```text
رمز الأمان غير صالح لهذا المنتج.
```

#### `segments.codes.errors.invalidSecurityCode`

**English (en)**

```text
The security code is not valid for this product.
```

**Arabic (ar)**

```text
رمز الأمان غير صالح لهذا المنتج.
```

#### `segments.codes.errors.noReplacementCodes`

**English (en)**

```text
The file does not contain any security codes to replace.
```

**Arabic (ar)**

```text
لا يحتوي الملف على أي رموز أمان للاستبدال.
```

#### `segments.codes.errors.tooManyReplacementCodes`

**English (en)**

```text
The file contains too many security codes. Upload at most 500 codes.
```

**Arabic (ar)**

```text
يحتوي الملف على رموز أمان كثيرة جداً. ارفع 500 رمز كحد أقصى.
```

#### `segments.codes.errors.revokedSecurityCode`

**English (en)**

```text
This security code has been revoked or replaced.
```

**Arabic (ar)**

```text
تم إلغاء رمز الأمان هذا أو استبداله.
```

#### `segments.codes.messages.replaced`

**English (en)**

```text
Replacement code generated.
```

**Arabic (ar)**

```text
تم إنشاء رمز بديل.
```

#### `segments.codes.messages.deleted`

**English (en)**

```text
Replacement deleted; the previous code is active again.
```

**Arabic (ar)**

```text
تم حذف الاستبدال وأصبح الرمز السابق نشطًا مجددًا.
```

#### `segments.codes.messages.batchDeleted`

**English (en)**

```text
Replacement batch deleted: {deleted} replacements removed.
```

**Arabic (ar)**

```text
تم حذف دفعة الاستبدال: أُزيل {deleted} استبدال.
```

#### `segments.codes.securityCode`

**English (en)**

```text
Current security code
```

**Arabic (ar)**

```text
رمز الأمان الحالي
```

#### `segments.codes.securityCodePlaceholder`

**English (en)**

```text
Enter 6-character code
```

**Arabic (ar)**

```text
أدخل رمزاً من 6 أحرف
```

#### `segments.codes.batchHistory.title`

**English (en)**

```text
Replacement batches
```

**Arabic (ar)**

```text
دفعات الاستبدال
```

#### `segments.codes.batchHistory.description`

**English (en)**

```text
Replacement operations for this segment. Delete a batch to remove its replacements and restore previous codes.
```

**Arabic (ar)**

```text
عمليات الاستبدال لهذا المقطع. احذف دفعة لإزالة استبدالاتها واستعادة الأكواد السابقة.
```

#### `segments.codes.batchHistory.empty`

**English (en)**

```text
No batch replacements have been uploaded for this segment.
```

**Arabic (ar)**

```text
لم يتم رفع أي دفعات استبدال لهذا المقطع.
```

#### `segments.codes.batchHistory.meta`

**English (en)**

```text
{date} · {user} · {count} assignments ({active} active)
```

**Arabic (ar)**

```text
{date} · {user} · {count} تعيينات ({active} نشطة)
```

#### `segments.codes.batchHistory.operation`

**English (en)**

```text
Batch operation
```

**Arabic (ar)**

```text
عملية الدفعة
```

#### `segments.codes.batchHistory.delete`

**English (en)**

```text
Delete batch
```

**Arabic (ar)**

```text
حذف الدفعة
```

#### `segments.codes.bulk.title`

**English (en)**

```text
Bulk code operations
```

**Arabic (ar)**

```text
عمليات الأكواد الجماعية
```

#### `segments.codes.bulk.description`

**English (en)**

```text
Upload a CSV whose first row names the columns, second row explains/replaces each column configuration, and following rows list one security code per unit. Each action template documents its columns and required fields.
```

**Arabic (ar)**

```text
ارفع ملف CSV يحتوي الصف الأول على أسماء الأعمدة والصف الثاني على شرح/إعداد كل عمود والصفوف التالية على رمز أمان واحد لكل وحدة. يوضح قالب كل عملية أعمدته وحقوله المطلوبة.
```

#### `segments.codes.assignmentDelete`

**English (en)**

```text
Delete
```

**Arabic (ar)**

```text
حذف
```

#### `segments.overview.title`

**English (en)**

```text
Segment details
```

**Arabic (ar)**

```text
تفاصيل الجزء
```

#### `segments.overview.units`

**English (en)**

```text
Physical units
```

**Arabic (ar)**

```text
الوحدات الفعلية
```

#### `segments.overview.reserveTotal`

**English (en)**

```text
Reserve codes
```

**Arabic (ar)**

```text
الرموز الاحتياطية
```

#### `segments.overview.reserveAvailable`

**English (en)**

```text
Available reserve
```

**Arabic (ar)**

```text
الاحتياطي المتاح
```

#### `segments.overview.codeQuantity`

**English (en)**

```text
Total code slots
```

**Arabic (ar)**

```text
إجمالي خانات الرموز
```

#### `segments.overview.verifications`

**English (en)**

```text
Verifications
```

**Arabic (ar)**

```text
عمليات التحقق
```

#### `segments.overview.claims`

**English (en)**

```text
Claims
```

**Arabic (ar)**

```text
المطالبات
```

#### `segments.overview.invalidations`

**English (en)**

```text
Invalidations
```

**Arabic (ar)**

```text
الإبطالات
```

#### `segments.overview.assignments`

**English (en)**

```text
Replacement assignments
```

**Arabic (ar)**

```text
تعيينات الاستبدال
```

#### `segments.overview.inactiveNotice`

**English (en)**

```text
This segment is invalidated; every unit in it fails verification.
```

**Arabic (ar)**

```text
هذا الجزء مُبطل؛ كل وحدة فيه تفشل في التحقق.
```

#### `segments.overview.manageTitle`

**English (en)**

```text
Manage segment
```

**Arabic (ar)**

```text
إدارة الجزء
```

#### `segments.overview.manageDescription`

**English (en)**

```text
View verification history, claims, invalidations, and reserve-code assignments for this segment.
```

**Arabic (ar)**

```text
استعرض سجل التحقق والمطالبات والإبطالات وتعيينات الرموز الاحتياطية لهذا الجزء.
```

#### `segments.pages.eyebrow`

**English (en)**

```text
Segment
```

**Arabic (ar)**

```text
الجزء
```

#### `segments.pages.backToItem`

**English (en)**

```text
Back to item
```

**Arabic (ar)**

```text
العودة إلى العنصر
```

#### `segments.pages.backToSegment`

**English (en)**

```text
Back to segment
```

**Arabic (ar)**

```text
العودة إلى الجزء
```

#### `segments.pages.overview`

**English (en)**

```text
Overview
```

**Arabic (ar)**

```text
نظرة عامة
```

#### `segments.pages.codesTitle`

**English (en)**

```text
Codes & replacements
```

**Arabic (ar)**

```text
الرموز والاستبدال
```

#### `segments.pages.codesDescription`

**English (en)**

```text
View reserve-code availability, assign replacement codes, and export the original QR and security codes.
```

**Arabic (ar)**

```text
استعرض توفر الرموز الاحتياطية وعيّن رموزاً بديلة وصدّر رمز QR ورموز الأمان الأصلية.
```

#### `segments.pages.verificationsTitle`

**English (en)**

```text
Segment verifications
```

**Arabic (ar)**

```text
تحققات الجزء
```

#### `segments.pages.verificationsDescription`

**English (en)**

```text
Verification attempts for units in this segment.
```

**Arabic (ar)**

```text
محاولات التحقق لوحدات هذا الجزء.
```

#### `segments.pages.claimsTitle`

**English (en)**

```text
Segment claims
```

**Arabic (ar)**

```text
مطالبات الجزء
```

#### `segments.pages.claimsDescription`

**English (en)**

```text
Customer claims for units in this segment.
```

**Arabic (ar)**

```text
مطالبات العملاء لوحدات هذا الجزء.
```

#### `segments.pages.invalidationsTitle`

**English (en)**

```text
Segment invalidations
```

**Arabic (ar)**

```text
إبطالات الجزء
```

#### `segments.pages.invalidationsDescription`

**English (en)**

```text
Invalidate individual units or the entire segment.
```

**Arabic (ar)**

```text
أبطل وحدات فردية أو الجزء بالكامل.
```

#### `segments.invalidations.inactiveNotice`

**English (en)**

```text
This segment is deactivated; its units fail verification and can no longer be invalidated individually.
```

**Arabic (ar)**

```text
هذا الجزء معطّل؛ وحداته تفشل في التحقق ولا يمكن إبطالها فردياً بعد الآن.
```

#### `segments.invalidations.permissionNotice`

**English (en)**

```text
You need permission to revoke tokens to invalidate units or deactivate segments.
```

**Arabic (ar)**

```text
تحتاج إلى صلاحية إلغاء الرموز لإبطال الوحدات أو تعطيل الأجزاء.
```

#### `segments.invalidations.unitTitle`

**English (en)**

```text
Invalidate an individual unit
```

**Arabic (ar)**

```text
إبطال وحدة فردية
```

#### `segments.invalidations.unitDescription`

**English (en)**

```text
Enter the product's six-character security code. The server resolves it to the physical unit, which will then fail verification and claims. Existing verification history and claims remain recorded.
```

**Arabic (ar)**

```text
أدخل رمز الأمان المكون من ستة أحرف المطبوع على المنتج. يحوّله الخادم إلى الوحدة الفعلية، فتفشل الوحدة بعد ذلك في التحقق والمطالبة. يبقى سجل التحقق والمطالبات محفوظاً.
```

#### `segments.invalidations.unitNumber`

**English (en)**

```text
Physical unit number
```

**Arabic (ar)**

```text
رقم الوحدة الفعلية
```

#### `segments.invalidations.reason`

**English (en)**

```text
Reason
```

**Arabic (ar)**

```text
السبب
```

#### `segments.invalidations.notes`

**English (en)**

```text
Notes
```

**Arabic (ar)**

```text
الملاحظات
```

#### `segments.invalidations.notesPlaceholder`

**English (en)**

```text
Optional internal notes…
```

**Arabic (ar)**

```text
ملاحظات داخلية اختيارية…
```

#### `segments.invalidations.unitSubmit`

**English (en)**

```text
Invalidate unit
```

**Arabic (ar)**

```text
إبطال الوحدة
```

#### `segments.invalidations.segmentTitle`

**English (en)**

```text
Deactivate the whole segment
```

**Arabic (ar)**

```text
تعطيل الجزء بالكامل
```

#### `segments.invalidations.segmentDescription`

**English (en)**

```text
Every unit in this segment stops verifying. Original and reserve codes stop working; claims and history are preserved.
```

**Arabic (ar)**

```text
تتوقف كل وحدة في هذا الجزء عن التحقق. تتوقف الرموز الأصلية والاحتياطية عن العمل مع الحفاظ على المطالبات والسجل.
```

#### `segments.invalidations.listTitle`

**English (en)**

```text
Unit invalidations
```

**Arabic (ar)**

```text
إبطالات الوحدات
```

#### `segments.invalidations.listDescription`

**English (en)**

```text
Individual invalidated units for this segment.
```

**Arabic (ar)**

```text
الوحدات الفردية المُبطلة لهذا الجزء.
```

#### `segments.invalidations.errors.unitInvalid`

**English (en)**

```text
Enter a valid unit number within this segment.
```

**Arabic (ar)**

```text
أدخل رقم وحدة صالحاً داخل هذا الجزء.
```

#### `segments.invalidations.errors.securityCodeInvalid`

**English (en)**

```text
The security code is not valid for this product.
```

**Arabic (ar)**

```text
رمز الأمان غير صالح لهذا المنتج.
```

#### `segments.invalidations.errors.invalidSecurityCode`

**English (en)**

```text
The security code is not valid for this product.
```

**Arabic (ar)**

```text
رمز الأمان غير صالح لهذا المنتج.
```

#### `segments.invalidations.errors.revokedSecurityCode`

**English (en)**

```text
This security code has been revoked or replaced.
```

**Arabic (ar)**

```text
تم إلغاء رمز الأمان هذا أو استبداله.
```

#### `segments.invalidations.messages.created`

**English (en)**

```text
The unit was invalidated.
```

**Arabic (ar)**

```text
تم إبطال الوحدة.
```

#### `segments.invalidations.securityCode`

**English (en)**

```text
Security code
```

**Arabic (ar)**

```text
رمز الأمان
```

#### `segments.invalidations.securityCodePlaceholder`

**English (en)**

```text
Enter 6-character code
```

**Arabic (ar)**

```text
أدخل رمزاً من 6 أحرف
```

### claims

Claim management, details, revocation, and bulk actions.

74 entries.

#### `claims.errors.phoneInvalid`

**English (en)**

```text
Enter a valid Saudi mobile number.
```

**Arabic (ar)**

```text
أدخل رقم هاتف محمول سعوديًا صالحًا.
```

#### `claims.errors.segmentInvalid`

**English (en)**

```text
This product verification link is not valid.
```

**Arabic (ar)**

```text
رابط التحقق من هذا المنتج غير صالح.
```

#### `claims.errors.segmentInvalidated`

**English (en)**

```text
Verification for this product has been deactivated.
```

**Arabic (ar)**

```text
تم تعطيل التحقق من هذا المنتج.
```

#### `claims.errors.invalidSecurityCode`

**English (en)**

```text
The security code is no longer valid for this product.
```

**Arabic (ar)**

```text
رمز الأمان لم يعد صالحًا لهذا المنتج.
```

#### `claims.errors.verificationRequired`

**English (en)**

```text
Verify this product again before claiming it.
```

**Arabic (ar)**

```text
أعد التحقق من هذا المنتج قبل المطالبة به.
```

#### `claims.errors.unitInvalidated`

**English (en)**

```text
This product unit has been invalidated.
```

**Arabic (ar)**

```text
تم إبطال وحدة المنتج هذه.
```

#### `claims.errors.alreadyClaimed`

**English (en)**

```text
This product unit has already been claimed.
```

**Arabic (ar)**

```text
تمت المطالبة بوحدة المنتج هذه بالفعل.
```

#### `claims.errors.phoneUnavailable`

**English (en)**

```text
This phone number belongs to a staff account and cannot be used to earn loyalty points.
```

**Arabic (ar)**

```text
رقم الهاتف هذا مسجّل لحساب موظف ولا يمكن استخدامه لكسب نقاط الولاء.
```

#### `claims.errors.loyaltyDisabled`

**English (en)**

```text
The loyalty program is not enabled for this product.
```

**Arabic (ar)**

```text
برنامج الولاء غير مفعّل لهذا المنتج.
```

#### `claims.errors.notFound`

**English (en)**

```text
This claim does not exist.
```

**Arabic (ar)**

```text
هذه المطالبة غير موجودة.
```

#### `claims.errors.alreadyRevoked`

**English (en)**

```text
This claim has already been revoked.
```

**Arabic (ar)**

```text
تم إلغاء هذه المطالبة بالفعل.
```

#### `claims.errors.insufficientPoints`

**English (en)**

```text
The customer does not have enough points to reverse this claim.
```

**Arabic (ar)**

```text
لا يملك العميل نقاطًا كافية لعكس هذه المطالبة.
```

#### `claims.errors.codeNotFound`

**English (en)**

```text
No active claim matches this security code.
```

**Arabic (ar)**

```text
لا توجد مطالبة نشطة تطابق رمز الأمان هذا.
```

#### `claims.errors.notRevoked`

**English (en)**

```text
This claim is not revoked.
```

**Arabic (ar)**

```text
هذه المطالبة ليست ملغاة.
```

#### `claims.actions.back`

**English (en)**

```text
All claims
```

**Arabic (ar)**

```text
جميع المطالبات
```

#### `claims.actions.revoke`

**English (en)**

```text
Revoke claim
```

**Arabic (ar)**

```text
إلغاء المطالبة
```

#### `claims.actions.unrevoke`

**English (en)**

```text
Unrevoke claim
```

**Arabic (ar)**

```text
إعادة تفعيل المطالبة
```

#### `claims.management.eyebrow`

**English (en)**

```text
Claims
```

**Arabic (ar)**

```text
المطالبات
```

#### `claims.management.title`

**English (en)**

```text
Claims
```

**Arabic (ar)**

```text
المطالبات
```

#### `claims.management.description`

**English (en)**

```text
Customer product claims and awarded loyalty points.
```

**Arabic (ar)**

```text
مطالبات العملاء بالمنتجات ونقاط الولاء الممنوحة.
```

#### `claims.management.searchLabel`

**English (en)**

```text
Search customer
```

**Arabic (ar)**

```text
بحث عن العميل
```

#### `claims.management.searchPlaceholder`

**English (en)**

```text
Search by phone or name…
```

**Arabic (ar)**

```text
ابحث بالهاتف أو الاسم…
```

#### `claims.management.product`

**English (en)**

```text
Product
```

**Arabic (ar)**

```text
المنتج
```

#### `claims.management.allProducts`

**English (en)**

```text
All products
```

**Arabic (ar)**

```text
جميع المنتجات
```

#### `claims.management.batch`

**English (en)**

```text
Batch
```

**Arabic (ar)**

```text
الدفعة
```

#### `claims.management.allBatches`

**English (en)**

```text
All batches
```

**Arabic (ar)**

```text
جميع الدفعات
```

#### `claims.management.from`

**English (en)**

```text
From date
```

**Arabic (ar)**

```text
من تاريخ
```

#### `claims.management.to`

**English (en)**

```text
To date
```

**Arabic (ar)**

```text
إلى تاريخ
```

#### `claims.management.errorTitle`

**English (en)**

```text
Claims could not be loaded
```

**Arabic (ar)**

```text
تعذر تحميل المطالبات
```

#### `claims.management.emptyTitle`

**English (en)**

```text
No claims found
```

**Arabic (ar)**

```text
لا توجد مطالبات
```

#### `claims.management.emptyDescription`

**English (en)**

```text
Customer claims will appear here once units are claimed.
```

**Arabic (ar)**

```text
ستظهر مطالبات العملاء هنا بعد المطالبة بالوحدات.
```

#### `claims.management.unknownProduct`

**English (en)**

```text
Unknown product
```

**Arabic (ar)**

```text
منتج غير معروف
```

#### `claims.management.pointsBadge`

**English (en)**

```text
{points} points
```

**Arabic (ar)**

```text
{points} نقطة
```

#### `claims.management.customer`

**English (en)**

```text
Customer
```

**Arabic (ar)**

```text
العميل
```

#### `claims.management.phone`

**English (en)**

```text
Phone
```

**Arabic (ar)**

```text
الهاتف
```

#### `claims.management.unit`

**English (en)**

```text
Unit
```

**Arabic (ar)**

```text
الوحدة
```

#### `claims.management.segment`

**English (en)**

```text
Segment
```

**Arabic (ar)**

```text
الجزء
```

#### `claims.management.claimedAt`

**English (en)**

```text
Claimed {date}
```

**Arabic (ar)**

```text
استُلمت في {date}
```

#### `claims.management.status`

**English (en)**

```text
Claim status
```

**Arabic (ar)**

```text
حالة المطالبة
```

#### `claims.management.allStatuses`

**English (en)**

```text
All statuses
```

**Arabic (ar)**

```text
جميع الحالات
```

#### `claims.detail.metaTitle`

**English (en)**

```text
Claim details
```

**Arabic (ar)**

```text
تفاصيل المطالبة
```

#### `claims.detail.eyebrow`

**English (en)**

```text
Claim details
```

**Arabic (ar)**

```text
تفاصيل المطالبة
```

#### `claims.detail.claimTitle`

**English (en)**

```text
Claim information
```

**Arabic (ar)**

```text
معلومات المطالبة
```

#### `claims.detail.claimedAt`

**English (en)**

```text
Claimed on
```

**Arabic (ar)**

```text
تاريخ المطالبة
```

#### `claims.detail.pointsAwarded`

**English (en)**

```text
Points awarded
```

**Arabic (ar)**

```text
النقاط الممنوحة
```

#### `claims.detail.unitNumber`

**English (en)**

```text
Physical unit
```

**Arabic (ar)**

```text
الوحدة الفعلية
```

#### `claims.detail.segmentId`

**English (en)**

```text
Segment
```

**Arabic (ar)**

```text
الجزء
```

#### `claims.detail.segmentStatus`

**English (en)**

```text
Segment status
```

**Arabic (ar)**

```text
حالة الجزء
```

#### `claims.detail.batch`

**English (en)**

```text
Batch
```

**Arabic (ar)**

```text
الدفعة
```

#### `claims.detail.customerTitle`

**English (en)**

```text
Customer
```

**Arabic (ar)**

```text
العميل
```

#### `claims.detail.name`

**English (en)**

```text
Name
```

**Arabic (ar)**

```text
الاسم
```

#### `claims.detail.notSet`

**English (en)**

```text
Not set
```

**Arabic (ar)**

```text
غير محدد
```

#### `claims.detail.phone`

**English (en)**

```text
Phone
```

**Arabic (ar)**

```text
الهاتف
```

#### `claims.detail.accountStatus`

**English (en)**

```text
Account status
```

**Arabic (ar)**

```text
حالة الحساب
```

#### `claims.detail.registration`

**English (en)**

```text
Registration
```

**Arabic (ar)**

```text
التسجيل
```

#### `claims.detail.availablePoints`

**English (en)**

```text
Available points
```

**Arabic (ar)**

```text
النقاط المتاحة
```

#### `claims.detail.customerId`

**English (en)**

```text
Customer ID
```

**Arabic (ar)**

```text
معرّف العميل
```

#### `claims.detail.revokedAt`

**English (en)**

```text
Revoked on
```

**Arabic (ar)**

```text
تاريخ الإلغاء
```

#### `claims.detail.revokedBy`

**English (en)**

```text
Revoked by
```

**Arabic (ar)**

```text
ألغيت بواسطة
```

#### `claims.detail.revocationReason`

**English (en)**

```text
Revocation reason
```

**Arabic (ar)**

```text
سبب الإلغاء
```

#### `claims.status.active`

**English (en)**

```text
Active
```

**Arabic (ar)**

```text
نشطة
```

#### `claims.status.revoked`

**English (en)**

```text
Revoked
```

**Arabic (ar)**

```text
ملغاة
```

#### `claims.messages.revoked`

**English (en)**

```text
Claim revoked and contra points transaction recorded.
```

**Arabic (ar)**

```text
تم إلغاء المطالبة وتسجيل معاملة نقاط عكسية.
```

#### `claims.messages.unrevoked`

**English (en)**

```text
Claim unrevoked and opposite credit points transaction recorded.
```

**Arabic (ar)**

```text
تمت إعادة تفعيل المطالبة وتسجيل معاملة إضافة عكسية للنقاط.
```

#### `claims.revoke.title`

**English (en)**

```text
Revoke this claim?
```

**Arabic (ar)**

```text
إلغاء هذه المطالبة؟
```

#### `claims.revoke.description`

**English (en)**

```text
The original claim is kept with revoked status. A contra debit transaction reverses the awarded points, the customer is notified, and the unit can be claimed again.
```

**Arabic (ar)**

```text
تبقى المطالبة الأصلية بحالة ملغاة. تُسجَّل معاملة خصم عكسية للنقاط الممنوحة، ويُشعَر العميل، ويمكن المطالبة بالوحدة مرة أخرى.
```

#### `claims.revoke.reasonLabel`

**English (en)**

```text
Reason
```

**Arabic (ar)**

```text
السبب
```

#### `claims.revoke.reasonPlaceholder`

**English (en)**

```text
Optional internal note…
```

**Arabic (ar)**

```text
ملاحظة داخلية اختيارية…
```

#### `claims.revoke.submit`

**English (en)**

```text
Revoke claim
```

**Arabic (ar)**

```text
إلغاء المطالبة
```

#### `claims.bulk.title`

**English (en)**

```text
Bulk revoke claims
```

**Arabic (ar)**

```text
إلغاء المطالبات جماعيًا
```

#### `claims.bulk.description`

**English (en)**

```text
Upload a CSV whose first row names the columns, second row explains/replaces each column configuration, and following rows list one claimed security code per unit to revoke or unrevoke. Each action template documents its columns and required fields.
```

**Arabic (ar)**

```text
ارفع ملف CSV يحتوي الصف الأول على أسماء الأعمدة والصف الثاني على شرح/إعداد كل عمود والصفوف التالية على رمز أمان لكل وحدة مطالَب بها لإلغائها أو إعادة تفعيلها. يوضح قالب كل عملية أعمدته وحقوله المطلوبة.
```

#### `claims.unrevoke.title`

**English (en)**

```text
Unrevoke this claim?
```

**Arabic (ar)**

```text
إعادة تفعيل هذه المطالبة؟
```

#### `claims.unrevoke.description`

**English (en)**

```text
The claim returns to active status. An opposite credit transaction restores the awarded points to the customer and a notification is sent.
```

**Arabic (ar)**

```text
تعود المطالبة إلى الحالة النشطة. تُسجَّل معاملة إضافة عكسية تعيد النقاط الممنوحة للعميل ويُشعَر العميل.
```

#### `claims.unrevoke.submit`

**English (en)**

```text
Unrevoke claim
```

**Arabic (ar)**

```text
إعادة تفعيل المطالبة
```

### invalidations

Invalidation management, reasons, details, and bulk actions.

53 entries.

#### `invalidations.reasons.stolen`

**English (en)**

```text
Stolen
```

**Arabic (ar)**

```text
مسروق
```

#### `invalidations.reasons.excessive_scans`

**English (en)**

```text
Excessive scans
```

**Arabic (ar)**

```text
مسح مفرط
```

#### `invalidations.reasons.suspected_counterfeit`

**English (en)**

```text
Suspected counterfeit
```

**Arabic (ar)**

```text
اشتباه تقليد
```

#### `invalidations.reasons.manual`

**English (en)**

```text
Manual
```

**Arabic (ar)**

```text
يدوي
```

#### `invalidations.errors.notFound`

**English (en)**

```text
This invalidation does not exist.
```

**Arabic (ar)**

```text
هذا الإبطال غير موجود.
```

#### `invalidations.errors.alreadyExists`

**English (en)**

```text
This unit has already been invalidated.
```

**Arabic (ar)**

```text
تم إبطال هذه الوحدة بالفعل.
```

#### `invalidations.errors.unitInvalid`

**English (en)**

```text
Enter a valid unit number within this segment.
```

**Arabic (ar)**

```text
أدخل رقم وحدة صالحاً داخل هذا الجزء.
```

#### `invalidations.errors.invalidSecurityCode`

**English (en)**

```text
The security code is not valid for this product.
```

**Arabic (ar)**

```text
رمز الأمان غير صالح لهذا المنتج.
```

#### `invalidations.errors.revokedSecurityCode`

**English (en)**

```text
This security code has been revoked or replaced.
```

**Arabic (ar)**

```text
تم إلغاء رمز الأمان هذا أو استبداله.
```

#### `invalidations.errors.reasonInvalid`

**English (en)**

```text
Choose a valid invalidation reason.
```

**Arabic (ar)**

```text
اختر سبب إبطال صالحًا.
```

#### `invalidations.errors.codeNotFound`

**English (en)**

```text
No unit exists for this security code.
```

**Arabic (ar)**

```text
لا توجد وحدة بهذا رمز الأمان.
```

#### `invalidations.management.eyebrow`

**English (en)**

```text
Product invalidations
```

**Arabic (ar)**

```text
إبطالات المنتجات
```

#### `invalidations.management.title`

**English (en)**

```text
Invalidations
```

**Arabic (ar)**

```text
الإبطالات
```

#### `invalidations.management.description`

**English (en)**

```text
Individual unit invalidations across production segments.
```

**Arabic (ar)**

```text
إبطال الوحدات الفردية عبر أجزاء الإنتاج.
```

#### `invalidations.filters.searchLabel`

**English (en)**

```text
Search
```

**Arabic (ar)**

```text
بحث
```

#### `invalidations.filters.searchPlaceholder`

**English (en)**

```text
Search by unit number or notes…
```

**Arabic (ar)**

```text
ابحث برقم الوحدة أو الملاحظات…
```

#### `invalidations.filters.reason`

**English (en)**

```text
Reason
```

**Arabic (ar)**

```text
السبب
```

#### `invalidations.filters.allReasons`

**English (en)**

```text
All reasons
```

**Arabic (ar)**

```text
جميع الأسباب
```

#### `invalidations.filters.product`

**English (en)**

```text
Product
```

**Arabic (ar)**

```text
المنتج
```

#### `invalidations.filters.allProducts`

**English (en)**

```text
All products
```

**Arabic (ar)**

```text
جميع المنتجات
```

#### `invalidations.filters.batch`

**English (en)**

```text
Batch
```

**Arabic (ar)**

```text
الدفعة
```

#### `invalidations.filters.allBatches`

**English (en)**

```text
All batches
```

**Arabic (ar)**

```text
جميع الدفعات
```

#### `invalidations.filters.from`

**English (en)**

```text
From date
```

**Arabic (ar)**

```text
من تاريخ
```

#### `invalidations.filters.to`

**English (en)**

```text
To date
```

**Arabic (ar)**

```text
إلى تاريخ
```

#### `invalidations.list.errorTitle`

**English (en)**

```text
Invalidations could not be loaded
```

**Arabic (ar)**

```text
تعذر تحميل الإبطالات
```

#### `invalidations.list.emptyTitle`

**English (en)**

```text
No invalidations found
```

**Arabic (ar)**

```text
لا توجد إبطالات
```

#### `invalidations.list.emptyDescription`

**English (en)**

```text
Invalidated units will appear here.
```

**Arabic (ar)**

```text
ستظهر الوحدات المُبطلة هنا.
```

#### `invalidations.list.unknownProduct`

**English (en)**

```text
Unknown product
```

**Arabic (ar)**

```text
منتج غير معروف
```

#### `invalidations.list.unit`

**English (en)**

```text
Unit
```

**Arabic (ar)**

```text
الوحدة
```

#### `invalidations.list.segment`

**English (en)**

```text
Segment
```

**Arabic (ar)**

```text
الجزء
```

#### `invalidations.list.createdAt`

**English (en)**

```text
Invalidated on
```

**Arabic (ar)**

```text
تاريخ الإبطال
```

#### `invalidations.detail.metaTitle`

**English (en)**

```text
Invalidation details
```

**Arabic (ar)**

```text
تفاصيل الإبطال
```

#### `invalidations.detail.eyebrow`

**English (en)**

```text
Invalidation details
```

**Arabic (ar)**

```text
تفاصيل الإبطال
```

#### `invalidations.detail.detailsTitle`

**English (en)**

```text
Invalidation information
```

**Arabic (ar)**

```text
معلومات الإبطال
```

#### `invalidations.detail.unitNumber`

**English (en)**

```text
Physical unit
```

**Arabic (ar)**

```text
الوحدة الفعلية
```

#### `invalidations.detail.segmentId`

**English (en)**

```text
Segment
```

**Arabic (ar)**

```text
الجزء
```

#### `invalidations.detail.createdAt`

**English (en)**

```text
Invalidated on
```

**Arabic (ar)**

```text
تاريخ الإبطال
```

#### `invalidations.detail.segmentStatus`

**English (en)**

```text
Segment status
```

**Arabic (ar)**

```text
حالة الجزء
```

#### `invalidations.detail.batch`

**English (en)**

```text
Batch
```

**Arabic (ar)**

```text
الدفعة
```

#### `invalidations.detail.notes`

**English (en)**

```text
Notes
```

**Arabic (ar)**

```text
الملاحظات
```

#### `invalidations.detail.adminTitle`

**English (en)**

```text
Administrative information
```

**Arabic (ar)**

```text
المعلومات الإدارية
```

#### `invalidations.detail.createdBy`

**English (en)**

```text
Created by
```

**Arabic (ar)**

```text
أنشئ بواسطة
```

#### `invalidations.detail.notSet`

**English (en)**

```text
Not set
```

**Arabic (ar)**

```text
غير محدد
```

#### `invalidations.detail.email`

**English (en)**

```text
Email
```

**Arabic (ar)**

```text
البريد الإلكتروني
```

#### `invalidations.detail.userId`

**English (en)**

```text
User ID
```

**Arabic (ar)**

```text
معرّف المستخدم
```

#### `invalidations.actions.back`

**English (en)**

```text
All invalidations
```

**Arabic (ar)**

```text
جميع الإبطالات
```

#### `invalidations.actions.delete`

**English (en)**

```text
Delete invalidation
```

**Arabic (ar)**

```text
حذف الإبطال
```

#### `invalidations.messages.deleted`

**English (en)**

```text
Invalidation deleted; the unit can verify and be claimed again.
```

**Arabic (ar)**

```text
تم حذف الإبطال؛ يمكن التحقق من الوحدة والمطالبة بها مجددًا.
```

#### `invalidations.confirm.deleteTitle`

**English (en)**

```text
Delete this invalidation?
```

**Arabic (ar)**

```text
حذف هذا الإبطال؟
```

#### `invalidations.confirm.deleteDescription`

**English (en)**

```text
The invalidation record will be permanently removed and the unit will become valid again.
```

**Arabic (ar)**

```text
سيُحذف سجل الإبطال نهائيًا وستصبح الوحدة صالحة مجددًا.
```

#### `invalidations.confirm.submitDelete`

**English (en)**

```text
Delete invalidation
```

**Arabic (ar)**

```text
حذف الإبطال
```

#### `invalidations.bulk.title`

**English (en)**

```text
Bulk invalidation operations
```

**Arabic (ar)**

```text
عمليات الإبطال الجماعية
```

#### `invalidations.bulk.description`

**English (en)**

```text
Upload a CSV whose first row names the columns, second row explains/replaces each column configuration, and following rows list one security code per unit to invalidate or delete. Each action template documents its columns and required fields.
```

**Arabic (ar)**

```text
ارفع ملف CSV يحتوي الصف الأول على أسماء الأعمدة والصف الثاني على شرح/إعداد كل عمود والصفوف التالية على رمز أمان واحد لكل وحدة لإبطالها أو حذف إبطالها. يوضح قالب كل عملية أعمدته وحقوله المطلوبة.
```

### verifications

Verification history, table, filters, and export.

40 entries.

#### `verifications.meta.title`

**English (en)**

```text
Verifications
```

**Arabic (ar)**

```text
عمليات التحقق
```

#### `verifications.management.eyebrow`

**English (en)**

```text
Verification history
```

**Arabic (ar)**

```text
سجل التحقق
```

#### `verifications.management.title`

**English (en)**

```text
Verifications
```

**Arabic (ar)**

```text
عمليات التحقق
```

#### `verifications.management.description`

**English (en)**

```text
Every security-code verification attempt, including failures.
```

**Arabic (ar)**

```text
جميع محاولات التحقق من رموز الأمان، بما في ذلك المحاولات الفاشلة.
```

#### `verifications.filters.result`

**English (en)**

```text
Result
```

**Arabic (ar)**

```text
النتيجة
```

#### `verifications.filters.allResults`

**English (en)**

```text
All results
```

**Arabic (ar)**

```text
جميع النتائج
```

#### `verifications.filters.success`

**English (en)**

```text
Successful
```

**Arabic (ar)**

```text
ناجحة
```

#### `verifications.filters.failed`

**English (en)**

```text
Failed
```

**Arabic (ar)**

```text
فاشلة
```

#### `verifications.filters.reason`

**English (en)**

```text
Failure reason
```

**Arabic (ar)**

```text
سبب الفشل
```

#### `verifications.filters.allReasons`

**English (en)**

```text
All reasons
```

**Arabic (ar)**

```text
جميع الأسباب
```

#### `verifications.filters.product`

**English (en)**

```text
Product
```

**Arabic (ar)**

```text
المنتج
```

#### `verifications.filters.allProducts`

**English (en)**

```text
All products
```

**Arabic (ar)**

```text
جميع المنتجات
```

#### `verifications.filters.batch`

**English (en)**

```text
Batch
```

**Arabic (ar)**

```text
الدفعة
```

#### `verifications.filters.allBatches`

**English (en)**

```text
All batches
```

**Arabic (ar)**

```text
جميع الدفعات
```

#### `verifications.filters.from`

**English (en)**

```text
From date
```

**Arabic (ar)**

```text
من تاريخ
```

#### `verifications.filters.to`

**English (en)**

```text
To date
```

**Arabic (ar)**

```text
إلى تاريخ
```

#### `verifications.list.errorTitle`

**English (en)**

```text
Verifications could not be loaded
```

**Arabic (ar)**

```text
تعذر تحميل عمليات التحقق
```

#### `verifications.list.emptyTitle`

**English (en)**

```text
No verification attempts found
```

**Arabic (ar)**

```text
لا توجد محاولات تحقق
```

#### `verifications.list.emptyDescription`

**English (en)**

```text
Verification attempts will appear here as customers scan products.
```

**Arabic (ar)**

```text
ستظهر محاولات التحقق هنا عندما يمسح العملاء المنتجات.
```

#### `verifications.list.unknownProduct`

**English (en)**

```text
Unknown product
```

**Arabic (ar)**

```text
منتج غير معروف
```

#### `verifications.list.segment`

**English (en)**

```text
Segment
```

**Arabic (ar)**

```text
الجزء
```

#### `verifications.list.unit`

**English (en)**

```text
Unit
```

**Arabic (ar)**

```text
الوحدة
```

#### `verifications.list.client`

**English (en)**

```text
Client IP
```

**Arabic (ar)**

```text
عنوان IP للعميل
```

#### `verifications.table.label`

**English (en)**

```text
Verification records
```

**Arabic (ar)**

```text
سجلات التحقق
```

#### `verifications.table.dateTime`

**English (en)**

```text
Date & time
```

**Arabic (ar)**

```text
التاريخ والوقت
```

#### `verifications.table.product`

**English (en)**

```text
Product
```

**Arabic (ar)**

```text
المنتج
```

#### `verifications.table.batch`

**English (en)**

```text
Batch
```

**Arabic (ar)**

```text
الدفعة
```

#### `verifications.table.result`

**English (en)**

```text
Result
```

**Arabic (ar)**

```text
النتيجة
```

#### `verifications.table.failureReason`

**English (en)**

```text
Failure reason
```

**Arabic (ar)**

```text
سبب الفشل
```

#### `verifications.export.sheetName`

**English (en)**

```text
Verifications
```

**Arabic (ar)**

```text
عمليات التحقق
```

#### `verifications.export.columns.dateTime`

**English (en)**

```text
Date & time (UTC)
```

**Arabic (ar)**

```text
التاريخ والوقت (UTC)
```

#### `verifications.export.columns.product`

**English (en)**

```text
Product
```

**Arabic (ar)**

```text
المنتج
```

#### `verifications.export.columns.brand`

**English (en)**

```text
Brand
```

**Arabic (ar)**

```text
العلامة التجارية
```

#### `verifications.export.columns.batch`

**English (en)**

```text
Batch
```

**Arabic (ar)**

```text
الدفعة
```

#### `verifications.export.columns.segment`

**English (en)**

```text
Segment
```

**Arabic (ar)**

```text
الجزء
```

#### `verifications.export.columns.unit`

**English (en)**

```text
Unit
```

**Arabic (ar)**

```text
الوحدة
```

#### `verifications.export.columns.result`

**English (en)**

```text
Result
```

**Arabic (ar)**

```text
النتيجة
```

#### `verifications.export.columns.failureReason`

**English (en)**

```text
Failure reason
```

**Arabic (ar)**

```text
سبب الفشل
```

#### `verifications.export.columns.clientIp`

**English (en)**

```text
Client IP
```

**Arabic (ar)**

```text
عنوان IP للعميل
```

#### `verifications.export.columns.userAgent`

**English (en)**

```text
User agent
```

**Arabic (ar)**

```text
وكيل المستخدم
```

## Part 5: Loyalty shop

Public shop and customer inventory copy, plus loyalty shop administration for items, orders, inventory, transactions, and stock.

**368 entries** across 2 sections.

### shop

Public loyalty shop, item details, account inventory, and redemption.

131 entries.

#### `shop.meta.title`

**English (en)**

```text
Loyalty shop
```

**Arabic (ar)**

```text
متجر الولاء
```

#### `shop.meta.description`

**English (en)**

```text
Redeem your loyalty points for rewards.
```

**Arabic (ar)**

```text
استبدل نقاط الولاء الخاصة بك بمكافآت.
```

#### `shop.eyebrow`

**English (en)**

```text
Loyalty shop
```

**Arabic (ar)**

```text
متجر الولاء
```

#### `shop.title`

**English (en)**

```text
Redeem your points
```

**Arabic (ar)**

```text
استبدل نقاطك
```

#### `shop.description`

**English (en)**

```text
Browse available rewards and redeem them with your loyalty points.
```

**Arabic (ar)**

```text
تصفّح المكافآت المتاحة واستبدلها بنقاط الولاء الخاصة بك.
```

#### `shop.fallbackNotice`

**English (en)**

```text
This item is not available in this language yet, so it is showing the {locale} version.
```

**Arabic (ar)**

```text
هذا العنصر غير متوفر بهذه اللغة بعد، لذا يتم عرض النسخة بلغة {locale}.
```

#### `shop.loading`

**English (en)**

```text
Loading shop…
```

**Arabic (ar)**

```text
جارٍ تحميل المتجر…
```

#### `shop.errorTitle`

**English (en)**

```text
Shop items could not be loaded
```

**Arabic (ar)**

```text
تعذر تحميل عناصر المتجر
```

#### `shop.emptyTitle`

**English (en)**

```text
No rewards available yet
```

**Arabic (ar)**

```text
لا توجد مكافآت متاحة بعد
```

#### `shop.emptyDescription`

**English (en)**

```text
New rewards will appear here once they are added.
```

**Arabic (ar)**

```text
ستظهر المكافآت الجديدة هنا بمجرد إضافتها.
```

#### `shop.actions.viewDetails`

**English (en)**

```text
View details
```

**Arabic (ar)**

```text
عرض التفاصيل
```

#### `shop.actions.redeem`

**English (en)**

```text
Redeem
```

**Arabic (ar)**

```text
استبدال
```

#### `shop.actions.viewOrders`

**English (en)**

```text
My orders
```

**Arabic (ar)**

```text
طلباتي
```

#### `shop.actions.viewInventory`

**English (en)**

```text
My inventory
```

**Arabic (ar)**

```text
مخزوني
```

#### `shop.actions.viewTransactions`

**English (en)**

```text
Points history
```

**Arabic (ar)**

```text
سجل النقاط
```

#### `shop.actions.backToShop`

**English (en)**

```text
Back to shop
```

**Arabic (ar)**

```text
العودة إلى المتجر
```

#### `shop.actions.backToAccount`

**English (en)**

```text
Back to account
```

**Arabic (ar)**

```text
العودة إلى الحساب
```

#### `shop.actions.backToOrders`

**English (en)**

```text
Back to orders
```

**Arabic (ar)**

```text
العودة إلى الطلبات
```

#### `shop.actions.confirmRedemption`

**English (en)**

```text
Confirm redemption
```

**Arabic (ar)**

```text
تأكيد الاستبدال
```

#### `shop.actions.redeeming`

**English (en)**

```text
Redeeming…
```

**Arabic (ar)**

```text
جارٍ الاستبدال…
```

#### `shop.actions.loginToRedeem`

**English (en)**

```text
Log in to redeem
```

**Arabic (ar)**

```text
سجّل الدخول للاستبدال
```

#### `shop.actions.redeemReward`

**English (en)**

```text
Redeem reward
```

**Arabic (ar)**

```text
استبدال المكافأة
```

#### `shop.stock.available`

**English (en)**

```text
{count} remaining
```

**Arabic (ar)**

```text
متبقٍ {count}
```

#### `shop.stock.outOfStock`

**English (en)**

```text
Out of stock
```

**Arabic (ar)**

```text
غير متوفر في المخزون
```

#### `shop.stock.inStock`

**English (en)**

```text
In stock
```

**Arabic (ar)**

```text
متوفر
```

#### `shop.stock.untracked`

**English (en)**

```text
Always available
```

**Arabic (ar)**

```text
متاح دائماً
```

#### `shop.itemTypes.coupon`

**English (en)**

```text
Coupon
```

**Arabic (ar)**

```text
كوبون
```

#### `shop.itemTypes.voucher`

**English (en)**

```text
Voucher
```

**Arabic (ar)**

```text
قسيمة
```

#### `shop.itemTypes.gift_card`

**English (en)**

```text
Gift card
```

**Arabic (ar)**

```text
بطاقة هدايا
```

#### `shop.itemTypes.physical_item`

**English (en)**

```text
Physical item
```

**Arabic (ar)**

```text
عنصر مادي
```

#### `shop.itemTypes.other`

**English (en)**

```text
Other
```

**Arabic (ar)**

```text
أخرى
```

#### `shop.itemStatuses.active`

**English (en)**

```text
Active
```

**Arabic (ar)**

```text
نشط
```

#### `shop.itemStatuses.inactive`

**English (en)**

```text
Inactive
```

**Arabic (ar)**

```text
غير نشط
```

#### `shop.itemStatuses.discontinued`

**English (en)**

```text
Discontinued
```

**Arabic (ar)**

```text
متوقف
```

#### `shop.orderStatuses.pending`

**English (en)**

```text
Pending
```

**Arabic (ar)**

```text
قيد الانتظار
```

#### `shop.orderStatuses.completed`

**English (en)**

```text
Completed
```

**Arabic (ar)**

```text
مكتمل
```

#### `shop.orderStatuses.cancelled`

**English (en)**

```text
Cancelled
```

**Arabic (ar)**

```text
ملغى
```

#### `shop.orderStatuses.refunded`

**English (en)**

```text
Refunded
```

**Arabic (ar)**

```text
مسترد
```

#### `shop.inventoryStatuses.available`

**English (en)**

```text
Available
```

**Arabic (ar)**

```text
متاح
```

#### `shop.inventoryStatuses.redeemed`

**English (en)**

```text
Redeemed
```

**Arabic (ar)**

```text
مستبدل
```

#### `shop.inventoryStatuses.expired`

**English (en)**

```text
Expired
```

**Arabic (ar)**

```text
منتهي الصلاحية
```

#### `shop.inventoryStatuses.revoked`

**English (en)**

```text
Revoked
```

**Arabic (ar)**

```text
ملغى
```

#### `shop.ledgerTypes.product_verification_earning`

**English (en)**

```text
Product claim earning
```

**Arabic (ar)**

```text
أرباح تأكيد المنتج
```

#### `shop.ledgerTypes.shop_purchase`

**English (en)**

```text
Shop purchase
```

**Arabic (ar)**

```text
شراء من المتجر
```

#### `shop.ledgerTypes.shop_refund`

**English (en)**

```text
Shop refund
```

**Arabic (ar)**

```text
استرداد من المتجر
```

#### `shop.ledgerTypes.manual_adjustment`

**English (en)**

```text
Manual adjustment
```

**Arabic (ar)**

```text
تعديل يدوي
```

#### `shop.ledgerTypes.claim_revocation`

**English (en)**

```text
Claim revocation
```

**Arabic (ar)**

```text
إلغاء مطالبة
```

#### `shop.ledgerTypes.claim_unrevocation`

**English (en)**

```text
Claim unrevocation
```

**Arabic (ar)**

```text
إعادة تفعيل مطالبة
```

#### `shop.ledgerDirections.credit`

**English (en)**

```text
Credit
```

**Arabic (ar)**

```text
إضافة
```

#### `shop.ledgerDirections.debit`

**English (en)**

```text
Debit
```

**Arabic (ar)**

```text
خصم
```

#### `shop.detail.redemptionInstructionsTitle`

**English (en)**

```text
Redemption instructions
```

**Arabic (ar)**

```text
تعليمات الاستبدال
```

#### `shop.detail.noInstructions`

**English (en)**

```text
No redemption instructions were provided for this reward.
```

**Arabic (ar)**

```text
لم يتم تقديم تعليمات استبدال لهذه المكافأة.
```

#### `shop.detail.reviewTitle`

**English (en)**

```text
Reward details
```

**Arabic (ar)**

```text
تفاصيل المكافأة
```

#### `shop.detail.priceLabel`

**English (en)**

```text
Price in points
```

**Arabic (ar)**

```text
السعر بالنقاط
```

#### `shop.detail.priceValue`

**English (en)**

```text
{points} points
```

**Arabic (ar)**

```text
{points} نقطة
```

#### `shop.detail.availabilityLabel`

**English (en)**

```text
Availability
```

**Arabic (ar)**

```text
التوفر
```

#### `shop.detail.customerOnlyTitle`

**English (en)**

```text
Customer accounts only
```

**Arabic (ar)**

```text
لحسابات العملاء فقط
```

#### `shop.detail.customerOnlyDescription`

**English (en)**

```text
Staff accounts cannot redeem loyalty rewards.
```

**Arabic (ar)**

```text
لا يمكن لحسابات الموظفين استبدال مكافآت الولاء.
```

#### `shop.detail.expiryBadge`

**English (en)**

```text
{days}-day expiry
```

**Arabic (ar)**

```text
انتهاء بعد {days} يوم
```

#### `shop.detail.expiryNote`

**English (en)**

```text
Expires {days} days after purchase.
```

**Arabic (ar)**

```text
تنتهي صلاحية المكافأة بعد {days} يوم من الشراء.
```

#### `shop.checkout.metaTitle`

**English (en)**

```text
Confirm redemption
```

**Arabic (ar)**

```text
تأكيد الاستبدال
```

#### `shop.checkout.eyebrow`

**English (en)**

```text
Checkout
```

**Arabic (ar)**

```text
الدفع
```

#### `shop.checkout.title`

**English (en)**

```text
Confirm your reward
```

**Arabic (ar)**

```text
تأكيد مكافأتك
```

#### `shop.checkout.description`

**English (en)**

```text
Review this reward before redeeming your loyalty points.
```

**Arabic (ar)**

```text
راجع هذه المكافأة قبل استبدال نقاط الولاء.
```

#### `shop.checkout.missingItemTitle`

**English (en)**

```text
No reward selected
```

**Arabic (ar)**

```text
لم يتم اختيار مكافأة
```

#### `shop.checkout.missingItemDescription`

**English (en)**

```text
Choose a reward from the shop before continuing to checkout.
```

**Arabic (ar)**

```text
اختر مكافأة من المتجر قبل المتابعة إلى الدفع.
```

#### `shop.checkout.summaryTitle`

**English (en)**

```text
Order summary
```

**Arabic (ar)**

```text
ملخص الطلب
```

#### `shop.checkout.balanceLabel`

**English (en)**

```text
Current balance
```

**Arabic (ar)**

```text
الرصيد الحالي
```

#### `shop.checkout.costLabel`

**English (en)**

```text
Cost
```

**Arabic (ar)**

```text
التكلفة
```

#### `shop.checkout.afterLabel`

**English (en)**

```text
Balance after redemption
```

**Arabic (ar)**

```text
الرصيد بعد الاستبدال
```

#### `shop.checkout.insufficientPoints`

**English (en)**

```text
You do not have enough loyalty points for this reward.
```

**Arabic (ar)**

```text
ليست لديك نقاط ولاء كافية لهذه المكافأة.
```

#### `shop.checkout.outOfStock`

**English (en)**

```text
This reward is currently out of stock.
```

**Arabic (ar)**

```text
هذه المكافأة غير متوفرة حالياً في المخزون.
```

#### `shop.checkout.unavailable`

**English (en)**

```text
This reward is no longer available.
```

**Arabic (ar)**

```text
هذه المكافأة لم تعد متاحة.
```

#### `shop.checkout.success`

**English (en)**

```text
Reward purchased successfully.
```

**Arabic (ar)**

```text
تم شراء المكافأة بنجاح.
```

#### `shop.checkout.successInventory`

**English (en)**

```text
This reward is now in your inventory. Redeem it there before it expires.
```

**Arabic (ar)**

```text
المكافأة الآن في مخزونك. يمكنك استبدالها من هناك قبل انتهاء صلاحيتها.
```

#### `shop.orders.metaTitle`

**English (en)**

```text
My orders
```

**Arabic (ar)**

```text
طلباتي
```

#### `shop.orders.eyebrow`

**English (en)**

```text
Shop
```

**Arabic (ar)**

```text
المتجر
```

#### `shop.orders.title`

**English (en)**

```text
My orders
```

**Arabic (ar)**

```text
طلباتي
```

#### `shop.orders.description`

**English (en)**

```text
Review your past reward redemptions and their status.
```

**Arabic (ar)**

```text
راجع عمليات استبدال المكافآت السابقة وحالتها.
```

#### `shop.orders.orderNumber`

**English (en)**

```text
Order {id}
```

**Arabic (ar)**

```text
طلب {id}
```

#### `shop.orders.points`

**English (en)**

```text
{points} points
```

**Arabic (ar)**

```text
{points} نقطة
```

#### `shop.orders.orderedAt`

**English (en)**

```text
Ordered {date}
```

**Arabic (ar)**

```text
تم الطلب في {date}
```

#### `shop.orders.redemptionCode`

**English (en)**

```text
Redemption code
```

**Arabic (ar)**

```text
رمز الاستبدال
```

#### `shop.orders.noInventory`

**English (en)**

```text
No reward issued
```

**Arabic (ar)**

```text
لم تصدر مكافأة
```

#### `shop.orders.inventoryStatus`

**English (en)**

```text
Reward status
```

**Arabic (ar)**

```text
حالة المكافأة
```

#### `shop.orders.emptyTitle`

**English (en)**

```text
No orders yet
```

**Arabic (ar)**

```text
لا توجد طلبات بعد
```

#### `shop.orders.emptyDescription`

**English (en)**

```text
Rewards you redeem with loyalty points will appear here.
```

**Arabic (ar)**

```text
ستظهر هنا المكافآت التي تستبدلها بنقاط الولاء.
```

#### `shop.orders.errorTitle`

**English (en)**

```text
Orders could not be loaded
```

**Arabic (ar)**

```text
تعذر تحميل الطلبات
```

#### `shop.orders.orderLabel`

**English (en)**

```text
Order ID
```

**Arabic (ar)**

```text
معرّف الطلب
```

#### `shop.orders.codeHidden`

**English (en)**

```text
Hidden until redeemed
```

**Arabic (ar)**

```text
مخفي حتى الاستبدال
```

#### `shop.inventory.metaTitle`

**English (en)**

```text
My inventory
```

**Arabic (ar)**

```text
مخزوني
```

#### `shop.inventory.eyebrow`

**English (en)**

```text
Account
```

**Arabic (ar)**

```text
الحساب
```

#### `shop.inventory.title`

**English (en)**

```text
My inventory
```

**Arabic (ar)**

```text
مخزوني
```

#### `shop.inventory.description`

**English (en)**

```text
View purchased rewards, redeem them before expiry, and reveal secret codes.
```

**Arabic (ar)**

```text
اعرض المكافآت المشتراة واستبدلها قبل انتهاء صلاحيتها واحصل على رموزك السرية.
```

#### `shop.inventory.acquiredAt`

**English (en)**

```text
Acquired {date}
```

**Arabic (ar)**

```text
تم الحصول عليه في {date}
```

#### `shop.inventory.expiresAt`

**English (en)**

```text
Expires {date}
```

**Arabic (ar)**

```text
تنتهي الصلاحية في {date}
```

#### `shop.inventory.redeemedAt`

**English (en)**

```text
Redeemed {date}
```

**Arabic (ar)**

```text
تم الاستبدال في {date}
```

#### `shop.inventory.redemptionCode`

**English (en)**

```text
Redemption code
```

**Arabic (ar)**

```text
رمز الاستبدال
```

#### `shop.inventory.instructionsTitle`

**English (en)**

```text
Redemption instructions
```

**Arabic (ar)**

```text
تعليمات الاستبدال
```

#### `shop.inventory.noInstructions`

**English (en)**

```text
No redemption instructions.
```

**Arabic (ar)**

```text
لا توجد تعليمات استبدال.
```

#### `shop.inventory.redeemAction`

**English (en)**

```text
Redeem
```

**Arabic (ar)**

```text
استبدال
```

#### `shop.inventory.redeemSuccess`

**English (en)**

```text
Reward redeemed and secret revealed.
```

**Arabic (ar)**

```text
تم استبدال المكافأة وكشف الرمز السري.
```

#### `shop.inventory.emptyTitle`

**English (en)**

```text
Your inventory is empty
```

**Arabic (ar)**

```text
مخزونك فارغ
```

#### `shop.inventory.emptyDescription`

**English (en)**

```text
Rewards you redeem from the shop will appear here.
```

**Arabic (ar)**

```text
ستظهر هنا المكافآت التي تستبدلها من المتجر.
```

#### `shop.inventory.errorTitle`

**English (en)**

```text
Inventory could not be loaded
```

**Arabic (ar)**

```text
تعذر تحميل المخزون
```

#### `shop.inventory.secretLabel`

**English (en)**

```text
Secret code
```

**Arabic (ar)**

```text
الرمز السري
```

#### `shop.inventory.secretHidden`

**English (en)**

```text
Hidden until redeemed.
```

**Arabic (ar)**

```text
مخفي حتى تقوم بالاستبدال.
```

#### `shop.inventory.redeemSuccessTitle`

**English (en)**

```text
Reward redeemed
```

**Arabic (ar)**

```text
تم استبدال المكافأة
```

#### `shop.inventory.redeemSuccessDescription`

**English (en)**

```text
Here is your secret code. Keep it safe.
```

**Arabic (ar)**

```text
هذا هو رمزك السري. احتفظ به.
```

#### `shop.inventory.copyCode`

**English (en)**

```text
Copy code
```

**Arabic (ar)**

```text
نسخ الرمز
```

#### `shop.inventory.codeCopied`

**English (en)**

```text
Code copied.
```

**Arabic (ar)**

```text
تم نسخ الرمز.
```

#### `shop.transactions.metaTitle`

**English (en)**

```text
Points history
```

**Arabic (ar)**

```text
سجل النقاط
```

#### `shop.transactions.eyebrow`

**English (en)**

```text
Account
```

**Arabic (ar)**

```text
الحساب
```

#### `shop.transactions.title`

**English (en)**

```text
Points history
```

**Arabic (ar)**

```text
سجل النقاط
```

#### `shop.transactions.description`

**English (en)**

```text
Every loyalty points movement on your account.
```

**Arabic (ar)**

```text
كل حركة لنقاط الولاء على حسابك.
```

#### `shop.transactions.balanceLabel`

**English (en)**

```text
Available points
```

**Arabic (ar)**

```text
النقاط المتاحة
```

#### `shop.transactions.emptyTitle`

**English (en)**

```text
No transactions yet
```

**Arabic (ar)**

```text
لا توجد معاملات بعد
```

#### `shop.transactions.emptyDescription`

**English (en)**

```text
Points earned and redeemed will appear here.
```

**Arabic (ar)**

```text
ستظهر هنا النقاط المكتسبة والمستبدلة.
```

#### `shop.transactions.errorTitle`

**English (en)**

```text
Transactions could not be loaded
```

**Arabic (ar)**

```text
تعذر تحميل المعاملات
```

#### `shop.transactions.orderReference`

**English (en)**

```text
Shop order {id}
```

**Arabic (ar)**

```text
طلب المتجر {id}
```

#### `shop.transactions.claimReference`

**English (en)**

```text
Claim {id}
```

**Arabic (ar)**

```text
المطالبة {id}
```

#### `shop.errors.itemsNotFound`

**English (en)**

```text
This reward does not exist.
```

**Arabic (ar)**

```text
هذه المكافأة غير موجودة.
```

#### `shop.errors.itemUnavailable`

**English (en)**

```text
This reward is no longer available.
```

**Arabic (ar)**

```text
هذه المكافأة لم تعد متاحة.
```

#### `shop.errors.outOfStock`

**English (en)**

```text
This reward is currently out of stock.
```

**Arabic (ar)**

```text
هذه المكافأة غير متوفرة حالياً في المخزون.
```

#### `shop.errors.insufficientPoints`

**English (en)**

```text
You do not have enough loyalty points for this reward.
```

**Arabic (ar)**

```text
ليست لديك نقاط ولاء كافية لهذه المكافأة.
```

#### `shop.errors.ordersNotFound`

**English (en)**

```text
This order does not exist.
```

**Arabic (ar)**

```text
هذا الطلب غير موجود.
```

#### `shop.errors.orderAlreadyRefunded`

**English (en)**

```text
This order has already been refunded.
```

**Arabic (ar)**

```text
تم استرداد هذا الطلب بالفعل.
```

#### `shop.errors.orderNotRefundable`

**English (en)**

```text
This order cannot be refunded.
```

**Arabic (ar)**

```text
لا يمكن استرداد هذا الطلب.
```

#### `shop.errors.inventoryNotFound`

**English (en)**

```text
This inventory item does not exist.
```

**Arabic (ar)**

```text
عنصر المخزون هذا غير موجود.
```

#### `shop.errors.inventoryNotAvailable`

**English (en)**

```text
This reward is not available to redeem.
```

**Arabic (ar)**

```text
هذه المكافأة غير متاحة للاستبدال.
```

#### `shop.errors.inventoryExpired`

**English (en)**

```text
This reward has expired.
```

**Arabic (ar)**

```text
انتهت صلاحية هذه المكافأة.
```

### adminShop

Loyalty shop administration for overview, items, orders, inventory, transactions, and stock.

237 entries.

#### `adminShop.meta.title`

**English (en)**

```text
Loyalty shop
```

**Arabic (ar)**

```text
متجر الولاء
```

#### `adminShop.meta.description`

**English (en)**

```text
Manage shop items, orders, inventory, stock, and loyalty transactions.
```

**Arabic (ar)**

```text
إدارة عناصر المتجر والطلبات والمخزون ومعاملات الولاء.
```

#### `adminShop.eyebrow`

**English (en)**

```text
Administration
```

**Arabic (ar)**

```text
الإدارة
```

#### `adminShop.title`

**English (en)**

```text
Loyalty shop
```

**Arabic (ar)**

```text
متجر الولاء
```

#### `adminShop.description`

**English (en)**

```text
Manage rewards, orders, customer inventory, stock, and the points ledger.
```

**Arabic (ar)**

```text
إدارة المكافآت والطلبات ومخزون العملاء والمخزون وسجل النقاط.
```

#### `adminShop.overview.items`

**English (en)**

```text
Shop items
```

**Arabic (ar)**

```text
عناصر المتجر
```

#### `adminShop.overview.activeItems`

**English (en)**

```text
{count} active
```

**Arabic (ar)**

```text
{count} نشط
```

#### `adminShop.overview.outOfStock`

**English (en)**

```text
{count} out of stock
```

**Arabic (ar)**

```text
{count} غير متوفر
```

#### `adminShop.overview.orders`

**English (en)**

```text
Orders
```

**Arabic (ar)**

```text
الطلبات
```

#### `adminShop.overview.completedOrders`

**English (en)**

```text
{count} completed
```

**Arabic (ar)**

```text
{count} مكتمل
```

#### `adminShop.overview.refundedOrders`

**English (en)**

```text
{count} refunded
```

**Arabic (ar)**

```text
{count} مسترد
```

#### `adminShop.overview.inventory`

**English (en)**

```text
Customer inventory
```

**Arabic (ar)**

```text
مخزون العملاء
```

#### `adminShop.overview.availableInventory`

**English (en)**

```text
{count} available
```

**Arabic (ar)**

```text
{count} متاح
```

#### `adminShop.overview.redeemedInventory`

**English (en)**

```text
{count} redeemed
```

**Arabic (ar)**

```text
{count} مستبدل
```

#### `adminShop.overview.transactions`

**English (en)**

```text
Ledger entries
```

**Arabic (ar)**

```text
قيود السجل
```

#### `adminShop.overview.creditPoints`

**English (en)**

```text
{points} credited
```

**Arabic (ar)**

```text
{points} إضافة
```

#### `adminShop.overview.debitPoints`

**English (en)**

```text
{points} debited
```

**Arabic (ar)**

```text
{points} خصم
```

#### `adminShop.overview.sectionsTitle`

**English (en)**

```text
Manage shop
```

**Arabic (ar)**

```text
إدارة المتجر
```

#### `adminShop.overview.sectionsDescription`

**English (en)**

```text
Open an area available to your role.
```

**Arabic (ar)**

```text
افتح أحد الأقسام المتاحة لدورك.
```

#### `adminShop.sections.items.title`

**English (en)**

```text
Shop items
```

**Arabic (ar)**

```text
عناصر المتجر
```

#### `adminShop.sections.items.description`

**English (en)**

```text
Create, edit, archive, and price loyalty rewards.
```

**Arabic (ar)**

```text
أنشئ وحرّر وأرشف وحدد أسعار مكافآت الولاء.
```

#### `adminShop.sections.orders.title`

**English (en)**

```text
Orders
```

**Arabic (ar)**

```text
الطلبات
```

#### `adminShop.sections.orders.description`

**English (en)**

```text
Review customer orders and issue refunds.
```

**Arabic (ar)**

```text
راجع طلبات العملاء وأصدر عمليات الاسترداد.
```

#### `adminShop.sections.inventory.title`

**English (en)**

```text
Customer inventory
```

**Arabic (ar)**

```text
مخزون العملاء
```

#### `adminShop.sections.inventory.description`

**English (en)**

```text
Inspect and update issued rewards and redemption codes.
```

**Arabic (ar)**

```text
افحص وحدّث المكافآت الصادرة ورموز الاستبدال.
```

#### `adminShop.sections.transactions.title`

**English (en)**

```text
Loyalty transactions
```

**Arabic (ar)**

```text
معاملات الولاء
```

#### `adminShop.sections.transactions.description`

**English (en)**

```text
Review the points ledger and record manual adjustments.
```

**Arabic (ar)**

```text
راجع سجل النقاط وسجّل التعديلات اليدوية.
```

#### `adminShop.sections.stock.title`

**English (en)**

```text
Stock
```

**Arabic (ar)**

```text
المخزون
```

#### `adminShop.sections.stock.description`

**English (en)**

```text
Monitor stock levels and recent stock movements.
```

**Arabic (ar)**

```text
راقب مستويات المخزون وحركات المخزون الأخيرة.
```

#### `adminShop.items.metaTitle`

**English (en)**

```text
Shop items
```

**Arabic (ar)**

```text
عناصر المتجر
```

#### `adminShop.items.title`

**English (en)**

```text
Shop items
```

**Arabic (ar)**

```text
عناصر المتجر
```

#### `adminShop.items.description`

**English (en)**

```text
Create and manage rewards available in the loyalty shop.
```

**Arabic (ar)**

```text
أنشئ وأدر المكافآت المتاحة في متجر الولاء.
```

#### `adminShop.items.searchPlaceholder`

**English (en)**

```text
Search items…
```

**Arabic (ar)**

```text
البحث في العناصر…
```

#### `adminShop.items.statusFilter`

**English (en)**

```text
Status
```

**Arabic (ar)**

```text
الحالة
```

#### `adminShop.items.typeFilter`

**English (en)**

```text
Type
```

**Arabic (ar)**

```text
النوع
```

#### `adminShop.items.allStatuses`

**English (en)**

```text
All statuses
```

**Arabic (ar)**

```text
كل الحالات
```

#### `adminShop.items.allTypes`

**English (en)**

```text
All item types
```

**Arabic (ar)**

```text
كل الأنواع
```

#### `adminShop.items.emptyTitle`

**English (en)**

```text
No shop items yet
```

**Arabic (ar)**

```text
لا توجد عناصر متجر بعد
```

#### `adminShop.items.emptyDescription`

**English (en)**

```text
Create your first reward for customers to redeem.
```

**Arabic (ar)**

```text
أنشئ أول مكافأة ليستبدلها العملاء.
```

#### `adminShop.items.noResultsTitle`

**English (en)**

```text
No matching items
```

**Arabic (ar)**

```text
لا توجد عناصر مطابقة
```

#### `adminShop.items.noResultsDescription`

**English (en)**

```text
Try changing your search or filters.
```

**Arabic (ar)**

```text
جرّب تغيير البحث أو الفلاتر.
```

#### `adminShop.items.errorTitle`

**English (en)**

```text
Shop items could not be loaded
```

**Arabic (ar)**

```text
تعذر تحميل عناصر المتجر
```

#### `adminShop.items.pointsPrice`

**English (en)**

```text
{points} points
```

**Arabic (ar)**

```text
{points} نقطة
```

#### `adminShop.items.stockValue`

**English (en)**

```text
Stock: {stock}
```

**Arabic (ar)**

```text
المخزون: {stock}
```

#### `adminShop.items.stockUntracked`

**English (en)**

```text
Stock: untracked
```

**Arabic (ar)**

```text
المخزون: غير متتبع
```

#### `adminShop.items.translationCount`

**English (en)**

```text
{count} translations
```

**Arabic (ar)**

```text
{count} ترجمات
```

#### `adminShop.form.createTitle`

**English (en)**

```text
New shop item
```

**Arabic (ar)**

```text
عنصر متجر جديد
```

#### `adminShop.form.createDescription`

**English (en)**

```text
Create a reward with translations, pricing, and stock settings.
```

**Arabic (ar)**

```text
أنشئ مكافأة مع الترجمات والتسعير وإعدادات المخزون.
```

#### `adminShop.form.editTitle`

**English (en)**

```text
Edit shop item
```

**Arabic (ar)**

```text
تعديل عنصر المتجر
```

#### `adminShop.form.editDescription`

**English (en)**

```text
Update this reward's details, translations, pricing, and stock.
```

**Arabic (ar)**

```text
حدّث تفاصيل هذه المكافأة وترجماتها وتسعيرها ومخزونها.
```

#### `adminShop.form.submitCreate`

**English (en)**

```text
Create shop item
```

**Arabic (ar)**

```text
إنشاء عنصر المتجر
```

#### `adminShop.form.submitEdit`

**English (en)**

```text
Save shop item
```

**Arabic (ar)**

```text
حفظ عنصر المتجر
```

#### `adminShop.form.image`

**English (en)**

```text
Item image
```

**Arabic (ar)**

```text
صورة العنصر
```

#### `adminShop.form.type`

**English (en)**

```text
Item type
```

**Arabic (ar)**

```text
نوع العنصر
```

#### `adminShop.form.status`

**English (en)**

```text
Status
```

**Arabic (ar)**

```text
الحالة
```

#### `adminShop.form.price`

**English (en)**

```text
Price in points
```

**Arabic (ar)**

```text
السعر بالنقاط
```

#### `adminShop.form.trackStock`

**English (en)**

```text
Track stock quantity
```

**Arabic (ar)**

```text
تتبع كمية المخزون
```

#### `adminShop.form.stock`

**English (en)**

```text
Stock quantity
```

**Arabic (ar)**

```text
كمية المخزون
```

#### `adminShop.form.stockUntrackedHint`

**English (en)**

```text
Leave stock tracking off to allow unlimited redemptions.
```

**Arabic (ar)**

```text
أوقف تتبع المخزون للسماح بعمليات استبدال غير محدودة.
```

#### `adminShop.form.translationHint`

**English (en)**

```text
English is required. Arabic is optional and falls back to English when missing.
```

**Arabic (ar)**

```text
الإنجليزية مطلوبة. العربية اختيارية ويتم الرجوع إلى الإنجليزية عند غيابها.
```

#### `adminShop.form.name`

**English (en)**

```text
Name
```

**Arabic (ar)**

```text
الاسم
```

#### `adminShop.form.description`

**English (en)**

```text
Description
```

**Arabic (ar)**

```text
الوصف
```

#### `adminShop.form.redemptionInstructions`

**English (en)**

```text
Redemption instructions
```

**Arabic (ar)**

```text
تعليمات الاستبدال
```

#### `adminShop.form.invalidPrice`

**English (en)**

```text
Enter a valid non-negative whole number price.
```

**Arabic (ar)**

```text
أدخل سعراً صحيحاً غير سالب.
```

#### `adminShop.form.invalidStock`

**English (en)**

```text
Enter a valid non-negative whole stock quantity.
```

**Arabic (ar)**

```text
أدخل كمية مخزون صحيحة غير سالبة.
```

#### `adminShop.form.invalidTranslation`

**English (en)**

```text
Complete the name and description for {locale}.
```

**Arabic (ar)**

```text
أكمل الاسم والوصف للغة {locale}.
```

#### `adminShop.form.translationRequired`

**English (en)**

```text
An English translation is required.
```

**Arabic (ar)**

```text
الترجمة الإنجليزية مطلوبة.
```

#### `adminShop.form.expiryEnabled`

**English (en)**

```text
Enable expiry after purchase
```

**Arabic (ar)**

```text
تفعيل انتهاء الصلاحية بعد الشراء
```

#### `adminShop.form.expiryDays`

**English (en)**

```text
Expiry duration (days)
```

**Arabic (ar)**

```text
مدة الصلاحية (أيام)
```

#### `adminShop.form.expiryDaysHint`

**English (en)**

```text
Purchased rewards expire this many days after purchase.
```

**Arabic (ar)**

```text
تنتهي صلاحية المكافآت المشتراة بعد هذا العدد من الأيام.
```

#### `adminShop.form.invalidExpiryDays`

**English (en)**

```text
Enter a valid expiry duration of at least 1 day.
```

**Arabic (ar)**

```text
أدخل مدة صلاحية صالحة لا تقل عن يوم واحد.
```

#### `adminShop.detail.metaTitle`

**English (en)**

```text
Shop item details
```

**Arabic (ar)**

```text
تفاصيل عنصر المتجر
```

#### `adminShop.detail.eyebrow`

**English (en)**

```text
Shop item
```

**Arabic (ar)**

```text
عنصر المتجر
```

#### `adminShop.detail.detailsTitle`

**English (en)**

```text
Reward information
```

**Arabic (ar)**

```text
معلومات المكافأة
```

#### `adminShop.detail.translationsTitle`

**English (en)**

```text
Translations
```

**Arabic (ar)**

```text
الترجمات
```

#### `adminShop.detail.noTranslations`

**English (en)**

```text
No translations
```

**Arabic (ar)**

```text
لا توجد ترجمات
```

#### `adminShop.detail.price`

**English (en)**

```text
Price
```

**Arabic (ar)**

```text
السعر
```

#### `adminShop.detail.stock`

**English (en)**

```text
Stock
```

**Arabic (ar)**

```text
المخزون
```

#### `adminShop.detail.stockUntracked`

**English (en)**

```text
Not tracked
```

**Arabic (ar)**

```text
غير متتبع
```

#### `adminShop.detail.type`

**English (en)**

```text
Type
```

**Arabic (ar)**

```text
النوع
```

#### `adminShop.detail.status`

**English (en)**

```text
Status
```

**Arabic (ar)**

```text
الحالة
```

#### `adminShop.detail.image`

**English (en)**

```text
Image
```

**Arabic (ar)**

```text
الصورة
```

#### `adminShop.detail.createdAt`

**English (en)**

```text
Created {date}
```

**Arabic (ar)**

```text
أُنشئ في {date}
```

#### `adminShop.detail.updatedAt`

**English (en)**

```text
Updated {date}
```

**Arabic (ar)**

```text
حُدّث في {date}
```

#### `adminShop.detail.outOfStock`

**English (en)**

```text
Out of stock
```

**Arabic (ar)**

```text
غير متوفر في المخزون
```

#### `adminShop.detail.availableStock`

**English (en)**

```text
{count} available
```

**Arabic (ar)**

```text
{count} متاح
```

#### `adminShop.detail.publicLink`

**English (en)**

```text
Open public page
```

**Arabic (ar)**

```text
فتح الصفحة العامة
```

#### `adminShop.detail.createdLabel`

**English (en)**

```text
Created
```

**Arabic (ar)**

```text
تاريخ الإنشاء
```

#### `adminShop.detail.updatedLabel`

**English (en)**

```text
Last updated
```

**Arabic (ar)**

```text
آخر تحديث
```

#### `adminShop.detail.expiry`

**English (en)**

```text
Expiry after purchase
```

**Arabic (ar)**

```text
انتهاء الصلاحية بعد الشراء
```

#### `adminShop.detail.expiryDays`

**English (en)**

```text
{days} days
```

**Arabic (ar)**

```text
{days} يوم
```

#### `adminShop.detail.expiryDisabled`

**English (en)**

```text
No expiry
```

**Arabic (ar)**

```text
بدون انتهاء صلاحية
```

#### `adminShop.messages.created`

**English (en)**

```text
Shop item created.
```

**Arabic (ar)**

```text
تم إنشاء عنصر المتجر.
```

#### `adminShop.messages.saved`

**English (en)**

```text
Shop item saved.
```

**Arabic (ar)**

```text
تم حفظ عنصر المتجر.
```

#### `adminShop.messages.archived`

**English (en)**

```text
Shop item archived.
```

**Arabic (ar)**

```text
تمت أرشفة عنصر المتجر.
```

#### `adminShop.messages.deleted`

**English (en)**

```text
Shop item deleted.
```

**Arabic (ar)**

```text
تم حذف عنصر المتجر.
```

#### `adminShop.messages.orderRefunded`

**English (en)**

```text
Order refunded.
```

**Arabic (ar)**

```text
تم استرداد الطلب.
```

#### `adminShop.messages.inventoryUpdated`

**English (en)**

```text
Inventory updated.
```

**Arabic (ar)**

```text
تم تحديث المخزون.
```

#### `adminShop.messages.adjustmentRecorded`

**English (en)**

```text
Loyalty adjustment recorded.
```

**Arabic (ar)**

```text
تم تسجيل تعديل الولاء.
```

#### `adminShop.delete.title`

**English (en)**

```text
Delete shop item
```

**Arabic (ar)**

```text
حذف عنصر المتجر
```

#### `adminShop.delete.description`

**English (en)**

```text
Delete "{name}"? This cannot be undone.
```

**Arabic (ar)**

```text
حذف "{name}"؟ لا يمكن التراجع عن ذلك.
```

#### `adminShop.delete.hasRecords`

**English (en)**

```text
This item has orders or inventory records and cannot be deleted.
```

**Arabic (ar)**

```text
هذا العنصر مرتبط بطلبات أو مخزون ولا يمكن حذفه.
```

#### `adminShop.delete.submit`

**English (en)**

```text
Delete shop item
```

**Arabic (ar)**

```text
حذف عنصر المتجر
```

#### `adminShop.archive.title`

**English (en)**

```text
Archive shop item
```

**Arabic (ar)**

```text
أرشفة عنصر المتجر
```

#### `adminShop.archive.description`

**English (en)**

```text
Archive "{name}"? It will be hidden from the public shop and marked inactive.
```

**Arabic (ar)**

```text
أرشفة "{name}"؟ سيُخفى من المتجر العام ويُعلّم كغير نشط.
```

#### `adminShop.archive.submit`

**English (en)**

```text
Archive shop item
```

**Arabic (ar)**

```text
أرشفة عنصر المتجر
```

#### `adminShop.orders.metaTitle`

**English (en)**

```text
Shop orders
```

**Arabic (ar)**

```text
طلبات المتجر
```

#### `adminShop.orders.title`

**English (en)**

```text
Shop orders
```

**Arabic (ar)**

```text
طلبات المتجر
```

#### `adminShop.orders.description`

**English (en)**

```text
Review customer reward redemptions and refund orders.
```

**Arabic (ar)**

```text
راجع عمليات استبدال مكافآت العملاء واسترد الطلبات.
```

#### `adminShop.orders.searchPlaceholder`

**English (en)**

```text
Search by item or customer…
```

**Arabic (ar)**

```text
البحث بعنصر أو عميل…
```

#### `adminShop.orders.statusFilter`

**English (en)**

```text
Status
```

**Arabic (ar)**

```text
الحالة
```

#### `adminShop.orders.allStatuses`

**English (en)**

```text
All statuses
```

**Arabic (ar)**

```text
كل الحالات
```

#### `adminShop.orders.emptyTitle`

**English (en)**

```text
No orders yet
```

**Arabic (ar)**

```text
لا توجد طلبات بعد
```

#### `adminShop.orders.emptyDescription`

**English (en)**

```text
Customer purchases will appear here.
```

**Arabic (ar)**

```text
ستظهر مشتريات العملاء هنا.
```

#### `adminShop.orders.noResultsTitle`

**English (en)**

```text
No matching orders
```

**Arabic (ar)**

```text
لا توجد طلبات مطابقة
```

#### `adminShop.orders.noResultsDescription`

**English (en)**

```text
Try changing your search or filters.
```

**Arabic (ar)**

```text
جرّب تغيير البحث أو الفلاتر.
```

#### `adminShop.orders.errorTitle`

**English (en)**

```text
Orders could not be loaded
```

**Arabic (ar)**

```text
تعذر تحميل الطلبات
```

#### `adminShop.orders.customer`

**English (en)**

```text
Customer
```

**Arabic (ar)**

```text
العميل
```

#### `adminShop.orders.item`

**English (en)**

```text
Item
```

**Arabic (ar)**

```text
العنصر
```

#### `adminShop.orders.totalPoints`

**English (en)**

```text
Points
```

**Arabic (ar)**

```text
النقاط
```

#### `adminShop.orders.status`

**English (en)**

```text
Status
```

**Arabic (ar)**

```text
الحالة
```

#### `adminShop.orders.createdAt`

**English (en)**

```text
Ordered
```

**Arabic (ar)**

```text
تاريخ الطلب
```

#### `adminShop.orders.view`

**English (en)**

```text
View order
```

**Arabic (ar)**

```text
عرض الطلب
```

#### `adminShop.orders.orderId`

**English (en)**

```text
Order {id}
```

**Arabic (ar)**

```text
طلب {id}
```

#### `adminShop.orders.redemptionCode`

**English (en)**

```text
Redemption code
```

**Arabic (ar)**

```text
رمز الاستبدال
```

#### `adminShop.orders.inventoryStatus`

**English (en)**

```text
Inventory status
```

**Arabic (ar)**

```text
حالة المخزون
```

#### `adminShop.orders.noInventory`

**English (en)**

```text
No inventory row
```

**Arabic (ar)**

```text
لا يوجد صف مخزون
```

#### `adminShop.orders.refund`

**English (en)**

```text
Refund order
```

**Arabic (ar)**

```text
استرداد الطلب
```

#### `adminShop.orders.refundTitle`

**English (en)**

```text
Refund order
```

**Arabic (ar)**

```text
استرداد الطلب
```

#### `adminShop.orders.refundDescription`

**English (en)**

```text
Refund {points} points to {customer} and revoke the issued reward?
```

**Arabic (ar)**

```text
إعادة {points} نقطة إلى {customer} وإلغاء المكافأة الصادرة؟
```

#### `adminShop.orders.refundNote`

**English (en)**

```text
Refund note
```

**Arabic (ar)**

```text
ملاحظة الاسترداد
```

#### `adminShop.orders.refundNotePlaceholder`

**English (en)**

```text
Optional reason or note
```

**Arabic (ar)**

```text
سبب أو ملاحظة اختيارية
```

#### `adminShop.orders.refundSubmit`

**English (en)**

```text
Refund order
```

**Arabic (ar)**

```text
استرداد الطلب
```

#### `adminShop.orders.back`

**English (en)**

```text
All orders
```

**Arabic (ar)**

```text
كل الطلبات
```

#### `adminShop.orders.customerBalance`

**English (en)**

```text
Customer balance
```

**Arabic (ar)**

```text
رصيد العميل
```

#### `adminShop.inventory.metaTitle`

**English (en)**

```text
Customer inventory
```

**Arabic (ar)**

```text
مخزون العملاء
```

#### `adminShop.inventory.title`

**English (en)**

```text
Customer inventory
```

**Arabic (ar)**

```text
مخزون العملاء
```

#### `adminShop.inventory.description`

**English (en)**

```text
Inspect issued rewards, redemption codes, and statuses.
```

**Arabic (ar)**

```text
افحص المكافآت الصادرة ورموز الاستبدال وحالاتها.
```

#### `adminShop.inventory.searchPlaceholder`

**English (en)**

```text
Search by item, customer, or code…
```

**Arabic (ar)**

```text
البحث بعنصر أو عميل أو رمز…
```

#### `adminShop.inventory.statusFilter`

**English (en)**

```text
Status
```

**Arabic (ar)**

```text
الحالة
```

#### `adminShop.inventory.allStatuses`

**English (en)**

```text
All statuses
```

**Arabic (ar)**

```text
كل الحالات
```

#### `adminShop.inventory.emptyTitle`

**English (en)**

```text
No inventory items yet
```

**Arabic (ar)**

```text
لا توجد عناصر مخزون بعد
```

#### `adminShop.inventory.emptyDescription`

**English (en)**

```text
Rewards issued through shop orders will appear here.
```

**Arabic (ar)**

```text
ستظهر المكافآت الصادرة عبر طلبات المتجر هنا.
```

#### `adminShop.inventory.noResultsTitle`

**English (en)**

```text
No matching inventory items
```

**Arabic (ar)**

```text
لا توجد عناصر مخزون مطابقة
```

#### `adminShop.inventory.noResultsDescription`

**English (en)**

```text
Try changing your search or filters.
```

**Arabic (ar)**

```text
جرّب تغيير البحث أو الفلاتر.
```

#### `adminShop.inventory.errorTitle`

**English (en)**

```text
Inventory could not be loaded
```

**Arabic (ar)**

```text
تعذر تحميل المخزون
```

#### `adminShop.inventory.customer`

**English (en)**

```text
Customer
```

**Arabic (ar)**

```text
العميل
```

#### `adminShop.inventory.item`

**English (en)**

```text
Item
```

**Arabic (ar)**

```text
العنصر
```

#### `adminShop.inventory.status`

**English (en)**

```text
Status
```

**Arabic (ar)**

```text
الحالة
```

#### `adminShop.inventory.acquiredAt`

**English (en)**

```text
Acquired
```

**Arabic (ar)**

```text
تاريخ الحصول
```

#### `adminShop.inventory.expiresAt`

**English (en)**

```text
Expires
```

**Arabic (ar)**

```text
تاريخ الانتهاء
```

#### `adminShop.inventory.redeemedAt`

**English (en)**

```text
Redeemed
```

**Arabic (ar)**

```text
تاريخ الاستبدال
```

#### `adminShop.inventory.redemptionCode`

**English (en)**

```text
Redemption code
```

**Arabic (ar)**

```text
رمز الاستبدال
```

#### `adminShop.inventory.order`

**English (en)**

```text
Order
```

**Arabic (ar)**

```text
الطلب
```

#### `adminShop.inventory.view`

**English (en)**

```text
View inventory item
```

**Arabic (ar)**

```text
عرض عنصر المخزون
```

#### `adminShop.inventory.back`

**English (en)**

```text
All inventory
```

**Arabic (ar)**

```text
كل المخزون
```

#### `adminShop.inventoryDetail.metaTitle`

**English (en)**

```text
Inventory item
```

**Arabic (ar)**

```text
عنصر المخزون
```

#### `adminShop.inventoryDetail.eyebrow`

**English (en)**

```text
Customer inventory
```

**Arabic (ar)**

```text
مخزون العملاء
```

#### `adminShop.inventoryDetail.title`

**English (en)**

```text
Issued reward
```

**Arabic (ar)**

```text
المكافأة الصادرة
```

#### `adminShop.inventoryDetail.customerTitle`

**English (en)**

```text
Customer
```

**Arabic (ar)**

```text
العميل
```

#### `adminShop.inventoryDetail.itemTitle`

**English (en)**

```text
Reward
```

**Arabic (ar)**

```text
المكافأة
```

#### `adminShop.inventoryDetail.detailsTitle`

**English (en)**

```text
Redemption details
```

**Arabic (ar)**

```text
تفاصيل الاستبدال
```

#### `adminShop.inventoryDetail.updateTitle`

**English (en)**

```text
Update inventory
```

**Arabic (ar)**

```text
تحديث المخزون
```

#### `adminShop.inventoryDetail.updateDescription`

**English (en)**

```text
Change the redemption status, code, or expiry date.
```

**Arabic (ar)**

```text
غيّر حالة الاستبدال أو الرمز أو تاريخ الانتهاء.
```

#### `adminShop.inventoryDetail.status`

**English (en)**

```text
Status
```

**Arabic (ar)**

```text
الحالة
```

#### `adminShop.inventoryDetail.redemptionCode`

**English (en)**

```text
Redemption code
```

**Arabic (ar)**

```text
رمز الاستبدال
```

#### `adminShop.inventoryDetail.expiresAt`

**English (en)**

```text
Expiry date
```

**Arabic (ar)**

```text
تاريخ الانتهاء
```

#### `adminShop.inventoryDetail.clearExpiry`

**English (en)**

```text
Clear expiry date
```

**Arabic (ar)**

```text
مسح تاريخ الانتهاء
```

#### `adminShop.inventoryDetail.instructions`

**English (en)**

```text
Redemption instructions
```

**Arabic (ar)**

```text
تعليمات الاستبدال
```

#### `adminShop.inventoryDetail.noInstructions`

**English (en)**

```text
No redemption instructions.
```

**Arabic (ar)**

```text
لا توجد تعليمات استبدال.
```

#### `adminShop.inventoryDetail.save`

**English (en)**

```text
Update inventory
```

**Arabic (ar)**

```text
تحديث المخزون
```

#### `adminShop.transactions.metaTitle`

**English (en)**

```text
Loyalty transactions
```

**Arabic (ar)**

```text
معاملات الولاء
```

#### `adminShop.transactions.title`

**English (en)**

```text
Loyalty transactions
```

**Arabic (ar)**

```text
معاملات الولاء
```

#### `adminShop.transactions.description`

**English (en)**

```text
Description
```

**Arabic (ar)**

```text
الوصف
```

#### `adminShop.transactions.searchPlaceholder`

**English (en)**

```text
Search by customer, item, or description…
```

**Arabic (ar)**

```text
البحث بعميل أو عنصر أو وصف…
```

#### `adminShop.transactions.directionFilter`

**English (en)**

```text
Direction
```

**Arabic (ar)**

```text
الاتجاه
```

#### `adminShop.transactions.allDirections`

**English (en)**

```text
All directions
```

**Arabic (ar)**

```text
كل الاتجاهات
```

#### `adminShop.transactions.typeFilter`

**English (en)**

```text
Transaction type
```

**Arabic (ar)**

```text
نوع المعاملة
```

#### `adminShop.transactions.allTypes`

**English (en)**

```text
All types
```

**Arabic (ar)**

```text
كل الأنواع
```

#### `adminShop.transactions.emptyTitle`

**English (en)**

```text
No transactions yet
```

**Arabic (ar)**

```text
لا توجد معاملات بعد
```

#### `adminShop.transactions.emptyDescription`

**English (en)**

```text
Points earnings, redemptions, refunds, and adjustments will appear here.
```

**Arabic (ar)**

```text
ستظهر هنا النقاط المكتسبة والاستبدالات والاستردادات والتعديلات.
```

#### `adminShop.transactions.noResultsTitle`

**English (en)**

```text
No matching transactions
```

**Arabic (ar)**

```text
لا توجد معاملات مطابقة
```

#### `adminShop.transactions.noResultsDescription`

**English (en)**

```text
Try changing your search or filters.
```

**Arabic (ar)**

```text
جرّب تغيير البحث أو الفلاتر.
```

#### `adminShop.transactions.errorTitle`

**English (en)**

```text
Transactions could not be loaded
```

**Arabic (ar)**

```text
تعذر تحميل المعاملات
```

#### `adminShop.transactions.customer`

**English (en)**

```text
Customer
```

**Arabic (ar)**

```text
العميل
```

#### `adminShop.transactions.type`

**English (en)**

```text
Type
```

**Arabic (ar)**

```text
النوع
```

#### `adminShop.transactions.points`

**English (en)**

```text
Points
```

**Arabic (ar)**

```text
النقاط
```

#### `adminShop.transactions.createdAt`

**English (en)**

```text
Date
```

**Arabic (ar)**

```text
التاريخ
```

#### `adminShop.transactions.createdBy`

**English (en)**

```text
Created by
```

**Arabic (ar)**

```text
أنشئ بواسطة
```

#### `adminShop.transactions.adjustTitle`

**English (en)**

```text
Manual points adjustment
```

**Arabic (ar)**

```text
تعديل نقاط يدوي
```

#### `adminShop.transactions.adjustDescription`

**English (en)**

```text
Record a credit or debit for a customer. The ledger and balance update together.
```

**Arabic (ar)**

```text
سجّل إضافة أو خصماً لعميل. يتم تحديث السجل والرصيد معاً.
```

#### `adminShop.transactions.customerLabel`

**English (en)**

```text
Customer
```

**Arabic (ar)**

```text
العميل
```

#### `adminShop.transactions.customerPlaceholder`

**English (en)**

```text
Select a customer
```

**Arabic (ar)**

```text
اختر عميلاً
```

#### `adminShop.transactions.directionLabel`

**English (en)**

```text
Direction
```

**Arabic (ar)**

```text
الاتجاه
```

#### `adminShop.transactions.pointsLabel`

**English (en)**

```text
Points
```

**Arabic (ar)**

```text
النقاط
```

#### `adminShop.transactions.descriptionLabel`

**English (en)**

```text
Description
```

**Arabic (ar)**

```text
الوصف
```

#### `adminShop.transactions.descriptionPlaceholder`

**English (en)**

```text
Reason for this adjustment
```

**Arabic (ar)**

```text
سبب هذا التعديل
```

#### `adminShop.transactions.adjustSubmit`

**English (en)**

```text
Record adjustment
```

**Arabic (ar)**

```text
تسجيل التعديل
```

#### `adminShop.transactions.credit`

**English (en)**

```text
Credit
```

**Arabic (ar)**

```text
إضافة
```

#### `adminShop.transactions.debit`

**English (en)**

```text
Debit
```

**Arabic (ar)**

```text
خصم
```

#### `adminShop.transactions.system`

**English (en)**

```text
System
```

**Arabic (ar)**

```text
النظام
```

#### `adminShop.transactions.balance`

**English (en)**

```text
Balance: {points}
```

**Arabic (ar)**

```text
الرصيد: {points}
```

#### `adminShop.transactions.orderReference`

**English (en)**

```text
Order {id}
```

**Arabic (ar)**

```text
الطلب {id}
```

#### `adminShop.transactions.claimReference`

**English (en)**

```text
Claim {id}
```

**Arabic (ar)**

```text
المطالبة {id}
```

#### `adminShop.transactions.invalidAdjustment`

**English (en)**

```text
Select a customer, enter a positive points amount, and provide a description.
```

**Arabic (ar)**

```text
اختر عميلاً وأدخل عدد نقاط موجباً وقدّم وصفاً.
```

#### `adminShop.stock.metaTitle`

**English (en)**

```text
Shop stock
```

**Arabic (ar)**

```text
مخزون المتجر
```

#### `adminShop.stock.title`

**English (en)**

```text
Shop stock
```

**Arabic (ar)**

```text
مخزون المتجر
```

#### `adminShop.stock.description`

**English (en)**

```text
Monitor reward stock levels and recent stock movements.
```

**Arabic (ar)**

```text
راقب مستويات مخزون المكافآت وحركات المخزون الأخيرة.
```

#### `adminShop.stock.summaryTracked`

**English (en)**

```text
Tracked items
```

**Arabic (ar)**

```text
العناصر المتتبعة
```

#### `adminShop.stock.summaryOutOfStock`

**English (en)**

```text
Out of stock
```

**Arabic (ar)**

```text
غير متوفر
```

#### `adminShop.stock.summaryUntracked`

**English (en)**

```text
Untracked items
```

**Arabic (ar)**

```text
العناصر غير المتتبعة
```

#### `adminShop.stock.itemsTitle`

**English (en)**

```text
Stock levels
```

**Arabic (ar)**

```text
مستويات المخزون
```

#### `adminShop.stock.emptyItems`

**English (en)**

```text
No shop items yet.
```

**Arabic (ar)**

```text
لا توجد عناصر متجر بعد.
```

#### `adminShop.stock.stockValue`

**English (en)**

```text
{count} in stock
```

**Arabic (ar)**

```text
{count} في المخزون
```

#### `adminShop.stock.stockUntracked`

**English (en)**

```text
Untracked
```

**Arabic (ar)**

```text
غير متتبع
```

#### `adminShop.stock.outOfStock`

**English (en)**

```text
Out of stock
```

**Arabic (ar)**

```text
غير متوفر في المخزون
```

#### `adminShop.stock.movementsTitle`

**English (en)**

```text
Recent stock movements
```

**Arabic (ar)**

```text
حركات المخزون الأخيرة
```

#### `adminShop.stock.movementsDescription`

**English (en)**

```text
Latest purchases and refunds affecting tracked rewards.
```

**Arabic (ar)**

```text
أحدث المشتريات والاستردادات التي تؤثر على المكافآت المتتبعة.
```

#### `adminShop.stock.movementsEmpty`

**English (en)**

```text
No stock movements yet.
```

**Arabic (ar)**

```text
لا توجد حركات مخزون بعد.
```

#### `adminShop.stock.movementPurchased`

**English (en)**

```text
Customer purchase
```

**Arabic (ar)**

```text
شراء عميل
```

#### `adminShop.stock.movementRefunded`

**English (en)**

```text
Refunded order
```

**Arabic (ar)**

```text
طلب مسترد
```

#### `adminShop.stock.movementDate`

**English (en)**

```text
Date
```

**Arabic (ar)**

```text
التاريخ
```

#### `adminShop.stock.movementItem`

**English (en)**

```text
Item
```

**Arabic (ar)**

```text
العنصر
```

#### `adminShop.stock.movementChange`

**English (en)**

```text
Change
```

**Arabic (ar)**

```text
التغيير
```

#### `adminShop.stock.movementOrder`

**English (en)**

```text
Order
```

**Arabic (ar)**

```text
الطلب
```

#### `adminShop.stock.editItem`

**English (en)**

```text
Manage item
```

**Arabic (ar)**

```text
إدارة العنصر
```

#### `adminShop.errors.notFound`

**English (en)**

```text
This shop item does not exist.
```

**Arabic (ar)**

```text
عنصر المتجر هذا غير موجود.
```

#### `adminShop.errors.translationRequired`

**English (en)**

```text
An English translation is required.
```

**Arabic (ar)**

```text
الترجمة الإنجليزية مطلوبة.
```

#### `adminShop.errors.mediaInvalid`

**English (en)**

```text
The selected image is invalid.
```

**Arabic (ar)**

```text
الصورة المحددة غير صالحة.
```

#### `adminShop.errors.hasRecords`

**English (en)**

```text
This shop item has related orders or inventory and cannot be deleted.
```

**Arabic (ar)**

```text
هذا العنصر مرتبط بطلبات أو مخزون ولا يمكن حذفه.
```

#### `adminShop.errors.orderNotFound`

**English (en)**

```text
This order does not exist.
```

**Arabic (ar)**

```text
هذا الطلب غير موجود.
```

#### `adminShop.errors.orderAlreadyRefunded`

**English (en)**

```text
This order has already been refunded.
```

**Arabic (ar)**

```text
تم استرداد هذا الطلب بالفعل.
```

#### `adminShop.errors.orderNotRefundable`

**English (en)**

```text
This order cannot be refunded.
```

**Arabic (ar)**

```text
لا يمكن استرداد هذا الطلب.
```

#### `adminShop.errors.inventoryNotFound`

**English (en)**

```text
This inventory item does not exist.
```

**Arabic (ar)**

```text
عنصر المخزون هذا غير موجود.
```

#### `adminShop.errors.customerRequired`

**English (en)**

```text
Loyalty adjustments can only be applied to customer accounts.
```

**Arabic (ar)**

```text
يمكن تطبيق تعديلات الولاء على حسابات العملاء فقط.
```

#### `adminShop.errors.insufficientPoints`

**English (en)**

```text
The customer does not have enough points for this deduction.
```

**Arabic (ar)**

```text
ليست لدى العميل نقاط كافية لهذا الخصم.
```

#### `adminShop.navigation.backToItems`

**English (en)**

```text
All shop items
```

**Arabic (ar)**

```text
كل عناصر المتجر
```

## Part 6: Administration, access and site operations

Admin overview, access control, users, notifications, announcements, media, site control, and bulk operations.

**469 entries** across 9 sections.

### admin

Admin dashboard, quick access, and navigation groups.

58 entries.

#### `admin.meta.title`

**English (en)**

```text
Dashboard
```

**Arabic (ar)**

```text
لوحة التحكم
```

#### `admin.meta.description`

**English (en)**

```text
Overview of the staff workspace.
```

**Arabic (ar)**

```text
نظرة عامة على مساحة عمل الموظفين.
```

#### `admin.eyebrow`

**English (en)**

```text
Staff workspace
```

**Arabic (ar)**

```text
مساحة عمل الموظفين
```

#### `admin.title`

**English (en)**

```text
Welcome, {name}
```

**Arabic (ar)**

```text
مرحباً، {name}
```

#### `admin.description`

**English (en)**

```text
You are signed in. Administrative tools appear here according to your permissions.
```

**Arabic (ar)**

```text
أنت مسجل الدخول. تظهر الأدوات الإدارية هنا وفقاً لصلاحياتك.
```

#### `admin.labels.status`

**English (en)**

```text
Status
```

**Arabic (ar)**

```text
الحالة
```

#### `admin.labels.role`

**English (en)**

```text
Role
```

**Arabic (ar)**

```text
الدور
```

#### `admin.labels.permissions`

**English (en)**

```text
Permissions
```

**Arabic (ar)**

```text
الصلاحيات
```

#### `admin.values.allPermissions`

**English (en)**

```text
All permissions
```

**Arabic (ar)**

```text
جميع الصلاحيات
```

#### `admin.quickAccess.title`

**English (en)**

```text
Quick access
```

**Arabic (ar)**

```text
وصول سريع
```

#### `admin.quickAccess.description`

**English (en)**

```text
Jump to the areas available to your role.
```

**Arabic (ar)**

```text
انتقل إلى الأقسام المتاحة لدورك.
```

#### `admin.groups.catalog.title`

**English (en)**

```text
Catalogue
```

**Arabic (ar)**

```text
الكتالوج
```

#### `admin.groups.content.title`

**English (en)**

```text
Content
```

**Arabic (ar)**

```text
المحتوى
```

#### `admin.groups.verification.title`

**English (en)**

```text
Verification process
```

**Arabic (ar)**

```text
عملية التحقق
```

#### `admin.groups.administration.title`

**English (en)**

```text
Administration
```

**Arabic (ar)**

```text
الإدارة
```

#### `admin.groups.loyalty.title`

**English (en)**

```text
Loyalty
```

**Arabic (ar)**

```text
الولاء
```

#### `admin.groups.settings.title`

**English (en)**

```text
Settings
```

**Arabic (ar)**

```text
الإعدادات
```

#### `admin.groups.site.title`

**English (en)**

```text
Site control
```

**Arabic (ar)**

```text
التحكم بالموقع
```

#### `admin.entries.products.title`

**English (en)**

```text
Products
```

**Arabic (ar)**

```text
المنتجات
```

#### `admin.entries.products.description`

**English (en)**

```text
Manage product translations and detailed content.
```

**Arabic (ar)**

```text
أدر ترجمات المنتجات ومحتواها التفصيلي.
```

#### `admin.entries.categories.title`

**English (en)**

```text
Categories
```

**Arabic (ar)**

```text
الفئات
```

#### `admin.entries.categories.description`

**English (en)**

```text
Organize products and reviews into categories.
```

**Arabic (ar)**

```text
نظّم المنتجات والمراجعات في فئات.
```

#### `admin.entries.reviews.title`

**English (en)**

```text
Reviews
```

**Arabic (ar)**

```text
المراجعات
```

#### `admin.entries.reviews.description`

**English (en)**

```text
Create, edit, publish, and archive editorial reviews.
```

**Arabic (ar)**

```text
أنشئ مراجعات تحريرية وعدّلها وانشرها وأرشفها.
```

#### `admin.entries.batches.title`

**English (en)**

```text
Batches
```

**Arabic (ar)**

```text
الدفعات
```

#### `admin.entries.batches.description`

**English (en)**

```text
Manage production batches, items, and segments.
```

**Arabic (ar)**

```text
أدر دفعات الإنتاج والعناصر والأجزاء.
```

#### `admin.entries.verifications.title`

**English (en)**

```text
Verifications
```

**Arabic (ar)**

```text
عمليات التحقق
```

#### `admin.entries.verifications.description`

**English (en)**

```text
Inspect product verification history.
```

**Arabic (ar)**

```text
استعرض سجل التحقق من المنتجات.
```

#### `admin.entries.users.title`

**English (en)**

```text
Users
```

**Arabic (ar)**

```text
المستخدمون
```

#### `admin.entries.users.description`

**English (en)**

```text
Manage staff and customer accounts.
```

**Arabic (ar)**

```text
أدر حسابات الموظفين والعملاء.
```

#### `admin.entries.roles.title`

**English (en)**

```text
Roles
```

**Arabic (ar)**

```text
الأدوار
```

#### `admin.entries.roles.description`

**English (en)**

```text
Configure roles and their permissions.
```

**Arabic (ar)**

```text
اضبط الأدوار وصلاحياتها.
```

#### `admin.entries.shop.title`

**English (en)**

```text
Loyalty shop
```

**Arabic (ar)**

```text
متجر الولاء
```

#### `admin.entries.shop.description`

**English (en)**

```text
Manage shop items, orders, and inventory.
```

**Arabic (ar)**

```text
أدر عناصر المتجر والطلبات والمخزون.
```

#### `admin.entries.announcements.title`

**English (en)**

```text
Announcements
```

**Arabic (ar)**

```text
الإعلانات
```

#### `admin.entries.announcements.description`

**English (en)**

```text
Send in-app messages to customers and staff.
```

**Arabic (ar)**

```text
أرسل رسائل داخل التطبيق إلى العملاء والموظفين.
```

#### `admin.entries.claims.title`

**English (en)**

```text
Claims
```

**Arabic (ar)**

```text
المطالبات
```

#### `admin.entries.claims.description`

**English (en)**

```text
Inspect customer product claims and awarded points.
```

**Arabic (ar)**

```text
استعرض مطالبات العملاء للمنتجات والنقاط الممنوحة.
```

#### `admin.entries.invalidations.title`

**English (en)**

```text
Invalidations
```

**Arabic (ar)**

```text
الإبطالات
```

#### `admin.entries.invalidations.description`

**English (en)**

```text
Review invalidated units and segment-wide deactivation history.
```

**Arabic (ar)**

```text
راجع الوحدات المُبطلة وسجل تعطيل الأجزاء بالكامل.
```

#### `admin.entries.media.title`

**English (en)**

```text
Media library
```

**Arabic (ar)**

```text
مكتبة الوسائط
```

#### `admin.entries.media.description`

**English (en)**

```text
Upload and manage images for products and reviews.
```

**Arabic (ar)**

```text
ارفع الصور وأدرها للمنتجات والمراجعات.
```

#### `admin.entries.profile.title`

**English (en)**

```text
My profile
```

**Arabic (ar)**

```text
ملفي الشخصي
```

#### `admin.entries.profile.description`

**English (en)**

```text
Update your personal information, contact details, and staff profile picture.
```

**Arabic (ar)**

```text
حدّث معلوماتك الشخصية وبيانات التواصل وصورة الملف الشخصي للموظفين.
```

#### `admin.entries.shopItems.title`

**English (en)**

```text
Shop items
```

**Arabic (ar)**

```text
عناصر المتجر
```

#### `admin.entries.shopItems.description`

**English (en)**

```text
Create, edit, archive, and price loyalty rewards.
```

**Arabic (ar)**

```text
أنشئ وحرّر وأرشف وحدد أسعار مكافآت الولاء.
```

#### `admin.entries.shopOrders.title`

**English (en)**

```text
Shop orders
```

**Arabic (ar)**

```text
طلبات المتجر
```

#### `admin.entries.shopOrders.description`

**English (en)**

```text
Review customer orders and issue refunds.
```

**Arabic (ar)**

```text
راجع طلبات العملاء وأصدر عمليات الاسترداد.
```

#### `admin.entries.shopInventory.title`

**English (en)**

```text
Customer inventory
```

**Arabic (ar)**

```text
مخزون العملاء
```

#### `admin.entries.shopInventory.description`

**English (en)**

```text
Inspect and update issued rewards and redemption codes.
```

**Arabic (ar)**

```text
افحص وحدّث المكافآت الصادرة ورموز الاستبدال.
```

#### `admin.entries.shopTransactions.title`

**English (en)**

```text
Loyalty transactions
```

**Arabic (ar)**

```text
معاملات الولاء
```

#### `admin.entries.shopTransactions.description`

**English (en)**

```text
Review the points ledger and record manual adjustments.
```

**Arabic (ar)**

```text
راجع سجل النقاط وسجّل التعديلات اليدوية.
```

#### `admin.entries.shopStock.title`

**English (en)**

```text
Shop stock
```

**Arabic (ar)**

```text
مخزون المتجر
```

#### `admin.entries.shopStock.description`

**English (en)**

```text
Monitor stock levels and recent stock movements.
```

**Arabic (ar)**

```text
راقب مستويات المخزون وحركات المخزون الأخيرة.
```

#### `admin.entries.siteControl.title`

**English (en)**

```text
Site control
```

**Arabic (ar)**

```text
التحكم بالموقع
```

#### `admin.entries.siteControl.description`

**English (en)**

```text
Set the public site state and service notice ribbon.
```

**Arabic (ar)**

```text
اضبط حالة الموقع العام وشريط إشعار الخدمة.
```

#### `admin.categories.title`

**English (en)**

```text
Catalogue categories
```

**Arabic (ar)**

```text
فئات الكتالوج
```

#### `admin.categories.description`

**English (en)**

```text
Open a category to review its products, reviews, and translations.
```

**Arabic (ar)**

```text
افتح فئة لمراجعة منتجاتها ومراجعاتها وترجماتها.
```

### permissions

Permission resource and action labels.

65 entries.

#### `permissions.resources.products`

**English (en)**

```text
Products
```

**Arabic (ar)**

```text
المنتجات
```

#### `permissions.resources.batches`

**English (en)**

```text
Batches
```

**Arabic (ar)**

```text
دفعات الإنتاج
```

#### `permissions.resources.tokens`

**English (en)**

```text
Tokens
```

**Arabic (ar)**

```text
الرموز
```

#### `permissions.resources.verifications`

**English (en)**

```text
Verifications
```

**Arabic (ar)**

```text
عمليات التحقق
```

#### `permissions.resources.reviews`

**English (en)**

```text
Reviews
```

**Arabic (ar)**

```text
المراجعات
```

#### `permissions.resources.users`

**English (en)**

```text
Users
```

**Arabic (ar)**

```text
المستخدمون
```

#### `permissions.resources.roles`

**English (en)**

```text
Roles
```

**Arabic (ar)**

```text
الأدوار
```

#### `permissions.resources.categories`

**English (en)**

```text
Categories
```

**Arabic (ar)**

```text
الفئات
```

#### `permissions.resources.shop_items`

**English (en)**

```text
Shop items
```

**Arabic (ar)**

```text
عناصر المتجر
```

#### `permissions.resources.shop_orders`

**English (en)**

```text
Shop orders
```

**Arabic (ar)**

```text
طلبات المتجر
```

#### `permissions.resources.user_inventory`

**English (en)**

```text
Customer inventory
```

**Arabic (ar)**

```text
مخزون العملاء
```

#### `permissions.resources.user_transactions`

**English (en)**

```text
Customer transactions
```

**Arabic (ar)**

```text
معاملات العملاء
```

#### `permissions.resources.loyalty_transactions`

**English (en)**

```text
Loyalty transactions
```

**Arabic (ar)**

```text
معاملات الولاء
```

#### `permissions.resources.announcements`

**English (en)**

```text
Announcements
```

**Arabic (ar)**

```text
الإعلانات
```

#### `permissions.resources.site_control`

**English (en)**

```text
Site control
```

**Arabic (ar)**

```text
التحكم بالموقع
```

#### `permissions.actions.products.read`

**English (en)**

```text
Read products
```

**Arabic (ar)**

```text
عرض المنتجات
```

#### `permissions.actions.products.create`

**English (en)**

```text
Create products
```

**Arabic (ar)**

```text
إنشاء المنتجات
```

#### `permissions.actions.products.update`

**English (en)**

```text
Update products
```

**Arabic (ar)**

```text
تعديل المنتجات
```

#### `permissions.actions.products.archive`

**English (en)**

```text
Archive products
```

**Arabic (ar)**

```text
أرشفة المنتجات
```

#### `permissions.actions.products.delete`

**English (en)**

```text
Delete products
```

**Arabic (ar)**

```text
حذف المنتجات
```

#### `permissions.actions.batches.read`

**English (en)**

```text
Read batches
```

**Arabic (ar)**

```text
عرض دفعات الإنتاج
```

#### `permissions.actions.batches.create`

**English (en)**

```text
Create batches
```

**Arabic (ar)**

```text
إنشاء دفعات الإنتاج
```

#### `permissions.actions.batches.update`

**English (en)**

```text
Update batches
```

**Arabic (ar)**

```text
تعديل دفعات الإنتاج
```

#### `permissions.actions.batches.archive`

**English (en)**

```text
Archive batches
```

**Arabic (ar)**

```text
أرشفة دفعات الإنتاج
```

#### `permissions.actions.batches.delete`

**English (en)**

```text
Delete batches
```

**Arabic (ar)**

```text
حذف دفعات الإنتاج
```

#### `permissions.actions.batches.generate_tokens`

**English (en)**

```text
Generate tokens
```

**Arabic (ar)**

```text
إنشاء الرموز
```

#### `permissions.actions.tokens.read`

**English (en)**

```text
Read tokens
```

**Arabic (ar)**

```text
عرض الرموز
```

#### `permissions.actions.tokens.revoke`

**English (en)**

```text
Revoke tokens
```

**Arabic (ar)**

```text
إلغاء الرموز
```

#### `permissions.actions.verifications.read`

**English (en)**

```text
Read verifications
```

**Arabic (ar)**

```text
عرض عمليات التحقق
```

#### `permissions.actions.verifications.revoke`

**English (en)**

```text
Revoke claims
```

**Arabic (ar)**

```text
إلغاء المطالبات
```

#### `permissions.actions.reviews.read`

**English (en)**

```text
Read reviews
```

**Arabic (ar)**

```text
عرض المراجعات
```

#### `permissions.actions.reviews.create`

**English (en)**

```text
Create reviews
```

**Arabic (ar)**

```text
إنشاء المراجعات
```

#### `permissions.actions.reviews.update`

**English (en)**

```text
Update reviews
```

**Arabic (ar)**

```text
تعديل المراجعات
```

#### `permissions.actions.reviews.archive`

**English (en)**

```text
Archive reviews
```

**Arabic (ar)**

```text
أرشفة المراجعات
```

#### `permissions.actions.reviews.delete`

**English (en)**

```text
Delete reviews
```

**Arabic (ar)**

```text
حذف المراجعات
```

#### `permissions.actions.users.read`

**English (en)**

```text
Read users
```

**Arabic (ar)**

```text
عرض المستخدمين
```

#### `permissions.actions.users.create`

**English (en)**

```text
Create users
```

**Arabic (ar)**

```text
إنشاء المستخدمين
```

#### `permissions.actions.users.update`

**English (en)**

```text
Update users
```

**Arabic (ar)**

```text
تعديل المستخدمين
```

#### `permissions.actions.users.suspend`

**English (en)**

```text
Suspend users
```

**Arabic (ar)**

```text
إيقاف المستخدمين
```

#### `permissions.actions.users.delete`

**English (en)**

```text
Delete users
```

**Arabic (ar)**

```text
حذف المستخدمين
```

#### `permissions.actions.users.assign_role`

**English (en)**

```text
Assign roles
```

**Arabic (ar)**

```text
تعيين الأدوار
```

#### `permissions.actions.roles.read`

**English (en)**

```text
Read roles
```

**Arabic (ar)**

```text
عرض الأدوار
```

#### `permissions.actions.roles.create`

**English (en)**

```text
Create roles
```

**Arabic (ar)**

```text
إنشاء الأدوار
```

#### `permissions.actions.roles.update`

**English (en)**

```text
Update roles
```

**Arabic (ar)**

```text
تعديل الأدوار
```

#### `permissions.actions.roles.delete`

**English (en)**

```text
Delete roles
```

**Arabic (ar)**

```text
حذف الأدوار
```

#### `permissions.actions.categories.read`

**English (en)**

```text
Read categories
```

**Arabic (ar)**

```text
عرض الفئات
```

#### `permissions.actions.categories.create`

**English (en)**

```text
Create categories
```

**Arabic (ar)**

```text
إنشاء الفئات
```

#### `permissions.actions.categories.update`

**English (en)**

```text
Update categories
```

**Arabic (ar)**

```text
تعديل الفئات
```

#### `permissions.actions.categories.archive`

**English (en)**

```text
Archive categories
```

**Arabic (ar)**

```text
أرشفة الفئات
```

#### `permissions.actions.categories.delete`

**English (en)**

```text
Delete categories
```

**Arabic (ar)**

```text
حذف الفئات
```

#### `permissions.actions.shop_items.read`

**English (en)**

```text
Read shop items
```

**Arabic (ar)**

```text
عرض عناصر المتجر
```

#### `permissions.actions.shop_items.create`

**English (en)**

```text
Create shop items
```

**Arabic (ar)**

```text
إنشاء عناصر المتجر
```

#### `permissions.actions.shop_items.update`

**English (en)**

```text
Update shop items
```

**Arabic (ar)**

```text
تعديل عناصر المتجر
```

#### `permissions.actions.shop_items.archive`

**English (en)**

```text
Archive shop items
```

**Arabic (ar)**

```text
أرشفة عناصر المتجر
```

#### `permissions.actions.shop_items.delete`

**English (en)**

```text
Delete shop items
```

**Arabic (ar)**

```text
حذف عناصر المتجر
```

#### `permissions.actions.shop_orders.read`

**English (en)**

```text
Read shop orders
```

**Arabic (ar)**

```text
عرض طلبات المتجر
```

#### `permissions.actions.shop_orders.refund`

**English (en)**

```text
Refund shop orders
```

**Arabic (ar)**

```text
استرداد طلبات المتجر
```

#### `permissions.actions.user_inventory.read`

**English (en)**

```text
Read customer inventory
```

**Arabic (ar)**

```text
عرض مخزون العملاء
```

#### `permissions.actions.user_inventory.update`

**English (en)**

```text
Update customer inventory
```

**Arabic (ar)**

```text
تحديث مخزون العملاء
```

#### `permissions.actions.user_transactions.read`

**English (en)**

```text
Read customer transactions
```

**Arabic (ar)**

```text
عرض معاملات العملاء
```

#### `permissions.actions.loyalty_transactions.adjust`

**English (en)**

```text
Adjust loyalty transactions
```

**Arabic (ar)**

```text
تعديل معاملات الولاء
```

#### `permissions.actions.announcements.read`

**English (en)**

```text
Read announcements
```

**Arabic (ar)**

```text
قراءة الإعلانات
```

#### `permissions.actions.announcements.create`

**English (en)**

```text
Send announcements
```

**Arabic (ar)**

```text
إرسال الإعلانات
```

#### `permissions.actions.site_control.read`

**English (en)**

```text
Read site control
```

**Arabic (ar)**

```text
قراءة التحكم بالموقع
```

#### `permissions.actions.site_control.update`

**English (en)**

```text
Update site control
```

**Arabic (ar)**

```text
تحديث التحكم بالموقع
```

### roles

Role management, permissions editor, and errors.

50 entries.

#### `roles.eyebrow`

**English (en)**

```text
Administration
```

**Arabic (ar)**

```text
الإدارة
```

#### `roles.list.title`

**English (en)**

```text
Roles & permissions
```

**Arabic (ar)**

```text
الأدوار والصلاحيات
```

#### `roles.list.description`

**English (en)**

```text
Create permission classes and control which operations each staff role can perform.
```

**Arabic (ar)**

```text
أنشئ فئات صلاحيات وتحكم في العمليات التي يمكن لكل دور من أدوار الموظفين تنفيذها.
```

#### `roles.list.searchPlaceholder`

**English (en)**

```text
Search roles…
```

**Arabic (ar)**

```text
ابحث في الأدوار…
```

#### `roles.list.errorTitle`

**English (en)**

```text
Roles could not be loaded
```

**Arabic (ar)**

```text
تعذر تحميل الأدوار
```

#### `roles.list.emptyTitle`

**English (en)**

```text
No roles yet
```

**Arabic (ar)**

```text
لا توجد أدوار بعد
```

#### `roles.list.emptyDescription`

**English (en)**

```text
Create a role to start assigning permissions to staff accounts.
```

**Arabic (ar)**

```text
أنشئ دورًا لبدء تعيين الصلاحيات لحسابات الموظفين.
```

#### `roles.list.noResultsTitle`

**English (en)**

```text
No matching roles
```

**Arabic (ar)**

```text
لا توجد أدوار مطابقة
```

#### `roles.list.noResultsDescription`

**English (en)**

```text
Try a different search term.
```

**Arabic (ar)**

```text
جرّب عبارة بحث مختلفة.
```

#### `roles.card.level`

**English (en)**

```text
Level {level}
```

**Arabic (ar)**

```text
المستوى {level}
```

#### `roles.card.permissions`

**English (en)**

```text
Permissions: {count}
```

**Arabic (ar)**

```text
الصلاحيات: {count}
```

#### `roles.card.assignedUsers`

**English (en)**

```text
Assigned users: {count}
```

**Arabic (ar)**

```text
المستخدمون المعيّنون: {count}
```

#### `roles.card.updated`

**English (en)**

```text
Last updated {date}
```

**Arabic (ar)**

```text
آخر تحديث {date}
```

#### `roles.actions.create`

**English (en)**

```text
New role
```

**Arabic (ar)**

```text
دور جديد
```

#### `roles.actions.view`

**English (en)**

```text
View role
```

**Arabic (ar)**

```text
عرض الدور
```

#### `roles.actions.edit`

**English (en)**

```text
Edit role
```

**Arabic (ar)**

```text
تعديل الدور
```

#### `roles.actions.delete`

**English (en)**

```text
Delete role
```

**Arabic (ar)**

```text
حذف الدور
```

#### `roles.actions.back`

**English (en)**

```text
All roles
```

**Arabic (ar)**

```text
كل الأدوار
```

#### `roles.actions.cancel`

**English (en)**

```text
Cancel
```

**Arabic (ar)**

```text
إلغاء
```

#### `roles.actions.save`

**English (en)**

```text
Save role
```

**Arabic (ar)**

```text
حفظ الدور
```

#### `roles.fields.label`

**English (en)**

```text
Role name
```

**Arabic (ar)**

```text
اسم الدور
```

#### `roles.fields.labelPlaceholder`

**English (en)**

```text
Operations manager
```

**Arabic (ar)**

```text
مدير العمليات
```

#### `roles.fields.level`

**English (en)**

```text
Administrative level
```

**Arabic (ar)**

```text
المستوى الإداري
```

#### `roles.fields.levelHint`

**English (en)**

```text
Higher levels represent greater authority. Non-root managers can only create and manage roles below their own level.
```

**Arabic (ar)**

```text
تمثل المستويات الأعلى سلطة أكبر. لا يمكن للمديرين غير الرئيسيين إنشاء أو إدارة إلا الأدوار الأدنى من مستواهم.
```

#### `roles.fields.permissions`

**English (en)**

```text
Permissions
```

**Arabic (ar)**

```text
الصلاحيات
```

#### `roles.fields.permissionsDescription`

**English (en)**

```text
Enable the operations this role can perform. New roles start with every permission disabled.
```

**Arabic (ar)**

```text
فعّل العمليات التي يمكن لهذا الدور تنفيذها. تبدأ الأدوار الجديدة وكل الصلاحيات معطلة.
```

#### `roles.create.title`

**English (en)**

```text
New role
```

**Arabic (ar)**

```text
دور جديد
```

#### `roles.create.description`

**English (en)**

```text
Name the permission class, set its administrative level, and select its permissions.
```

**Arabic (ar)**

```text
سمِّ فئة الصلاحيات وحدد مستواها الإداري واختر صلاحياتها.
```

#### `roles.create.submit`

**English (en)**

```text
Create role
```

**Arabic (ar)**

```text
إنشاء الدور
```

#### `roles.edit.title`

**English (en)**

```text
Edit role
```

**Arabic (ar)**

```text
تعديل الدور
```

#### `roles.edit.description`

**English (en)**

```text
Update this role's name, level, and permissions.
```

**Arabic (ar)**

```text
حدّث اسم هذا الدور ومستواه وصلاحياته.
```

#### `roles.edit.submit`

**English (en)**

```text
Save role
```

**Arabic (ar)**

```text
حفظ الدور
```

#### `roles.edit.noPermission`

**English (en)**

```text
You can only edit roles below your administrative level.
```

**Arabic (ar)**

```text
لا يمكنك تعديل إلا الأدوار التي تقع دون مستواك الإداري.
```

#### `roles.detail.created`

**English (en)**

```text
Created {date}
```

**Arabic (ar)**

```text
أُنشئ {date}
```

#### `roles.detail.updated`

**English (en)**

```text
Last updated {date}
```

**Arabic (ar)**

```text
آخر تحديث {date}
```

#### `roles.detail.permissionsTitle`

**English (en)**

```text
Permissions
```

**Arabic (ar)**

```text
الصلاحيات
```

#### `roles.detail.permissionsSummary`

**English (en)**

```text
{enabled} of {total} permissions enabled
```

**Arabic (ar)**

```text
تم تفعيل {enabled} من أصل {total} صلاحية
```

#### `roles.detail.assignedUsersTitle`

**English (en)**

```text
Assigned users
```

**Arabic (ar)**

```text
المستخدمون المعيّنون
```

#### `roles.detail.assignedUsersDescription`

**English (en)**

```text
Staff accounts currently using this role.
```

**Arabic (ar)**

```text
حسابات الموظفين التي تستخدم هذا الدور حاليًا.
```

#### `roles.detail.noAssignedUsers`

**English (en)**

```text
No users are assigned to this role.
```

**Arabic (ar)**

```text
لا يوجد مستخدمون معيّنون لهذا الدور.
```

#### `roles.delete.title`

**English (en)**

```text
Delete role
```

**Arabic (ar)**

```text
حذف الدور
```

#### `roles.delete.description`

**English (en)**

```text
Delete the role "{label}"? This cannot be undone.
```

**Arabic (ar)**

```text
هل تريد حذف الدور "{label}"؟ لا يمكن التراجع عن ذلك.
```

#### `roles.delete.inUse`

**English (en)**

```text
This role is assigned to users. Reassign those users before deleting the role.
```

**Arabic (ar)**

```text
هذا الدور معيّن لمستخدمين. أعد تعيين أولئك المستخدمين قبل حذف الدور.
```

#### `roles.delete.submit`

**English (en)**

```text
Delete role
```

**Arabic (ar)**

```text
حذف الدور
```

#### `roles.messages.saved`

**English (en)**

```text
Role saved.
```

**Arabic (ar)**

```text
تم حفظ الدور.
```

#### `roles.messages.deleted`

**English (en)**

```text
Role deleted.
```

**Arabic (ar)**

```text
تم حذف الدور.
```

#### `roles.form.invalid`

**English (en)**

```text
Enter a role name and a non-negative administrative level.
```

**Arabic (ar)**

```text
أدخل اسم دور ومستوى إداريًا غير سالب.
```

#### `roles.errors.notFound`

**English (en)**

```text
This role does not exist.
```

**Arabic (ar)**

```text
هذا الدور غير موجود.
```

#### `roles.errors.labelTaken`

**English (en)**

```text
A role with this name already exists.
```

**Arabic (ar)**

```text
يوجد دور بهذا الاسم بالفعل.
```

#### `roles.errors.inUse`

**English (en)**

```text
This role is still assigned to users and cannot be deleted.
```

**Arabic (ar)**

```text
هذا الدور ما زال معيّنًا لمستخدمين ولا يمكن حذفه.
```

### users

User management, forms, filters, and errors.

70 entries.

#### `users.eyebrow`

**English (en)**

```text
Administration
```

**Arabic (ar)**

```text
الإدارة
```

#### `users.list.title`

**English (en)**

```text
Users
```

**Arabic (ar)**

```text
المستخدمون
```

#### `users.list.description`

**English (en)**

```text
Manage staff accounts, customers created through claims, roles, and account status.
```

**Arabic (ar)**

```text
إدارة حسابات الموظفين والعملاء الذين أُنشئوا عبر المطالبات والأدوار وحالة الحسابات.
```

#### `users.list.searchPlaceholder`

**English (en)**

```text
Search by name, email, or phone…
```

**Arabic (ar)**

```text
ابحث بالاسم أو البريد الإلكتروني أو الهاتف…
```

#### `users.list.errorTitle`

**English (en)**

```text
Users could not be loaded
```

**Arabic (ar)**

```text
تعذر تحميل المستخدمين
```

#### `users.list.emptyTitle`

**English (en)**

```text
No users yet
```

**Arabic (ar)**

```text
لا يوجد مستخدمون بعد
```

#### `users.list.emptyDescription`

**English (en)**

```text
Staff accounts you create will appear here.
```

**Arabic (ar)**

```text
ستظهر هنا حسابات الموظفين التي تنشئها.
```

#### `users.list.noResultsTitle`

**English (en)**

```text
No matching users
```

**Arabic (ar)**

```text
لا يوجد مستخدمون مطابقون
```

#### `users.list.noResultsDescription`

**English (en)**

```text
Try changing your search or filters.
```

**Arabic (ar)**

```text
جرّب تغيير البحث أو عوامل التصفية.
```

#### `users.filters.accountType`

**English (en)**

```text
Account type
```

**Arabic (ar)**

```text
نوع الحساب
```

#### `users.filters.status`

**English (en)**

```text
Status
```

**Arabic (ar)**

```text
الحالة
```

#### `users.filters.role`

**English (en)**

```text
Role
```

**Arabic (ar)**

```text
الدور
```

#### `users.filters.allTypes`

**English (en)**

```text
All account types
```

**Arabic (ar)**

```text
كل أنواع الحسابات
```

#### `users.filters.allStatuses`

**English (en)**

```text
All statuses
```

**Arabic (ar)**

```text
كل الحالات
```

#### `users.filters.allRoles`

**English (en)**

```text
All roles
```

**Arabic (ar)**

```text
كل الأدوار
```

#### `users.filters.noRole`

**English (en)**

```text
No role
```

**Arabic (ar)**

```text
بدون دور
```

#### `users.types.staff`

**English (en)**

```text
Staff
```

**Arabic (ar)**

```text
موظف
```

#### `users.types.customer`

**English (en)**

```text
Customer
```

**Arabic (ar)**

```text
عميل
```

#### `users.types.root`

**English (en)**

```text
Root
```

**Arabic (ar)**

```text
مسؤول رئيسي
```

#### `users.card.role`

**English (en)**

```text
Role: {role}
```

**Arabic (ar)**

```text
الدور: {role}
```

#### `users.card.none`

**English (en)**

```text
No role
```

**Arabic (ar)**

```text
بدون دور
```

#### `users.card.created`

**English (en)**

```text
Created {date}
```

**Arabic (ar)**

```text
أُنشئ {date}
```

#### `users.card.updated`

**English (en)**

```text
Last updated {date}
```

**Arabic (ar)**

```text
آخر تحديث {date}
```

#### `users.actions.create`

**English (en)**

```text
New staff user
```

**Arabic (ar)**

```text
موظف جديد
```

#### `users.actions.back`

**English (en)**

```text
All users
```

**Arabic (ar)**

```text
كل المستخدمين
```

#### `users.actions.cancel`

**English (en)**

```text
Cancel
```

**Arabic (ar)**

```text
إلغاء
```

#### `users.actions.view`

**English (en)**

```text
View user
```

**Arabic (ar)**

```text
عرض المستخدم
```

#### `users.actions.edit`

**English (en)**

```text
Edit user
```

**Arabic (ar)**

```text
تعديل المستخدم
```

#### `users.actions.delete`

**English (en)**

```text
Delete user
```

**Arabic (ar)**

```text
حذف المستخدم
```

#### `users.actions.setStatus`

**English (en)**

```text
Set {status}
```

**Arabic (ar)**

```text
تعيين {status}
```

#### `users.actions.save`

**English (en)**

```text
Save changes
```

**Arabic (ar)**

```text
حفظ التغييرات
```

#### `users.fields.email`

**English (en)**

```text
Email address
```

**Arabic (ar)**

```text
البريد الإلكتروني
```

#### `users.fields.fullName`

**English (en)**

```text
Full name
```

**Arabic (ar)**

```text
الاسم الكامل
```

#### `users.fields.fullNamePlaceholder`

**English (en)**

```text
Sara Ahmed
```

**Arabic (ar)**

```text
سارة أحمد
```

#### `users.fields.jobTitle`

**English (en)**

```text
Job title
```

**Arabic (ar)**

```text
المسمى الوظيفي
```

#### `users.fields.jobTitlePlaceholder`

**English (en)**

```text
Operations coordinator
```

**Arabic (ar)**

```text
منسق العمليات
```

#### `users.fields.role`

**English (en)**

```text
Role
```

**Arabic (ar)**

```text
الدور
```

#### `users.fields.status`

**English (en)**

```text
Account status
```

**Arabic (ar)**

```text
حالة الحساب
```

#### `users.fields.phone`

**English (en)**

```text
Phone number
```

**Arabic (ar)**

```text
رقم الهاتف
```

#### `users.fields.registration`

**English (en)**

```text
Registration status
```

**Arabic (ar)**

```text
حالة التسجيل
```

#### `users.fields.points`

**English (en)**

```text
Available loyalty points
```

**Arabic (ar)**

```text
نقاط الولاء المتاحة
```

#### `users.fields.created`

**English (en)**

```text
Created
```

**Arabic (ar)**

```text
تاريخ الإنشاء
```

#### `users.fields.updated`

**English (en)**

```text
Last updated
```

**Arabic (ar)**

```text
آخر تحديث
```

#### `users.fields.noRole`

**English (en)**

```text
No role
```

**Arabic (ar)**

```text
بدون دور
```

#### `users.create.title`

**English (en)**

```text
New staff user
```

**Arabic (ar)**

```text
موظف جديد
```

#### `users.create.description`

**English (en)**

```text
Create a staff account and assign its role. The user signs in with an email OTP.
```

**Arabic (ar)**

```text
أنشئ حساب موظف وعيّن دوره. يسجّل المستخدم الدخول برمز تحقق يُرسل إلى بريده الإلكتروني.
```

#### `users.create.staffNotice`

**English (en)**

```text
Only staff accounts can be created here. Customer accounts are created when a customer claims a product.
```

**Arabic (ar)**

```text
لا يمكن إنشاء سوى حسابات الموظفين هنا. تُنشأ حسابات العملاء عند قيام العميل بالمطالبة بمنتج.
```

#### `users.create.submit`

**English (en)**

```text
Create staff user
```

**Arabic (ar)**

```text
إنشاء حساب موظف
```

#### `users.edit.title`

**English (en)**

```text
Edit user
```

**Arabic (ar)**

```text
تعديل المستخدم
```

#### `users.edit.description`

**English (en)**

```text
Update this account's details, role assignment, and status.
```

**Arabic (ar)**

```text
حدّث بيانات هذا الحساب وتعيين دوره وحالته.
```

#### `users.detail.detailsTitle`

**English (en)**

```text
Account information
```

**Arabic (ar)**

```text
معلومات الحساب
```

#### `users.detail.accessTitle`

**English (en)**

```text
Access and role
```

**Arabic (ar)**

```text
الوصول والدور
```

#### `users.detail.rootNotice`

**English (en)**

```text
Root users bypass ordinary role permissions.
```

**Arabic (ar)**

```text
يتجاوز المسؤولون الرئيسيون صلاحيات الأدوار العادية.
```

#### `users.detail.customerNotice`

**English (en)**

```text
Customer accounts cannot be assigned roles.
```

**Arabic (ar)**

```text
لا يمكن تعيين أدوار لحسابات العملاء.
```

#### `users.detail.noEditableFields`

**English (en)**

```text
You do not have permission to change any fields on this account.
```

**Arabic (ar)**

```text
ليست لديك صلاحية لتغيير أي حقل في هذا الحساب.
```

#### `users.delete.title`

**English (en)**

```text
Delete user
```

**Arabic (ar)**

```text
حذف المستخدم
```

#### `users.delete.description`

**English (en)**

```text
Delete "{name}"? This cannot be undone.
```

**Arabic (ar)**

```text
هل تريد حذف "{name}"؟ لا يمكن التراجع عن ذلك.
```

#### `users.delete.submit`

**English (en)**

```text
Delete user
```

**Arabic (ar)**

```text
حذف المستخدم
```

#### `users.messages.saved`

**English (en)**

```text
User saved.
```

**Arabic (ar)**

```text
تم حفظ المستخدم.
```

#### `users.messages.statusUpdated`

**English (en)**

```text
User status updated.
```

**Arabic (ar)**

```text
تم تحديث حالة المستخدم.
```

#### `users.messages.deleted`

**English (en)**

```text
User deleted.
```

**Arabic (ar)**

```text
تم حذف المستخدم.
```

#### `users.form.invalid`

**English (en)**

```text
Enter a full name and valid email address.
```

**Arabic (ar)**

```text
أدخل الاسم الكامل وبريدًا إلكترونيًا صالحًا.
```

#### `users.form.invalidProfile`

**English (en)**

```text
Enter a full name.
```

**Arabic (ar)**

```text
أدخل الاسم الكامل.
```

#### `users.form.invalidCustomer`

**English (en)**

```text
Enter a full name.
```

**Arabic (ar)**

```text
أدخل الاسم الكامل.
```

#### `users.errors.notFound`

**English (en)**

```text
This user does not exist.
```

**Arabic (ar)**

```text
هذا المستخدم غير موجود.
```

#### `users.errors.emailTaken`

**English (en)**

```text
This email address is already used by another account.
```

**Arabic (ar)**

```text
هذا البريد الإلكتروني مستخدم بالفعل في حساب آخر.
```

#### `users.errors.hasRecords`

**English (en)**

```text
This user has related history and cannot be deleted.
```

**Arabic (ar)**

```text
لدى هذا المستخدم سجلات مرتبطة ولا يمكن حذفه.
```

#### `users.errors.customerRole`

**English (en)**

```text
Customer accounts cannot be assigned roles.
```

**Arabic (ar)**

```text
لا يمكن تعيين أدوار لحسابات العملاء.
```

#### `users.errors.selfDelete`

**English (en)**

```text
You cannot delete your own account.
```

**Arabic (ar)**

```text
لا يمكنك حذف حسابك.
```

#### `users.errors.selfStatus`

**English (en)**

```text
You cannot suspend or disable your own account.
```

**Arabic (ar)**

```text
لا يمكنك إيقاف حسابك أو تعطيله.
```

### notifications

In-app notification center, types, and actions.

36 entries.

#### `notifications.meta.title`

**English (en)**

```text
Notifications
```

**Arabic (ar)**

```text
الإشعارات
```

#### `notifications.meta.description`

**English (en)**

```text
Updates about your account, claims, and orders.
```

**Arabic (ar)**

```text
تحديثات حول حسابك ومطالباتك وطلباتك.
```

#### `notifications.eyebrow`

**English (en)**

```text
Your inbox
```

**Arabic (ar)**

```text
صندوق الوارد
```

#### `notifications.title`

**English (en)**

```text
Notifications
```

**Arabic (ar)**

```text
الإشعارات
```

#### `notifications.description`

**English (en)**

```text
Updates about your account, claims, and orders.
```

**Arabic (ar)**

```text
تحديثات حول حسابك ومطالباتك وطلباتك.
```

#### `notifications.unseenCount`

**English (en)**

```text
{count} unseen
```

**Arabic (ar)**

```text
{count} غير مقروء
```

#### `notifications.allSeen`

**English (en)**

```text
All caught up
```

**Arabic (ar)**

```text
لا يوجد جديد
```

#### `notifications.actions.markAllSeen`

**English (en)**

```text
Mark all as seen
```

**Arabic (ar)**

```text
تعليم الكل كمقروء
```

#### `notifications.actions.markSeen`

**English (en)**

```text
Mark as seen
```

**Arabic (ar)**

```text
تعليم كمقروء
```

#### `notifications.actions.open`

**English (en)**

```text
Open
```

**Arabic (ar)**

```text
فتح
```

#### `notifications.status.new`

**English (en)**

```text
New
```

**Arabic (ar)**

```text
جديد
```

#### `notifications.status.seen`

**English (en)**

```text
Seen
```

**Arabic (ar)**

```text
مقروء
```

#### `notifications.list.label`

**English (en)**

```text
Notifications list
```

**Arabic (ar)**

```text
قائمة الإشعارات
```

#### `notifications.list.loading`

**English (en)**

```text
Loading notifications…
```

**Arabic (ar)**

```text
جارٍ تحميل الإشعارات…
```

#### `notifications.list.errorTitle`

**English (en)**

```text
Notifications could not be loaded
```

**Arabic (ar)**

```text
تعذر تحميل الإشعارات
```

#### `notifications.list.emptyTitle`

**English (en)**

```text
No notifications yet
```

**Arabic (ar)**

```text
لا توجد إشعارات بعد
```

#### `notifications.list.emptyDescription`

**English (en)**

```text
Updates about your claims, orders, and account will appear here.
```

**Arabic (ar)**

```text
ستظهر هنا التحديثات المتعلقة بمطالباتك وطلباتك وحسابك.
```

#### `notifications.types.claim.created.title`

**English (en)**

```text
Claim confirmed
```

**Arabic (ar)**

```text
تم تأكيد المطالبة
```

#### `notifications.types.claim.created.description`

**English (en)**

```text
Your product claim was confirmed and {points} loyalty points were added to your account.
```

**Arabic (ar)**

```text
تم تأكيد مطالبة المنتج وأُضيفت {points} نقطة ولاء إلى حسابك.
```

#### `notifications.types.claim.created.descriptionNoPoints`

**English (en)**

```text
Your product claim was confirmed.
```

**Arabic (ar)**

```text
تم تأكيد مطالبة المنتج.
```

#### `notifications.types.claim.revoked.title`

**English (en)**

```text
Claim revoked
```

**Arabic (ar)**

```text
تم إلغاء المطالبة
```

#### `notifications.types.claim.revoked.description`

**English (en)**

```text
A product claim was revoked and {points} loyalty points were reversed.
```

**Arabic (ar)**

```text
تم إلغاء مطالبة منتج وعُكست {points} نقطة ولاء.
```

#### `notifications.types.claim.revoked.descriptionNoPoints`

**English (en)**

```text
A product claim was revoked.
```

**Arabic (ar)**

```text
تم إلغاء مطالبة منتج.
```

#### `notifications.types.claim.unrevoked.title`

**English (en)**

```text
Claim unrevoked
```

**Arabic (ar)**

```text
تمت إعادة تفعيل المطالبة
```

#### `notifications.types.claim.unrevoked.description`

**English (en)**

```text
A product claim was unrevoked and {points} loyalty points were returned to your account.
```

**Arabic (ar)**

```text
تمت إعادة تفعيل مطالبة منتج وأُعيدت {points} نقطة ولاء إلى حسابك.
```

#### `notifications.types.claim.unrevoked.descriptionNoPoints`

**English (en)**

```text
A product claim was unrevoked.
```

**Arabic (ar)**

```text
تمت إعادة تفعيل مطالبة منتج.
```

#### `notifications.types.unknown.title`

**English (en)**

```text
Notification
```

**Arabic (ar)**

```text
إشعار
```

#### `notifications.types.unknown.description`

**English (en)**

```text
You have a new notification.
```

**Arabic (ar)**

```text
لديك إشعار جديد.
```

#### `notifications.types.announcement.title`

**English (en)**

```text
Announcement
```

**Arabic (ar)**

```text
إعلان
```

#### `notifications.types.announcement.description`

**English (en)**

```text
You have a new announcement.
```

**Arabic (ar)**

```text
لديك إعلان جديد.
```

#### `notifications.types.announcement.fallbackNotice`

**English (en)**

```text
This announcement is not available in this language yet, so it is showing the {locale} version.
```

**Arabic (ar)**

```text
هذا الإعلان غير متاح بهذه اللغة بعد، لذا تُعرض نسخة {locale}.
```

#### `notifications.types.shop.order_created.title`

**English (en)**

```text
Order completed
```

**Arabic (ar)**

```text
تم إكمال الطلب
```

#### `notifications.types.shop.order_created.description`

**English (en)**

```text
Your shop redemption was completed and {points} loyalty points were redeemed.
```

**Arabic (ar)**

```text
تم إكمال استبدال المتجر وخصم {points} نقطة ولاء.
```

#### `notifications.types.shop.order_refunded.title`

**English (en)**

```text
Order refunded
```

**Arabic (ar)**

```text
تم استرداد الطلب
```

#### `notifications.types.shop.order_refunded.description`

**English (en)**

```text
Your order was refunded and {points} loyalty points were returned to your account.
```

**Arabic (ar)**

```text
تم استرداد طلبك وإعادة {points} نقطة ولاء إلى حسابك.
```

#### `notifications.errors.notFound`

**English (en)**

```text
This notification does not exist.
```

**Arabic (ar)**

```text
هذا الإشعار غير موجود.
```

### announcements

Announcement management, audiences, fields, and feedback.

34 entries.

#### `announcements.meta.title`

**English (en)**

```text
Announcements
```

**Arabic (ar)**

```text
الإعلانات
```

#### `announcements.meta.description`

**English (en)**

```text
Send in-app announcements to customers and staff.
```

**Arabic (ar)**

```text
إرسال إعلانات داخل التطبيق إلى العملاء والموظفين.
```

#### `announcements.management.eyebrow`

**English (en)**

```text
Site control
```

**Arabic (ar)**

```text
التحكم بالموقع
```

#### `announcements.management.title`

**English (en)**

```text
Announcements
```

**Arabic (ar)**

```text
الإعلانات
```

#### `announcements.management.description`

**English (en)**

```text
Send in-app messages to customers, staff, or everyone.
```

**Arabic (ar)**

```text
أرسل رسائل داخل التطبيق إلى العملاء أو الموظفين أو الجميع.
```

#### `announcements.management.errorTitle`

**English (en)**

```text
Announcements could not be loaded
```

**Arabic (ar)**

```text
تعذر تحميل الإعلانات
```

#### `announcements.management.emptyTitle`

**English (en)**

```text
No announcements yet
```

**Arabic (ar)**

```text
لا توجد إعلانات بعد
```

#### `announcements.management.emptyDescription`

**English (en)**

```text
Sent announcements will appear here.
```

**Arabic (ar)**

```text
ستظهر الإعلانات المرسلة هنا.
```

#### `announcements.management.noTranslations`

**English (en)**

```text
No translations
```

**Arabic (ar)**

```text
لا توجد ترجمات
```

#### `announcements.management.recipients`

**English (en)**

```text
{count} recipients
```

**Arabic (ar)**

```text
{count} مستلم
```

#### `announcements.management.sentAt`

**English (en)**

```text
Sent {date}
```

**Arabic (ar)**

```text
أُرسل في {date}
```

#### `announcements.audience.all`

**English (en)**

```text
Everyone
```

**Arabic (ar)**

```text
الجميع
```

#### `announcements.audience.customers`

**English (en)**

```text
Customers
```

**Arabic (ar)**

```text
العملاء
```

#### `announcements.audience.staff`

**English (en)**

```text
Staff
```

**Arabic (ar)**

```text
الموظفون
```

#### `announcements.actions.create`

**English (en)**

```text
New announcement
```

**Arabic (ar)**

```text
إعلان جديد
```

#### `announcements.actions.back`

**English (en)**

```text
All announcements
```

**Arabic (ar)**

```text
جميع الإعلانات
```

#### `announcements.actions.cancel`

**English (en)**

```text
Cancel
```

**Arabic (ar)**

```text
إلغاء
```

#### `announcements.fields.audience`

**English (en)**

```text
Audience
```

**Arabic (ar)**

```text
الجمهور
```

#### `announcements.fields.ctaUrl`

**English (en)**

```text
Call-to-action URL
```

**Arabic (ar)**

```text
رابط الإجراء
```

#### `announcements.fields.ctaUrlPlaceholder`

**English (en)**

```text
/account or https://example.com
```

**Arabic (ar)**

```text
/account أو https://example.com
```

#### `announcements.fields.title`

**English (en)**

```text
Title
```

**Arabic (ar)**

```text
العنوان
```

#### `announcements.fields.description`

**English (en)**

```text
Description
```

**Arabic (ar)**

```text
الوصف
```

#### `announcements.fields.ctaLabel`

**English (en)**

```text
Call-to-action label
```

**Arabic (ar)**

```text
نص الإجراء
```

#### `announcements.fields.ctaLabelPlaceholder`

**English (en)**

```text
Open my account
```

**Arabic (ar)**

```text
افتح حسابي
```

#### `announcements.fields.translationHint`

**English (en)**

```text
Fill in the title and description to include this translation. Leave all fields blank to omit it. English is required.
```

**Arabic (ar)**

```text
أدخل العنوان والوصف لتضمين هذه الترجمة. اترك جميع الحقول فارغة لاستبعادها. الترجمة الإنجليزية مطلوبة.
```

#### `announcements.create.title`

**English (en)**

```text
New announcement
```

**Arabic (ar)**

```text
إعلان جديد
```

#### `announcements.create.description`

**English (en)**

```text
Write the message, choose who receives it, and add an optional call to action.
```

**Arabic (ar)**

```text
اكتب الرسالة واختر من سيستلمها وأضف إجراءً اختيارياً.
```

#### `announcements.create.submit`

**English (en)**

```text
Send announcement
```

**Arabic (ar)**

```text
إرسال الإعلان
```

#### `announcements.messages.sent`

**English (en)**

```text
Announcement sent to {count} recipients.
```

**Arabic (ar)**

```text
أُرسل الإعلان إلى {count} مستلم.
```

#### `announcements.form.invalidTranslation`

**English (en)**

```text
Enter the title and description for the {locale} translation, or clear all of its fields.
```

**Arabic (ar)**

```text
أدخل العنوان والوصف لترجمة {locale}، أو امسح جميع حقولها.
```

#### `announcements.form.translationRequired`

**English (en)**

```text
Add at least one translation, including English.
```

**Arabic (ar)**

```text
أضف ترجمة واحدة على الأقل، بما في ذلك الإنجليزية.
```

#### `announcements.form.englishRequired`

**English (en)**

```text
An English translation is required.
```

**Arabic (ar)**

```text
الترجمة الإنجليزية مطلوبة.
```

#### `announcements.form.ctaUrlInvalid`

**English (en)**

```text
Enter an internal path starting with / or a valid http(s) URL.
```

**Arabic (ar)**

```text
أدخل مساراً داخلياً يبدأ بـ / أو رابط http(s) صالحاً.
```

#### `announcements.form.ctaLabelRequired`

**English (en)**

```text
Add a call-to-action label for at least one translation.
```

**Arabic (ar)**

```text
أضف نص إجراء لترجمة واحدة على الأقل.
```

### media

Media library, upload form, picker, and feedback.

67 entries.

#### `media.meta.title`

**English (en)**

```text
Media library
```

**Arabic (ar)**

```text
مكتبة الوسائط
```

#### `media.meta.description`

**English (en)**

```text
Upload and manage images for products and reviews.
```

**Arabic (ar)**

```text
ارفع الصور وأدرها للمنتجات والمراجعات.
```

#### `media.eyebrow`

**English (en)**

```text
Content management
```

**Arabic (ar)**

```text
إدارة المحتوى
```

#### `media.title`

**English (en)**

```text
Media library
```

**Arabic (ar)**

```text
مكتبة الوسائط
```

#### `media.description`

**English (en)**

```text
Upload images, manage their titles and alt text, and copy URLs for use across the platform.
```

**Arabic (ar)**

```text
ارفع الصور وأدر عناوينها ونصوصها البديلة وانسخ الروابط لاستخدامها في المنصة.
```

#### `media.uploadTitle`

**English (en)**

```text
Upload image
```

**Arabic (ar)**

```text
رفع صورة
```

#### `media.uploadDescription`

**English (en)**

```text
Add an image to the library. You can then select it when editing products or reviews.
```

**Arabic (ar)**

```text
أضف صورة إلى المكتبة لتتمكن من اختيارها عند تعديل المنتجات أو المراجعات.
```

#### `media.searchPlaceholder`

**English (en)**

```text
Search by file name, title, or alt text…
```

**Arabic (ar)**

```text
ابحث باسم الملف أو العنوان أو النص البديل…
```

#### `media.form.hint`

**English (en)**

```text
JPEG, PNG, WebP, GIF, or AVIF. Max {maxSize} MB and {maxDimension}px per side.
```

**Arabic (ar)**

```text
JPEG أو PNG أو WebP أو GIF أو AVIF. الحد الأقصى {maxSize} ميغابايت و{maxDimension} بكسل لكل جانب.
```

#### `media.form.file`

**English (en)**

```text
Image file
```

**Arabic (ar)**

```text
ملف الصورة
```

#### `media.form.fileRequired`

**English (en)**

```text
Choose an image file to upload.
```

**Arabic (ar)**

```text
اختر ملف صورة للرفع.
```

#### `media.form.title`

**English (en)**

```text
Title
```

**Arabic (ar)**

```text
العنوان
```

#### `media.form.titlePlaceholder`

**English (en)**

```text
Optional title for the image
```

**Arabic (ar)**

```text
عنوان اختياري للصورة
```

#### `media.form.alt`

**English (en)**

```text
Alt text
```

**Arabic (ar)**

```text
النص البديل
```

#### `media.form.altPlaceholder`

**English (en)**

```text
Describe what is in the image
```

**Arabic (ar)**

```text
صف ما تحتويه الصورة
```

#### `media.form.submit`

**English (en)**

```text
Upload image
```

**Arabic (ar)**

```text
رفع الصورة
```

#### `media.list.errorTitle`

**English (en)**

```text
Media could not be loaded
```

**Arabic (ar)**

```text
تعذر تحميل الوسائط
```

#### `media.list.emptyTitle`

**English (en)**

```text
No media yet
```

**Arabic (ar)**

```text
لا توجد وسائط بعد
```

#### `media.list.emptyDescription`

**English (en)**

```text
Upload an image to start building the media library.
```

**Arabic (ar)**

```text
ارفع صورة لبدء بناء مكتبة الوسائط.
```

#### `media.list.noResultsTitle`

**English (en)**

```text
No matching media
```

**Arabic (ar)**

```text
لا توجد وسائط مطابقة
```

#### `media.list.noResultsDescription`

**English (en)**

```text
Try a different search term.
```

**Arabic (ar)**

```text
جرّب كلمة بحث مختلفة.
```

#### `media.card.dimensionsLabel`

**English (en)**

```text
Dimensions
```

**Arabic (ar)**

```text
الأبعاد
```

#### `media.card.dimensions`

**English (en)**

```text
{width} × {height} px
```

**Arabic (ar)**

```text
{width} × {height} بكسل
```

#### `media.card.sizeLabel`

**English (en)**

```text
File size
```

**Arabic (ar)**

```text
حجم الملف
```

#### `media.card.fileSizeKb`

**English (en)**

```text
{size} KB
```

**Arabic (ar)**

```text
{size} كيلوبايت
```

#### `media.card.fileSizeMb`

**English (en)**

```text
{size} MB
```

**Arabic (ar)**

```text
{size} ميغابايت
```

#### `media.card.altLabel`

**English (en)**

```text
Alt text
```

**Arabic (ar)**

```text
النص البديل
```

#### `media.card.uploadedLabel`

**English (en)**

```text
Uploaded
```

**Arabic (ar)**

```text
تاريخ الرفع
```

#### `media.actions.copyUrl`

**English (en)**

```text
Copy URL
```

**Arabic (ar)**

```text
نسخ الرابط
```

#### `media.actions.copied`

**English (en)**

```text
Image URL copied.
```

**Arabic (ar)**

```text
تم نسخ رابط الصورة.
```

#### `media.actions.edit`

**English (en)**

```text
Edit details
```

**Arabic (ar)**

```text
تعديل التفاصيل
```

#### `media.actions.delete`

**English (en)**

```text
Delete
```

**Arabic (ar)**

```text
حذف
```

#### `media.actions.cancel`

**English (en)**

```text
Cancel
```

**Arabic (ar)**

```text
إلغاء
```

#### `media.edit.title`

**English (en)**

```text
Edit media details
```

**Arabic (ar)**

```text
تعديل تفاصيل الوسائط
```

#### `media.edit.description`

**English (en)**

```text
Update the title and alt text used for this image.
```

**Arabic (ar)**

```text
حدّث العنوان والنص البديل المستخدمين لهذه الصورة.
```

#### `media.edit.submit`

**English (en)**

```text
Save changes
```

**Arabic (ar)**

```text
حفظ التغييرات
```

#### `media.delete.title`

**English (en)**

```text
Delete image?
```

**Arabic (ar)**

```text
حذف الصورة؟
```

#### `media.delete.description`

**English (en)**

```text
Delete "{name}"? This cannot be undone.
```

**Arabic (ar)**

```text
حذف "{name}"؟ لا يمكن التراجع عن هذا الإجراء.
```

#### `media.delete.submit`

**English (en)**

```text
Delete image
```

**Arabic (ar)**

```text
حذف الصورة
```

#### `media.messages.uploaded`

**English (en)**

```text
Image uploaded.
```

**Arabic (ar)**

```text
تم رفع الصورة.
```

#### `media.messages.updated`

**English (en)**

```text
Media details updated.
```

**Arabic (ar)**

```text
تم تحديث تفاصيل الوسائط.
```

#### `media.messages.deleted`

**English (en)**

```text
Image deleted.
```

**Arabic (ar)**

```text
تم حذف الصورة.
```

#### `media.picker.title`

**English (en)**

```text
Media library
```

**Arabic (ar)**

```text
مكتبة الوسائط
```

#### `media.picker.description`

**English (en)**

```text
Choose an image from the library.
```

**Arabic (ar)**

```text
اختر صورة من المكتبة.
```

#### `media.picker.choose`

**English (en)**

```text
Choose image
```

**Arabic (ar)**

```text
اختيار صورة
```

#### `media.picker.change`

**English (en)**

```text
Change image
```

**Arabic (ar)**

```text
تغيير الصورة
```

#### `media.picker.remove`

**English (en)**

```text
Remove
```

**Arabic (ar)**

```text
إزالة
```

#### `media.picker.empty`

**English (en)**

```text
No image selected.
```

**Arabic (ar)**

```text
لم تُختر صورة.
```

#### `media.picker.searchPlaceholder`

**English (en)**

```text
Search media…
```

**Arabic (ar)**

```text
ابحث في الوسائط…
```

#### `media.picker.uploadToggle`

**English (en)**

```text
Upload new image
```

**Arabic (ar)**

```text
رفع صورة جديدة
```

#### `media.picker.permissionNotice`

**English (en)**

```text
You need permission to read the media library to choose an image.
```

**Arabic (ar)**

```text
تحتاج إلى صلاحية قراءة مكتبة الوسائط لاختيار صورة.
```

#### `media.picker.emptyTitle`

**English (en)**

```text
No images available
```

**Arabic (ar)**

```text
لا توجد صور متاحة
```

#### `media.picker.emptyDescription`

**English (en)**

```text
Upload an image in the media library first.
```

**Arabic (ar)**

```text
ارفع صورة في مكتبة الوسائط أولاً.
```

#### `media.picker.noResultsTitle`

**English (en)**

```text
No matching images
```

**Arabic (ar)**

```text
لا توجد صور مطابقة
```

#### `media.picker.noResultsDescription`

**English (en)**

```text
Try a different search term.
```

**Arabic (ar)**

```text
جرّب كلمة بحث مختلفة.
```

#### `media.picker.altLabel`

**English (en)**

```text
Alt text: {alt}
```

**Arabic (ar)**

```text
النص البديل: {alt}
```

#### `media.picker.noAlt`

**English (en)**

```text
No alt text
```

**Arabic (ar)**

```text
لا يوجد نص بديل
```

#### `media.picker.close`

**English (en)**

```text
Close
```

**Arabic (ar)**

```text
إغلاق
```

#### `media.errors.notFound`

**English (en)**

```text
This media item does not exist.
```

**Arabic (ar)**

```text
عنصر الوسائط هذا غير موجود.
```

#### `media.errors.fileRequired`

**English (en)**

```text
Choose an image file to upload.
```

**Arabic (ar)**

```text
اختر ملف صورة للرفع.
```

#### `media.errors.fileTooLarge`

**English (en)**

```text
This image is too large. Choose a smaller file.
```

**Arabic (ar)**

```text
هذه الصورة كبيرة جداً. اختر ملفاً أصغر.
```

#### `media.errors.unsupportedType`

**English (en)**

```text
Unsupported image type. Use JPEG, PNG, WebP, GIF, or AVIF.
```

**Arabic (ar)**

```text
نوع الصورة غير مدعوم. استخدم JPEG أو PNG أو WebP أو GIF أو AVIF.
```

#### `media.errors.invalidImage`

**English (en)**

```text
This file is not a valid image or has unsupported dimensions.
```

**Arabic (ar)**

```text
هذا الملف ليس صورة صالحة أو أبعاده غير مدعومة.
```

#### `media.errors.invalidMetadata`

**English (en)**

```text
Check the title and alt text and try again.
```

**Arabic (ar)**

```text
تحقق من العنوان والنص البديل وحاول مرة أخرى.
```

#### `media.errors.inUse`

**English (en)**

```text
This image is used by a product or review. Remove that usage before deleting it.
```

**Arabic (ar)**

```text
هذه الصورة مستخدمة في منتج أو مراجعة. أزل استخدامها قبل حذفها.
```

#### `media.errors.copyFailed`

**English (en)**

```text
The image URL could not be copied.
```

**Arabic (ar)**

```text
تعذر نسخ رابط الصورة.
```

#### `media.errors.storage`

**English (en)**

```text
Media storage is unavailable right now.
```

**Arabic (ar)**

```text
تخزين الوسائط غير متاح حالياً.
```

### siteControl

Site states, service ribbon, status fields, and admin form.

43 entries.

#### `siteControl.meta.title`

**English (en)**

```text
Site control
```

**Arabic (ar)**

```text
التحكم بالموقع
```

#### `siteControl.meta.description`

**English (en)**

```text
Manage public site availability, the service notice ribbon, and site-wide announcements.
```

**Arabic (ar)**

```text
أدر حالة الموقع العام وشريط إشعار الخدمة والإعلانات الخاصة بالموقع.
```

#### `siteControl.eyebrow`

**English (en)**

```text
Site settings
```

**Arabic (ar)**

```text
إعدادات الموقع
```

#### `siteControl.title`

**English (en)**

```text
Site control
```

**Arabic (ar)**

```text
التحكم بالموقع
```

#### `siteControl.description`

**English (en)**

```text
Control whether the public website is live, shows a coming soon page, or is under maintenance. You can also show a service notice ribbon at the top of every page.
```

**Arabic (ar)**

```text
تحكم في ما إذا كان الموقع العام متاحاً بشكل طبيعي أو يعرض صفحة قريباً أو قيد الصيانة. يمكنك أيضاً عرض شريط إشعار خدمة أعلى جميع الصفحات.
```

#### `siteControl.ribbonLabel`

**English (en)**

```text
Service notice
```

**Arabic (ar)**

```text
إشعار الخدمة
```

#### `siteControl.sections.state.title`

**English (en)**

```text
Public site state
```

**Arabic (ar)**

```text
حالة الموقع العام
```

#### `siteControl.sections.state.description`

**English (en)**

```text
Choose what public visitors and signed-in customers see. Signed-in staff retain access to public pages and administration.
```

**Arabic (ar)**

```text
اختر ما يراه الزوار غير المسجلين والعملاء المسجلون. يحتفظ الموظفون المسجلون بالوصول إلى الصفحات العامة ولوحة الإدارة.
```

#### `siteControl.sections.ribbon.title`

**English (en)**

```text
Service notice ribbon
```

**Arabic (ar)**

```text
شريط إشعار الخدمة
```

#### `siteControl.sections.ribbon.description`

**English (en)**

```text
Show a custom message bar at the very top of the page across the site.
```

**Arabic (ar)**

```text
اعرض رسالة مخصصة في أعلى الصفحة عبر الموقع.
```

#### `siteControl.states.live.title`

**English (en)**

```text
Live
```

**Arabic (ar)**

```text
متاح
```

#### `siteControl.states.live.description`

**English (en)**

```text
The public website works normally and all public pages are available.
```

**Arabic (ar)**

```text
يعمل الموقع العام بشكل طبيعي وجميع الصفحات العامة متاحة.
```

#### `siteControl.states.coming_soon.title`

**English (en)**

```text
Coming soon
```

**Arabic (ar)**

```text
قريباً
```

#### `siteControl.states.coming_soon.description`

**English (en)**

```text
Public pages show the coming soon page. Product verification remains available so QR codes can still be checked.
```

**Arabic (ar)**

```text
تعرض الصفحات العامة صفحة قريباً. يبقى التحقق من المنتج متاحاً لفحص رموز QR.
```

#### `siteControl.states.maintenance.title`

**English (en)**

```text
Under maintenance
```

**Arabic (ar)**

```text
قيد الصيانة
```

#### `siteControl.states.maintenance.description`

**English (en)**

```text
All public routes, including product verification, show the maintenance page. Sign-in and staff administration stay available.
```

**Arabic (ar)**

```text
تعرض جميع المسارات العامة، بما في ذلك التحقق من المنتج، صفحة الصيانة. يبقى تسجيل الدخول ولوحة الإدارة متاحين.
```

#### `siteControl.status.ribbonOn`

**English (en)**

```text
Ribbon on
```

**Arabic (ar)**

```text
الشريط مفعّل
```

#### `siteControl.status.ribbonOff`

**English (en)**

```text
Ribbon off
```

**Arabic (ar)**

```text
الشريط متوقف
```

#### `siteControl.fields.ribbonEnabled`

**English (en)**

```text
Show service notice ribbon
```

**Arabic (ar)**

```text
عرض شريط إشعار الخدمة
```

#### `siteControl.fields.ribbonEnabledHint`

**English (en)**

```text
Display the ribbon at the top of the site while it is switched on.
```

**Arabic (ar)**

```text
اعرض الشريط أعلى الموقع أثناء تفعيله.
```

#### `siteControl.fields.ribbonMessageLabel`

**English (en)**

```text
Ribbon message ({locale})
```

**Arabic (ar)**

```text
رسالة الشريط ({locale})
```

#### `siteControl.fields.ribbonMessagePlaceholder`

**English (en)**

```text
Write a short service notice…
```

**Arabic (ar)**

```text
اكتب إشعار خدمة قصيراً…
```

#### `siteControl.fields.ribbonHint`

**English (en)**

```text
Messages are shown in the visitor's language, falling back to English. English is required when the ribbon or any message is enabled. Up to {max} characters per language.
```

**Arabic (ar)**

```text
تُعرض الرسائل بلغة الزائر مع الرجوع إلى الإنجليزية عند عدم توفرها. الإنجليزية مطلوبة عند تفعيل الشريط أو إضافة أي رسالة. حتى {max} حرفاً لكل لغة.
```

#### `siteControl.form.englishRequired`

**English (en)**

```text
Add an English ribbon message before enabling the ribbon or saving another language message.
```

**Arabic (ar)**

```text
أضف رسالة شريط بالإنجليزية قبل تفعيل الشريط أو حفظ رسالة بلغة أخرى.
```

#### `siteControl.form.messageTooLong`

**English (en)**

```text
The {locale} ribbon message must be {max} characters or fewer.
```

**Arabic (ar)**

```text
يجب ألا تتجاوز رسالة الشريط باللغة {locale} {max} حرفاً.
```

#### `siteControl.actions.save`

**English (en)**

```text
Save site control
```

**Arabic (ar)**

```text
حفظ إعدادات الموقع
```

#### `siteControl.readOnlyTitle`

**English (en)**

```text
Read-only access
```

**Arabic (ar)**

```text
وصول للقراءة فقط
```

#### `siteControl.readOnlyDescription`

**English (en)**

```text
You can view site control settings, but changing them requires the site_control_update permission.
```

**Arabic (ar)**

```text
يمكنك عرض إعدادات التحكم بالموقع، لكن تعديلها يتطلب صلاحية site_control_update.
```

#### `siteControl.updatedAt`

**English (en)**

```text
Last updated {date}
```

**Arabic (ar)**

```text
آخر تحديث {date}
```

#### `siteControl.messages.saved`

**English (en)**

```text
Site control settings saved.
```

**Arabic (ar)**

```text
تم حفظ إعدادات التحكم بالموقع.
```

#### `siteControl.pages.staffLogin`

**English (en)**

```text
Staff sign in
```

**Arabic (ar)**

```text
دخول الموظفين
```

#### `siteControl.pages.comingSoon.metaTitle`

**English (en)**

```text
Coming soon
```

**Arabic (ar)**

```text
قريباً
```

#### `siteControl.pages.comingSoon.metaDescription`

**English (en)**

```text
The public website is coming soon.
```

**Arabic (ar)**

```text
الموقع العام قريباً.
```

#### `siteControl.pages.comingSoon.eyebrow`

**English (en)**

```text
Coming soon
```

**Arabic (ar)**

```text
قريباً
```

#### `siteControl.pages.comingSoon.title`

**English (en)**

```text
We're getting ready to launch
```

**Arabic (ar)**

```text
نستعد لإطلاق الموقع
```

#### `siteControl.pages.comingSoon.description`

**English (en)**

```text
Our public website is being prepared. Please check back soon for the full catalogue, reviews, and rewards.
```

**Arabic (ar)**

```text
نعمل على تجهيز الموقع العام. يرجى العودة قريباً للاطلاع على الكتالوج والمراجعات والمكافآت.
```

#### `siteControl.pages.comingSoon.verificationTitle`

**English (en)**

```text
Product verification is still available
```

**Arabic (ar)**

```text
التحقق من المنتج ما زال متاحاً
```

#### `siteControl.pages.comingSoon.verificationDescription`

**English (en)**

```text
QR code and security code verification remains active while the site is being prepared.
```

**Arabic (ar)**

```text
يبقى التحقق من رمز QR ورمز الأمان مفعّلاً أثناء تجهيز الموقع.
```

#### `siteControl.pages.maintenance.metaTitle`

**English (en)**

```text
Under maintenance
```

**Arabic (ar)**

```text
قيد الصيانة
```

#### `siteControl.pages.maintenance.metaDescription`

**English (en)**

```text
The public website is temporarily under maintenance.
```

**Arabic (ar)**

```text
الموقع العام قيد الصيانة مؤقتاً.
```

#### `siteControl.pages.maintenance.eyebrow`

**English (en)**

```text
Service maintenance
```

**Arabic (ar)**

```text
صيانة الخدمة
```

#### `siteControl.pages.maintenance.title`

**English (en)**

```text
We'll be back shortly
```

**Arabic (ar)**

```text
سنعود قريباً
```

#### `siteControl.pages.maintenance.description`

**English (en)**

```text
The public website is temporarily unavailable while we complete scheduled maintenance. Please try again soon.
```

**Arabic (ar)**

```text
الموقع العام غير متاح مؤقتاً أثناء إجراء الصيانة المجدولة. يرجى المحاولة مرة أخرى قريباً.
```

### bulk

Central bulk CSV operation templates, results, and errors.

46 entries.

#### `bulk.downloadTemplate`

**English (en)**

```text
Download CSV template
```

**Arabic (ar)**

```text
تنزيل قالب CSV
```

#### `bulk.uploadLabel`

**English (en)**

```text
CSV file
```

**Arabic (ar)**

```text
ملف CSV
```

#### `bulk.uploadHint`

**English (en)**

```text
CSV file: column names in row 1, per-column configuration/explanation row in row 2, one unit per row from row 2 down (up to {max} data rows).
```

**Arabic (ar)**

```text
ملف CSV: أسماء الأعمدة في الصف 1، وصف الإعداد/الشرح لكل عمود في الصف 2، ووحدة واحدة في كل صف بدءًا من الصف 2 (حتى {max} صف بيانات).
```

#### `bulk.fileRequired`

**English (en)**

```text
Choose a CSV file to upload.
```

**Arabic (ar)**

```text
اختر ملف CSV للرفع.
```

#### `bulk.submit`

**English (en)**

```text
Run bulk operation
```

**Arabic (ar)**

```text
تنفيذ العملية الجماعية
```

#### `bulk.resultsTitle`

**English (en)**

```text
Bulk operation results
```

**Arabic (ar)**

```text
نتائج العملية الجماعية
```

#### `bulk.summary`

**English (en)**

```text
{succeeded} succeeded · {failed} failed of {total}
```

**Arabic (ar)**

```text
{succeeded} ناجحة · {failed} فاشلة من {total}
```

#### `bulk.downloadResults`

**English (en)**

```text
Download results CSV
```

**Arabic (ar)**

```text
تنزيل نتائج CSV
```

#### `bulk.lineNumber`

**English (en)**

```text
Line {line}
```

**Arabic (ar)**

```text
السطر {line}
```

#### `bulk.pointsResult`

**English (en)**

```text
{points} points
```

**Arabic (ar)**

```text
{points} نقطة
```

#### `bulk.countsResult`

**English (en)**

```text
{succeeded} affected · {skipped} skipped
```

**Arabic (ar)**

```text
{succeeded} متأثر · {skipped} متخطى
```

#### `bulk.messages.completed`

**English (en)**

```text
Bulk operation finished: {succeeded} succeeded, {failed} failed.
```

**Arabic (ar)**

```text
اكتملت العملية الجماعية: {succeeded} ناجحة، {failed} فاشلة.
```

#### `bulk.status.success`

**English (en)**

```text
Succeeded
```

**Arabic (ar)**

```text
ناجح
```

#### `bulk.status.partial`

**English (en)**

```text
Partial
```

**Arabic (ar)**

```text
جزئي
```

#### `bulk.status.failed`

**English (en)**

```text
Failed
```

**Arabic (ar)**

```text
فشل
```

#### `bulk.csv.line`

**English (en)**

```text
line
```

**Arabic (ar)**

```text
السطر
```

#### `bulk.csv.input`

**English (en)**

```text
input
```

**Arabic (ar)**

```text
الإدخال
```

#### `bulk.csv.status`

**English (en)**

```text
status
```

**Arabic (ar)**

```text
الحالة
```

#### `bulk.csv.resourceId`

**English (en)**

```text
resource_id
```

**Arabic (ar)**

```text
معرّف المورد
```

#### `bulk.csv.points`

**English (en)**

```text
points
```

**Arabic (ar)**

```text
النقاط
```

#### `bulk.csv.succeededCount`

**English (en)**

```text
affected
```

**Arabic (ar)**

```text
المتأثر
```

#### `bulk.csv.skippedCount`

**English (en)**

```text
skipped
```

**Arabic (ar)**

```text
المتخطى
```

#### `bulk.csv.error`

**English (en)**

```text
error
```

**Arabic (ar)**

```text
الخطأ
```

#### `bulk.csv.processType`

**English (en)**

```text
process_type
```

**Arabic (ar)**

```text
نوع العملية
```

#### `bulk.csv.outputCode`

**English (en)**

```text
output_code
```

**Arabic (ar)**

```text
الكود الناتج
```

#### `bulk.errors.fileEmpty`

**English (en)**

```text
The uploaded CSV file is empty.
```

**Arabic (ar)**

```text
ملف CSV المرفوع فارغ.
```

#### `bulk.errors.invalidHeader`

**English (en)**

```text
The CSV header is missing required columns.
```

**Arabic (ar)**

```text
صف عنوان CSV يفتقد أعمدة مطلوبة.
```

#### `bulk.errors.tooManyLines`

**English (en)**

```text
The CSV contains too many rows. Upload at most 500 rows.
```

**Arabic (ar)**

```text
يحتوي CSV على صفوف كثيرة جدًا. ارفع 500 صف كحد أقصى.
```

#### `bulk.errors.invalidProcessType`

**English (en)**

```text
Unknown process type in this CSV row.
```

**Arabic (ar)**

```text
نوع العملية غير معروف في صف CSV هذا.
```

#### `bulk.errors.invalidConfig`

**English (en)**

```text
The CSV configuration row contains values that are too long.
```

**Arabic (ar)**

```text
يحتوي صف إعدادات CSV على قيم طويلة جدًا.
```

#### `bulk.errors.missingFields`

**English (en)**

```text
This CSV row is missing required fields for its process type.
```

**Arabic (ar)**

```text
ينقص صف CSV هذا حقولًا مطلوبة لنوع العملية.
```

#### `bulk.processes.replace`

**English (en)**

```text
Replace code
```

**Arabic (ar)**

```text
استبدال كود
```

#### `bulk.processes.remove_replacement`

**English (en)**

```text
Remove replacement
```

**Arabic (ar)**

```text
إزالة استبدال
```

#### `bulk.processes.invalidate`

**English (en)**

```text
Invalidate unit
```

**Arabic (ar)**

```text
إبطال وحدة
```

#### `bulk.processes.delete_invalidation`

**English (en)**

```text
Delete invalidation
```

**Arabic (ar)**

```text
حذف إبطال
```

#### `bulk.processes.revoke_claim`

**English (en)**

```text
Revoke claim
```

**Arabic (ar)**

```text
إلغاء مطالبة
```

#### `bulk.processes.unrevoke_claim`

**English (en)**

```text
Unrevoke claim
```

**Arabic (ar)**

```text
إعادة تفعيل مطالبة
```

#### `bulk.template.heading`

**English (en)**

```text
Download templates
```

**Arabic (ar)**

```text
تنزيل القوالب
```

#### `bulk.template.columns.processType.segments`

**English (en)**

```text
Required: replace replaces codes; remove_replacement removes previously replaced code.
```

**Arabic (ar)**

```text
مطلوب: replace يستبدل الأكواد؛ remove_replacement يزيل الكود المستبدل سابقًا.
```

#### `bulk.template.columns.processType.invalidations`

**English (en)**

```text
Required: invalidate invalidates units; delete_invalidation deletes an invalidation.
```

**Arabic (ar)**

```text
مطلوب: invalidate يبطل الوحدات؛ delete_invalidation يحذف الإبطال.
```

#### `bulk.template.columns.processType.claims`

**English (en)**

```text
Required: revoke_claim revokes an active claim and reverses its points; unrevoke_claim reactivates a revoked claim and returns its points.
```

**Arabic (ar)**

```text
مطلوب: revoke_claim يلغي مطالبة نشطة ويعكس نقاطها؛ unrevoke_claim يعيد تفعيل مطالبة ملغاة ويعيد نقاطها.
```

#### `bulk.template.columns.reason.invalidate`

**English (en)**

```text
Required: reason for invalidation — stolen, excessive_scans, suspected_counterfeit, or manual.
```

**Arabic (ar)**

```text
مطلوب: سبب الإبطال — stolen، excessive_scans، suspected_counterfeit، أو manual.
```

#### `bulk.template.columns.reason.revoke_claim`

**English (en)**

```text
Optional: reason for revocation.
```

**Arabic (ar)**

```text
اختياري: سبب الإلغاء.
```

#### `bulk.template.columns.notes.invalidate`

**English (en)**

```text
Optional: additional notes.
```

**Arabic (ar)**

```text
اختياري: ملاحظات إضافية.
```

#### `bulk.template.columns.units`

**English (en)**

```text
Required: x-x-x-x units to be operated on (one security code per row).
```

**Arabic (ar)**

```text
مطلوب: وحدات x-x-x-x المطلوب تنفيذ العملية عليها (رمز أمان واحد في كل صف).
```

#### `bulk.template.columns.segmentId`

**English (en)**

```text
Required: UUID of the segment the units belong to.
```

**Arabic (ar)**

```text
مطلوب: معرّف UUID للمقطع الذي تنتمي إليه الوحدات.
```

## Part 7: In-app documentation

The complete bilingual staff and developer handbook rendered inside the admin application.

**783 entries** across 1 sections.

### docs

In-app admin and developer documentation content.

783 entries.

#### `docs.meta.title`

**English (en)**

```text
Documentation
```

**Arabic (ar)**

```text
التوثيق
```

#### `docs.meta.description`

**English (en)**

```text
Detailed guides for administrators and developers covering business logic, use cases, permissions, data rules, and implementation notes.
```

**Arabic (ar)**

```text
أدلة مفصلة لمسؤولي الإدارة والمطورين تغطي منطق الأعمال وحالات الاستخدام والصلاحيات وقواعد البيانات وملاحظات التنفيذ.
```

#### `docs.nav.label`

**English (en)**

```text
Documentation navigation
```

**Arabic (ar)**

```text
تنقل التوثيق
```

#### `docs.nav.group`

**English (en)**

```text
Documentation
```

**Arabic (ar)**

```text
التوثيق
```

#### `docs.nav.home`

**English (en)**

```text
Overview
```

**Arabic (ar)**

```text
نظرة عامة
```

#### `docs.nav.verification`

**English (en)**

```text
Verification & codes
```

**Arabic (ar)**

```text
التحقق والأكواد
```

#### `docs.nav.claims-invalidations`

**English (en)**

```text
Claims & invalidations
```

**Arabic (ar)**

```text
المطالبات والإبطالات
```

#### `docs.nav.loyalty-shop`

**English (en)**

```text
Loyalty shop & inventory
```

**Arabic (ar)**

```text
متجر الولاء والمخزون
```

#### `docs.nav.bulk-operations`

**English (en)**

```text
Bulk operations
```

**Arabic (ar)**

```text
العمليات الجماعية
```

#### `docs.nav.catalogue-content`

**English (en)**

```text
Catalogue & content
```

**Arabic (ar)**

```text
الكتالوج والمحتوى
```

#### `docs.nav.access-security`

**English (en)**

```text
Users, roles & security
```

**Arabic (ar)**

```text
المستخدمون والأدوار والأمان
```

#### `docs.nav.developer-guide`

**English (en)**

```text
Developer guide
```

**Arabic (ar)**

```text
دليل المطور
```

#### `docs.nav.site-control`

**English (en)**

```text
Site control & notices
```

**Arabic (ar)**

```text
التحكم بالموقع والإشعارات
```

#### `docs.audience.admin`

**English (en)**

```text
For administrators
```

**Arabic (ar)**

```text
لمسؤولي الإدارة
```

#### `docs.audience.developer`

**English (en)**

```text
For developers
```

**Arabic (ar)**

```text
للمطورين
```

#### `docs.audience.all`

**English (en)**

```text
Administrators & developers
```

**Arabic (ar)**

```text
للمسؤولين والمطورين
```

#### `docs.article.onThisPage`

**English (en)**

```text
On this page
```

**Arabic (ar)**

```text
في هذه الصفحة
```

#### `docs.article.previous`

**English (en)**

```text
Previous guide
```

**Arabic (ar)**

```text
الدليل السابق
```

#### `docs.article.next`

**English (en)**

```text
Next guide
```

**Arabic (ar)**

```text
الدليل التالي
```

#### `docs.home.eyebrow`

**English (en)**

```text
Admin & developer handbook
```

**Arabic (ar)**

```text
دليل مسؤولي الإدارة والمطورين
```

#### `docs.home.title`

**English (en)**

```text
Documentation
```

**Arabic (ar)**

```text
التوثيق
```

#### `docs.home.description`

**English (en)**

```text
Find out how each implemented feature works: business rules, daily administrator workflows, edge cases, permissions, data changes, APIs, and the source files future developers need to touch.
```

**Arabic (ar)**

```text
تعرّف على كيفية عمل كل ميزة منفذة: قواعد العمل ومسارات المسؤول اليومية والحالات الحدّية والصلاحيات وتغييرات البيانات وواجهات API والملفات المصدرية التي يحتاجها المطورون.
```

#### `docs.home.searchLabel`

**English (en)**

```text
Search guides
```

**Arabic (ar)**

```text
ابحث في الأدلة
```

#### `docs.home.searchPlaceholder`

**English (en)**

```text
Search by feature, route, permission, or error code…
```

**Arabic (ar)**

```text
ابحث بالميزة أو المسار أو الصلاحية أو رمز الخطأ…
```

#### `docs.home.allGuides`

**English (en)**

```text
Feature guides
```

**Arabic (ar)**

```text
أدلة الميزات
```

#### `docs.home.guideCount`

**English (en)**

```text
{count} guides
```

**Arabic (ar)**

```text
{count} دليل
```

#### `docs.home.sectionCount`

**English (en)**

```text
{count} sections
```

**Arabic (ar)**

```text
{count} أقسام
```

#### `docs.home.noResultsTitle`

**English (en)**

```text
No documentation matches your search
```

**Arabic (ar)**

```text
لا يوجد توثيق يطابق بحثك
```

#### `docs.home.noResultsDescription`

**English (en)**

```text
Try another keyword or clear the search to browse all guides.
```

**Arabic (ar)**

```text
جرّب كلمة أخرى أو امسح البحث لاستعراض جميع الأدلة.
```

#### `docs.home.sections.0.title`

**English (en)**

```text
How to use this documentation
```

**Arabic (ar)**

```text
كيف تستخدم هذا التوثيق
```

#### `docs.home.sections.0.blocks.0.text`

**English (en)**

```text
This in-app handbook is for staff who operate the platform and for developers who will extend it. Each guide follows the same shape: the feature purpose and use cases, the business rules that must not be broken, the administrator workflow, common errors, and the technical implementation points.
```

**Arabic (ar)**

```text
هذا الدليل المدمج موجّه للموظفين الذين يشغّلون المنصة وللمطورين الذين سيطورونها مستقبلًا. يتبع كل دليل البنية نفسها: هدف الميزة وحالات الاستخدام، وقواعد العمل التي يجب عدم خرقها، ومسار المسؤول، والأخطاء الشائعة، ونقاط التنفيذ التقنية.
```

#### `docs.home.sections.0.blocks.1.title`

**English (en)**

```text
Recommended reading paths
```

**Arabic (ar)**

```text
مسارات القراءة المقترحة
```

#### `docs.home.sections.0.blocks.1.items.0`

**English (en)**

```text
Administrators: read Verification and codes, then Claims and invalidations, Loyalty shop and inventory, Bulk operations, Catalogue and content, and Users, roles and security.
```

**Arabic (ar)**

```text
لمسؤولي الإدارة: ابدأ بالتحقق والأكواد، ثم المطالبات والإبطالات، ثم متجر الولاء والمخزون، فالعمليات الجماعية، فالكتالوج والمحتوى، ثم المستخدمون والأدوار والأمان.
```

#### `docs.home.sections.0.blocks.1.items.1`

**English (en)**

```text
New developers: start with the Developer guide, then read the guide for the area you are changing and cross-check FEATURE_MAP.md for the authoritative rules.
```

**Arabic (ar)**

```text
للمطورين الجدد: ابدأ بدليل المطور، ثم اقرأ دليل المجال الذي تعدّله وراجع FEATURE_MAP.md للقواعد المعتمدة.
```

#### `docs.home.sections.0.blocks.1.items.2`

**English (en)**

```text
When investigating a bug: use the error code tables in the relevant guide, then follow the file and API references in its developer section.
```

**Arabic (ar)**

```text
عند التحقيق في مشكلة: استخدم جداول رموز الأخطاء في الدليل المناسب ثم اتبع مراجع الملفات وواجهات API في قسم المطور.
```

#### `docs.home.sections.0.blocks.1.items.3`

**English (en)**

```text
Site operations: read Site control, announcements and service notices before changing public availability.
```

**Arabic (ar)**

```text
عمليات الموقع: اقرأ التحكم بالموقع والإعلانات وإشعارات الخدمة قبل تغيير توفر الموقع العام.
```

#### `docs.home.sections.0.blocks.2.title`

**English (en)**

```text
Current implemented baseline only
```

**Arabic (ar)**

```text
النسخة المنفذة الحالية فقط
```

#### `docs.home.sections.0.blocks.2.text`

**English (en)**

```text
The documentation describes the application as it is implemented today. Features marked as deferred, such as type-specific physical item delivery redemption, are intentionally not active. FEATURE_MAP.md remains the source of truth when changing behavior.
```

**Arabic (ar)**

```text
يصف التوثيق التطبيق كما هو منفذ اليوم. الميزات المؤجلة مثل استبدال العناصر المادية بتوصيل خاص غير مفعّلة عمدًا. يبقى FEATURE_MAP.md المرجع المعتمد عند تغيير السلوك.
```

#### `docs.home.sections.1.title`

**English (en)**

```text
Find the right guide
```

**Arabic (ar)**

```text
اختر الدليل المناسب
```

#### `docs.home.sections.1.blocks.0.title`

**English (en)**

```text
Task-based lookup
```

**Arabic (ar)**

```text
البحث حسب المهمة
```

#### `docs.home.sections.1.blocks.0.headers.0`

**English (en)**

```text
If you need to…
```

**Arabic (ar)**

```text
إذا كنت تحتاج إلى…
```

#### `docs.home.sections.1.blocks.0.headers.1`

**English (en)**

```text
Read this guide
```

**Arabic (ar)**

```text
اقرأ هذا الدليل
```

#### `docs.home.sections.1.blocks.0.rows.0.0`

**English (en)**

```text
Print codes, verify a product, replace a code, or delete a replacement
```

**Arabic (ar)**

```text
طباعة الأكواد أو التحقق من منتج أو استبدال كود أو حذف استبدال
```

#### `docs.home.sections.1.blocks.0.rows.0.1`

**English (en)**

```text
Verification and codes
```

**Arabic (ar)**

```text
التحقق والأكواد
```

#### `docs.home.sections.1.blocks.0.rows.1.0`

**English (en)**

```text
Handle a customer claim, revoke or unrevoke points, or invalidate a unit
```

**Arabic (ar)**

```text
التعامل مع مطالبة عميل أو إلغاء أو إعادة تفعيل نقاط أو إبطال وحدة
```

#### `docs.home.sections.1.blocks.0.rows.1.1`

**English (en)**

```text
Claims and invalidations
```

**Arabic (ar)**

```text
المطالبات والإبطالات
```

#### `docs.home.sections.1.blocks.0.rows.2.0`

**English (en)**

```text
Configure rewards, expiry, customer redemption, orders, or refunds
```

**Arabic (ar)**

```text
إعداد المكافآت أو الصلاحية أو استبدال العميل أو الطلبات أو المبالغ المستردة
```

#### `docs.home.sections.1.blocks.0.rows.2.1`

**English (en)**

```text
Loyalty shop and inventory
```

**Arabic (ar)**

```text
متجر الولاء والمخزون
```

#### `docs.home.sections.1.blocks.0.rows.3.0`

**English (en)**

```text
Run CSV operations for codes, invalidations, or claims
```

**Arabic (ar)**

```text
تشغيل عمليات CSV للأكواد أو الإبطالات أو المطالبات
```

#### `docs.home.sections.1.blocks.0.rows.3.1`

**English (en)**

```text
Bulk operations
```

**Arabic (ar)**

```text
العمليات الجماعية
```

#### `docs.home.sections.1.blocks.0.rows.4.0`

**English (en)**

```text
Edit products, translations, content, reviews, categories, media, or announcements
```

**Arabic (ar)**

```text
تعديل المنتجات أو الترجمات أو المحتوى أو المراجعات أو الفئات أو الوسائط أو الإعلانات
```

#### `docs.home.sections.1.blocks.0.rows.4.1`

**English (en)**

```text
Catalogue and content
```

**Arabic (ar)**

```text
الكتالوج والمحتوى
```

#### `docs.home.sections.1.blocks.0.rows.5.0`

**English (en)**

```text
Manage users, roles, OTP login rules, permissions, or secrets
```

**Arabic (ar)**

```text
إدارة المستخدمين أو الأدوار أو قواعد OTP أو الصلاحيات أو الأسرار
```

#### `docs.home.sections.1.blocks.0.rows.5.1`

**English (en)**

```text
Users, roles and security
```

**Arabic (ar)**

```text
المستخدمون والأدوار والأمان
```

#### `docs.home.sections.1.blocks.0.rows.6.0`

**English (en)**

```text
Add a feature, migration, translation, API, or test
```

**Arabic (ar)**

```text
إضافة ميزة أو ترحيل أو ترجمة أو API أو اختبار
```

#### `docs.home.sections.1.blocks.0.rows.6.1`

**English (en)**

```text
Developer guide
```

**Arabic (ar)**

```text
دليل المطور
```

#### `docs.home.sections.1.blocks.0.rows.7.0`

**English (en)**

```text
Set coming soon or maintenance mode, show a service notice ribbon, or send announcements
```

**Arabic (ar)**

```text
ضبط وضع قريباً أو الصيانة أو عرض شريط إشعار الخدمة أو إرسال الإعلانات
```

#### `docs.home.sections.1.blocks.0.rows.7.1`

**English (en)**

```text
Site control, announcements and service notices
```

**Arabic (ar)**

```text
التحكم بالموقع والإعلانات وإشعارات الخدمة
```

#### `docs.home.sections.2.title`

**English (en)**

```text
Core glossary
```

**Arabic (ar)**

```text
المصطلحات الأساسية
```

#### `docs.home.sections.2.blocks.0.title`

**English (en)**

```text
Terms used across the platform
```

**Arabic (ar)**

```text
مصطلحات مستخدمة في المنصة
```

#### `docs.home.sections.2.blocks.0.headers.0`

**English (en)**

```text
Term
```

**Arabic (ar)**

```text
المصطلح
```

#### `docs.home.sections.2.blocks.0.headers.1`

**English (en)**

```text
Meaning
```

**Arabic (ar)**

```text
المعنى
```

#### `docs.home.sections.2.blocks.0.rows.0.0`

**English (en)**

```text
Batch
```

**Arabic (ar)**

```text
الدفعة
```

#### `docs.home.sections.2.blocks.0.rows.0.1`

**English (en)**

```text
A production batch with a unique number and label. Items can only be added while the batch is active.
```

**Arabic (ar)**

```text
دفعة إنتاج برقم فريد وتسمية. يمكن إضافة العناصر فقط عندما تكون الدفعة نشطة.
```

#### `docs.home.sections.2.blocks.0.rows.1.0`

**English (en)**

```text
Item
```

**Arabic (ar)**

```text
العنصر
```

#### `docs.home.sections.2.blocks.0.rows.1.1`

**English (en)**

```text
A product added to a batch with quantity, loyalty settings, and per-item redundancy configuration.
```

**Arabic (ar)**

```text
منتج مضاف إلى دفعة مع الكمية وإعدادات الولاء وإعداد التكرار الخاص بالعنصر.
```

#### `docs.home.sections.2.blocks.0.rows.2.0`

**English (en)**

```text
Segment
```

**Arabic (ar)**

```text
المقطع
```

#### `docs.home.sections.2.blocks.0.rows.2.1`

**English (en)**

```text
A slice of an item quantity, split automatically so each segment holds at most 50,000 physical units. Segments store the code quantity snapshot.
```

**Arabic (ar)**

```text
جزء من كمية العنصر يُقسَّم تلقائيًا بحيث يحتوي كل مقطع على 50,000 وحدة مادية كحد أقصى. يحفظ المقطع لقطة كمية الأكواد.
```

#### `docs.home.sections.2.blocks.0.rows.3.0`

**English (en)**

```text
Security code
```

**Arabic (ar)**

```text
رمز الأمان
```

#### `docs.home.sections.2.blocks.0.rows.3.1`

**English (en)**

```text
A deterministic six-character base-36 code generated from a segment key and code slot. Only physical slots are printed; reserve slots exist for replacements.
```

**Arabic (ar)**

```text
رمز حتمي من ستة أحرف بقاعدة 36 يُولَّد من مفتاح المقطع وفهرس الكود. تُطبع الفهارس المادية فقط، وتوجد فهارس احتياطية للاستبدال.
```

#### `docs.home.sections.2.blocks.0.rows.4.0`

**English (en)**

```text
Replacement assignment
```

**Arabic (ar)**

```text
تعيين الاستبدال
```

#### `docs.home.sections.2.blocks.0.rows.4.1`

**English (en)**

```text
An active reserve code assigned to a physical unit. The previous assignment is kept as history until it is restored or deleted.
```

**Arabic (ar)**

```text
كود احتياطي نشط معيّن لوحدة مادية. يبقى التعيين السابق في السجل حتى يُعاد تفعيله أو يُحذف.
```

#### `docs.home.sections.2.blocks.0.rows.5.0`

**English (en)**

```text
Verification
```

**Arabic (ar)**

```text
التحقق
```

#### `docs.home.sections.2.blocks.0.rows.5.1`

**English (en)**

```text
A customer attempt to authenticate a product by scanning its QR link and submitting its security code. Successful and failed attempts are recorded.
```

**Arabic (ar)**

```text
محاولة العميل تأكيد أصالة المنتج بمسح رابط QR وإدخال رمز الأمان. تُسجَّل المحاولات الناجحة والفاشلة.
```

#### `docs.home.sections.2.blocks.0.rows.6.0`

**English (en)**

```text
Claim
```

**Arabic (ar)**

```text
المطالبة
```

#### `docs.home.sections.2.blocks.0.rows.6.1`

**English (en)**

```text
A customer loyalty claim on a valid unit. Each unit can have at most one active claim at a time.
```

**Arabic (ar)**

```text
مطالبة ولاء لعميل على وحدة صالحة. يمكن أن توجد مطالبة نشطة واحدة فقط لكل وحدة.
```

#### `docs.home.sections.2.blocks.0.rows.7.0`

**English (en)**

```text
Revoke and unrevoke
```

**Arabic (ar)**

```text
الإلغاء وإعادة التفعيل
```

#### `docs.home.sections.2.blocks.0.rows.7.1`

**English (en)**

```text
A revoked claim keeps its row, reverses points with a debit entry, and can be unrevoked later with an opposite credit entry unless another active claim already exists for the unit.
```

**Arabic (ar)**

```text
تُبقي المطالبة الملغاة صفها وتعكس النقاط بمعاملة خصم، ويمكن إعادة تفعيلها لاحقًا بمعاملة إضافة عكسية ما لم توجد مطالبة نشطة أخرى للوحدة.
```

#### `docs.home.sections.2.blocks.0.rows.8.0`

**English (en)**

```text
Invalidation
```

**Arabic (ar)**

```text
الإبطال
```

#### `docs.home.sections.2.blocks.0.rows.8.1`

**English (en)**

```text
A per-unit block that stops a unit from verifying or being claimed. Invalidations can be hard-deleted.
```

**Arabic (ar)**

```text
حظر على مستوى الوحدة يمنع التحقق منها أو المطالبة بها. يمكن حذف الإبطالات نهائيًا.
```

#### `docs.home.sections.2.blocks.0.rows.9.0`

**English (en)**

```text
Shop reward
```

**Arabic (ar)**

```text
مكافأة المتجر
```

#### `docs.home.sections.2.blocks.0.rows.9.1`

**English (en)**

```text
A loyalty shop item bought with points. It can have stock, translations, redemption instructions, and an optional expiry policy.
```

**Arabic (ar)**

```text
عنصر في متجر الولاء يُشترى بالنقاط. قد يحتوي على مخزون وترجمات وتعليمات استبدال وسياسة صلاحية اختيارية.
```

#### `docs.home.sections.2.blocks.0.rows.10.0`

**English (en)**

```text
Inventory item
```

**Arabic (ar)**

```text
عنصر المخزون
```

#### `docs.home.sections.2.blocks.0.rows.10.1`

**English (en)**

```text
An issued reward instance owned by a customer with status available, redeemed, expired, or revoked.
```

**Arabic (ar)**

```text
نسخة مكافأة صادرة يملكها عميل بحالة متاح أو مستبدل أو منتهي الصلاحية أو ملغى.
```

#### `docs.home.sections.2.blocks.0.rows.11.0`

**English (en)**

```text
Redemption secret
```

**Arabic (ar)**

```text
الرمز السري للاستبدال
```

#### `docs.home.sections.2.blocks.0.rows.11.1`

**English (en)**

```text
The code stored on an inventory item. It stays hidden from the customer until the item is redeemed.
```

**Arabic (ar)**

```text
الكود المحفوظ على عنصر المخزون. يبقى مخفيًا عن العميل حتى يتم استبدال العنصر.
```

#### `docs.pages.verification.title`

**English (en)**

```text
Verification, production & code replacement
```

**Arabic (ar)**

```text
التحقق والإنتاج واستبدال الأكواد
```

#### `docs.pages.verification.summary`

**English (en)**

```text
How batches, items, segments, printed security codes, verification, reserve replacements, hard deletion, exports, and related permissions work.
```

**Arabic (ar)**

```text
كيف تعمل الدفعات والعناصر والمقاطع وأكواد الأمان المطبوعة والتحقق والاستبدال الاحتياطي والحذف النهائي والتصدير والصلاحيات المرتبطة.
```

#### `docs.pages.verification.sections.0.title`

**English (en)**

```text
Business logic and use cases
```

**Arabic (ar)**

```text
منطق الأعمال وحالات الاستخدام
```

#### `docs.pages.verification.sections.0.blocks.0.text`

**English (en)**

```text
The production and verification workflow protects physical product units with two factors: a printed QR link pointing to a segment, and a six-character security code printed with it. A QR URL alone never proves authenticity; the server resolves the submitted code against the segment cryptographic key and active assignment state.
```

**Arabic (ar)**

```text
محمي عملية الإنتاج والتحقق وحدات المنتج المادية بعاملين: رابط QR مطبوع يشير إلى مقطع، ورمز أمان من ستة أحرف مطبوع معه. رابط QR وحده لا يثبت الأصالة؛ الخادم يحل الرمز المُرسل مقابل مفتاح المقطع وحالة التعيين النشط.
```

#### `docs.pages.verification.sections.0.blocks.1.title`

**English (en)**

```text
Typical use cases
```

**Arabic (ar)**

```text
حالات الاستخدام الشائعة
```

#### `docs.pages.verification.sections.0.blocks.1.items.0`

**English (en)**

```text
Create a production batch and add products with production quantities.
```

**Arabic (ar)**

```text
إنشاء دفعة إنتاج وإضافة منتجات بكميات الإنتاج.
```

#### `docs.pages.verification.sections.0.blocks.1.items.1`

**English (en)**

```text
Split large quantities into segments automatically and generate deterministic original and reserve code slots.
```

**Arabic (ar)**

```text
تقسيم الكميات الكبيرة تلقائيًا إلى مقاطع وتوليد فهارس أكواد أصلية واحتياطية حتمية.
```

#### `docs.pages.verification.sections.0.blocks.1.items.2`

**English (en)**

```text
Export printable QR links and original security codes for a segment or an entire item.
```

**Arabic (ar)**

```text
تصدير روابط QR وأكواد الأمان الأصلية لمقطع أو لعنصر كامل.
```

#### `docs.pages.verification.sections.0.blocks.1.items.3`

**English (en)**

```text
Verify a product at the public verification page and inspect scan count and dates.
```

**Arabic (ar)**

```text
التحقق من منتج في صفحة التحقق العامة ومراجعة عدد الفحوصات وتواريخها.
```

#### `docs.pages.verification.sections.0.blocks.1.items.4`

**English (en)**

```text
Replace a leaked or damaged printed code with the next unused reserve code.
```

**Arabic (ar)**

```text
استبدال رمز مطبوع مسرّب أو تالف بأول كود احتياطي غير مستخدم.
```

#### `docs.pages.verification.sections.0.blocks.1.items.5`

**English (en)**

```text
Remove an active replacement or a whole replacement batch when it was created by mistake.
```

**Arabic (ar)**

```text
إزالة استبدال نشط أو دفعة استبدال كاملة أُنشئت بالخطأ.
```

#### `docs.pages.verification.sections.0.blocks.1.items.6`

**English (en)**

```text
Run bulk replacements for many units through the centralized CSV bulk tool.
```

**Arabic (ar)**

```text
تنفيذ استبدالات جماعية لوحدات كثيرة عبر أداة CSV المركزية.
```

#### `docs.pages.verification.sections.0.blocks.1.items.7`

**English (en)**

```text
Deactivate a segment when every unit in it must stop verifying.
```

**Arabic (ar)**

```text
تعطيل مقطع عندما يجب أن تتوقف جميع وحداته عن التحقق.
```

#### `docs.pages.verification.sections.0.blocks.2.title`

**English (en)**

```text
Public verification warnings
```

**Arabic (ar)**

```text
تحذيرات التحقق العامة
```

#### `docs.pages.verification.sections.0.blocks.2.text`

**English (en)**

```text
A successful verification shows a standard result up to 10 scans, a warning above 10 scans, and a stronger alert above 50 scans advising the customer to contact support before claiming. Claiming a unit does not disable later verifications, while an invalidated or inactive segment or invalidated unit rejects verification.
```

**Arabic (ar)**

```text
تظهر نتيجة النجاح العادية حتى 10 فحوصات، وتحذير فوق 10 فحوصات، وتنبيه أقوى فوق 50 فحصًا ينصح العميل بالتواصل مع الدعم قبل المطالبة. المطالبة بالوحدة لا تمنع فحوصات لاحقة، بينما يرفض المقطع غير النشط أو الوحدة المُبطلة التحقق.
```

#### `docs.pages.verification.sections.1.title`

**English (en)**

```text
Data model and code quantities
```

**Arabic (ar)**

```text
نموذج البيانات وكميات الأكواد
```

#### `docs.pages.verification.sections.1.blocks.0.title`

**English (en)**

```text
Core records
```

**Arabic (ar)**

```text
السجلات الأساسية
```

#### `docs.pages.verification.sections.1.blocks.0.items.0`

**English (en)**

```text
Batch: unique positive batch number, label, active status, and audit columns. Only active batches accept new items.
```

**Arabic (ar)**

```text
الدفعة: رقم دفعة موجب فريد وتسمية وحالة نشطة وحقول تدقيق. الدفعات النشطة فقط تقبل عناصر جديدة.
```

#### `docs.pages.verification.sections.1.blocks.0.items.1`

**English (en)**

```text
Item: product and batch link, production quantity, loyalty program settings, and per-item redundancy settings. An item can be deleted only when its batch is active and no segment has verification, claim, or invalidation history.
```

**Arabic (ar)**

```text
العنصر: ارتباط المنتج والدفعة وكمية الإنتاج وإعدادات برنامج الولاء وإعداد التكرار الخاص بالعنصر. لا يُحذف العنصر إلا إذا كانت الدفعة نشطة ولا يوجد سجل تحقق أو مطالبة أو إبطال لأي مقطع.
```

#### `docs.pages.verification.sections.1.blocks.0.items.2`

**English (en)**

```text
Segment: a slice of item quantity. Each segment stores quantity, snapshot code_quantity, key version, and algorithm version. Deactivating a segment sets status to inactive and keeps all history.
```

**Arabic (ar)**

```text
المقطع: جزء من كمية العنصر. يحفظ كل مقطع الكمية ولقطة code_quantity وإصدار المفتاح وإصدار الخوارزمية. تعطيل المقطع يجعله غير نشط ويحفظ كل السجل.
```

#### `docs.pages.verification.sections.1.blocks.0.items.3`

**English (en)**

```text
Code assignment: an active or revoked row binding a code slot to a unit. Active rows are unique per segment and unit; slots are unique per segment.
```

**Arabic (ar)**

```text
تعيين الكود: صف نشط أو ملغى يربط فهرس الكود بوحدة. التعيينات النشطة فريدة لكل مقطع ووحدة، والفهارس فريدة لكل مقطع.
```

#### `docs.pages.verification.sections.1.blocks.1.title`

**English (en)**

```text
Quantity calculations
```

**Arabic (ar)**

```text
حسابات الكميات
```

#### `docs.pages.verification.sections.1.blocks.1.headers.0`

**English (en)**

```text
Concept
```

**Arabic (ar)**

```text
المفهوم
```

#### `docs.pages.verification.sections.1.blocks.1.headers.1`

**English (en)**

```text
Rule
```

**Arabic (ar)**

```text
القاعدة
```

#### `docs.pages.verification.sections.1.blocks.1.rows.0.0`

**English (en)**

```text
Segment splitting
```

**Arabic (ar)**

```text
تقسيم المقاطع
```

#### `docs.pages.verification.sections.1.blocks.1.rows.0.1`

**English (en)**

```text
splitQuantityIntoSegments divides item quantity so no segment exceeds 50,000 physical units.
```

**Arabic (ar)**

```text
تُقسَّم كمية العنصر بحيث لا يتجاوز أي مقطع 50,000 وحدة مادية.
```

#### `docs.pages.verification.sections.1.blocks.1.rows.1.0`

**English (en)**

```text
Redundancy reserve
```

**Arabic (ar)**

```text
احتياطي التكرار
```

#### `docs.pages.verification.sections.1.blocks.1.rows.1.1`

**English (en)**

```text
When redundancy is enabled, reserve = ceil(segmentQuantity * redundancyPercentage / 100); when disabled reserve = 0.
```

**Arabic (ar)**

```text
عند تفعيل التكرار: reserve = ceil(segmentQuantity * redundancyPercentage / 100)، وعند تعطيله reserve = 0.
```

#### `docs.pages.verification.sections.1.blocks.1.rows.2.0`

**English (en)**

```text
Segment code quantity
```

**Arabic (ar)**

```text
كمية أكواد المقطع
```

#### `docs.pages.verification.sections.1.blocks.1.rows.2.1`

**English (en)**

```text
code_quantity = segmentQuantity + reserve. It is snapshotted on the segment at creation and used by all exports, verification, and replacement logic.
```

**Arabic (ar)**

```text
code_quantity = segmentQuantity + reserve. تُحفظ كلقطة على المقطع عند الإنشاء وتُستخدم في كل التصدير والتحقق والاستبدال.
```

#### `docs.pages.verification.sections.1.blocks.1.rows.3.0`

**English (en)**

```text
Printed slots
```

**Arabic (ar)**

```text
الفهارس المطبوعة
```

#### `docs.pages.verification.sections.1.blocks.1.rows.3.1`

**English (en)**

```text
Printer exports include physical slots 1 through segmentQuantity only. Reserve slots quantity+1 through code_quantity are never printed.
```

**Arabic (ar)**

```text
يشمل التصدير الفهارس المادية من 1 إلى segmentQuantity فقط. لا تُطبع الفهارس الاحتياطية من quantity+1 إلى code_quantity أبدًا.
```

#### `docs.pages.verification.sections.1.blocks.1.rows.4.0`

**English (en)**

```text
Reserve allocation
```

**Arabic (ar)**

```text
تخصيص الاحتياطي
```

#### `docs.pages.verification.sections.1.blocks.1.rows.4.1`

**English (en)**

```text
A replacement selects the next unused reserve slot. Unused means no code_assignments row exists for that slot in the segment.
```

**Arabic (ar)**

```text
يختار الاستبدال أول فهرس احتياطي غير مستخدم، أي لا يوجد له صف في code_assignments داخل المقطع.
```

#### `docs.pages.verification.sections.1.blocks.2.title`

**English (en)**

```text
Backfilled snapshot
```

**Arabic (ar)**

```text
اللقطة المُستكملة
```

#### `docs.pages.verification.sections.1.blocks.2.text`

**English (en)**

```text
Existing items and segments were backfilled by migration 0013 using the previous 10 percent redundancy formula so previously printed codes remain valid. New segments use the item configuration at creation time.
```

**Arabic (ar)**

```text
ملأ الترحيل 0013 العناصر والمقاطع الحالية باستخدام صيغة التكرار السابقة 10 بالمئة لتبقى الأكواد المطبوعة سابقًا صالحة. تستخدم المقاطع الجديدة إعداد العنصر وقت الإنشاء.
```

#### `docs.pages.verification.sections.2.title`

**English (en)**

```text
Security codes and verification rules
```

**Arabic (ar)**

```text
أكواد الأمان وقواعد التحقق
```

#### `docs.pages.verification.sections.2.blocks.0.text`

**English (en)**

```text
Security codes are generated with a deterministic AES-FF1 format-preserving cipher over the six-character base-36 alphabet, using a per-segment HKDF-SHA256 key derived from the versioned master secret and binding key version, algorithm version, and segment ID. Only the vetted utility in server/utils/verification-crypto.ts may be used; never implement the cipher manually.
```

**Arabic (ar)**

```text
تُولَّد أكواد الأمان بتشفير AES-FF1 الحتمي المحافظ على الصيغة فوق أبجدية ستة أحرف بقاعدة 36، باستخدام مفتاح HKDF-SHA256 لكل مقطع مشتق من الأسرار الرئيسية المرقّمة ويربط إصدار المفتاح وإصدار الخوارزمية ومعرّف المقطع. يجب استخدام الأداة المعتمدة في server/utils/verification-crypto.ts فقط وعدم تنفيذ التشفير يدويًا.
```

#### `docs.pages.verification.sections.2.blocks.1.title`

**English (en)**

```text
Verification behavior
```

**Arabic (ar)**

```text
سلوك التحقق
```

#### `docs.pages.verification.sections.2.blocks.1.items.0`

**English (en)**

```text
Codes are normalized by trimming whitespace, removing hyphens and spaces, and uppercasing. Valid format is exactly six characters from 0-9 and A-Z.
```

**Arabic (ar)**

```text
تُطبَّع الأكواد بإزالة المسافات والشرطات وتحويلها إلى أحرف كبيرة. الصيغة الصالحة ستة أحرف من 0-9 وA-Z.
```

#### `docs.pages.verification.sections.2.blocks.1.items.1`

**English (en)**

```text
An original slot resolves to its physical unit until an active reserve assignment replaces it. After replacement, the original code is considered revoked and stops authenticating.
```

**Arabic (ar)**

```text
يحل الفهرس الأصلي إلى وحدته المادية ما لم يحل محله تعيين احتياطي نشط. بعد الاستبدال يُعدّ الكود الأصلي ملغى ويتوقف عن المصادقة.
```

#### `docs.pages.verification.sections.2.blocks.1.items.2`

**English (en)**

```text
An active reserve slot resolves to the unit it was assigned to. A revoked assignment does not authenticate.
```

**Arabic (ar)**

```text
يحل الفهرس الاحتياطي النشط إلى الوحدة المعيّن عليها. التعيين الملغى لا يصادق.
```

#### `docs.pages.verification.sections.2.blocks.1.items.3`

**English (en)**

```text
Missing, out-of-range, or unassigned slots produce internal invalid_security_code. Revoked slots produce internal revoked_security_code, which the public view maps to a generic invalid message.
```

**Arabic (ar)**

```text
الفهارس المفقودة أو الخارجة عن النطاق أو غير المعيّنة ترجع invalid_security_code داخليًا. الفهارس الملغاة ترجع revoked_security_code وتُعرض للعامة كرسالة غير صالحة عامة.
```

#### `docs.pages.verification.sections.2.blocks.1.items.4`

**English (en)**

```text
Inactive segments produce invalidated_segment and invalidated units produce invalidated_unit. Admin replacement returns distinct errors such as SEGMENTS_NO_RESERVE_CODES and SEGMENTS_REPLACEMENT_NOT_FOUND.
```

**Arabic (ar)**

```text
المقاطع غير النشطة ترجع invalidated_segment والوحدات المُبطلة ترجع invalidated_unit. استبدال المسؤول يعيد أخطاء مميزة مثل SEGMENTS_NO_RESERVE_CODES و SEGMENTS_REPLACEMENT_NOT_FOUND.
```

#### `docs.pages.verification.sections.2.blocks.1.items.5`

**English (en)**

```text
Every non-rate-limited verification attempt is stored in verifications, including failures. Successful results include scan count, scan dates, claim state, and product content rendered below the form.
```

**Arabic (ar)**

```text
تُحفظ كل محاولة تحقق غير محدودة المعدل في جدول verifications بما فيها الفاشلة. تتضمن النتائج الناجحة عدد الفحوصات وتواريخها وحالة المطالبة ومحتوى المنتج أسفل النموذج.
```

#### `docs.pages.verification.sections.3.title`

**English (en)**

```text
Administrator workflow
```

**Arabic (ar)**

```text
مسار عمل المسؤول
```

#### `docs.pages.verification.sections.3.blocks.0.title`

**English (en)**

```text
Operating the verification lifecycle
```

**Arabic (ar)**

```text
تشغيل دورة التحقق
```

#### `docs.pages.verification.sections.3.blocks.0.items.0`

**English (en)**

```text
Open /admin/batches/create and enter a unique batch number and label.
```

**Arabic (ar)**

```text
افتح /admin/batches/create وأدخل رقم دفعة فريدًا وتسمية.
```

#### `docs.pages.verification.sections.3.blocks.0.items.1`

**English (en)**

```text
Open the batch detail at /admin/batches/[id] and add a product with quantity, optional loyalty program and points per token, and redundancy toggle and percentage.
```

**Arabic (ar)**

```text
افتح تفاصيل الدفعة /admin/batches/[id] وأضف منتجًا بالكمية وبرنامج الولاء والنقاط لكل رمز وتفعيل التكرار ونسبته.
```

#### `docs.pages.verification.sections.3.blocks.0.items.2`

**English (en)**

```text
Open the item at /admin/items/[id] to review generated segments and counts.
```

**Arabic (ar)**

```text
افتح العنصر /admin/items/[id] لمراجعة المقاطع والعدادات.
```

#### `docs.pages.verification.sections.3.blocks.0.items.3`

**English (en)**

```text
Download QR and security-code ZIP exports from the item or segment page. This requires the batches_generate_tokens permission.
```

**Arabic (ar)**

```text
نزّل ملفات ZIP لرموز QR وأكواد الأمان من صفحة العنصر أو المقطع. يتطلب ذلك صلاحية batches_generate_tokens.
```

#### `docs.pages.verification.sections.3.blocks.0.items.4`

**English (en)**

```text
Print and attach the QR link and security code to each physical unit.
```

**Arabic (ar)**

```text
اطبع رابط QR ورمز الأمان وألحقهما بكل وحدة مادية.
```

#### `docs.pages.verification.sections.3.blocks.0.items.5`

**English (en)**

```text
Customers verify at /verify/[segmentId] by entering the printed six-character code.
```

**Arabic (ar)**

```text
يتحقق العملاء في /verify/[segmentId] بإدخال رمز الأمان المطبوع.
```

#### `docs.pages.verification.sections.3.blocks.0.items.6`

**English (en)**

```text
To replace a code, open /admin/segments/[id]/codes and enter the current printed code in the single replacement form. The server resolves the unit and assigns the next reserve code; the new code is returned and the old code stops authenticating.
```

**Arabic (ar)**

```text
لاستبدال كود افتح /admin/segments/[id]/codes وأدخل رمز الأمان الحالي في نموذج الاستبدال الفردي. يحل الخادم الوحدة ويعيّن أول كود احتياطي، ويُعرض الكود الجديد ويتوقف القديم عن المصادقة.
```

#### `docs.pages.verification.sections.3.blocks.0.items.7`

**English (en)**

```text
To remove a replacement, use the delete action on an active assignment or delete a replacement batch from the batch history. This restores the previous code or original slot.
```

**Arabic (ar)**

```text
لإزالة استبدال استخدم إجراء الحذف على التعيين النشط أو احذف دفعة استبدال من سجل الدفعات. يعيد ذلك الكود السابق أو الفهرس الأصلي.
```

#### `docs.pages.verification.sections.3.blocks.0.items.8`

**English (en)**

```text
For many replacements, invalidations, or claim actions use the centralized bulk CSV tool described in Bulk operations.
```

**Arabic (ar)**

```text
للعمليات الكثيرة استخدم أداة CSV الجماعية المركزية الموضحة في دليل العمليات الجماعية.
```

#### `docs.pages.verification.sections.3.blocks.0.items.9`

**English (en)**

```text
To stop every unit in a segment from verifying, use segment deactivation. Existing claims, verifications, invalidations, and assignment history remain stored.
```

**Arabic (ar)**

```text
لإيقاف جميع وحدات المقطع عن التحقق استخدم تعطيل المقطع. تبقى المطالبات والتحقق والإبطالات وتاريخ التعيينات محفوظة.
```

#### `docs.pages.verification.sections.3.blocks.0.items.10`

**English (en)**

```text
Open /admin/verifications to inspect verification attempts in the responsive table (desktop) or cards (smaller screens) with date and time, range pagination such as 1-50/200 (click the range to set custom start and end records), and export filtered or all records as an XLSX spreadsheet.
```

**Arabic (ar)**

```text
افتح /admin/verifications لاستعراض محاولات التحقق في جدول متجاوب (سطح المكتب) أو بطاقات (الشاشات الصغيرة) مع التاريخ والوقت، وترقيم النطاق مثل 1-50/200 (انقر النطاق لتعيين بداية ونهاية السجلات)، وتصدير السجلات المصفّاة أو الكل إلى ملف XLSX.
```

#### `docs.pages.verification.sections.4.title`

**English (en)**

```text
Replacement assignment and deletion rules
```

**Arabic (ar)**

```text
قواعد تعيين الاستبدال والحذف
```

#### `docs.pages.verification.sections.4.blocks.0.text`

**English (en)**

```text
A replacement assignment records the reserve code slot, the unit, an optional replacement_batch_id, and replaced_assignment_id pointing to the assignment active before it. Superseded assignments remain as revoked history. There is no undo action: deletion is the supported way to reverse a replacement.
```

**Arabic (ar)**

```text
يسجل تعيين الاستبدال فهرس الكود الاحتياطي والوحدة و replacement_batch_id الاختياري و replaced_assignment_id الذي يشير إلى التعيين النشط قبله. تبقى التعيينات المستبدلة سجلًا ملغى. لا يوجد إجراء تراجع؛ الحذف هو الطريقة المعتمدة لعكس الاستبدال.
```

#### `docs.pages.verification.sections.4.blocks.1.title`

**English (en)**

```text
Deletion behavior
```

**Arabic (ar)**

```text
سلوك الحذف
```

#### `docs.pages.verification.sections.4.blocks.1.items.0`

**English (en)**

```text
Deleting one active replacement hard-deletes its code_assignments row and reactivates the previous assignment or returns the unit to its original implicit slot. The response reports the restored security code.
```

**Arabic (ar)**

```text
حذف استبدال نشط واحد يحذف صف code_assignments نهائيًا ويعيد تفعيل التعيين السابق أو يعيد الوحدة إلى فهرسها الأصلي الضمني. تعيد الاستجابة رمز الأمان المستعاد.
```

#### `docs.pages.verification.sections.4.blocks.1.items.1`

**English (en)**

```text
Deleting a replacement batch hard-deletes the batch row and all of its assignment rows, restores previous or original codes, and leaves newer replacements from other operations active.
```

**Arabic (ar)**

```text
حذف دفعة استبدال يحذف صف الدفعة وجميع صفوف تعييناتها، ويعيد الأكواد السابقة أو الأصلية، ويترك الاستبدالات الأحدث من عمليات أخرى نشطة.
```

#### `docs.pages.verification.sections.4.blocks.1.items.2`

**English (en)**

```text
When the last assignment in a replacement batch is deleted, the empty code_replacement_batches row is removed automatically.
```

**Arabic (ar)**

```text
عند حذف آخر تعيين في دفعة استبدال يُزال صف code_replacement_batches الفارغ تلقائيًا.
```

#### `docs.pages.verification.sections.4.blocks.1.items.3`

**English (en)**

```text
Replacement uploads in one bulk CSV request for the same segment are grouped into a single code_replacement_batches row. If every replacement fails, the empty batch is cleaned up.
```

**Arabic (ar)**

```text
تُجمع استبدالات طلب CSV الجماعي نفسه للمقطع ذاته في صف دفعة استبدال واحد. إذا فشلت جميع الاستبدالات تُنظّف الدفعة الفارغة.
```

#### `docs.pages.verification.sections.4.blocks.2.title`

**English (en)**

```text
Common errors
```

**Arabic (ar)**

```text
الأخطاء الشائعة
```

#### `docs.pages.verification.sections.4.blocks.2.headers.0`

**English (en)**

```text
Error code
```

**Arabic (ar)**

```text
رمز الخطأ
```

#### `docs.pages.verification.sections.4.blocks.2.headers.1`

**English (en)**

```text
When it appears
```

**Arabic (ar)**

```text
متى يظهر
```

#### `docs.pages.verification.sections.4.blocks.2.rows.0.0`

**English (en)**

```text
SEGMENTS_REPLACE_CODE_NOT_FOUND
```

**Arabic (ar)**

```text
SEGMENTS_REPLACE_CODE_NOT_FOUND
```

#### `docs.pages.verification.sections.4.blocks.2.rows.0.1`

**English (en)**

```text
Bulk replace cannot resolve or replace the submitted security code.
```

**Arabic (ar)**

```text
تعذر على الاستبدال الجماعي حل رمز الأمان المرسل أو استبداله.
```

#### `docs.pages.verification.sections.4.blocks.2.rows.1.0`

**English (en)**

```text
SEGMENTS_REPLACEMENT_NOT_FOUND
```

**Arabic (ar)**

```text
SEGMENTS_REPLACEMENT_NOT_FOUND
```

#### `docs.pages.verification.sections.4.blocks.2.rows.1.1`

**English (en)**

```text
Removing a replacement that does not exist, is inactive, or cannot be resolved from its code.
```

**Arabic (ar)**

```text
إزالة استبدال غير موجود أو غير نشط أو لا يمكن حلّه من كوده.
```

#### `docs.pages.verification.sections.4.blocks.2.rows.2.0`

**English (en)**

```text
SEGMENTS_REPLACEMENT_NOT_ACTIVE
```

**Arabic (ar)**

```text
SEGMENTS_REPLACEMENT_NOT_ACTIVE
```

#### `docs.pages.verification.sections.4.blocks.2.rows.2.1`

**English (en)**

```text
An operation expects an active replacement assignment but the row is already revoked.
```

**Arabic (ar)**

```text
عملية تتوقع تعيين استبدال نشطًا لكن الصف ملغى بالفعل.
```

#### `docs.pages.verification.sections.4.blocks.2.rows.3.0`

**English (en)**

```text
SEGMENTS_REPLACEMENT_BATCH_NOT_FOUND
```

**Arabic (ar)**

```text
SEGMENTS_REPLACEMENT_BATCH_NOT_FOUND
```

#### `docs.pages.verification.sections.4.blocks.2.rows.3.1`

**English (en)**

```text
Deleting or viewing a replacement batch that does not exist for the segment.
```

**Arabic (ar)**

```text
حذف أو عرض دفعة استبدال غير موجودة للمقطع.
```

#### `docs.pages.verification.sections.4.blocks.2.rows.4.0`

**English (en)**

```text
SEGMENTS_NO_RESERVE_CODES
```

**Arabic (ar)**

```text
SEGMENTS_NO_RESERVE_CODES
```

#### `docs.pages.verification.sections.4.blocks.2.rows.4.1`

**English (en)**

```text
No unused reserve slot remains for a replacement request.
```

**Arabic (ar)**

```text
لم يبق فهرس احتياطي غير مستخدم لطلب الاستبدال.
```

#### `docs.pages.verification.sections.4.blocks.2.rows.5.0`

**English (en)**

```text
SEGMENTS_INACTIVE
```

**Arabic (ar)**

```text
SEGMENTS_INACTIVE
```

#### `docs.pages.verification.sections.4.blocks.2.rows.5.1`

**English (en)**

```text
Replacement, deactivation, or another mutation attempted on a deactivated segment.
```

**Arabic (ar)**

```text
محاولة استبدال أو تعطيل أو تعديل على مقطع معطّل.
```

#### `docs.pages.verification.sections.5.title`

**English (en)**

```text
Developer reference
```

**Arabic (ar)**

```text
مرجع المطور
```

#### `docs.pages.verification.sections.5.blocks.0.title`

**English (en)**

```text
Key source files and APIs
```

**Arabic (ar)**

```text
الملفات وواجهات API الأساسية
```

#### `docs.pages.verification.sections.5.blocks.0.items.0`

**English (en)**

```text
Services: server/services/batches.ts, items.ts, segments.ts, verifications.ts, code-exports.ts.
```

**Arabic (ar)**

```text
الخدمات: server/services/batches.ts و items.ts و segments.ts و verifications.ts و code-exports.ts.
```

#### `docs.pages.verification.sections.5.blocks.0.items.1`

**English (en)**

```text
Crypto and shared config: server/utils/verification-crypto.ts, shared/config/verification.ts, shared/utils/segments.ts, shared/utils/verification.ts.
```

**Arabic (ar)**

```text
التشفير والإعداد المشترك: server/utils/verification-crypto.ts و shared/config/verification.ts و shared/utils/segments.ts و shared/utils/verification.ts.
```

#### `docs.pages.verification.sections.5.blocks.0.items.2`

**English (en)**

```text
Schema and types: server/db/schema/batches.ts, code-assignments.ts, shared/types/verification-admin.ts, shared/validation/batches.ts, shared/validation/verification-admin.ts.
```

**Arabic (ar)**

```text
المخططات والأنواع: server/db/schema/batches.ts و code-assignments.ts و shared/types/verification-admin.ts و shared/validation/batches.ts و shared/validation/verification-admin.ts.
```

#### `docs.pages.verification.sections.5.blocks.0.items.3`

**English (en)**

```text
Admin APIs: /api/admin/batches, /api/admin/items/[id], /api/admin/items/[id]/codes, /api/admin/segments/[id], /api/admin/segments/[id]/codes, replace-code, deactivate, invalidations, replacements/[assignmentId] DELETE, replacement-batches/[batchId] DELETE.
```

**Arabic (ar)**

```text
واجهات المسؤول: /api/admin/batches و /api/admin/items/[id] و /api/admin/items/[id]/codes و /api/admin/segments/[id] و /api/admin/segments/[id]/codes و replace-code و deactivate و invalidations و replacements/[assignmentId] DELETE و replacement-batches/[batchId] DELETE.
```

#### `docs.pages.verification.sections.5.blocks.0.items.4`

**English (en)**

```text
Public APIs: GET /api/verify/[segmentId], POST /api/verify/[segmentId].
```

**Arabic (ar)**

```text
واجهات عامة: GET /api/verify/[segmentId] و POST /api/verify/[segmentId].
```

#### `docs.pages.verification.sections.5.blocks.0.items.5`

**English (en)**

```text
Verification history UI/export: server/services/admin-verifications.ts returns PaginatedResult (offset/limit default 50, max 200); server/services/verifications-export.ts and server/utils/xlsx.ts build XLSX; APIs /api/admin/verifications (GET) and /api/admin/verifications/export (GET scope=filtered|all). Reusable components: app/components/AdminResourceTable.vue, AdminResourcePagination.vue, AdminResourceExport.vue; composables useAdminResourcePagination.ts, useAdminExport.ts and useAdminResourceQuery.ts. Admin resource listings use AdminResourceFilters.vue: it accepts typed searchable definitions (text, select, date and date-range), renders them in the controls card, pushes non-default values to the URL query (debounced for text, immediate for selects/dates), and views derive their filter state from route.query so direct links and navigation update the list.
```

**Arabic (ar)**

```text
واجهة سجل التحقق والتصدير: server/services/admin-verifications.ts يعيد PaginatedResult (offset/limit افتراضي 50 وأقصى 200)؛ server/services/verifications-export.ts وserver/utils/xlsx.ts يبنيان ملف XLSX؛ واجهات /api/admin/verifications (GET) و/api/admin/verifications/export (GET scope=filtered|all). المكونات القابلة لإعادة الاستخدام: app/components/AdminResourceTable.vue وAdminResourcePagination.vue وAdminResourceExport.vue؛ وcomposables useAdminResourcePagination.ts وuseAdminExport.ts وuseAdminResourceQuery.ts. تستخدم قوائم الموارد الإدارية أيضاً AdminResourceFilters.vue: يقبل تعريفات بحث مكتوبة النوع (نص، قائمة، تاريخ ونطاق تاريخ)، ويعرضها في بطاقة عناصر التحكم، ويدفع القيم غير الافتراضية إلى استعلام URL (مع تأخير للنص وفوري للقوائم والتواريخ)، بينما تستمد العروض حالة التصفية من route.query لتحديث القائمة عند الروابط المباشرة والتنقل.
```

#### `docs.pages.verification.sections.5.blocks.1.title`

**English (en)**

```text
Implementation invariants
```

**Arabic (ar)**

```text
ثوابت التنفيذ
```

#### `docs.pages.verification.sections.5.blocks.1.items.0`

**English (en)**

```text
Mutations run in database transactions with row locks on the segment where assignment state can change.
```

**Arabic (ar)**

```text
تعمل التعديلات داخل معاملات قاعدة بيانات مع أقفال صفوف على المقطع حيث تتغير حالة التعيين.
```

#### `docs.pages.verification.sections.5.blocks.1.items.1`

**English (en)**

```text
Use resolveSecurityCodeUnit and generateSecurityCode rather than duplicating slot resolution or code generation.
```

**Arabic (ar)**

```text
استخدم resolveSecurityCodeUnit و generateSecurityCode بدل تكرار حل الفهارس أو توليد الأكواد.
```

#### `docs.pages.verification.sections.5.blocks.1.items.2`

**English (en)**

```text
Use code_quantity snapshots instead of recomputing total codes from current item settings.
```

**Arabic (ar)**

```text
استخدم لقطات code_quantity بدل إعادة حساب إجمالي الأكواد من إعداد العنصر الحالي.
```

#### `docs.pages.verification.sections.5.blocks.1.items.3`

**English (en)**

```text
Require tokens_revoke for replacements, replacement deletions, invalidation create and delete, and segment deactivation. Require batches_generate_tokens for exports and batches_read for viewing.
```

**Arabic (ar)**

```text
يتطلب الاستبدال وحذف الاستبدال وإنشاء الإبطال وحذفه وتعطيل المقطع صلاحية tokens_revoke، ويتطلب التصدير batches_generate_tokens والعرض batches_read.
```

#### `docs.pages.verification.sections.5.blocks.1.items.4`

**English (en)**

```text
Keep admin pages lazy-loaded with skeletons and breadcrumbs: Dashboard, Batches, Batch, Product, Segment, page.
```

**Arabic (ar)**

```text
أبقِ صفحات المسؤول محمّلة كسولًا مع هياكل التحميل ومسار التنقل: لوحة التحكم ثم الدفعات ثم الدفعة ثم المنتج ثم المقطع ثم الصفحة.
```

#### `docs.pages.claims-invalidations.title`

**English (en)**

```text
Claims, invalidations & loyalty ledger
```

**Arabic (ar)**

```text
المطالبات والإبطالات ودفتر الولاء
```

#### `docs.pages.claims-invalidations.summary`

**English (en)**

```text
Customer claim eligibility, OTP confirmation, revocation and unrevocation with opposite ledger entries, unit invalidations and deletion, and the loyalty transaction model.
```

**Arabic (ar)**

```text
أهلية مطالبة العميل وتأكيد OTP والإلغاء وإعادة التفعيل بمعاملات عكسية وإبطال الوحدات وحذفها ونموذج معاملات الولاء.
```

#### `docs.pages.claims-invalidations.sections.0.title`

**English (en)**

```text
Business logic and use cases
```

**Arabic (ar)**

```text
منطق الأعمال وحالات الاستخدام
```

#### `docs.pages.claims-invalidations.sections.0.blocks.0.text`

**English (en)**

```text
A claim links a physical product unit to a customer account and awards loyalty points. Invalidations protect customers and the programme by blocking compromised or suspicious units. Staff can reverse mistakes through claim revocation, unrevocation, and invalidation deletion while preserving an auditable ledger.
```

**Arabic (ar)**

```text
تربط المطالبة وحدة منتج مادية بحساب عميل وتمنح نقاط ولاء. تحمي الإبطالات العملاء والبرنامج بحظر الوحدات المخترقة أو المشبوهة. يمكن للموظفين تصحيح الأخطاء عبر إلغاء المطالبة وإعادة تفعيلها وحذف الإبطال مع حفظ سجل تدقيق في الدفتر.
```

#### `docs.pages.claims-invalidations.sections.0.blocks.1.title`

**English (en)**

```text
Typical use cases
```

**Arabic (ar)**

```text
حالات الاستخدام الشائعة
```

#### `docs.pages.claims-invalidations.sections.0.blocks.1.items.0`

**English (en)**

```text
Customer verifies a product and claims the eligible unit with an OTP-confirmed Saudi phone number.
```

**Arabic (ar)**

```text
يتحقق العميل من المنتج ويطالب بالوحدة الصالحة برقم هاتف سعودي مؤكد عبر OTP.
```

#### `docs.pages.claims-invalidations.sections.0.blocks.1.items.1`

**English (en)**

```text
Staff revoke a claim created for a fraudulent or mistaken claim and reverse the awarded points.
```

**Arabic (ar)**

```text
يلغي الموظف مطالبة أُنشئت باحتيال أو خطأ ويعكس النقاط الممنوحة.
```

#### `docs.pages.claims-invalidations.sections.0.blocks.1.items.2`

**English (en)**

```text
Staff unrevoke a revoked claim when the investigation clears it and points are restored with an opposite transaction.
```

**Arabic (ar)**

```text
يعيد الموظف تفعيل مطالبة ملغاة بعد انتهاء التحقيق وتُعاد النقاط بمعاملة عكسية.
```

#### `docs.pages.claims-invalidations.sections.0.blocks.1.items.3`

**English (en)**

```text
Staff invalidate a stolen or suspected counterfeit unit so it can no longer verify or be claimed.
```

**Arabic (ar)**

```text
يبطل الموظف وحدة مسروقة أو مشتبه بتقليدها فتمتنع عن التحقق والمطالبة.
```

#### `docs.pages.claims-invalidations.sections.0.blocks.1.items.4`

**English (en)**

```text
Staff delete an invalidation created by mistake so the unit becomes active again.
```

**Arabic (ar)**

```text
يحذف الموظف إبطالًا أُنشئ بالخطأ فتعود الوحدة نشطة.
```

#### `docs.pages.claims-invalidations.sections.0.blocks.1.items.5`

**English (en)**

```text
Staff review customer point balances and adjust points with an audited manual ledger entry.
```

**Arabic (ar)**

```text
يراجع الموظف أرصدة نقاط العملاء ويعدّلها بقيد يدوي مدقق.
```

#### `docs.pages.claims-invalidations.sections.1.title`

**English (en)**

```text
Claim eligibility and creation
```

**Arabic (ar)**

```text
أهلية المطالبة وإنشاؤها
```

#### `docs.pages.claims-invalidations.sections.1.blocks.0.title`

**English (en)**

```text
Eligibility rules
```

**Arabic (ar)**

```text
قواعد الأهلية
```

#### `docs.pages.claims-invalidations.sections.1.blocks.0.items.0`

**English (en)**

```text
The product item must have the loyalty program enabled.
```

**Arabic (ar)**

```text
يجب أن يكون برنامج الولاء مفعّلًا على عنصر المنتج.
```

#### `docs.pages.claims-invalidations.sections.1.blocks.0.items.1`

**English (en)**

```text
The submitted security code must resolve to a valid unit in an active, non-deactivated segment.
```

**Arabic (ar)**

```text
يجب أن يحل رمز الأمان المُرسل وحدة صالحة داخل مقطع نشط وغير معطّل.
```

#### `docs.pages.claims-invalidations.sections.1.blocks.0.items.2`

**English (en)**

```text
The unit must not have an invalidation.
```

**Arabic (ar)**

```text
يجب ألا تكون الوحدة مُبطلة.
```

#### `docs.pages.claims-invalidations.sections.1.blocks.0.items.3`

**English (en)**

```text
There must be no active claim for the same segment and unit. Revoked claims do not block a new claim.
```

**Arabic (ar)**

```text
يجب ألا توجد مطالبة نشطة للمقطع والوحدة نفسيهما. المطالبات الملغاة لا تمنع مطالبة جديدة.
```

#### `docs.pages.claims-invalidations.sections.1.blocks.0.items.4`

**English (en)**

```text
The phone must be a valid Saudi mobile number and must not belong to a staff account; this is checked before OTP and again inside the claim transaction.
```

**Arabic (ar)**

```text
يجب أن يكون الهاتف رقم جوال سعوديًا صالحًا وألا يتبع حساب موظف؛ يُفحص ذلك قبل OTP وداخل معاملة المطالبة.
```

#### `docs.pages.claims-invalidations.sections.1.blocks.0.items.5`

**English (en)**

```text
If the customer account already exists it must be active. A new customer account is created provisionally during a successful claim when needed.
```

**Arabic (ar)**

```text
إذا وُجد حساب عميل فيجب أن يكون نشطًا. يُنشأ حساب عميل مبدئي عند الحاجة أثناء مطالبة ناجحة.
```

#### `docs.pages.claims-invalidations.sections.1.blocks.1.title`

**English (en)**

```text
Claim transaction
```

**Arabic (ar)**

```text
معاملة المطالبة
```

#### `docs.pages.claims-invalidations.sections.1.blocks.1.items.0`

**English (en)**

```text
Customer verifies the product security code and receives a short-lived verification proof token bound to the segment and unit; only its SHA-256 hash is stored in PostgreSQL, and it is consumed inside the claim transaction.
```

**Arabic (ar)**

```text
يتحقق العميل من رمز أمان المنتج ويحصل على رمز إثبات تحقق قصير الأجل مرتبط بالمقطع والوحدة؛ يُخزَّن فقط تجزئته SHA-256 في PostgreSQL ويُستهلك داخل معاملة المطالبة.
```

#### `docs.pages.claims-invalidations.sections.1.blocks.1.items.1`

**English (en)**

```text
Customer requests a claim OTP through /api/claims/request-otp with that verification proof token and phone.
```

**Arabic (ar)**

```text
يطلب العميل OTP للمطالبة عبر /api/claims/request-otp باستخدام رمز إثبات التحقق والهاتف.
```

#### `docs.pages.claims-invalidations.sections.1.blocks.1.items.2`

**English (en)**

```text
Server validates eligibility before issuing the OTP and sends the code through the configured channel.
```

**Arabic (ar)**

```text
يتحقق الخادم من الأهلية قبل إرسال OTP ويرسل الرمز عبر القناة المضبوطة.
```

#### `docs.pages.claims-invalidations.sections.1.blocks.1.items.3`

**English (en)**

```text
Customer verifies the OTP through /api/claims/verify-otp; the claim is created inside one transaction that locks the segment and rechecks all rules.
```

**Arabic (ar)**

```text
يؤكد العميل OTP عبر /api/claims/verify-otp وتُنشأ المطالبة داخل معاملة واحدة تقفل المقطع وتعاود فحص كل القواعد.
```

#### `docs.pages.claims-invalidations.sections.1.blocks.1.items.4`

**English (en)**

```text
Claim stores pointsAwarded equal to the item loyaltyPointsPerToken at that moment, status active, and claimedAt.
```

**Arabic (ar)**

```text
تحفظ المطالبة pointsAwarded مساوية loyaltyPointsPerToken وقت المطالبة والحالة active و claimedAt.
```

#### `docs.pages.claims-invalidations.sections.1.blocks.1.items.5`

**English (en)**

```text
If points are positive, a product_verification_earning credit ledger row is written and the customer availablePoints balance is updated.
```

**Arabic (ar)**

```text
إذا كانت النقاط موجبة يُكتب صف credit من نوع product_verification_earning ويُحدَّث رصيد availablePoints للعميل.
```

#### `docs.pages.claims-invalidations.sections.1.blocks.1.items.6`

**English (en)**

```text
A claim.created notification is written. Any failure rolls back the customer, claim, ledger, balance, and notification together.
```

**Arabic (ar)**

```text
يُكتب إشعار claim.created. أي فشل يعكس العميل والمطالبة والدفتر والرصيد والإشعار معًا.
```

#### `docs.pages.claims-invalidations.sections.1.blocks.2.title`

**English (en)**

```text
One active claim per unit
```

**Arabic (ar)**

```text
مطالبة نشطة واحدة لكل وحدة
```

#### `docs.pages.claims-invalidations.sections.1.blocks.2.text`

**English (en)**

```text
A partial unique index on segment_id and unit_number where status is active prevents two active claims for the same physical unit. Because revoked rows do not participate, a revoked unit can be claimed again and keeps its history.
```

**Arabic (ar)**

```text
يمنع فهرس فريد جزئي على segment_id و unit_number حيث الحالة active وجود مطالبتين نشطتين للوحدة المادية نفسها. لأن الصفوف الملغاة لا تدخل في الفهرس يمكن إعادة المطالبة بالوحدة الملغاة مع حفظ سجلها.
```

#### `docs.pages.claims-invalidations.sections.2.title`

**English (en)**

```text
Revocation and unrevocation
```

**Arabic (ar)**

```text
الإلغاء وإعادة التفعيل
```

#### `docs.pages.claims-invalidations.sections.2.blocks.0.text`

**English (en)**

```text
Revocation keeps the original claim row and records who revoked it, when, and an optional reason. Unrevocation restores that same row instead of creating a second claim row. Both actions require the verifications_revoke permission.
```

**Arabic (ar)**

```text
يحتفظ الإلغاء بصف المطالبة الأصلي ويسجل من ألغاها ومتى وسببًا اختياريًا. تعيد إعادة التفعيل الصف نفسه بدل إنشاء مطالبة ثانية. يتطلب الإجراءان صلاحية verifications_revoke.
```

#### `docs.pages.claims-invalidations.sections.2.blocks.1.title`

**English (en)**

```text
Action comparison
```

**Arabic (ar)**

```text
مقارنة الإجراءين
```

#### `docs.pages.claims-invalidations.sections.2.blocks.1.headers.0`

**English (en)**

```text
Action
```

**Arabic (ar)**

```text
الإجراء
```

#### `docs.pages.claims-invalidations.sections.2.blocks.1.headers.1`

**English (en)**

```text
Business effect
```

**Arabic (ar)**

```text
الأثر على العمل
```

#### `docs.pages.claims-invalidations.sections.2.blocks.1.headers.2`

**English (en)**

```text
Ledger entry
```

**Arabic (ar)**

```text
قيد الدفتر
```

#### `docs.pages.claims-invalidations.sections.2.blocks.1.headers.3`

**English (en)**

```text
Notification
```

**Arabic (ar)**

```text
الإشعار
```

#### `docs.pages.claims-invalidations.sections.2.blocks.1.rows.0.0`

**English (en)**

```text
Revoke claim
```

**Arabic (ar)**

```text
إلغاء المطالبة
```

#### `docs.pages.claims-invalidations.sections.2.blocks.1.rows.0.1`

**English (en)**

```text
Active claim becomes revoked with revokedAt, revokedBy, optional revocationReason. Rejected if the customer has spent points with CLAIMS_INSUFFICIENT_POINTS.
```

**Arabic (ar)**

```text
تتحول المطالبة النشطة إلى ملغاة مع revokedAt و revokedBy وسبب اختياري. يُرفض إذا صرف العميل النقاط برمز CLAIMS_INSUFFICIENT_POINTS.
```

#### `docs.pages.claims-invalidations.sections.2.blocks.1.rows.0.2`

**English (en)**

```text
claim_revocation debit referencing the claim; customer balance decreases.
```

**Arabic (ar)**

```text
خصم claim_revocation مرتبط بالمطالبة مع خفض رصيد العميل.
```

#### `docs.pages.claims-invalidations.sections.2.blocks.1.rows.0.3`

**English (en)**

```text
claim.revoked
```

**Arabic (ar)**

```text
claim.revoked
```

#### `docs.pages.claims-invalidations.sections.2.blocks.1.rows.1.0`

**English (en)**

```text
Unrevoke claim
```

**Arabic (ar)**

```text
إعادة تفعيل المطالبة
```

#### `docs.pages.claims-invalidations.sections.2.blocks.1.rows.1.1`

**English (en)**

```text
Revoked claim becomes active again; revocation fields are cleared. Rejected with CLAIMS_NOT_REVOKED if already active and CLAIMS_ALREADY_CLAIMED if another active claim exists for the unit.
```

**Arabic (ar)**

```text
تعود المطالبة الملغاة نشطة وتُمسح حقول الإلغاء. تُرفض بـ CLAIMS_NOT_REVOKED إذا كانت نشطة و CLAIMS_ALREADY_CLAIMED إذا وُجدت مطالبة نشطة أخرى للوحدة.
```

#### `docs.pages.claims-invalidations.sections.2.blocks.1.rows.1.2`

**English (en)**

```text
claim_unrevocation credit in the opposite direction; customer balance increases.
```

**Arabic (ar)**

```text
إضافة claim_unrevocation في الاتجاه المعاكس مع زيادة رصيد العميل.
```

#### `docs.pages.claims-invalidations.sections.2.blocks.1.rows.1.3`

**English (en)**

```text
claim.unrevoked
```

**Arabic (ar)**

```text
claim.unrevoked
```

#### `docs.pages.claims-invalidations.sections.2.blocks.2.title`

**English (en)**

```text
Administrator behavior
```

**Arabic (ar)**

```text
سلوك المسؤول
```

#### `docs.pages.claims-invalidations.sections.2.blocks.2.items.0`

**English (en)**

```text
Claim detail /admin/claims/[id] shows active or revoked status, revocation metadata, customer balance, and either Revoke claim or Unrevoke claim based on state.
```

**Arabic (ar)**

```text
تعرض تفاصيل المطالبة /admin/claims/[id] الحالة النشطة أو الملغاة وبيانات الإلغاء ورصيد العميل وإما زر إلغاء المطالبة أو إعادة تفعيلها حسب الحالة.
```

#### `docs.pages.claims-invalidations.sections.2.blocks.2.items.1`

**English (en)**

```text
Claims list /admin/claims filters by status, product, batch, customer search, and date.
```

**Arabic (ar)**

```text
تصفي قائمة /admin/claims حسب الحالة والمنتج والدفعة والبحث عن العميل والتاريخ.
```

#### `docs.pages.claims-invalidations.sections.2.blocks.2.items.2`

**English (en)**

```text
Bulk revoke_claim and unrevoke_claim actions are available in the centralized bulk tool for many claimed units.
```

**Arabic (ar)**

```text
تتوفر إجراءات revoke_claim و unrevoke_claim الجماعية في الأداة المركزية للعمليات الجماعية لعدد كبير من الوحدات المطالَب بها.
```

#### `docs.pages.claims-invalidations.sections.2.blocks.2.items.3`

**English (en)**

```text
Unrevocation never creates a new claim row; the original row is restored.
```

**Arabic (ar)**

```text
لا تنشئ إعادة التفعيل صف مطالبة جديدًا أبدًا؛ يُستعاد الصف الأصلي.
```

#### `docs.pages.claims-invalidations.sections.3.title`

**English (en)**

```text
Unit invalidations
```

**Arabic (ar)**

```text
إبطال الوحدات
```

#### `docs.pages.claims-invalidations.sections.3.blocks.0.title`

**English (en)**

```text
Rules
```

**Arabic (ar)**

```text
القواعد
```

#### `docs.pages.claims-invalidations.sections.3.blocks.0.items.0`

**English (en)**

```text
Reasons are stolen, excessive_scans, suspected_counterfeit, and manual. Notes are optional up to 1,000 characters.
```

**Arabic (ar)**

```text
الأسباب هي stolen و excessive_scans و suspected_counterfeit و manual. الملاحظات اختيارية حتى 1000 حرف.
```

#### `docs.pages.claims-invalidations.sections.3.blocks.0.items.1`

**English (en)**

```text
Creating or deleting an invalidation requires tokens_revoke.
```

**Arabic (ar)**

```text
يتطلب إنشاء الإبطال أو حذفه صلاحية tokens_revoke.
```

#### `docs.pages.claims-invalidations.sections.3.blocks.0.items.2`

**English (en)**

```text
Input can be a printed security code resolved server-side, including an active replacement code, or a legacy unit number.
```

**Arabic (ar)**

```text
يمكن الإدخال برمز أمان مطبوع يحله الخادم بما يشمل رمز استبدال نشطًا أو برقم وحدة قديم.
```

#### `docs.pages.claims-invalidations.sections.3.blocks.0.items.3`

**English (en)**

```text
Duplicate invalidation for the same segment and unit returns INVALIDATIONS_ALREADY_EXISTS.
```

**Arabic (ar)**

```text
التكرار لنفس المقطع والوحدة يرجع INVALIDATIONS_ALREADY_EXISTS.
```

#### `docs.pages.claims-invalidations.sections.3.blocks.0.items.4`

**English (en)**

```text
An invalidated unit stops verifying and claiming. Verification of an invalidated unit returns invalidated_unit internally and a localized invalid result publicly.
```

**Arabic (ar)**

```text
تتوقف الوحدة المُبطلة عن التحقق والمطالبة. تحقق الوحدة المُبطلة يرجع invalidated_unit داخليًا ونتيجة غير صالحة مترجمة علنًا.
```

#### `docs.pages.claims-invalidations.sections.3.blocks.0.items.5`

**English (en)**

```text
Invalidations are hard-deleted from the detail action, admin list, or bulk delete_invalidation process. Deleting removes the row permanently and lets the unit verify and claim again.
```

**Arabic (ar)**

```text
تُحذف الإبطالات نهائيًا من صفحة التفاصيل أو قائمة المسؤول أو عملية delete_invalidation الجماعية. الحذف يزيل الصف دائمًا ويسمح للوحدة بالتحقق والمطالبة مجددًا.
```

#### `docs.pages.claims-invalidations.sections.4.title`

**English (en)**

```text
Loyalty ledger and notifications
```

**Arabic (ar)**

```text
دفتر الولاء والإشعارات
```

#### `docs.pages.claims-invalidations.sections.4.blocks.0.text`

**English (en)**

```text
available_points on the customer account must always equal the net sum of loyalty transactions: earned points minus redeemed or reversed points plus manual adjustments. Ledger rows are never edited or deleted; corrections are new opposite entries.
```

**Arabic (ar)**

```text
يجب أن يساوي available_points للعميل دائمًا صافي مجموع معاملات الولاء: النقاط المكتسبة ناقص المستبدلة أو المعكوسة زائد التعديلات اليدوية. لا تُعدَّل صفوف الدفتر ولا تُحذف؛ التصحيح قيود جديدة معاكسة.
```

#### `docs.pages.claims-invalidations.sections.4.blocks.1.title`

**English (en)**

```text
Loyalty transaction types
```

**Arabic (ar)**

```text
أنواع معاملات الولاء
```

#### `docs.pages.claims-invalidations.sections.4.blocks.1.headers.0`

**English (en)**

```text
Type
```

**Arabic (ar)**

```text
النوع
```

#### `docs.pages.claims-invalidations.sections.4.blocks.1.headers.1`

**English (en)**

```text
Direction
```

**Arabic (ar)**

```text
الاتجاه
```

#### `docs.pages.claims-invalidations.sections.4.blocks.1.headers.2`

**English (en)**

```text
Business event
```

**Arabic (ar)**

```text
حدث العمل
```

#### `docs.pages.claims-invalidations.sections.4.blocks.1.rows.0.0`

**English (en)**

```text
product_verification_earning
```

**Arabic (ar)**

```text
product_verification_earning
```

#### `docs.pages.claims-invalidations.sections.4.blocks.1.rows.0.1`

**English (en)**

```text
credit
```

**Arabic (ar)**

```text
إضافة
```

#### `docs.pages.claims-invalidations.sections.4.blocks.1.rows.0.2`

**English (en)**

```text
Successful customer claim awards points.
```

**Arabic (ar)**

```text
مطالبة عميل ناجحة تمنح النقاط.
```

#### `docs.pages.claims-invalidations.sections.4.blocks.1.rows.1.0`

**English (en)**

```text
shop_purchase
```

**Arabic (ar)**

```text
shop_purchase
```

#### `docs.pages.claims-invalidations.sections.4.blocks.1.rows.1.1`

**English (en)**

```text
debit
```

**Arabic (ar)**

```text
خصم
```

#### `docs.pages.claims-invalidations.sections.4.blocks.1.rows.1.2`

**English (en)**

```text
Customer buys a shop reward with points.
```

**Arabic (ar)**

```text
شراء العميل مكافأة من المتجر بالنقاط.
```

#### `docs.pages.claims-invalidations.sections.4.blocks.1.rows.2.0`

**English (en)**

```text
shop_refund
```

**Arabic (ar)**

```text
shop_refund
```

#### `docs.pages.claims-invalidations.sections.4.blocks.1.rows.2.1`

**English (en)**

```text
credit
```

**Arabic (ar)**

```text
إضافة
```

#### `docs.pages.claims-invalidations.sections.4.blocks.1.rows.2.2`

**English (en)**

```text
Refunded shop order returns points.
```

**Arabic (ar)**

```text
إعادة نقاط طلب متجر مسترد.
```

#### `docs.pages.claims-invalidations.sections.4.blocks.1.rows.3.0`

**English (en)**

```text
manual_adjustment
```

**Arabic (ar)**

```text
manual_adjustment
```

#### `docs.pages.claims-invalidations.sections.4.blocks.1.rows.3.1`

**English (en)**

```text
credit or debit
```

**Arabic (ar)**

```text
إضافة أو خصم
```

#### `docs.pages.claims-invalidations.sections.4.blocks.1.rows.3.2`

**English (en)**

```text
Staff adjustment with required description; debit cannot exceed balance.
```

**Arabic (ar)**

```text
تعديل موظف مع وصف إلزامي؛ لا يتجاوز الخصم الرصيد.
```

#### `docs.pages.claims-invalidations.sections.4.blocks.1.rows.4.0`

**English (en)**

```text
claim_revocation
```

**Arabic (ar)**

```text
claim_revocation
```

#### `docs.pages.claims-invalidations.sections.4.blocks.1.rows.4.1`

**English (en)**

```text
debit
```

**Arabic (ar)**

```text
خصم
```

#### `docs.pages.claims-invalidations.sections.4.blocks.1.rows.4.2`

**English (en)**

```text
Revoking a claim reverses its awarded points.
```

**Arabic (ar)**

```text
إلغاء مطالبة يعكس نقاطها الممنوحة.
```

#### `docs.pages.claims-invalidations.sections.4.blocks.1.rows.5.0`

**English (en)**

```text
claim_unrevocation
```

**Arabic (ar)**

```text
claim_unrevocation
```

#### `docs.pages.claims-invalidations.sections.4.blocks.1.rows.5.1`

**English (en)**

```text
credit
```

**Arabic (ar)**

```text
إضافة
```

#### `docs.pages.claims-invalidations.sections.4.blocks.1.rows.5.2`

**English (en)**

```text
Unrevoking restores the reversed points with an opposite entry.
```

**Arabic (ar)**

```text
إعادة التفعيل تعيد النقاط المعكوسة بقيد معاكس.
```

#### `docs.pages.claims-invalidations.sections.4.blocks.2.title`

**English (en)**

```text
Manual adjustments and views
```

**Arabic (ar)**

```text
التعديلات اليدوية والعروض
```

#### `docs.pages.claims-invalidations.sections.4.blocks.2.items.0`

**English (en)**

```text
POST /api/admin/shop/transactions/adjust requires loyalty_transactions_adjust and applies only to customer accounts.
```

**Arabic (ar)**

```text
يتطلب POST /api/admin/shop/transactions/adjust صلاحية loyalty_transactions_adjust ويُطبق على حسابات العملاء فقط.
```

#### `docs.pages.claims-invalidations.sections.4.blocks.2.items.1`

**English (en)**

```text
Each entry can reference a shop order or a claim, enforced by a database check so both cannot be set together.
```

**Arabic (ar)**

```text
يمكن لكل قيد الإشارة إلى طلب متجر أو مطالبة، ويمنع قيد قاعدة البيانات ضبط كليهما معًا.
```

#### `docs.pages.claims-invalidations.sections.4.blocks.2.items.2`

**English (en)**

```text
Customers see their ledger at /account/transactions; authorized staff see all entries with filters at /admin/shop/transactions.
```

**Arabic (ar)**

```text
يرى العملاء دفترهم في /account/transactions ويرى الموظفون المخولون كل القيود مع الفلاتر في /admin/shop/transactions.
```

#### `docs.pages.claims-invalidations.sections.4.blocks.2.items.3`

**English (en)**

```text
Notifications are stored as type plus structured data and localized in the UI. Claim events write claim.created, claim.revoked, and claim.unrevoked notifications.
```

**Arabic (ar)**

```text
تُحفظ الإشعارات بالنوع والبيانات المنظمة وتُترجم في الواجهة. تكتب أحداث المطالبة إشعارات claim.created و claim.revoked و claim.unrevoked.
```

#### `docs.pages.claims-invalidations.sections.5.title`

**English (en)**

```text
Developer reference
```

**Arabic (ar)**

```text
مرجع المطور
```

#### `docs.pages.claims-invalidations.sections.5.blocks.0.title`

**English (en)**

```text
Key source files and APIs
```

**Arabic (ar)**

```text
الملفات وواجهات API الأساسية
```

#### `docs.pages.claims-invalidations.sections.5.blocks.0.items.0`

**English (en)**

```text
Claim services: server/services/claims.ts; admin list and detail: server/services/admin-verifications.ts; schemas: server/db/schema/claims.ts, loyalty.ts.
```

**Arabic (ar)**

```text
خدمات المطالبات: server/services/claims.ts؛ قوائم وتفاصيل المسؤول: server/services/admin-verifications.ts؛ المخططات: server/db/schema/claims.ts و loyalty.ts.
```

#### `docs.pages.claims-invalidations.sections.5.blocks.0.items.1`

**English (en)**

```text
Claim APIs: POST /api/admin/claims/[id]/revoke, POST /api/admin/claims/[id]/unrevoke, GET /api/admin/claims, GET /api/admin/claims/[id], and /api/claims endpoints.
```

**Arabic (ar)**

```text
واجهات المطالبات: POST /api/admin/claims/[id]/revoke و POST /api/admin/claims/[id]/unrevoke و GET /api/admin/claims و GET /api/admin/claims/[id] وواجهات /api/claims.
```

#### `docs.pages.claims-invalidations.sections.5.blocks.0.items.2`

**English (en)**

```text
Invalidation services: createUnitInvalidation and deleteInvalidation in server/services/segments.ts; APIs POST /api/admin/segments/[id]/invalidations and DELETE /api/admin/invalidations/[id].
```

**Arabic (ar)**

```text
خدمات الإبطال: createUnitInvalidation و deleteInvalidation في server/services/segments.ts؛ الواجهات POST /api/admin/segments/[id]/invalidations و DELETE /api/admin/invalidations/[id].
```

#### `docs.pages.claims-invalidations.sections.5.blocks.0.items.3`

**English (en)**

```text
Ledger schema and services: server/db/schema/loyalty.ts, server/services/admin-shop.ts, shared/types/shop.ts, shared/validation/shop.ts.
```

**Arabic (ar)**

```text
مخطط وخدمات الدفتر: server/db/schema/loyalty.ts و server/services/admin-shop.ts و shared/types/shop.ts و shared/validation/shop.ts.
```

#### `docs.pages.claims-invalidations.sections.5.blocks.0.items.4`

**English (en)**

```text
Bulk operations use server/services/bulk-operations.ts with the same claim and invalidation services.
```

**Arabic (ar)**

```text
تستخدم العمليات الجماعية server/services/bulk-operations.ts مع خدمات المطالبات والإبطال نفسها.
```

#### `docs.pages.claims-invalidations.sections.5.blocks.1.title`

**English (en)**

```text
Implementation invariants
```

**Arabic (ar)**

```text
ثوابت التنفيذ
```

#### `docs.pages.claims-invalidations.sections.5.blocks.1.items.0`

**English (en)**

```text
Always run claim creation, revocation, unrevocation, invalidation changes, and point and ledger changes in a transaction with row locks.
```

**Arabic (ar)**

```text
نفّذ إنشاء المطالبة وإلغاءها وإعادة تفعيلها وتغييرات الإبطال وحركات النقاط داخل معاملة مع أقفال صفوف.
```

#### `docs.pages.claims-invalidations.sections.5.blocks.1.items.1`

**English (en)**

```text
Read the customer balance with FOR UPDATE before deducting or restoring points.
```

**Arabic (ar)**

```text
اقرأ رصيد العميل بـ FOR UPDATE قبل خصم النقاط أو إعادتها.
```

#### `docs.pages.claims-invalidations.sections.5.blocks.1.items.2`

**English (en)**

```text
Recheck claim uniqueness and conflict rules inside the transaction, not only in UI.
```

**Arabic (ar)**

```text
أعد فحص تفرد المطالبة وقواعد التعارض داخل المعاملة لا في الواجهة فقط.
```

#### `docs.pages.claims-invalidations.sections.5.blocks.1.items.3`

**English (en)**

```text
Use the centralized permissions registry and keep stable error codes; localize messages through useApiError.
```

**Arabic (ar)**

```text
استخدم سجل الصلاحيات المركزي وحافظ على رموز أخطاء ثابتة وترجم الرسائل عبر useApiError.
```

#### `docs.pages.claims-invalidations.sections.5.blocks.1.items.4`

**English (en)**

```text
Migration 0013 added claim lifecycle and ledger claim types; migration 0014 added claim_unrevocation.
```

**Arabic (ar)**

```text
أضاف الترحيل 0013 دورة حياة المطالبة وأنواع دفتر المطالبات، وأضاف الترحيل 0014 نوع claim_unrevocation.
```

#### `docs.pages.loyalty-shop.title`

**English (en)**

```text
Loyalty shop, expiry & redemption
```

**Arabic (ar)**

```text
متجر الولاء والصلاحية والاستبدال
```

#### `docs.pages.loyalty-shop.summary`

**English (en)**

```text
How rewards are configured, how expiry is inherited, what happens when a customer buys a reward, how the secret stays hidden until redemption, and how orders and refunds work.
```

**Arabic (ar)**

```text
كيف تُعدّ المكافآت وكيف تُورَّث الصلاحية وما يحدث عند شراء العميل مكافأة وكيف يبقى الرمز السري مخفيًا حتى الاستبدال وكيف تعمل الطلبات والمبالغ المستردة.
```

#### `docs.pages.loyalty-shop.sections.0.title`

**English (en)**

```text
Business logic and use cases
```

**Arabic (ar)**

```text
منطق الأعمال وحالات الاستخدام
```

#### `docs.pages.loyalty-shop.sections.0.blocks.0.text`

**English (en)**

```text
Customers spend loyalty points on shop rewards. Buying a reward places an inventory item in the customer account. The secret code stays hidden until the customer completes redemption, and an optional expiry policy controls how long the reward can be redeemed.
```

**Arabic (ar)**

```text
يصرف العملاء نقاط الولاء على مكافآت المتجر. شراء مكافأة يضع عنصر مخزون في حساب العميل. يبقى الرمز السري مخفيًا حتى يكمل العميل الاستبدال، وتتحكم سياسة صلاحية اختيارية في المدة المتاحة للاستبدال.
```

#### `docs.pages.loyalty-shop.sections.0.blocks.1.title`

**English (en)**

```text
Typical use cases
```

**Arabic (ar)**

```text
حالات الاستخدام الشائعة
```

#### `docs.pages.loyalty-shop.sections.0.blocks.1.items.0`

**English (en)**

```text
Administrator creates a coupon or voucher reward with price, stock, translations, redemption instructions, and an optional expiry duration in days.
```

**Arabic (ar)**

```text
ينشئ المسؤول مكافأة قسيمة أو قسيمة شراء بسعر ومخزون وترجمات وتعليمات استبدال ومدة صلاحية اختيارية بالأيام.
```

#### `docs.pages.loyalty-shop.sections.0.blocks.1.items.1`

**English (en)**

```text
Customer buys a reward from the shop with loyalty points.
```

**Arabic (ar)**

```text
يشتري العميل مكافأة من المتجر بنقاط الولاء.
```

#### `docs.pages.loyalty-shop.sections.0.blocks.1.items.2`

**English (en)**

```text
Customer opens /account/inventory and redeems the reward before it expires.
```

**Arabic (ar)**

```text
يفتح العميل /account/inventory ويستبدل المكافأة قبل انتهاء صلاحيتها.
```

#### `docs.pages.loyalty-shop.sections.0.blocks.1.items.3`

**English (en)**

```text
Customer receives a coupon-like reveal of the secret code and a copy button.
```

**Arabic (ar)**

```text
يحصل العميل على كشف رمز سري يشبه القسيمة مع زر نسخ.
```

#### `docs.pages.loyalty-shop.sections.0.blocks.1.items.4`

**English (en)**

```text
Administrator reviews customer inventory, orders, and stock movements, and can refund an eligible order.
```

**Arabic (ar)**

```text
يراجع المسؤول مخزون العملاء والطلبات وحركات المخزون ويمكنه استرداد طلب مؤهل.
```

#### `docs.pages.loyalty-shop.sections.0.blocks.2.title`

**English (en)**

```text
Current redemption completion flow
```

**Arabic (ar)**

```text
تدفق إكمال الاستبدال الحالي
```

#### `docs.pages.loyalty-shop.sections.0.blocks.2.text`

**English (en)**

```text
All current item types use the generic completion flow: completing redemption marks the inventory item redeemed and reveals its stored secret code. Type-specific physical item delivery redemption is deferred and will need its own delivery instructions and process.
```

**Arabic (ar)**

```text
تستخدم جميع أنواع العناصر الحالية تدفق الإكمال العام: إكمال الاستبدال يضع عنصر المخزون مستبدلًا ويكشف رمزه السري المحفوظ. استبدال العناصر المادية بتوصيل خاص مؤجل وسيحتاج تعليمات وتسلسل توصيل خاصين.
```

#### `docs.pages.loyalty-shop.sections.1.title`

**English (en)**

```text
Shop item configuration
```

**Arabic (ar)**

```text
إعداد عنصر المتجر
```

#### `docs.pages.loyalty-shop.sections.1.blocks.0.title`

**English (en)**

```text
Shop item fields and rules
```

**Arabic (ar)**

```text
حقول عنصر المتجر وقواعدها
```

#### `docs.pages.loyalty-shop.sections.1.blocks.0.headers.0`

**English (en)**

```text
Field
```

**Arabic (ar)**

```text
الحقل
```

#### `docs.pages.loyalty-shop.sections.1.blocks.0.headers.1`

**English (en)**

```text
Rule
```

**Arabic (ar)**

```text
القاعدة
```

#### `docs.pages.loyalty-shop.sections.1.blocks.0.rows.0.0`

**English (en)**

```text
type
```

**Arabic (ar)**

```text
type
```

#### `docs.pages.loyalty-shop.sections.1.blocks.0.rows.0.1`

**English (en)**

```text
coupon, voucher, gift_card, physical_item, or other.
```

**Arabic (ar)**

```text
coupon أو voucher أو gift_card أو physical_item أو other.
```

#### `docs.pages.loyalty-shop.sections.1.blocks.0.rows.1.0`

**English (en)**

```text
status
```

**Arabic (ar)**

```text
status
```

#### `docs.pages.loyalty-shop.sections.1.blocks.0.rows.1.1`

**English (en)**

```text
active, inactive, or discontinued. Only active items are public and purchasable.
```

**Arabic (ar)**

```text
active أو inactive أو discontinued. العناصر النشطة فقط عامة وقابلة للشراء.
```

#### `docs.pages.loyalty-shop.sections.1.blocks.0.rows.2.0`

**English (en)**

```text
price
```

**Arabic (ar)**

```text
price
```

#### `docs.pages.loyalty-shop.sections.1.blocks.0.rows.2.1`

**English (en)**

```text
Non-negative integer points cost.
```

**Arabic (ar)**

```text
تكلفة بالنقاط عدد صحيح غير سالب.
```

#### `docs.pages.loyalty-shop.sections.1.blocks.0.rows.3.0`

**English (en)**

```text
stock
```

**Arabic (ar)**

```text
stock
```

#### `docs.pages.loyalty-shop.sections.1.blocks.0.rows.3.1`

**English (en)**

```text
Non-negative integer or null for unlimited stock. Tracked stock decreases on purchase and increases by 1 on refund.
```

**Arabic (ar)**

```text
عدد صحيح غير سالب أو null لمخزون غير محدود. يقل المخزون المتعقب عند الشراء ويزيد 1 عند الاسترداد.
```

#### `docs.pages.loyalty-shop.sections.1.blocks.0.rows.4.0`

**English (en)**

```text
expiryEnabled and expiryDays
```

**Arabic (ar)**

```text
expiryEnabled و expiryDays
```

#### `docs.pages.loyalty-shop.sections.1.blocks.0.rows.4.1`

**English (en)**

```text
Toggleable expiry. When enabled, expiryDays must be an integer from 1 to 36,500 days. When disabled, stored days is 0. Database checks enforce non-negative days and enabled implies greater than zero.
```

**Arabic (ar)**

```text
صلاحية قابلة للتفعيل. عند التفعيل يجب أن تكون expiryDays عددًا صحيحًا من 1 إلى 36500 يومًا. عند التعطيل تُحفظ 0. قيود قاعدة البيانات تمنع القيم السالبة وتفرض أن التفعيل يعني قيمة أكبر من صفر.
```

#### `docs.pages.loyalty-shop.sections.1.blocks.0.rows.5.0`

**English (en)**

```text
translations
```

**Arabic (ar)**

```text
translations
```

#### `docs.pages.loyalty-shop.sections.1.blocks.0.rows.5.1`

**English (en)**

```text
English translation required as fallback at least; active locale falls back to English. Each translation has name, description, and optional redemption instructions.
```

**Arabic (ar)**

```text
الترجمة الإنجليزية مطلوبة كبديل على الأقل؛ يعود المحتوى إلى الإنجليزية عند غياب ترجمة اللغة النشطة. تتضمن كل ترجمة الاسم والوصف وتعليمات الاستبدال الاختيارية.
```

#### `docs.pages.loyalty-shop.sections.1.blocks.0.rows.6.0`

**English (en)**

```text
image
```

**Arabic (ar)**

```text
image
```

#### `docs.pages.loyalty-shop.sections.1.blocks.0.rows.6.1`

**English (en)**

```text
Media library reference or legacy validated http/https image URL.
```

**Arabic (ar)**

```text
مرجع مكتبة وسائط أو رابط صورة http/https قديم مُتحقق منه.
```

#### `docs.pages.loyalty-shop.sections.1.blocks.1.title`

**English (en)**

```text
Admin and public behavior
```

**Arabic (ar)**

```text
سلوك المسؤول والعامة
```

#### `docs.pages.loyalty-shop.sections.1.blocks.1.items.0`

**English (en)**

```text
Admin form fields are available at /admin/shop/items/create and /admin/shop/items/[id]/edit; item detail displays the expiry policy.
```

**Arabic (ar)**

```text
حقول نموذج المسؤول متاحة في /admin/shop/items/create و /admin/shop/items/[id]/edit، وتعرض تفاصيل العنصر سياسة الصلاحية.
```

#### `docs.pages.loyalty-shop.sections.1.blocks.1.items.1`

**English (en)**

```text
Public shop list, item detail, and checkout display the expiry duration when enabled.
```

**Arabic (ar)**

```text
تعرض قائمة المتجر العامة وتفاصيل العنصر وصفحة الدفع مدة الصلاحية عند تفعيلها.
```

#### `docs.pages.loyalty-shop.sections.1.blocks.1.items.2`

**English (en)**

```text
Archive marks inactive and preserves records. Delete is blocked with SHOP_ITEMS_HAS_RECORDS when orders or inventory exist.
```

**Arabic (ar)**

```text
الأرشفة تجعل العنصر غير نشط وتحفظ السجلات. يُمنع الحذف بـ SHOP_ITEMS_HAS_RECORDS عند وجود طلبات أو عناصر مخزون.
```

#### `docs.pages.loyalty-shop.sections.1.blocks.1.items.3`

**English (en)**

```text
A successful update normalizes expiryDays to 0 when expiry is disabled.
```

**Arabic (ar)**

```text
التحديث الناجح يضبط expiryDays على 0 عندما تكون الصلاحية معطلة.
```

#### `docs.pages.loyalty-shop.sections.2.title`

**English (en)**

```text
Buying a reward and inheriting expiry
```

**Arabic (ar)**

```text
شراء المكافأة وتوريث الصلاحية
```

#### `docs.pages.loyalty-shop.sections.2.blocks.0.title`

**English (en)**

```text
Purchase transaction
```

**Arabic (ar)**

```text
معاملة الشراء
```

#### `docs.pages.loyalty-shop.sections.2.blocks.0.items.0`

**English (en)**

```text
Customer selects a reward and confirms checkout; request goes to POST /api/shop/items/[id]/redeem.
```

**Arabic (ar)**

```text
يختار العميل مكافأة ويؤكد الدفع؛ يذهب الطلب إلى POST /api/shop/items/[id]/redeem.
```

#### `docs.pages.loyalty-shop.sections.2.blocks.0.items.1`

**English (en)**

```text
Server rejects staff accounts and inactive customers, locks item and customer rows, checks active status, tracked stock, and sufficient points.
```

**Arabic (ar)**

```text
يرفض الخادم حسابات الموظفين والعملاء غير النشطين، ويقفل صفوف العنصر والعميل، ويفحص الحالة النشطة والمخزون المتعقب وكفاية النقاط.
```

#### `docs.pages.loyalty-shop.sections.2.blocks.0.items.2`

**English (en)**

```text
Tracked stock is decremented and points are deducted in the same transaction.
```

**Arabic (ar)**

```text
يُنقص المخزون المتعقب وتُخصم النقاط في المعاملة نفسها.
```

#### `docs.pages.loyalty-shop.sections.2.blocks.0.items.3`

**English (en)**

```text
A completed shop order is created.
```

**Arabic (ar)**

```text
يُنشأ طلب متجر مكتمل.
```

#### `docs.pages.loyalty-shop.sections.2.blocks.0.items.4`

**English (en)**

```text
A user_inventory row is created with status available, a generated redemption code secret, and expiresAt equal to now plus expiryDays when expiry is enabled, otherwise null.
```

**Arabic (ar)**

```text
يُنشأ صف user_inventory بحالة available ورمز استبدال سري مولّد و expiresAt يساوي الآن زائد expiryDays عند تفعيل الصلاحية وإلا null.
```

#### `docs.pages.loyalty-shop.sections.2.blocks.0.items.5`

**English (en)**

```text
A shop_purchase debit ledger entry is written, the customer is notified with shop.order_created, and the session user points are refreshed.
```

**Arabic (ar)**

```text
يُكتب قيد خصم shop_purchase في الدفتر، ويُشعَر العميل بـ shop.order_created، ويُحدَّث رصيد المستخدم في الجلسة.
```

#### `docs.pages.loyalty-shop.sections.2.blocks.1.title`

**English (en)**

```text
Important details
```

**Arabic (ar)**

```text
تفاصيل مهمة
```

#### `docs.pages.loyalty-shop.sections.2.blocks.1.items.0`

**English (en)**

```text
The purchase response exposes inventory status and expiresAt but never returns the secret code.
```

**Arabic (ar)**

```text
تعرض استجابة الشراء حالة المخزون و expiresAt لكنها لا تعيد الرمز السري أبدًا.
```

#### `docs.pages.loyalty-shop.sections.2.blocks.1.items.1`

**English (en)**

```text
The checkout success screen confirms the purchase and links to inventory; it does not reveal the code.
```

**Arabic (ar)**

```text
تؤكد شاشة نجاح الدفع الشراء وتوجه إلى المخزون ولا تكشف الرمز.
```

#### `docs.pages.loyalty-shop.sections.2.blocks.1.items.2`

**English (en)**

```text
Existing inventory keeps the expiresAt computed at purchase time. Editing the shop item expiry later does not alter items already bought.
```

**Arabic (ar)**

```text
يحتفظ المخزون الحالي بقيمة expiresAt المحسوبة وقت الشراء. تعديل صلاحية عنصر المتجر لاحقًا لا يغيّر العناصر المشتراة سابقًا.
```

#### `docs.pages.loyalty-shop.sections.2.blocks.1.items.3`

**English (en)**

```text
Customer orders list hides redemptionCode until the inventory status becomes redeemed.
```

**Arabic (ar)**

```text
تخفي قائمة طلبات العميل redemptionCode حتى تصبح حالة المخزون redeemed.
```

#### `docs.pages.loyalty-shop.sections.3.title`

**English (en)**

```text
Inventory states and secret reveal
```

**Arabic (ar)**

```text
حالات المخزون وكشف الرمز السري
```

#### `docs.pages.loyalty-shop.sections.3.blocks.0.title`

**English (en)**

```text
Inventory status lifecycle
```

**Arabic (ar)**

```text
دورة حالة المخزون
```

#### `docs.pages.loyalty-shop.sections.3.blocks.0.headers.0`

**English (en)**

```text
Status
```

**Arabic (ar)**

```text
الحالة
```

#### `docs.pages.loyalty-shop.sections.3.blocks.0.headers.1`

**English (en)**

```text
Meaning
```

**Arabic (ar)**

```text
المعنى
```

#### `docs.pages.loyalty-shop.sections.3.blocks.0.rows.0.0`

**English (en)**

```text
available
```

**Arabic (ar)**

```text
available
```

#### `docs.pages.loyalty-shop.sections.3.blocks.0.rows.0.1`

**English (en)**

```text
Reward is owned and can be redeemed while expiresAt is in the future or not set. Secret is hidden from customer APIs and cards.
```

**Arabic (ar)**

```text
المكافأة مملوكة وقابلة للاستبدال ما دام expiresAt مستقبليًا أو غير مضبوط. الرمز مخفي عن واجهات العملاء والبطاقات.
```

#### `docs.pages.loyalty-shop.sections.3.blocks.0.rows.1.0`

**English (en)**

```text
redeemed
```

**Arabic (ar)**

```text
redeemed
```

#### `docs.pages.loyalty-shop.sections.3.blocks.0.rows.1.1`

**English (en)**

```text
Customer completed redemption. redeemedAt is recorded and the secret code becomes visible in the redeem response, inventory card, and order history.
```

**Arabic (ar)**

```text
أكمل العميل الاستبدال. يُسجَّل redeemedAt ويصبح الرمز السري ظاهرًا في استجابة الاستبدال وبطاقة المخزون وسجل الطلبات.
```

#### `docs.pages.loyalty-shop.sections.3.blocks.0.rows.2.0`

**English (en)**

```text
expired
```

**Arabic (ar)**

```text
expired
```

#### `docs.pages.loyalty-shop.sections.3.blocks.0.rows.2.1`

**English (en)**

```text
Available item passed expiresAt. Overdue rows are lazily marked expired on reads and redemption attempts. It cannot be redeemed and its secret stays hidden.
```

**Arabic (ar)**

```text
تجاوز العنصر المتاح expiresAt. تُوسم الصفوف المتأخرة كمنتهية الصلاحية تلقائيًا عند القراءة أو محاولة الاستبدال. لا يمكن استبدالها ويبقى رمزها مخفيًا.
```

#### `docs.pages.loyalty-shop.sections.3.blocks.0.rows.3.0`

**English (en)**

```text
revoked
```

**Arabic (ar)**

```text
revoked
```

#### `docs.pages.loyalty-shop.sections.3.blocks.0.rows.3.1`

**English (en)**

```text
Set by admin update or when a refund revokes the order inventory. Secret remains hidden from customer views.
```

**Arabic (ar)**

```text
تضبطها تحديثات المسؤول أو استرداد الطلب الذي يلغي مخزونه. يبقى الرمز مخفيًا في عروض العميل.
```

#### `docs.pages.loyalty-shop.sections.3.blocks.1.title`

**English (en)**

```text
Redemption behavior
```

**Arabic (ar)**

```text
سلوك الاستبدال
```

#### `docs.pages.loyalty-shop.sections.3.blocks.1.items.0`

**English (en)**

```text
Only the owner can redeem. Staff and other customers are rejected.
```

**Arabic (ar)**

```text
المالك فقط يمكنه الاستبدال. يُرفض الموظفون والعملاء الآخرون.
```

#### `docs.pages.loyalty-shop.sections.3.blocks.1.items.1`

**English (en)**

```text
POST /api/account/inventory/[id]/redeem checks expiry and status, marks the item redeemed with an ISO redeemedAt timestamp, and returns the secret redemption code.
```

**Arabic (ar)**

```text
يفحص POST /api/account/inventory/[id]/redeem الصلاحية والحالة ويضع العنصر مستبدلًا مع طابع redeemedAt ويعيد رمز الاستبدال السري.
```

#### `docs.pages.loyalty-shop.sections.3.blocks.1.items.2`

**English (en)**

```text
In the customer UI, the Redeem button opens a success modal styled like a coupon or discount code with the revealed secret, a copy button, and any redemption instructions.
```

**Arabic (ar)**

```text
في واجهة العميل يفتح زر استبدال نافذة نجاح تشبه القسيمة أو كود الخصم تعرض الرمز السري وزر نسخ وأي تعليمات استبدال.
```

#### `docs.pages.loyalty-shop.sections.3.blocks.1.items.3`

**English (en)**

```text
After closing the modal, the redeemed inventory card shows the status and code. The customer order card shows the code only after redemption.
```

**Arabic (ar)**

```text
بعد إغلاق النافذة تعرض بطاقة المخزون المستبدلة الحالة والرمز. وتعرض بطاقة الطلب الرمز بعد الاستبدال فقط.
```

#### `docs.pages.loyalty-shop.sections.3.blocks.1.items.4`

**English (en)**

```text
Trying to redeem again returns INVENTORY_NOT_AVAILABLE; trying to redeem an expired item returns INVENTORY_EXPIRED.
```

**Arabic (ar)**

```text
محاولة الاستبدال مجددًا ترجع INVENTORY_NOT_AVAILABLE ومحاولة استبدال عنصر منتهي ترجع INVENTORY_EXPIRED.
```

#### `docs.pages.loyalty-shop.sections.3.blocks.1.items.5`

**English (en)**

```text
Admin inventory and order views continue to expose the code because staff administer issued items.
```

**Arabic (ar)**

```text
تبقي واجهات مخزون وطلبات المسؤول الرمز ظاهرًا لأن الموظفين يديرون العناصر الصادرة.
```

#### `docs.pages.loyalty-shop.sections.3.blocks.2.title`

**English (en)**

```text
Expiry calculation
```

**Arabic (ar)**

```text
حساب الصلاحية
```

#### `docs.pages.loyalty-shop.sections.3.blocks.2.text`

**English (en)**

```text
expiresAt is calculated at purchase using 24-hour days: now plus expiryDays multiplied by 24 hours. If expiry is disabled, expiresAt is null and the item has no expiry.
```

**Arabic (ar)**

```text
يُحسب expiresAt عند الشراء بأيام مدتها 24 ساعة: الوقت الحالي زائد expiryDays مضروبة في 24 ساعة. عند تعطيل الصلاحية يكون expiresAt فارغًا ولا تنتهي صلاحية العنصر.
```

#### `docs.pages.loyalty-shop.sections.4.title`

**English (en)**

```text
Orders, refunds, inventory admin and stock
```

**Arabic (ar)**

```text
الطلبات والمبالغ المستردة وإدارة المخزون والمخزون
```

#### `docs.pages.loyalty-shop.sections.4.blocks.0.title`

**English (en)**

```text
Orders and refunds
```

**Arabic (ar)**

```text
الطلبات والمبالغ المستردة
```

#### `docs.pages.loyalty-shop.sections.4.blocks.0.items.0`

**English (en)**

```text
Shop order statuses are pending, completed, cancelled, and refunded. Purchases create completed orders.
```

**Arabic (ar)**

```text
حالات طلب المتجر pending و completed و cancelled و refunded. تنشئ المشتريات طلبات مكتملة.
```

#### `docs.pages.loyalty-shop.sections.4.blocks.0.items.1`

**English (en)**

```text
POST /api/admin/shop/orders/[id]/refund requires shop_orders_refund. Only pending or completed orders are refundable; already refunded returns SHOP_ORDERS_ALREADY_REFUNDED.
```

**Arabic (ar)**

```text
يتطلب POST /api/admin/shop/orders/[id]/refund صلاحية shop_orders_refund. الطلبات المعلقة أو المكتملة فقط قابلة للاسترداد، والمسترد مسبقًا يرجع SHOP_ORDERS_ALREADY_REFUNDED.
```

#### `docs.pages.loyalty-shop.sections.4.blocks.0.items.2`

**English (en)**

```text
Refund atomically marks the order refunded, returns points with a shop_refund credit ledger entry, restocks tracked items by 1, revokes the order inventory, and sends shop.order_refunded.
```

**Arabic (ar)**

```text
الاسترداد يضع الطلب مستردًا ذريًا ويعيد النقاط بقيد إضافة shop_refund ويزيد مخزون العناصر المتعقبة بواحد ويلغي مخزون الطلب ويرسل shop.order_refunded.
```

#### `docs.pages.loyalty-shop.sections.4.blocks.1.title`

**English (en)**

```text
Admin inventory and stock
```

**Arabic (ar)**

```text
مخزون المسؤول وحركات المخزون
```

#### `docs.pages.loyalty-shop.sections.4.blocks.1.items.0`

**English (en)**

```text
GET /api/admin/shop/inventory lists items; detail shows code, expiry, redemption time, customer, and instructions.
```

**Arabic (ar)**

```text
تعرض GET /api/admin/shop/inventory العناصر؛ وتفاصيل العنصر تعرض الكود والصلاحية ووقت الاستبدال والعميل والتعليمات.
```

#### `docs.pages.loyalty-shop.sections.4.blocks.1.items.1`

**English (en)**

```text
PUT /api/admin/shop/inventory/[id] with user_inventory_update can change status, redemption code, and expiry date. Setting redeemed fills redeemedAt if missing; setting available clears redeemedAt.
```

**Arabic (ar)**

```text
يمكن لـ PUT /api/admin/shop/inventory/[id] بصلاحية user_inventory_update تغيير الحالة ورمز الاستبدال وتاريخ الصلاحية. تعيين redeemed يملأ redeemedAt إن كان فارغًا، وتعيين available يمسح redeemedAt.
```

#### `docs.pages.loyalty-shop.sections.4.blocks.1.items.2`

**English (en)**

```text
The stock page at /admin/shop/stock derives recent movements from completed and refunded orders; there is no separate stock ledger table.
```

**Arabic (ar)**

```text
تستنتج صفحة المخزون /admin/shop/stock الحركات الأخيرة من الطلبات المكتملة والمستردة ولا يوجد جدول دفتر مخزون منفصل.
```

#### `docs.pages.loyalty-shop.sections.4.blocks.1.items.3`

**English (en)**

```text
Refunds and admin updates should be treated as auditable business operations; use database transactions and preserve order and ledger history.
```

**Arabic (ar)**

```text
تعامل مع الاسترداد وتحديثات المسؤول كعمليات عمل قابلة للتدقيق؛ استخدم معاملات قاعدة البيانات واحفظ الطلبات وسجل الدفتر.
```

#### `docs.pages.loyalty-shop.sections.5.title`

**English (en)**

```text
Developer reference
```

**Arabic (ar)**

```text
مرجع المطور
```

#### `docs.pages.loyalty-shop.sections.5.blocks.0.title`

**English (en)**

```text
Key source files and APIs
```

**Arabic (ar)**

```text
الملفات وواجهات API الأساسية
```

#### `docs.pages.loyalty-shop.sections.5.blocks.0.items.0`

**English (en)**

```text
Schema: server/db/schema/shop.ts (shop_items, shop_item_translations, shop_orders, user_inventory). Migration 0015 added expiry_enabled and expiry_days.
```

**Arabic (ar)**

```text
المخطط: server/db/schema/shop.ts (shop_items و shop_item_translations و shop_orders و user_inventory). أضاف الترحيل 0015 expiry_enabled و expiry_days.
```

#### `docs.pages.loyalty-shop.sections.5.blocks.0.items.1`

**English (en)**

```text
Services: server/services/shop.ts (public browsing, orders, inventory, purchase, redemption, expireOverdueInventory), server/services/admin-shop.ts, server/services/admin-shop-items.ts.
```

**Arabic (ar)**

```text
الخدمات: server/services/shop.ts (التصفح العام والطلبات والمخزون والشراء والاستبدال و expireOverdueInventory) و server/services/admin-shop.ts و server/services/admin-shop-items.ts.
```

#### `docs.pages.loyalty-shop.sections.5.blocks.0.items.2`

**English (en)**

```text
Types and validation: shared/types/shop.ts, shared/validation/shop.ts. UI: app/components/AdminShopItemForm.vue, app/pages/shop, app/pages/account/inventory.vue, app/pages/admin/shop.
```

**Arabic (ar)**

```text
الأنواع والتحقق: shared/types/shop.ts و shared/validation/shop.ts. الواجهة: app/components/AdminShopItemForm.vue و app/pages/shop و app/pages/account/inventory.vue و app/pages/admin/shop.
```

#### `docs.pages.loyalty-shop.sections.5.blocks.0.items.3`

**English (en)**

```text
Key APIs: /api/shop/items, /api/shop/items/[id], POST /api/shop/items/[id]/redeem, /api/shop/orders, POST /api/account/inventory/[id]/redeem, /api/admin/shop endpoints.
```

**Arabic (ar)**

```text
واجهات أساسية: /api/shop/items و /api/shop/items/[id] و POST /api/shop/items/[id]/redeem و /api/shop/orders و POST /api/account/inventory/[id]/redeem وواجهات /api/admin/shop.
```

#### `docs.pages.loyalty-shop.sections.5.blocks.1.title`

**English (en)**

```text
Implementation invariants
```

**Arabic (ar)**

```text
ثوابت التنفيذ
```

#### `docs.pages.loyalty-shop.sections.5.blocks.1.items.0`

**English (en)**

```text
expireOverdueInventory updates available rows whose expiresAt is in the past and is called on customer and admin shop reads and redemption.
```

**Arabic (ar)**

```text
يحدّث expireOverdueInventory الصفوف المتاحة التي مضى expiresAt ويُستدعى في قراءات متجر العميل والمسؤول وعند الاستبدال.
```

#### `docs.pages.loyalty-shop.sections.5.blocks.1.items.1`

**English (en)**

```text
Mask redemptionCode to null in customer responses unless status is redeemed; keep it visible in admin responses.
```

**Arabic (ar)**

```text
أخفِ redemptionCode بإرجاع null في استجابات العملاء إلا عندما تكون الحالة redeemed، وأظهره في استجابات المسؤول.
```

#### `docs.pages.loyalty-shop.sections.5.blocks.1.items.2`

**English (en)**

```text
Never include the secret in purchase responses or checkout success UI.
```

**Arabic (ar)**

```text
لا تُدرج الرمز السري في استجابات الشراء أو شاشة نجاح الدفع.
```

#### `docs.pages.loyalty-shop.sections.5.blocks.1.items.3`

**English (en)**

```text
Use SHOP_ITEMS_HAS_RECORDS, SHOP_OUT_OF_STOCK, SHOP_INSUFFICIENT_POINTS, INVENTORY_NOT_FOUND, INVENTORY_NOT_AVAILABLE, and INVENTORY_EXPIRED stable error codes.
```

**Arabic (ar)**

```text
استخدم رموز الأخطاء الثابتة SHOP_ITEMS_HAS_RECORDS و SHOP_OUT_OF_STOCK و SHOP_INSUFFICIENT_POINTS و INVENTORY_NOT_FOUND و INVENTORY_NOT_AVAILABLE و INVENTORY_EXPIRED.
```

#### `docs.pages.loyalty-shop.sections.5.blocks.1.items.4`

**English (en)**

```text
When type-specific redemption is added for physical or other item types, extend the completion flow by type without breaking the current generic revealed-secret flow for existing types.
```

**Arabic (ar)**

```text
عند إضافة استبدال خاص بالعناصر المادية أو أنواع أخرى لاحقًا وسّع تدفق الإكمال حسب النوع دون كسر تدفق كشف الرمز العام الحالي للأنواع القائمة.
```

#### `docs.pages.bulk-operations.title`

**English (en)**

```text
Centralized bulk CSV operations
```

**Arabic (ar)**

```text
العمليات الجماعية المركزية عبر CSV
```

#### `docs.pages.bulk-operations.summary`

**English (en)**

```text
The single CSV pipeline and shared UI for replacing codes, removing replacements, invalidating or deleting invalidations, and revoking or unrevoking claims.
```

**Arabic (ar)**

```text
خط أنابيب CSV واحد وواجهة مشتركة لاستبدال الأكواد وإزالة الاستبدالات وإبطال الوحدات أو حذف الإبطالات وإلغاء المطالبات أو إعادة تفعيلها.
```

#### `docs.pages.bulk-operations.sections.0.title`

**English (en)**

```text
Why one centralized process
```

**Arabic (ar)**

```text
لماذا عملية مركزية واحدة
```

#### `docs.pages.bulk-operations.sections.0.blocks.0.text`

**English (en)**

```text
All bulk administrator operations use one endpoint POST /api/admin/bulk and one shared component AdminBulkOperation. Individual resource pages show their own list of downloadable action templates, but there are no separate per-action bulk endpoints, no combined all-actions template, and no separate batch-replacement bulk endpoint.
```

**Arabic (ar)**

```text
تستخدم جميع عمليات المسؤول الجماعية نقطة نهاية واحدة POST /api/admin/bulk ومكوّنًا مشتركًا AdminBulkOperation. تعرض كل صفحة مورد قائمتها الخاصة من قوالب التنزيل لكل إجراء، لكن لا توجد نقاط نهاية جماعية منفصلة لكل إجراء ولا قالب موحد لكل الإجراءات ولا نقطة نهاية منفصلة لاستبدال الدفعات.
```

#### `docs.pages.bulk-operations.sections.0.blocks.1.title`

**English (en)**

```text
Typical use cases
```

**Arabic (ar)**

```text
حالات الاستخدام الشائعة
```

#### `docs.pages.bulk-operations.sections.0.blocks.1.items.0`

**English (en)**

```text
Replace many printed security codes for one segment in a single upload.
```

**Arabic (ar)**

```text
استبدال كثير من أكواد الأمان المطبوعة لمقطع واحد برفع واحد.
```

#### `docs.pages.bulk-operations.sections.0.blocks.1.items.1`

**English (en)**

```text
Remove many active replacements and restore their previous or original codes.
```

**Arabic (ar)**

```text
إزالة استبدالات نشطة كثيرة واستعادة أكوادها السابقة أو الأصلية.
```

#### `docs.pages.bulk-operations.sections.0.blocks.1.items.2`

**English (en)**

```text
Invalidate many units with one reason and optional note.
```

**Arabic (ar)**

```text
إبطال وحدات كثيرة بسبب واحد وملاحظة اختيارية.
```

#### `docs.pages.bulk-operations.sections.0.blocks.1.items.3`

**English (en)**

```text
Delete many invalidations created by mistake.
```

**Arabic (ar)**

```text
حذف إبطالات كثيرة أُنشئت بالخطأ.
```

#### `docs.pages.bulk-operations.sections.0.blocks.1.items.4`

**English (en)**

```text
Revoke many active claims or unrevoke many revoked claims.
```

**Arabic (ar)**

```text
إلغاء مطالبات نشطة كثيرة أو إعادة تفعيل مطالبات ملغاة كثيرة.
```

#### `docs.pages.bulk-operations.sections.1.title`

**English (en)**

```text
CSV format and row rules
```

**Arabic (ar)**

```text
صيغة CSV وقواعد الصفوف
```

#### `docs.pages.bulk-operations.sections.1.blocks.0.title`

**English (en)**

```text
Columns and how they are read
```

**Arabic (ar)**

```text
الأعمدة وطريقة قراءتها
```

#### `docs.pages.bulk-operations.sections.1.blocks.0.headers.0`

**English (en)**

```text
Column
```

**Arabic (ar)**

```text
العمود
```

#### `docs.pages.bulk-operations.sections.1.blocks.0.headers.1`

**English (en)**

```text
Read from
```

**Arabic (ar)**

```text
يُقرأ من
```

#### `docs.pages.bulk-operations.sections.1.blocks.0.headers.2`

**English (en)**

```text
Purpose
```

**Arabic (ar)**

```text
الغرض
```

#### `docs.pages.bulk-operations.sections.1.blocks.0.rows.0.0`

**English (en)**

```text
processType
```

**Arabic (ar)**

```text
processType
```

#### `docs.pages.bulk-operations.sections.1.blocks.0.rows.0.1`

**English (en)**

```text
Row 2 only
```

**Arabic (ar)**

```text
الصف 2 فقط
```

#### `docs.pages.bulk-operations.sections.1.blocks.0.rows.0.2`

**English (en)**

```text
Required action name from the process type table.
```

**Arabic (ar)**

```text
اسم الإجراء المطلوب من جدول أنواع العمليات.
```

#### `docs.pages.bulk-operations.sections.1.blocks.0.rows.1.0`

**English (en)**

```text
reason
```

**Arabic (ar)**

```text
reason
```

#### `docs.pages.bulk-operations.sections.1.blocks.0.rows.1.1`

**English (en)**

```text
Row 2 only
```

**Arabic (ar)**

```text
الصف 2 فقط
```

#### `docs.pages.bulk-operations.sections.1.blocks.0.rows.1.2`

**English (en)**

```text
Required for invalidate; optional for revoke_claim; ignored by actions that do not use it.
```

**Arabic (ar)**

```text
مطلوب لـ invalidate واختياري لـ revoke_claim ويُتجاهل في الإجراءات التي لا تستخدمه.
```

#### `docs.pages.bulk-operations.sections.1.blocks.0.rows.2.0`

**English (en)**

```text
notes
```

**Arabic (ar)**

```text
notes
```

#### `docs.pages.bulk-operations.sections.1.blocks.0.rows.2.1`

**English (en)**

```text
Row 2 only
```

**Arabic (ar)**

```text
الصف 2 فقط
```

#### `docs.pages.bulk-operations.sections.1.blocks.0.rows.2.2`

**English (en)**

```text
Optional notes for invalidate.
```

**Arabic (ar)**

```text
ملاحظات اختيارية لـ invalidate.
```

#### `docs.pages.bulk-operations.sections.1.blocks.0.rows.3.0`

**English (en)**

```text
segmentId
```

**Arabic (ar)**

```text
segmentId
```

#### `docs.pages.bulk-operations.sections.1.blocks.0.rows.3.1`

**English (en)**

```text
Row 2 only
```

**Arabic (ar)**

```text
الصف 2 فقط
```

#### `docs.pages.bulk-operations.sections.1.blocks.0.rows.3.2`

**English (en)**

```text
Required UUID of the segment that owns the units. resourceId and segment-id are accepted aliases.
```

**Arabic (ar)**

```text
معرّف UUID المقطع المالك للوحدات. الأسماء resourceId و segment-id مقبولة كبدائل.
```

#### `docs.pages.bulk-operations.sections.1.blocks.0.rows.4.0`

**English (en)**

```text
units
```

**Arabic (ar)**

```text
units
```

#### `docs.pages.bulk-operations.sections.1.blocks.0.rows.4.1`

**English (en)**

```text
Row 2 downward
```

**Arabic (ar)**

```text
من الصف 2 نزولًا
```

#### `docs.pages.bulk-operations.sections.1.blocks.0.rows.4.2`

**English (en)**

```text
One security code per row of item records. unit, item, code, and codes are accepted aliases.
```

**Arabic (ar)**

```text
رمز أمان واحد لكل صف تسجيل. الأسماء unit و item و code و codes مقبولة كبدائل.
```

#### `docs.pages.bulk-operations.sections.1.blocks.1.title`

**English (en)**

```text
Parsing rules
```

**Arabic (ar)**

```text
قواعد التحليل
```

#### `docs.pages.bulk-operations.sections.1.blocks.1.items.0`

**English (en)**

```text
Row 1 is the column-name header. Columns may appear in any order.
```

**Arabic (ar)**

```text
الصف 1 هو صف أسماء الأعمدة ويمكن ترتيب الأعمدة بأي ترتيب.
```

#### `docs.pages.bulk-operations.sections.1.blocks.1.items.1`

**English (en)**

```text
Row 2 is the single configuration record for single-value columns. Later rows only contribute units.
```

**Arabic (ar)**

```text
الصف 2 هو سجل الإعداد الوحيد للأعمدة أحادية القيمة. الصفوف اللاحقة تساهم في units فقط.
```

#### `docs.pages.bulk-operations.sections.1.blocks.1.items.2`

**English (en)**

```text
Templates place a localized per-column explanation and example in row 2. Delete or replace that row with your configuration; it is ignored if left as a quoted comment row starting with # or //.
```

**Arabic (ar)**

```text
تضع القوالب شرحًا وأمثلة لكل عمود في الصف 2. احذف ذلك الصف أو استبدله بإعدادك؛ يُتجاهل إذا بقي صف تعليق مقتبس يبدأ بـ # أو //.
```

#### `docs.pages.bulk-operations.sections.1.blocks.1.items.3`

**English (en)**

```text
Blank lines and lines beginning with # or // are ignored. Quoted CSV fields are supported.
```

**Arabic (ar)**

```text
تُتجاهل الأسطر الفارغة والأسطر التي تبدأ بـ # أو //. تُدعم حقول CSV المقتبسة.
```

#### `docs.pages.bulk-operations.sections.1.blocks.1.items.4`

**English (en)**

```text
Maximum upload size is 100,000 characters and maximum 500 data rows. Codes are normalized by removing hyphens and spaces and uppercasing.
```

**Arabic (ar)**

```text
الحد الأقصى 100000 حرف و500 صف بيانات. تُطبَّع الأكواد بإزالة الشرطات والمسافات وتحويلها إلى أحرف كبيرة.
```

#### `docs.pages.bulk-operations.sections.1.blocks.1.items.5`

**English (en)**

```text
A row with missing required units or missing segmentId or reason produces a failed result rather than stopping the whole upload.
```

**Arabic (ar)**

```text
الصف الناقص للوحدات أو segmentId أو reason يعطي نتيجة فاشلة دون إيقاف الملف كله.
```

#### `docs.pages.bulk-operations.sections.1.blocks.2.title`

**English (en)**

```text
Example replace CSV after row 2 is updated
```

**Arabic (ar)**

```text
مثال CSV للاستبدال بعد تحديث الصف 2
```

#### `docs.pages.bulk-operations.sections.1.blocks.2.text`

**English (en)**

```text
processType,units,segmentId
replace,ABC123,00000000-0000-0000-0000-000000000000
,DEF456,
```

**Arabic (ar)**

```text
processType,units,segmentId
replace,ABC123,00000000-0000-0000-0000-000000000000
,DEF456,
```

#### `docs.pages.bulk-operations.sections.2.title`

**English (en)**

```text
Process types and effects
```

**Arabic (ar)**

```text
أنواع العمليات وآثارها
```

#### `docs.pages.bulk-operations.sections.2.blocks.0.title`

**English (en)**

```text
Available process types
```

**Arabic (ar)**

```text
أنواع العمليات المتاحة
```

#### `docs.pages.bulk-operations.sections.2.blocks.0.headers.0`

**English (en)**

```text
processType
```

**Arabic (ar)**

```text
processType
```

#### `docs.pages.bulk-operations.sections.2.blocks.0.headers.1`

**English (en)**

```text
Columns used
```

**Arabic (ar)**

```text
الأعمدة المستخدمة
```

#### `docs.pages.bulk-operations.sections.2.blocks.0.headers.2`

**English (en)**

```text
Business effect and key errors
```

**Arabic (ar)**

```text
الأثر والأخطاء الأساسية
```

#### `docs.pages.bulk-operations.sections.2.blocks.0.rows.0.0`

**English (en)**

```text
replace
```

**Arabic (ar)**

```text
replace
```

#### `docs.pages.bulk-operations.sections.2.blocks.0.rows.0.1`

**English (en)**

```text
processType, units, segmentId
```

**Arabic (ar)**

```text
processType, units, segmentId
```

#### `docs.pages.bulk-operations.sections.2.blocks.0.rows.0.2`

**English (en)**

```text
Replaces each active code with the next unused reserve code and returns the replacement code. Groups all replacements for one segment in this upload under one replacement batch. Nonexistent code returns SEGMENTS_REPLACE_CODE_NOT_FOUND. No reserves returns SEGMENTS_NO_RESERVE_CODES.
```

**Arabic (ar)**

```text
يستبدل كل كود نشط بأول كود احتياطي غير مستخدم ويعيد كود الاستبدال. يجمع كل استبدالات المقطع في هذا الرفع تحت دفعة استبدال واحدة. الكود غير الموجود يرجع SEGMENTS_REPLACE_CODE_NOT_FOUND وعدم توفر احتياطي يرجع SEGMENTS_NO_RESERVE_CODES.
```

#### `docs.pages.bulk-operations.sections.2.blocks.0.rows.1.0`

**English (en)**

```text
remove_replacement
```

**Arabic (ar)**

```text
remove_replacement
```

#### `docs.pages.bulk-operations.sections.2.blocks.0.rows.1.1`

**English (en)**

```text
processType, units, segmentId
```

**Arabic (ar)**

```text
processType, units, segmentId
```

#### `docs.pages.bulk-operations.sections.2.blocks.0.rows.1.2`

**English (en)**

```text
Hard-deletes the active replacement assignment and restores the previous or original code. Also accepts the removeReplacements alias. Nonexistent or inactive replacement returns SEGMENTS_REPLACEMENT_NOT_FOUND.
```

**Arabic (ar)**

```text
يحذف تعيين الاستبدال النشط نهائيًا ويعيد الكود السابق أو الأصلي. يقبل أيضًا الاسم البديل removeReplacements. الاستبدال غير الموجود أو غير النشط يرجع SEGMENTS_REPLACEMENT_NOT_FOUND.
```

#### `docs.pages.bulk-operations.sections.2.blocks.0.rows.2.0`

**English (en)**

```text
invalidate
```

**Arabic (ar)**

```text
invalidate
```

#### `docs.pages.bulk-operations.sections.2.blocks.0.rows.2.1`

**English (en)**

```text
processType, reason, notes, units, segmentId
```

**Arabic (ar)**

```text
processType, reason, notes, units, segmentId
```

#### `docs.pages.bulk-operations.sections.2.blocks.0.rows.2.2`

**English (en)**

```text
Creates per-unit invalidations with reason stolen, excessive_scans, suspected_counterfeit, or manual. Optional notes. Duplicate returns INVALIDATIONS_ALREADY_EXISTS.
```

**Arabic (ar)**

```text
ينشئ إبطالات للوحدات بالسبب stolen أو excessive_scans أو suspected_counterfeit أو manual مع ملاحظات اختيارية. التكرار يرجع INVALIDATIONS_ALREADY_EXISTS.
```

#### `docs.pages.bulk-operations.sections.2.blocks.0.rows.3.0`

**English (en)**

```text
delete_invalidation
```

**Arabic (ar)**

```text
delete_invalidation
```

#### `docs.pages.bulk-operations.sections.2.blocks.0.rows.3.1`

**English (en)**

```text
processType, units, segmentId
```

**Arabic (ar)**

```text
processType, units, segmentId
```

#### `docs.pages.bulk-operations.sections.2.blocks.0.rows.3.2`

**English (en)**

```text
Hard-deletes the matching unit invalidation for each code. Missing returns INVALIDATIONS_NOT_FOUND or INVALIDATIONS_CODE_NOT_FOUND.
```

**Arabic (ar)**

```text
يحذف إبطال الوحدة المطابق نهائيًا لكل كود. غير الموجود يرجع INVALIDATIONS_NOT_FOUND أو INVALIDATIONS_CODE_NOT_FOUND.
```

#### `docs.pages.bulk-operations.sections.2.blocks.0.rows.4.0`

**English (en)**

```text
revoke_claim
```

**Arabic (ar)**

```text
revoke_claim
```

#### `docs.pages.bulk-operations.sections.2.blocks.0.rows.4.1`

**English (en)**

```text
processType, reason, units, segmentId
```

**Arabic (ar)**

```text
processType, reason, units, segmentId
```

#### `docs.pages.bulk-operations.sections.2.blocks.0.rows.4.2`

**English (en)**

```text
Revokes each active claim on the code and records a claim_revocation debit. Optional reason. Missing active claim returns CLAIMS_NOT_FOUND or CLAIMS_CODE_NOT_FOUND. Insufficient points returns CLAIMS_INSUFFICIENT_POINTS.
```

**Arabic (ar)**

```text
يلغي كل مطالبة نشطة للكود ويسجل خصم claim_revocation مع سبب اختياري. لا توجد مطالبة نشطة يرجع CLAIMS_NOT_FOUND أو CLAIMS_CODE_NOT_FOUND وعدم كفاية النقاط يرجع CLAIMS_INSUFFICIENT_POINTS.
```

#### `docs.pages.bulk-operations.sections.2.blocks.0.rows.5.0`

**English (en)**

```text
unrevoke_claim
```

**Arabic (ar)**

```text
unrevoke_claim
```

#### `docs.pages.bulk-operations.sections.2.blocks.0.rows.5.1`

**English (en)**

```text
processType, units, segmentId
```

**Arabic (ar)**

```text
processType, units, segmentId
```

#### `docs.pages.bulk-operations.sections.2.blocks.0.rows.5.2`

**English (en)**

```text
Reactivates the revoked claim for each code, restores points with a claim_unrevocation credit, and reports restored points. Active claim returns CLAIMS_NOT_REVOKED; conflict with another active claim returns CLAIMS_ALREADY_CLAIMED.
```

**Arabic (ar)**

```text
يعيد تفعيل المطالبة الملغاة لكل كود ويعيد النقاط بقيد إضافة claim_unrevocation ويعيد النقاط المستعادة. المطالبة النشطة ترجع CLAIMS_NOT_REVOKED والتعارض مع مطالبة نشطة أخرى يرجع CLAIMS_ALREADY_CLAIMED.
```

#### `docs.pages.bulk-operations.sections.2.blocks.1.title`

**English (en)**

```text
Templates per resource
```

**Arabic (ar)**

```text
القوالب لكل مورد
```

#### `docs.pages.bulk-operations.sections.2.blocks.1.items.0`

**English (en)**

```text
Segment codes page: replace with processType, units, segmentId and remove_replacement with the same columns.
```

**Arabic (ar)**

```text
صفحة أكواد المقطع: replace بالأعمدة processType و units و segmentId و remove_replacement بالأعمدة نفسها.
```

#### `docs.pages.bulk-operations.sections.2.blocks.1.items.1`

**English (en)**

```text
Invalidations page: invalidate with processType, reason, notes, units, segmentId and delete_invalidation with processType, units, segmentId.
```

**Arabic (ar)**

```text
صفحة الإبطالات: invalidate بالأعمدة processType و reason و notes و units و segmentId و delete_invalidation بالأعمدة processType و units و segmentId.
```

#### `docs.pages.bulk-operations.sections.2.blocks.1.items.2`

**English (en)**

```text
Claims page: revoke_claim with processType, reason, units, segmentId and unrevoke_claim with processType, units, segmentId.
```

**Arabic (ar)**

```text
صفحة المطالبات: revoke_claim بالأعمدة processType و reason و units و segmentId و unrevoke_claim بالأعمدة processType و units و segmentId.
```

#### `docs.pages.bulk-operations.sections.2.blocks.1.items.3`

**English (en)**

```text
There is no undo_replacement_batch process type; use replacement deletion UI or remove_replacement bulk for codes.
```

**Arabic (ar)**

```text
لا يوجد نوع undo_replacement_batch؛ استخدم حذف الاستبدال من الواجهة أو remove_replacement الجماعي للأكواد.
```

#### `docs.pages.bulk-operations.sections.3.title`

**English (en)**

```text
Results, permissions and error behavior
```

**Arabic (ar)**

```text
النتائج والصلاحيات وسلوك الأخطاء
```

#### `docs.pages.bulk-operations.sections.3.blocks.0.title`

**English (en)**

```text
Result reporting
```

**Arabic (ar)**

```text
عرض النتائج
```

#### `docs.pages.bulk-operations.sections.3.blocks.0.items.0`

**English (en)**

```text
Each item row returns lineNumber, processType, input code, status success, partial, or failed, resourceId, output or restored code, points, succeededCount, skippedCount, and errorCode.
```

**Arabic (ar)**

```text
يعيد كل صف عنصر lineNumber و processType و input و status (success أو partial أو failed) و resourceId و output/restored code و points و succeededCount و skippedCount و errorCode.
```

#### `docs.pages.bulk-operations.sections.3.blocks.0.items.1`

**English (en)**

```text
Rows are processed independently. A failed row does not roll back successful rows in the same upload.
```

**Arabic (ar)**

```text
تُعالج الصفوف مستقلة؛ الصف الفاشل لا يعكس نجاح صفوف أخرى في الرفع نفسه.
```

#### `docs.pages.bulk-operations.sections.3.blocks.0.items.2`

**English (en)**

```text
Results can be downloaded as CSV from the shared bulk component after the run.
```

**Arabic (ar)**

```text
يمكن تنزيل النتائج كملف CSV من المكوّن المشترك بعد التشغيل.
```

#### `docs.pages.bulk-operations.sections.3.blocks.0.items.3`

**English (en)**

```text
Replacement batches created for a segment are reused across rows of the same upload; failed-only replacement uploads remove the empty batch row.
```

**Arabic (ar)**

```text
تُعاد دفعة الاستبدال المنشأة للمقطع عبر صفوف الرفع نفسه؛ ورفع الاستبدال الفاشل كله يزيل صف الدفعة الفارغ.
```

#### `docs.pages.bulk-operations.sections.3.blocks.1.title`

**English (en)**

```text
Permissions and validation
```

**Arabic (ar)**

```text
الصلاحيات والتحقق
```

#### `docs.pages.bulk-operations.sections.3.blocks.1.items.0`

**English (en)**

```text
The endpoint requires at least one of tokens_revoke or verifications_revoke to reach the handler.
```

**Arabic (ar)**

```text
تتطلب نقطة النهاية واحدة على الأقل من tokens_revoke أو verifications_revoke للوصول إلى المعالج.
```

#### `docs.pages.bulk-operations.sections.3.blocks.1.items.1`

**English (en)**

```text
Each action asserts its specific permission: tokens_revoke for replace, remove_replacement, invalidate, and delete_invalidation; verifications_revoke for revoke_claim and unrevoke_claim.
```

**Arabic (ar)**

```text
يفرض كل إجراء صلاحيته: tokens_revoke لـ replace و remove_replacement و invalidate و delete_invalidation، و verifications_revoke لـ revoke_claim و unrevoke_claim.
```

#### `docs.pages.bulk-operations.sections.3.blocks.1.items.2`

**English (en)**

```text
Errors such as BULK_INVALID_HEADER, BULK_FILE_EMPTY, BULK_TOO_MANY_LINES, BULK_INVALID_PROCESS_TYPE, and BULK_MISSING_FIELDS are localized through useApiError.
```

**Arabic (ar)**

```text
أخطاء مثل BULK_INVALID_HEADER و BULK_FILE_EMPTY و BULK_TOO_MANY_LINES و BULK_INVALID_PROCESS_TYPE و BULK_MISSING_FIELDS تُترجم عبر useApiError.
```

#### `docs.pages.bulk-operations.sections.3.blocks.1.items.3`

**English (en)**

```text
Never bypass server validation based only on hidden UI; the endpoint validates every upload with Zod.
```

**Arabic (ar)**

```text
لا تتجاوز التحقق من الخادم اعتمادًا على إخفاء الواجهة فقط؛ تتحقق نقطة النهاية من كل رفع باستخدام Zod.
```

#### `docs.pages.bulk-operations.sections.4.title`

**English (en)**

```text
Developer reference and extension checklist
```

**Arabic (ar)**

```text
مرجع المطور وقائمة التوسعة
```

#### `docs.pages.bulk-operations.sections.4.blocks.0.title`

**English (en)**

```text
Key source files
```

**Arabic (ar)**

```text
الملفات الأساسية
```

#### `docs.pages.bulk-operations.sections.4.blocks.0.items.0`

**English (en)**

```text
Parser and dispatcher: server/services/bulk-operations.ts; CSV utilities: server/utils/csv.ts.
```

**Arabic (ar)**

```text
المحلل والموزع: server/services/bulk-operations.ts؛ أدوات CSV: server/utils/csv.ts.
```

#### `docs.pages.bulk-operations.sections.4.blocks.0.items.1`

**English (en)**

```text
Definitions: shared/config/bulk.ts for required fields and permissions per process type; shared/types/bulk.ts for result shapes and the process type union.
```

**Arabic (ar)**

```text
التعريفات: shared/config/bulk.ts للحقول المطلوبة والصلاحيات لكل نوع؛ shared/types/bulk.ts لأشكال النتائج واتحاد الأنواع.
```

#### `docs.pages.bulk-operations.sections.4.blocks.0.items.2`

**English (en)**

```text
Endpoint: server/api/admin/bulk.post.ts; UI: app/components/AdminBulkOperation.vue; page actions passed by each admin page.
```

**Arabic (ar)**

```text
نقطة النهاية: server/api/admin/bulk.post.ts؛ الواجهة: app/components/AdminBulkOperation.vue؛ إجراءات الصفحات تمررها كل صفحة مسؤول.
```

#### `docs.pages.bulk-operations.sections.4.blocks.0.items.3`

**English (en)**

```text
Localization: bulk namespace in localization/en.json and localization/ar.json, including template column explanations.
```

**Arabic (ar)**

```text
الترجمة: مساحة bulk في localization/en.json و localization/ar.json مع شرح أعمدة القالب.
```

#### `docs.pages.bulk-operations.sections.4.blocks.1.title`

**English (en)**

```text
To add a new bulk action
```

**Arabic (ar)**

```text
لإضافة عملية جماعية جديدة
```

#### `docs.pages.bulk-operations.sections.4.blocks.1.items.0`

**English (en)**

```text
Implement and test the transactional service operation first, with stable error codes.
```

**Arabic (ar)**

```text
نفّذ واختبر عملية الخدمة داخل معاملة أولًا مع رموز أخطاء ثابتة.
```

#### `docs.pages.bulk-operations.sections.4.blocks.1.items.1`

**English (en)**

```text
Add the process type to shared/types/bulk.ts and a definition with permissions and required fields in shared/config/bulk.ts.
```

**Arabic (ar)**

```text
أضف نوع العملية إلى shared/types/bulk.ts وتعريفًا بالصلاحيات والحقول المطلوبة في shared/config/bulk.ts.
```

#### `docs.pages.bulk-operations.sections.4.blocks.1.items.2`

**English (en)**

```text
Handle the action and its error mapping in server/services/bulk-operations.ts.
```

**Arabic (ar)**

```text
تعامل مع الإجراء وتحويل أخطائه في server/services/bulk-operations.ts.
```

#### `docs.pages.bulk-operations.sections.4.blocks.1.items.3`

**English (en)**

```text
Add the template columns and localized per-column explanations in AdminBulkOperation.vue and both localization files.
```

**Arabic (ar)**

```text
أضف أعمدة القالب وشروح كل عمود المترجمة في AdminBulkOperation.vue وفي ملفي الترجمة.
```

#### `docs.pages.bulk-operations.sections.4.blocks.1.items.4`

**English (en)**

```text
Add the action to the relevant page actions array, update documentation, and test API success, error, permission, and UI template behavior.
```

**Arabic (ar)**

```text
أضف الإجراء إلى مصفوفة إجراءات الصفحة المناسبة وحدّث التوثيق واختبر API والنجاح والأخطاء والصلاحيات وقالب الواجهة.
```

#### `docs.pages.bulk-operations.sections.4.blocks.2.title`

**English (en)**

```text
Do not create a second bulk endpoint
```

**Arabic (ar)**

```text
لا تنشئ نقطة نهاية جماعية ثانية
```

#### `docs.pages.bulk-operations.sections.4.blocks.2.text`

**English (en)**

```text
Keep all bulk behavior behind /api/admin/bulk and AdminBulkOperation so permissions, templates, row parsing, and result CSV stay consistent.
```

**Arabic (ar)**

```text
أبقِ كل السلوك الجماعي خلف /api/admin/bulk و AdminBulkOperation لتظل الصلاحيات والقوالب وتحليل الصفوف ونتائج CSV متسقة.
```

#### `docs.pages.catalogue-content.title`

**English (en)**

```text
Catalogue, editorial content & media
```

**Arabic (ar)**

```text
الكتالوج والمحتوى التحريري والوسائط
```

#### `docs.pages.catalogue-content.summary`

**English (en)**

```text
How product translations and Markdown content, categories, reviews, media storage, announcements, and notification fallback rules work.
```

**Arabic (ar)**

```text
كيف تعمل ترجمات المنتجات ومحتوى Markdown والفئات والمراجعات وتخزين الوسائط والإعلانات وقواعد الرجوع اللغوي للإشعارات.
```

#### `docs.pages.catalogue-content.sections.0.title`

**English (en)**

```text
Business logic and use cases
```

**Arabic (ar)**

```text
منطق الأعمال وحالات الاستخدام
```

#### `docs.pages.catalogue-content.sections.0.blocks.0.text`

**English (en)**

```text
Administrators maintain the bilingual public catalogue, editorial reviews, categories, media assets, and announcements. Public pages read active records with active-locale content falling back to English, and content editing is permission-gated.
```

**Arabic (ar)**

```text
يدير المسؤولون الكتالوج العام ثنائي اللغة والمراجعات التحريرية والفئات وأصول الوسائط والإعلانات. تقرأ الصفحات العامة السجلات النشطة بمحتوى اللغة النشطة مع الرجوع إلى الإنجليزية، وتعديل المحتوى مقيد بالصلاحيات.
```

#### `docs.pages.catalogue-content.sections.0.blocks.1.title`

**English (en)**

```text
Typical use cases
```

**Arabic (ar)**

```text
حالات الاستخدام الشائعة
```

#### `docs.pages.catalogue-content.sections.0.blocks.1.items.0`

**English (en)**

```text
Update product metadata and localized descriptions or Markdown content.
```

**Arabic (ar)**

```text
تحديث بيانات المنتج ووصفاته المترجمة أو محتوى Markdown.
```

#### `docs.pages.catalogue-content.sections.0.blocks.1.items.1`

**English (en)**

```text
Edit product content inline from the public product page as authorized staff.
```

**Arabic (ar)**

```text
تعديل محتوى المنتج مباشرة من صفحة المنتج العامة كموظف مخول.
```

#### `docs.pages.catalogue-content.sections.0.blocks.1.items.2`

**English (en)**

```text
Organize products and reviews into categories and keep category pages current.
```

**Arabic (ar)**

```text
تنظيم المنتجات والمراجعات في فئات وتحديث صفحات الفئات.
```

#### `docs.pages.catalogue-content.sections.0.blocks.1.items.3`

**English (en)**

```text
Write a review and move it through draft, published, and archived states.
```

**Arabic (ar)**

```text
كتابة مراجعة ونقلها بين المسودة والمنشور والمؤرشف.
```

#### `docs.pages.catalogue-content.sections.0.blocks.1.items.4`

**English (en)**

```text
Upload reusable images to the media library and attach them to products, reviews, or shop items.
```

**Arabic (ar)**

```text
رفع صور قابلة لإعادة الاستخدام إلى مكتبة الوسائط وإرفاقها بالمنتجات أو المراجعات أو عناصر المتجر.
```

#### `docs.pages.catalogue-content.sections.0.blocks.1.items.5`

**English (en)**

```text
Send a localized announcement to customers, staff, or all active users.
```

**Arabic (ar)**

```text
إرسال إعلان مترجم للعملاء أو الموظفين أو جميع المستخدمين النشطين.
```

#### `docs.pages.catalogue-content.sections.1.title`

**English (en)**

```text
Products, translations and content
```

**Arabic (ar)**

```text
المنتجات والترجمات والمحتوى
```

#### `docs.pages.catalogue-content.sections.1.blocks.0.title`

**English (en)**

```text
Rules and behavior
```

**Arabic (ar)**

```text
القواعد والسلوك
```

#### `docs.pages.catalogue-content.sections.1.blocks.0.items.0`

**English (en)**

```text
Public products show only active products with an English translation. Active locale content falls back to English with a visible fallback badge.
```

**Arabic (ar)**

```text
تعرض الصفحات العامة المنتجات النشطة التي تحتوي ترجمة إنجليزية فقط. يرجع محتوى اللغة النشطة إلى الإنجليزية مع شارة رجوع ظاهرة.
```

#### `docs.pages.catalogue-content.sections.1.blocks.0.items.1`

**English (en)**

```text
Product slugs resolve in the active locale or fallback English slug. Public product lists use keyset pagination with 10 items first page and infinite scroll up to 50 items.
```

**Arabic (ar)**

```text
تُحل روابط المنتج slug باللغة النشطة أو بالإنجليزية البديلة. تستخدم قوائم المنتجات العامة ترقيمًا بمؤشر keyset مع 10 عناصر في الصفحة الأولى وتمرير لا نهائي حتى 50 عنصرًا.
```

#### `docs.pages.catalogue-content.sections.1.blocks.0.items.2`

**English (en)**

```text
Each translation stores name, slug, description, and optional Markdown content up to 100,000 characters. Markdown is rendered server-side with markdown-it and raw HTML disabled.
```

**Arabic (ar)**

```text
تحفظ كل ترجمة الاسم و slug والوصف ومحتوى Markdown اختياريًا حتى 100000 حرف. يُعرض Markdown على الخادم باستخدام markdown-it مع تعطيل HTML الخام.
```

#### `docs.pages.catalogue-content.sections.1.blocks.0.items.3`

**English (en)**

```text
Product metadata and localized content editing require products_update. The admin product page handles metadata, translations, images, and content.
```

**Arabic (ar)**

```text
تعديل بيانات المنتج ومحتواه المترجم يتطلب products_update. تدير صفحة منتج المسؤول البيانات والترجمات والصور والمحتوى.
```

#### `docs.pages.catalogue-content.sections.1.blocks.0.items.4`

**English (en)**

```text
Authorized staff can edit detailed Markdown content inline on the public product page; only translation content is saved by the inline editor endpoints.
```

**Arabic (ar)**

```text
يمكن للموظفين المخولين تعديل محتوى Markdown المباشر من صفحة المنتج العامة، ويحفظ المحرر المباشر محتوى الترجمة فقط.
```

#### `docs.pages.catalogue-content.sections.1.blocks.0.items.5`

**English (en)**

```text
Product creation, detail, and archive pages are not implemented admin pages in the current baseline; existing products are edited through the product edit route.
```

**Arabic (ar)**

```text
صفحات إنشاء المنتج وتفاصيله وأرشفته غير منفذة للمسؤول في النسخة الحالية؛ تُعدَّل المنتجات الحالية من مسار تعديل المنتج.
```

#### `docs.pages.catalogue-content.sections.2.title`

**English (en)**

```text
Categories and reviews
```

**Arabic (ar)**

```text
الفئات والمراجعات
```

#### `docs.pages.catalogue-content.sections.2.blocks.0.title`

**English (en)**

```text
Categories
```

**Arabic (ar)**

```text
الفئات
```

#### `docs.pages.catalogue-content.sections.2.blocks.0.items.0`

**English (en)**

```text
Each category requires an English translation and unique localized slugs. Optional Arabic translation falls back to English.
```

**Arabic (ar)**

```text
تتطلب كل فئة ترجمة إنجليزية و slugs محلية فريدة. الترجمة العربية اختيارية وترجع للإنجليزية.
```

#### `docs.pages.catalogue-content.sections.2.blocks.0.items.1`

**English (en)**

```text
Categories link to multiple products and reviews through junction tables.
```

**Arabic (ar)**

```text
ترتبط الفئات بمنتجات ومراجعات متعددة عبر جداول ربط.
```

#### `docs.pages.catalogue-content.sections.2.blocks.0.items.2`

**English (en)**

```text
Archiving hides a category publicly while preserving its links. Deleting is blocked with CATEGORIES_IN_USE while linked.
```

**Arabic (ar)**

```text
الأرشفة تخفي الفئة علنًا مع حفظ روابطها. يُمنع الحذف بـ CATEGORIES_IN_USE عند وجود روابط.
```

#### `docs.pages.catalogue-content.sections.2.blocks.0.items.3`

**English (en)**

```text
Public category pages show active products and published reviews with fallback badges where needed.
```

**Arabic (ar)**

```text
تعرض صفحات الفئات العامة المنتجات النشطة والمراجعات المنشورة مع شارات الرجوع عند الحاجة.
```

#### `docs.pages.catalogue-content.sections.2.blocks.1.title`

**English (en)**

```text
Reviews
```

**Arabic (ar)**

```text
المراجعات
```

#### `docs.pages.catalogue-content.sections.2.blocks.1.items.0`

**English (en)**

```text
Review statuses are draft, published, and archived. Only published reviews appear publicly.
```

**Arabic (ar)**

```text
حالات المراجعة draft و published و archived. تظهر المراجعات المنشورة فقط علنًا.
```

#### `docs.pages.catalogue-content.sections.2.blocks.1.items.1`

**English (en)**

```text
Publishing requires a complete English translation and reviews_update. Updating a published review must keep English content valid.
```

**Arabic (ar)**

```text
يتطلب النشر ترجمة إنجليزية كاملة وصلاحية reviews_update. يجب أن يحافظ تحديث المراجعة المنشورة على صحة المحتوى الإنجليزي.
```

#### `docs.pages.catalogue-content.sections.2.blocks.1.items.2`

**English (en)**

```text
Archiving requires reviews_archive, deleting requires reviews_delete, and creating requires reviews_create.
```

**Arabic (ar)**

```text
الأرشفة تتطلب reviews_archive والحذف يتطلب reviews_delete والإنشاء يتطلب reviews_create.
```

#### `docs.pages.catalogue-content.sections.2.blocks.1.items.3`

**English (en)**

```text
Related products and categories must exist and have English fallback. Review content is Markdown rendered server-side with raw HTML disabled.
```

**Arabic (ar)**

```text
يجب أن توجد المنتجات والفئات المرتبطة وأن تملك بديلًا إنجليزيًا. محتوى المراجعة Markdown يُعرض على الخادم مع تعطيل HTML الخام.
```

#### `docs.pages.catalogue-content.sections.2.blocks.1.items.4`

**English (en)**

```text
Product detail shows the latest three published reviews: direct product reviews newest first, then reviews linked through the product category, deduplicated.
```

**Arabic (ar)**

```text
تعرض تفاصيل المنتج أحدث ثلاث مراجعات منشورة: مراجعات المنتج المباشرة الأحدث أولًا ثم مراجعات فئة المنتج بعد إزالة التكرار.
```

#### `docs.pages.catalogue-content.sections.3.title`

**English (en)**

```text
Media library and storage
```

**Arabic (ar)**

```text
مكتبة الوسائط والتخزين
```

#### `docs.pages.catalogue-content.sections.3.blocks.0.title`

**English (en)**

```text
Media rules
```

**Arabic (ar)**

```text
قواعد الوسائط
```

#### `docs.pages.catalogue-content.sections.3.blocks.0.items.0`

**English (en)**

```text
Accepted image types are JPEG, PNG, WebP, GIF, and AVIF; maximum file size is 10 MB and maximum dimensions are 12,000 pixels.
```

**Arabic (ar)**

```text
أنواع الصور المقبولة JPEG و PNG و WebP و GIF و AVIF؛ الحجم الأقصى 10 ميغابايت والأبعاد القصوى 12000 بكسل.
```

#### `docs.pages.catalogue-content.sections.3.blocks.0.items.1`

**English (en)**

```text
Upload extracts dimensions and stores metadata plus the R2 object key and audit users. Allowed types live in shared/config/media.ts.
```

**Arabic (ar)**

```text
يستخرج الرفع الأبعاد ويحفظ البيانات ومفتاح كائن R2 ومستخدمي التدقيق. الأنواع المسموحة في shared/config/media.ts.
```

#### `docs.pages.catalogue-content.sections.3.blocks.0.items.2`

**English (en)**

```text
Media picker requires media_read; assigning media to a product, review, category, user avatar, or shop item requires the relevant update permission and an existing media row.
```

**Arabic (ar)**

```text
يتطلب منتقي الوسائط media_read؛ وإرفاق وسائط بمنتج أو مراجعة أو فئة أو صورة مستخدم أو عنصر متجر يتطلب صلاحية التحديث المناسبة ووجود صف وسائط.
```

#### `docs.pages.catalogue-content.sections.3.blocks.0.items.3`

**English (en)**

```text
Upload, edit, and delete are permission gated. Deletion is blocked with MEDIA_IN_USE while referenced by users, products, reviews, or shop items.
```

**Arabic (ar)**

```text
الرفع والتعديل والحذف محمية بالصلاحيات. يُمنع الحذف بـ MEDIA_IN_USE عند الإشارة إليها من مستخدم أو منتج أو مراجعة أو عنصر متجر.
```

#### `docs.pages.catalogue-content.sections.3.blocks.0.items.4`

**English (en)**

```text
Local development uses the bundled R2 simulator; production uses Cloudflare R2 environment configuration validated in server/utils/env.ts.
```

**Arabic (ar)**

```text
يستخدم التطوير المحلي محاكي R2 المضمّن، ويستخدم الإنتاج إعدادات Cloudflare R2 المتحققة في server/utils/env.ts.
```

#### `docs.pages.catalogue-content.sections.4.title`

**English (en)**

```text
Announcements and notifications
```

**Arabic (ar)**

```text
الإعلانات والإشعارات
```

#### `docs.pages.catalogue-content.sections.4.blocks.0.title`

**English (en)**

```text
Announcements
```

**Arabic (ar)**

```text
الإعلانات
```

#### `docs.pages.catalogue-content.sections.4.blocks.0.items.0`

**English (en)**

```text
Announcements contain localized title, description, and optional CTA label plus one shared CTA URL.
```

**Arabic (ar)**

```text
تحتوي الإعلانات عنوانًا ووصفًا مترجمين ونص زر دعوة اختياري مع رابط دعوة مشترك واحد.
```

#### `docs.pages.catalogue-content.sections.4.blocks.0.items.1`

**English (en)**

```text
Audience can be customers, staff, or all. The recipient count is snapshotted when sending.
```

**Arabic (ar)**

```text
يمكن أن يكون الجمهور العملاء أو الموظفين أو الجميع. يُحفظ عدد المستلمين كلقطة عند الإرسال.
```

#### `docs.pages.catalogue-content.sections.4.blocks.0.items.2`

**English (en)**

```text
Sending runs in a transaction and creates one announcement notification per active recipient. Requires announcements_read and announcements_create.
```

**Arabic (ar)**

```text
يعمل الإرسال داخل معاملة وينشئ إشعار إعلان واحدًا لكل مستلم نشط. يتطلب announcements_read و announcements_create.
```

#### `docs.pages.catalogue-content.sections.4.blocks.1.title`

**English (en)**

```text
Notification inbox
```

**Arabic (ar)**

```text
صندوق الإشعارات
```

#### `docs.pages.catalogue-content.sections.4.blocks.1.items.0`

**English (en)**

```text
Notification types are registered in shared/config/notifications.ts; stored data is structured and localized in the UI rather than storing a localized sentence.
```

**Arabic (ar)**

```text
تُسجَّل أنواع الإشعارات في shared/config/notifications.ts؛ البيانات المنظمة تُترجم في الواجهة بدل حفظ جملة مترجمة.
```

#### `docs.pages.catalogue-content.sections.4.blocks.1.items.1`

**English (en)**

```text
Current types include claim.created, claim.revoked, claim.unrevoked, shop.order_created, shop.order_refunded, and announcement.
```

**Arabic (ar)**

```text
الأنواع الحالية تشمل claim.created و claim.revoked و claim.unrevoked و shop.order_created و shop.order_refunded و announcement.
```

#### `docs.pages.catalogue-content.sections.4.blocks.1.items.2`

**English (en)**

```text
The inbox supports marking one or all unseen notifications as seen, shows unseen counts, and is linked from the top bar bell.
```

**Arabic (ar)**

```text
يدعم الصندوق تعليم إشعار واحد أو الكل كمقروء ويعرض عدد غير المقروء ويرتبط بجرس الشريط العلوي.
```

#### `docs.pages.catalogue-content.sections.5.title`

**English (en)**

```text
Developer reference
```

**Arabic (ar)**

```text
مرجع المطور
```

#### `docs.pages.catalogue-content.sections.5.blocks.0.title`

**English (en)**

```text
Key source files and APIs
```

**Arabic (ar)**

```text
الملفات وواجهات API الأساسية
```

#### `docs.pages.catalogue-content.sections.5.blocks.0.items.0`

**English (en)**

```text
Products: server/services/products.ts, admin-products.ts; schema products.ts, media.ts; APIs /api/admin/products (GET/POST), /api/admin/products/options, /api/admin/products/[id] (GET/PUT), content GET/PUT; app/components/AdminProductForm.vue.
```

**Arabic (ar)**

```text
المنتجات: server/services/products.ts و admin-products.ts؛ المخطط products.ts و media.ts؛ الواجهات /api/admin/products (GET/POST) و /api/admin/products/options و /api/admin/products/[id] (GET/PUT) وواجهات محتوى GET/PUT؛ app/components/AdminProductForm.vue.
```

#### `docs.pages.catalogue-content.sections.5.blocks.0.items.1`

**English (en)**

```text
Categories: server/services/categories.ts, admin-categories.ts; schema categories.ts; APIs /api/admin/categories, /options, /api/admin/categories/[id].
```

**Arabic (ar)**

```text
الفئات: server/services/categories.ts و admin-categories.ts؛ المخطط categories.ts؛ الواجهات /api/admin/categories و /options و /api/admin/categories/[id].
```

#### `docs.pages.catalogue-content.sections.5.blocks.0.items.2`

**English (en)**

```text
Reviews: server/services/reviews.ts, admin-reviews.ts; schema reviews.ts; APIs /api/admin/reviews, /api/admin/reviews/options, publish/archive.
```

**Arabic (ar)**

```text
المراجعات: server/services/reviews.ts و admin-reviews.ts؛ المخطط reviews.ts؛ الواجهات /api/admin/reviews و /api/admin/reviews/options و publish/archive.
```

#### `docs.pages.catalogue-content.sections.5.blocks.0.items.3`

**English (en)**

```text
Media: server/services/media.ts; server/utils/r2.ts; APIs /api/admin/media and /api/profile/media.
```

**Arabic (ar)**

```text
الوسائط: server/services/media.ts؛ server/utils/r2.ts؛ الواجهات /api/admin/media و /api/profile/media.
```

#### `docs.pages.catalogue-content.sections.5.blocks.0.items.4`

**English (en)**

```text
Announcements and notifications: server/services/admin-announcements.ts, notifications.ts; shared/config/notifications.ts.
```

**Arabic (ar)**

```text
الإعلانات والإشعارات: server/services/admin-announcements.ts و notifications.ts؛ shared/config/notifications.ts.
```

#### `docs.pages.catalogue-content.sections.5.blocks.1.title`

**English (en)**

```text
Implementation invariants
```

**Arabic (ar)**

```text
ثوابت التنفيذ
```

#### `docs.pages.catalogue-content.sections.5.blocks.1.items.0`

**English (en)**

```text
Use shared translation helpers pickTranslation and localized joins; never expose raw database translation rows as localized strings without fallback handling.
```

**Arabic (ar)**

```text
استخدم مساعدات الترجمة pickTranslation ووصلات localized؛ لا تعرض صفوف ترجمة خام دون تطبيق الرجوع اللغوي.
```

#### `docs.pages.catalogue-content.sections.5.blocks.1.items.1`

**English (en)**

```text
Validate image media references before saving and block deletion when referenced.
```

**Arabic (ar)**

```text
تحقق من مراجع وسائط الصور قبل الحفظ وامنع الحذف عند وجود إشارات.
```

#### `docs.pages.catalogue-content.sections.5.blocks.1.items.2`

**English (en)**

```text
Keep owner and association checks server-side and wrap multi-row association updates in transactions.
```

**Arabic (ar)**

```text
أبقِ فحوص الملكية والارتباطات على الخادم وغلّف تعديلات الارتباطات متعددة الصفوف في معاملات.
```

#### `docs.pages.catalogue-content.sections.5.blocks.1.items.3`

**English (en)**

```text
Update both localization files whenever a public or admin string is added.
```

**Arabic (ar)**

```text
حدّث ملفي الترجمة كلما أضفت نصًا عامًا أو خاصًا بالمسؤول.
```

#### `docs.pages.access-security.title`

**English (en)**

```text
Users, roles, permissions & security
```

**Arabic (ar)**

```text
المستخدمون والأدوار والصلاحيات والأمان
```

#### `docs.pages.access-security.summary`

**English (en)**

```text
Identity rules for staff and customers, OTP authentication, RBAC hierarchy, permission keys, secrets, rate limits, and transaction safety.
```

**Arabic (ar)**

```text
قواعد الهوية للموظفين والعملاء ومصادقة OTP وتسلسل RBAC ومفاتيح الصلاحيات والأسرار وحدود المعدل وأمان المعاملات.
```

#### `docs.pages.access-security.sections.0.title`

**English (en)**

```text
Identity rules and use cases
```

**Arabic (ar)**

```text
قواعد الهوية وحالات الاستخدام
```

#### `docs.pages.access-security.sections.0.blocks.0.text`

**English (en)**

```text
The platform separates staff administration from customer accounts. Staff sign in with email, customers sign in with a Saudi phone number, and accounts are never self-registered through a public registration form.
```

**Arabic (ar)**

```text
تفصل المنصة بين إدارة الموظفين وحسابات العملاء. يسجل الموظفون بالبريد الإلكتروني ويسجل العملاء برقم هاتف سعودي، ولا تُسجَّل الحسابات ذاتيًا عبر نموذج تسجيل عام.
```

#### `docs.pages.access-security.sections.0.blocks.1.title`

**English (en)**

```text
Typical use cases
```

**Arabic (ar)**

```text
حالات الاستخدام الشائعة
```

#### `docs.pages.access-security.sections.0.blocks.1.items.0`

**English (en)**

```text
Administrator creates a staff user and assigns a role with only the permissions needed for their job.
```

**Arabic (ar)**

```text
ينشئ المسؤول مستخدمًا موظفًا ويعين له دورًا بالصلاحيات اللازمة فقط.
```

#### `docs.pages.access-security.sections.0.blocks.1.items.1`

**English (en)**

```text
Staff signs in with email OTP and uses role-gated pages and APIs.
```

**Arabic (ar)**

```text
يسجل الموظف بالبريد عبر OTP ويستخدم صفحات وواجهات محمية بالدور.
```

#### `docs.pages.access-security.sections.0.blocks.1.items.2`

**English (en)**

```text
Customer signs in with Saudi phone OTP and can claim loyalty points, view inventory, and see transactions.
```

**Arabic (ar)**

```text
يسجل العميل برقم هاتف سعودي عبر OTP ويمكنه المطالبة بنقاط الولاء وعرض المخزون والمعاملات.
```

#### `docs.pages.access-security.sections.0.blocks.1.items.3`

**English (en)**

```text
Staff member updates their profile; changing an identifier requires OTP verification.
```

**Arabic (ar)**

```text
يحدّث الموظف ملفه الشخصي؛ وتغيير المعرّف يتطلب تأكيد OTP.
```

#### `docs.pages.access-security.sections.0.blocks.1.items.4`

**English (en)**

```text
Role manager edits permissions below their own role level and cannot escalate above it.
```

**Arabic (ar)**

```text
يدير مدير الأدوار صلاحيات أقل من مستواه ولا يستطيع رفع الصلاحيات فوقه.
```

#### `docs.pages.access-security.sections.1.title`

**English (en)**

```text
RBAC model and permissions
```

**Arabic (ar)**

```text
نموذج RBAC والصلاحيات
```

#### `docs.pages.access-security.sections.1.blocks.0.title`

**English (en)**

```text
Permission registry
```

**Arabic (ar)**

```text
سجل الصلاحيات
```

#### `docs.pages.access-security.sections.1.blocks.0.items.0`

**English (en)**

```text
Permissions are centralized in shared/permissions.ts as resource_action keys such as products_read, batches_update, tokens_revoke, verifications_revoke, shop_items_create, shop_orders_refund, user_inventory_update, user_transactions_read, and loyalty_transactions_adjust.
```

**Arabic (ar)**

```text
تُجمع الصلاحيات في shared/permissions.ts بمفاتيح resource_action مثل products_read و batches_update و tokens_revoke و verifications_revoke و shop_items_create و shop_orders_refund و user_inventory_update و user_transactions_read و loyalty_transactions_adjust.
```

#### `docs.pages.access-security.sections.1.blocks.0.items.1`

**English (en)**

```text
Role rows mirror permission definitions and store a level. Higher levels manage lower levels.
```

**Arabic (ar)**

```text
تحتوي صفوف الأدوار على تعريفات الصلاحيات ومستوى. المستويات الأعلى تدير المستويات الأدنى.
```

#### `docs.pages.access-security.sections.1.blocks.0.items.2`

**English (en)**

```text
Backend handlers call requirePermission or assertPermission; hidden UI is never authorization. Root users bypass ordinary permission checks but still pass middleware and validation.
```

**Arabic (ar)**

```text
تستدعي معالجات الخادم requirePermission أو assertPermission؛ إخفاء الواجهة ليس تفويضًا. يتجاوز المستخدم الرئيسي فحوص الصلاحيات العادية لكنه يمر عبر الوسيط والتحقق.
```

#### `docs.pages.access-security.sections.1.blocks.1.title`

**English (en)**

```text
Permission areas used in this application
```

**Arabic (ar)**

```text
مجالات الصلاحيات المستخدمة
```

#### `docs.pages.access-security.sections.1.blocks.1.headers.0`

**English (en)**

```text
Area
```

**Arabic (ar)**

```text
المجال
```

#### `docs.pages.access-security.sections.1.blocks.1.headers.1`

**English (en)**

```text
Key permissions
```

**Arabic (ar)**

```text
الصلاحيات الأساسية
```

#### `docs.pages.access-security.sections.1.blocks.1.headers.2`

**English (en)**

```text
Main use
```

**Arabic (ar)**

```text
الاستخدام الرئيسي
```

#### `docs.pages.access-security.sections.1.blocks.1.rows.0.0`

**English (en)**

```text
Products and categories
```

**Arabic (ar)**

```text
المنتجات والفئات
```

#### `docs.pages.access-security.sections.1.blocks.1.rows.0.1`

**English (en)**

```text
products_read, products_update, categories_read, categories_create, categories_update, categories_delete
```

**Arabic (ar)**

```text
products_read و products_update و categories_read و categories_create و categories_update و categories_delete
```

#### `docs.pages.access-security.sections.1.blocks.1.rows.0.2`

**English (en)**

```text
Catalogue, translations, public content editing, category management.
```

**Arabic (ar)**

```text
الكتالوج والترجمات وتعديل المحتوى العام وإدارة الفئات.
```

#### `docs.pages.access-security.sections.1.blocks.1.rows.1.0`

**English (en)**

```text
Reviews and content
```

**Arabic (ar)**

```text
المراجعات والمحتوى
```

#### `docs.pages.access-security.sections.1.blocks.1.rows.1.1`

**English (en)**

```text
reviews_read, reviews_create, reviews_update, reviews_archive, reviews_delete, announcements_read, announcements_create, media_read, media_create, media_update, media_delete
```

**Arabic (ar)**

```text
reviews_read و reviews_create و reviews_update و reviews_archive و reviews_delete و announcements_read و announcements_create و media_read و media_create و media_update و media_delete
```

#### `docs.pages.access-security.sections.1.blocks.1.rows.1.2`

**English (en)**

```text
Editorial reviews, announcements, media library and pickers.
```

**Arabic (ar)**

```text
المراجعات والإعلانات ومكتبة الوسائط والمنتقيات.
```

#### `docs.pages.access-security.sections.1.blocks.1.rows.2.0`

**English (en)**

```text
Production and verification
```

**Arabic (ar)**

```text
الإنتاج والتحقق
```

#### `docs.pages.access-security.sections.1.blocks.1.rows.2.1`

**English (en)**

```text
batches_read, batches_create, batches_update, batches_archive, batches_delete, batches_generate_tokens, tokens_read, tokens_revoke, verifications_read, verifications_revoke
```

**Arabic (ar)**

```text
batches_read و batches_create و batches_update و batches_archive و batches_delete و batches_generate_tokens و tokens_read و tokens_revoke و verifications_read و verifications_revoke
```

#### `docs.pages.access-security.sections.1.blocks.1.rows.2.2`

**English (en)**

```text
Batches, items, segments, exports, replacement deletion, invalidations, claims and claim revoke or unrevoke.
```

**Arabic (ar)**

```text
الدفعات والعناصر والمقاطع والتصدير وحذف الاستبدال والإبطالات والمطالبات وإلغاؤها وإعادة تفعيلها.
```

#### `docs.pages.access-security.sections.1.blocks.1.rows.3.0`

**English (en)**

```text
Shop and loyalty
```

**Arabic (ar)**

```text
المتجر والولاء
```

#### `docs.pages.access-security.sections.1.blocks.1.rows.3.1`

**English (en)**

```text
shop_items_read, shop_items_create, shop_items_update, shop_items_delete, shop_orders_read, shop_orders_refund, user_inventory_read, user_inventory_update, user_transactions_read, loyalty_transactions_adjust
```

**Arabic (ar)**

```text
shop_items_read و shop_items_create و shop_items_update و shop_items_delete و shop_orders_read و shop_orders_refund و user_inventory_read و user_inventory_update و user_transactions_read و loyalty_transactions_adjust
```

#### `docs.pages.access-security.sections.1.blocks.1.rows.3.2`

**English (en)**

```text
Reward configuration, orders, refunds, inventory, ledger and manual adjustments.
```

**Arabic (ar)**

```text
إعداد المكافآت والطلبات والمبالغ المستردة والمخزون والدفتر والتعديلات اليدوية.
```

#### `docs.pages.access-security.sections.1.blocks.1.rows.4.0`

**English (en)**

```text
Administration
```

**Arabic (ar)**

```text
الإدارة
```

#### `docs.pages.access-security.sections.1.blocks.1.rows.4.1`

**English (en)**

```text
users_read, users_create, users_update, users_suspend, users_delete, users_assign_role, roles_read, roles_create, roles_update, roles_delete
```

**Arabic (ar)**

```text
users_read و users_create و users_update و users_suspend و users_delete و users_assign_role و roles_read و roles_create و roles_update و roles_delete
```

#### `docs.pages.access-security.sections.1.blocks.1.rows.4.2`

**English (en)**

```text
Staff user and role administration.
```

**Arabic (ar)**

```text
إدارة مستخدمي الموظفين والأدوار.
```

#### `docs.pages.access-security.sections.1.blocks.2.title`

**English (en)**

```text
Hierarchy and protection rules
```

**Arabic (ar)**

```text
قواعد التسلسل والحماية
```

#### `docs.pages.access-security.sections.1.blocks.2.items.0`

**English (en)**

```text
Non-root actors cannot manage roles at or above their own level, create or assign roles at or above their level, grant permissions they do not have, modify root users, modify themselves, or modify users at the same or higher level.
```

**Arabic (ar)**

```text
لا يدير المستخدم غير الرئيسي أدوارًا بمستواه أو أعلى، ولا ينشئ أو يعين أدوارًا بمستواه أو أعلى، ولا يمنح صلاحيات لا يملكها، ولا يعدل المستخدم الرئيسي أو نفسه أو مستخدمًا بمستوى مساوٍ أو أعلى.
```

#### `docs.pages.access-security.sections.1.blocks.2.items.1`

**English (en)**

```text
Role deletion is blocked while assigned with ROLES_IN_USE. User deletion is blocked by history with USERS_HAS_RECORDS. Duplicate emails, role labels, and phones return conflicts.
```

**Arabic (ar)**

```text
يُمنع حذف الدور المعين بـ ROLES_IN_USE، ويُمنع حذف المستخدم الذي له سجل بـ USERS_HAS_RECORDS. التعارض في البريد أو اسم الدور أو الهاتف يرجع تعارضًا.
```

#### `docs.pages.access-security.sections.1.blocks.2.items.2`

**English (en)**

```text
Legacy partners permissions are reserved schema columns only and have no feature or API in the current baseline.
```

**Arabic (ar)**

```text
صلاحيات الشركاء القديمة أعمدة مخطط محجوزة فقط ولا ميزة أو API لها في النسخة الحالية.
```

#### `docs.pages.access-security.sections.2.title`

**English (en)**

```text
OTP authentication, sessions and profiles
```

**Arabic (ar)**

```text
مصادقة OTP والجلسات والملفات الشخصية
```

#### `docs.pages.access-security.sections.2.blocks.0.title`

**English (en)**

```text
OTP and session rules
```

**Arabic (ar)**

```text
قواعد OTP والجلسات
```

#### `docs.pages.access-security.sections.2.blocks.0.items.0`

**English (en)**

```text
OTP codes are six digits, valid for 10 minutes, allow at most 5 attempts, use timing-safe comparison, and are bound to purpose, channel, and identifier. Profile challenges also bind the requesting user ID.
```

**Arabic (ar)**

```text
رموز OTP من ستة أرقام وصلاحيتها 10 دقائق وبحد أقصى 5 محاولات ومقارنة آمنة زمنيًا ومرتبطة بالغرض والقناة والمعرّف. رموز الملف الشخصي مرتبطة أيضًا بمعرّف المستخدم الطالب.
```

#### `docs.pages.access-security.sections.2.blocks.0.items.1`

**English (en)**

```text
Development logs codes as [auth] OTP for channel identifier: code and never returns codes in API responses. Non-development sends localized email through SMTP; staff email OTPs go to their email, while phone, claim, and profile-phone OTPs go to ROOT_USER_EMAIL.
```

**Arabic (ar)**

```text
تسجل بيئة التطوير الرموز كـ [auth] OTP للقناة والمعرّف ولا تعيدها استجابات API أبدًا. ترسل البيئة غير التطويرية بريدًا محليًا عبر SMTP؛ بريد الموظف يذهب إلى بريده، ورموز الهاتف والمطالبة وهاتف الملف الشخصي تذهب إلى ROOT_USER_EMAIL.
```

#### `docs.pages.access-security.sections.2.blocks.0.items.2`

**English (en)**

```text
Delivery failure returns 503 AUTH_OTP_DELIVERY_FAILED without storing the challenge.
```

**Arabic (ar)**

```text
فشل الإرسال يرجع 503 AUTH_OTP_DELIVERY_FAILED دون حفظ التحدي.
```

#### `docs.pages.access-security.sections.2.blocks.0.items.3`

**English (en)**

```text
Sessions use nuxt-auth-utils sealed cookies. Global auth refresh revalidates the session against the database on navigation.
```

**Arabic (ar)**

```text
تستخدم الجلسات كوكيز nuxt-auth-utils المختومة. تحديث المصادقة العام يعيد التحقق من الجلسة مع قاعدة البيانات عند التنقل.
```

#### `docs.pages.access-security.sections.2.blocks.0.items.4`

**English (en)**

```text
Rate limits and resend cooldowns live in shared/config/rate-limits.ts. Non-development enforces a 120-second OTP resend cooldown; public reads, session traffic, auth, claim, profile, and verification have dedicated limits.
```

**Arabic (ar)**

```text
حدود المعدل وفترات إعادة الإرسال في shared/config/rate-limits.ts. تفرض البيئة غير التطويرية انتظار 120 ثانية لإعادة إرسال OTP؛ وللقراءات العامة والجلسات والمصادقة والمطالبات والملف الشخصي والتحقق حدود مخصصة.
```

#### `docs.pages.access-security.sections.2.blocks.1.title`

**English (en)**

```text
Identity and profile rules
```

**Arabic (ar)**

```text
قواعد الهوية والملف الشخصي
```

#### `docs.pages.access-security.sections.2.blocks.1.items.0`

**English (en)**

```text
Staff users require an email; customers require a Saudi phone. Email is an identifier only for staff; customer email is prohibited as a credential and is exposed as null in API and admin responses.
```

**Arabic (ar)**

```text
يحتاج الموظف إلى بريد إلكتروني ويحتاج العميل إلى هاتف سعودي. البريد معرّف للموظفين فقط، وبريد العميل ممنوع كبيانات دخول ويُعرض null في استجابات API والمسؤول.
```

#### `docs.pages.access-security.sections.2.blocks.1.items.1`

**English (en)**

```text
Phones are globally unique across staff and customers after Saudi normalization. Staff phone is optional and staff phone numbers cannot be used for customer claims.
```

**Arabic (ar)**

```text
أرقام الهاتف فريدة عالميًا بين الموظفين والعملاء بعد التطبيع السعودي. هاتف الموظف اختياري ولا يمكن استخدامه لمطالبات العملاء.
```

#### `docs.pages.access-security.sections.2.blocks.1.items.2`

**English (en)**

```text
Every active user can update fullName. Staff can update jobTitle and choose a media avatar; customers cannot set avatar or job title.
```

**Arabic (ar)**

```text
يمكن لكل مستخدم نشط تحديث fullName، وللموظف تحديث jobTitle واختيار صورة وسائط؛ لا يستطيع العميل ضبط الصورة أو المسمى الوظيفي.
```

#### `docs.pages.access-security.sections.2.blocks.1.items.3`

**English (en)**

```text
Changing an email or phone uses request-otp then verify-otp endpoints, rejects unchanged or taken identifiers, updates transactionally, and refreshes the session so the old login is invalidated.
```

**Arabic (ar)**

```text
تغيير البريد أو الهاتف يستخدم request-otp ثم verify-otp، ويرفض المعرّف نفسه أو المستخدم مسبقًا، ويحدّث داخل معاملة، ويحدّث الجلسة لتبطل الدخول القديم.
```

#### `docs.pages.access-security.sections.2.blocks.1.items.4`

**English (en)**

```text
The root account is managed with pnpm db:create-root using ROOT_USER_EMAIL; it promotes or creates one root staff user.
```

**Arabic (ar)**

```text
تُدار حساب الجذر بالأمر pnpm db:create-root مع ROOT_USER_EMAIL؛ يرقّي أو ينشئ مستخدم موظف رئيسي واحد.
```

#### `docs.pages.access-security.sections.3.title`

**English (en)**

```text
Secrets, validation and transaction safety
```

**Arabic (ar)**

```text
الأسرار والتحقق وأمان المعاملات
```

#### `docs.pages.access-security.sections.3.blocks.0.title`

**English (en)**

```text
Security rules
```

**Arabic (ar)**

```text
قواعد الأمان
```

#### `docs.pages.access-security.sections.3.blocks.0.items.0`

**English (en)**

```text
Never expose database credentials, R2 keys, SMTP credentials, NUXT_APP_SECRET, verification master secrets, or API secrets to the browser. All environment access is validated in server/utils/env.ts during startup.
```

**Arabic (ar)**

```text
لا تعرض بيانات قاعدة البيانات أو مفاتيح R2 أو بيانات SMTP أو NUXT_APP_SECRET أو أسرار التحقق الرئيسية للمتصفح. تُتحقق كل متغيرات البيئة في server/utils/env.ts عند بدء التشغيل.
```

#### `docs.pages.access-security.sections.3.blocks.0.items.1`

**English (en)**

```text
Verification uses AES-FF1 through the vetted utility with versioned master secrets and per-segment HKDF keys; key version and algorithm version are stored on segments.
```

**Arabic (ar)**

```text
يستخدم التحقق AES-FF1 عبر الأداة المعتمدة مع أسرار رئيسية مرقّمة ومفاتيح HKDF لكل مقطع؛ يُحفظ إصدار المفتاح وإصدار الخوارزمية على المقطع.
```

#### `docs.pages.access-security.sections.3.blocks.0.items.2`

**English (en)**

```text
Validate every body, query, and route parameter with Zod. Return stable error codes and map them to localized messages on the client through useApiError.
```

**Arabic (ar)**

```text
تحقق من كل جسم واستعلام ومعامل مسار باستخدام Zod. أعد رموز أخطاء ثابتة واربطها برسائل محلية في العميل عبر useApiError.
```

#### `docs.pages.access-security.sections.3.blocks.0.items.3`

**English (en)**

```text
Use transactions for claims, point movements, shop purchase and refund, replacement changes, segment deactivation, item deletion, category and review associations, and profile identifier changes.
```

**Arabic (ar)**

```text
استخدم معاملات للمطالبات وحركات النقاط وشراء واسترداد المتجر وتغييرات الاستبدال وتعطيل المقطع وحذف العنصر وارتباطات الفئات والمراجعات وتغيير معرّف الملف الشخصي.
```

#### `docs.pages.access-security.sections.3.blocks.0.items.4`

**English (en)**

```text
Protected admin APIs enforce permissions server-side; page middleware is only navigation convenience and never the final security boundary.
```

**Arabic (ar)**

```text
تفرض واجهات المسؤول المحمية الصلاحيات على الخادم؛ ووسيط الصفحة راحة للتنقل وليس حد الأمان النهائي.
```

#### `docs.pages.access-security.sections.4.title`

**English (en)**

```text
Developer reference
```

**Arabic (ar)**

```text
مرجع المطور
```

#### `docs.pages.access-security.sections.4.blocks.0.title`

**English (en)**

```text
Key source files and APIs
```

**Arabic (ar)**

```text
الملفات وواجهات API الأساسية
```

#### `docs.pages.access-security.sections.4.blocks.0.items.0`

**English (en)**

```text
Permissions and schema: shared/permissions.ts, server/db/schema/roles.ts, users.ts, shared/types/auth.ts, shared/types/users.ts, shared/validation/users.ts.
```

**Arabic (ar)**

```text
الصلاحيات والمخطط: shared/permissions.ts و server/db/schema/roles.ts و users.ts و shared/types/auth.ts و shared/types/users.ts و shared/validation/users.ts.
```

#### `docs.pages.access-security.sections.4.blocks.0.items.1`

**English (en)**

```text
Auth services: server/services/auth.ts, auth-otp.ts, admin-users.ts, profile.ts, server/middleware/auth.ts, staff.ts, permission.global.ts, auth-refresh.global.ts.
```

**Arabic (ar)**

```text
خدمات المصادقة: server/services/auth.ts و auth-otp.ts و admin-users.ts و profile.ts و server/middleware/auth.ts و staff.ts و permission.global.ts و auth-refresh.global.ts.
```

#### `docs.pages.access-security.sections.4.blocks.0.items.2`

**English (en)**

```text
User and role APIs: /api/admin/users, /api/admin/users/[id], /api/admin/roles, /api/admin/roles/options, /api/profile, /api/profile/identifier/request-otp, /api/profile/identifier/verify-otp.
```

**Arabic (ar)**

```text
واجهات المستخدمين والأدوار: /api/admin/users و /api/admin/users/[id] و /api/admin/roles و /api/admin/roles/options و /api/profile و /api/profile/identifier/request-otp و /api/profile/identifier/verify-otp.
```

#### `docs.pages.access-security.sections.4.blocks.0.items.3`

**English (en)**

```text
Environment and rate limits: server/utils/env.ts, server/plugins/env.ts, shared/config/rate-limits.ts, server/middleware/public-rate-limit.ts.
```

**Arabic (ar)**

```text
البيئة وحدود المعدل: server/utils/env.ts و server/plugins/env.ts و shared/config/rate-limits.ts و server/middleware/public-rate-limit.ts.
```

#### `docs.pages.access-security.sections.4.blocks.1.title`

**English (en)**

```text
Adding or changing a permission
```

**Arabic (ar)**

```text
إضافة أو تغيير صلاحية
```

#### `docs.pages.access-security.sections.4.blocks.1.items.0`

**English (en)**

```text
Add the permission definition to shared/permissions.ts and a matching role column in the roles schema, then generate and apply a Drizzle migration.
```

**Arabic (ar)**

```text
أضف تعريف الصلاحية إلى shared/permissions.ts وعمود دور مطابق في مخطط roles ثم أنشئ ترحيل Drizzle وطبّقه.
```

#### `docs.pages.access-security.sections.4.blocks.1.items.1`

**English (en)**

```text
Add the localized permission label in localization/en.json and localization/ar.json if shown in role management.
```

**Arabic (ar)**

```text
أضف تسمية الصلاحية المترجمة في localization/en.json و localization/ar.json إذا ظهرت في إدارة الأدوار.
```

#### `docs.pages.access-security.sections.4.blocks.1.items.2`

**English (en)**

```text
Guard every server handler with requirePermission or assertPermission and add UI visibility checks only as progressive enhancement.
```

**Arabic (ar)**

```text
احمِ كل معالج خادم بـ requirePermission أو assertPermission وأضف فحص رؤية الواجهة كتحسين تدريجي فقط.
```

#### `docs.pages.access-security.sections.4.blocks.1.items.3`

**English (en)**

```text
Update FEATURE_MAP.md, role management documentation, and authorization checks for root, authorized staff, unauthorized staff, customers, and anonymous users.
```

**Arabic (ar)**

```text
حدّث FEATURE_MAP.md وتوثيق إدارة الأدوار واختبارات التصريح للمستخدم الرئيسي والموظف المخول وغير المخول والعميل والمجهول.
```

#### `docs.pages.developer-guide.title`

**English (en)**

```text
Developer guide: architecture, conventions & change workflow
```

**Arabic (ar)**

```text
دليل المطور: البنية والعادات ومسار التغيير
```

#### `docs.pages.developer-guide.summary`

**English (en)**

```text
How to navigate the codebase, follow data-fetch, localization, UI, and database conventions, test changes thoroughly, and extend features safely.
```

**Arabic (ar)**

```text
كيف تتنقل في الشفرة وتتبع عادات جلب البيانات والترجمة والواجهة وقاعدة البيانات وتختبر التغييرات بدقة وتوسّع الميزات بأمان.
```

#### `docs.pages.developer-guide.sections.0.title`

**English (en)**

```text
Architecture and repository map
```

**Arabic (ar)**

```text
البنية وخريطة المستودع
```

#### `docs.pages.developer-guide.sections.0.blocks.0.text`

**English (en)**

```text
This is a Nuxt 4 full-stack application. Pages and components live in app/, server APIs and services in server/, shared types, permissions, config, and validation in shared/, translations in localization/, and database migrations in server/db/migrations/. PostgreSQL is accessed only on the server with Drizzle ORM.
```

**Arabic (ar)**

```text
هذا تطبيق Nuxt 4 متكامل. الصفحات والمكونات في app/ وواجهات API والخدمات في server/ والأنواع المشتركة والصلاحيات والإعداد والتحقق في shared/ والترجمات في localization/ وترحيلات قاعدة البيانات في server/db/migrations/. تُستخدم PostgreSQL على الخادم فقط عبر Drizzle ORM.
```

#### `docs.pages.developer-guide.sections.0.blocks.1.title`

**English (en)**

```text
Repository areas
```

**Arabic (ar)**

```text
مناطق المستودع
```

#### `docs.pages.developer-guide.sections.0.blocks.1.headers.0`

**English (en)**

```text
Location
```

**Arabic (ar)**

```text
الموقع
```

#### `docs.pages.developer-guide.sections.0.blocks.1.headers.1`

**English (en)**

```text
Responsibility
```

**Arabic (ar)**

```text
المسؤولية
```

#### `docs.pages.developer-guide.sections.0.blocks.1.rows.0.0`

**English (en)**

```text
app/pages
```

**Arabic (ar)**

```text
app/pages
```

#### `docs.pages.developer-guide.sections.0.blocks.1.rows.0.1`

**English (en)**

```text
Routed pages. Dynamic routes cover details, create, edit, segment subpages, account, admin, and docs sections.
```

**Arabic (ar)**

```text
الصفحات الموجهة. تشمل المسارات الديناميكية التفاصيل والإنشاء والتعديل وصفحات المقاطع والحساب والإدارة والتوثيق.
```

#### `docs.pages.developer-guide.sections.0.blocks.1.rows.1.0`

**English (en)**

```text
app/components
```

**Arabic (ar)**

```text
app/components
```

#### `docs.pages.developer-guide.sections.0.blocks.1.rows.1.1`

**English (en)**

```text
Icon, form, list, bulk and docs UI building blocks. Layout-critical navigation stays eager; heavy forms are lazy loaded.
```

**Arabic (ar)**

```text
مكونات الواجهة للأيقونات والنماذج والقوائم والعمليات الجماعية والتوثيق. التنقل الحرج محمّل مباشرة والنماذج الثقيلة كسولة.
```

#### `docs.pages.developer-guide.sections.0.blocks.1.rows.2.0`

**English (en)**

```text
app/composables
```

**Arabic (ar)**

```text
app/composables
```

#### `docs.pages.developer-guide.sections.0.blocks.1.rows.2.1`

**English (en)**

```text
Client helpers: permissions, navigation, API error mapping, code export, docs, infinite scroll, theme presets, color mode and sidebar state.
```

**Arabic (ar)**

```text
مساعدات العميل: الصلاحيات والتنقل وربط أخطاء API وتصدير الأكواد والتوثيق والتمرير اللانهائي وسمات المظهر ووضع الألوان والشريط الجانبي.
```

#### `docs.pages.developer-guide.sections.0.blocks.1.rows.3.0`

**English (en)**

```text
server/api
```

**Arabic (ar)**

```text
server/api
```

#### `docs.pages.developer-guide.sections.0.blocks.1.rows.3.1`

**English (en)**

```text
Nitro request handlers. Each handler validates input, enforces auth and permissions, calls a service, and returns a stable shape.
```

**Arabic (ar)**

```text
معالجات Nitro. يتحقق كل معالج من الإدخال ويفرض المصادقة والصلاحيات ويستدعي خدمة ويعيد شكلًا ثابتًا.
```

#### `docs.pages.developer-guide.sections.0.blocks.1.rows.4.0`

**English (en)**

```text
server/services
```

**Arabic (ar)**

```text
server/services
```

#### `docs.pages.developer-guide.sections.0.blocks.1.rows.4.1`

**English (en)**

```text
Business logic and transactions for auth, users, roles, batches, items, segments, verification, claims, shop, media, reviews, notifications, and bulk operations.
```

**Arabic (ar)**

```text
منطق العمل والمعاملات للمصادقة والمستخدمين والأدوار والدفعات والعناصر والمقاطع والتحقق والمطالبات والمتجر والوسائط والمراجعات والإشعارات والعمليات الجماعية.
```

#### `docs.pages.developer-guide.sections.0.blocks.1.rows.5.0`

**English (en)**

```text
server/db/schema and migrations
```

**Arabic (ar)**

```text
server/db/schema و migrations
```

#### `docs.pages.developer-guide.sections.0.blocks.1.rows.5.1`

**English (en)**

```text
Drizzle schema modules exported from index.ts and generated SQL migrations with metadata snapshots.
```

**Arabic (ar)**

```text
وحدات مخطط Drizzle المصدرة من index.ts وترحيلات SQL المولدة مع لقطات البيانات الوصفية.
```

#### `docs.pages.developer-guide.sections.0.blocks.1.rows.6.0`

**English (en)**

```text
shared/
```

**Arabic (ar)**

```text
shared/
```

#### `docs.pages.developer-guide.sections.0.blocks.1.rows.6.1`

**English (en)**

```text
Shared constants, permissions registry, config files, validation schemas, DTO types, and pure utilities usable by client and server.
```

**Arabic (ar)**

```text
ثوابت مشتركة وسجل صلاحيات وإعدادات ومخططات تحقق وأنواع DTO وأدوات نقية للعميل والخادم.
```

#### `docs.pages.developer-guide.sections.0.blocks.1.rows.7.0`

**English (en)**

```text
localization/
```

**Arabic (ar)**

```text
localization/
```

#### `docs.pages.developer-guide.sections.0.blocks.1.rows.7.1`

**English (en)**

```text
en.json and ar.json with identical token structure; all predefined UI text lives here.
```

**Arabic (ar)**

```text
ملفا en.json و ar.json ببنية مفاتيح متطابقة؛ كل نصوص الواجهة المحددة مسبقًا هنا.
```

#### `docs.pages.developer-guide.sections.0.blocks.1.rows.8.0`

**English (en)**

```text
scripts/
```

**Arabic (ar)**

```text
scripts/
```

#### `docs.pages.developer-guide.sections.0.blocks.1.rows.8.1`

**English (en)**

```text
Commit check runner, root creation, demo seed, stage build and mail DNS helper scripts.
```

**Arabic (ar)**

```text
سكربت فحص الالتزام وإنشاء الجذر والبذرة التجريبية وبناء المرحلة ومساعد DNS للبريد.
```

#### `docs.pages.developer-guide.sections.1.title`

**English (en)**

```text
Request, data loading and error flow
```

**Arabic (ar)**

```text
تدفق الطلب وجلب البيانات والأخطاء
```

#### `docs.pages.developer-guide.sections.1.blocks.0.text`

**English (en)**

```text
A typical page calls useLazyFetch with a reactive URL and query, awaits the request during SSR when server rendering is required, renders a skeleton while pending, and shows an actionable error or empty state. APIs never trust client permissions; they validate with Zod and enforce permissions against the database.
```

**Arabic (ar)**

```text
تستدعي الصفحة النموذجية useLazyFetch بعنوان وزائد تفاعليين، وتنتظر الطلب أثناء عرض الخادم عند الحاجة، وتعرض هيكل تحميل أثناء الانتظار وحالة خطأ أو فراغ قابلة للعمل. لا تثق واجهات API بصلاحيات العميل؛ تتحقق بـ Zod وتفرض الصلاحيات مقابل قاعدة البيانات.
```

#### `docs.pages.developer-guide.sections.1.blocks.1.title`

**English (en)**

```text
Typical feature request flow
```

**Arabic (ar)**

```text
تدفق طلب الميزة النموذجي
```

#### `docs.pages.developer-guide.sections.1.blocks.1.items.0`

**English (en)**

```text
Page calls useLazyFetch or useLazyAsyncData. On the server, await the request when the page needs data before rendering.
```

**Arabic (ar)**

```text
تستدعي الصفحة useLazyFetch أو useLazyAsyncData وتنتظر الطلب على الخادم عندما تحتاج الصفحة البيانات قبل العرض.
```

#### `docs.pages.developer-guide.sections.1.blocks.1.items.1`

**English (en)**

```text
Page shows AppPageSkeleton or a local skeleton with aria-busy and localized loading text while pending; loading controls are disabled and buttons show loading state during mutations.
```

**Arabic (ar)**

```text
تعرض الصفحة AppPageSkeleton أو هيكلًا محليًا مع aria-busy ونص تحميل مترجم أثناء الانتظار؛ تُعطَّل عناصر التحكم أثناء الإرسال وتظهر حالة التحميل على الأزرار.
```

#### `docs.pages.developer-guide.sections.1.blocks.1.items.2`

**English (en)**

```text
API handler verifies authentication and permission, parses params, query, and body with a Zod schema, and calls a service.
```

**Arabic (ar)**

```text
يتحقق معالج API من المصادقة والصلاحية ويحلل المعاملات والاستعلام والجسم بمخطط Zod ويستدعي خدمة.
```

#### `docs.pages.developer-guide.sections.1.blocks.1.items.3`

**English (en)**

```text
Service performs database reads or a transaction, throwing structured API errors with stable codes when rules fail.
```

**Arabic (ar)**

```text
تنفذ الخدمة القراءات أو معاملة قاعدة بيانات وتطلق أخطاء API منظمة برموز ثابتة عند فشل القواعد.
```

#### `docs.pages.developer-guide.sections.1.blocks.1.items.4`

**English (en)**

```text
Client catches errors and maps codes through useApiError; success updates the UI and shows localized toasts or result panels.
```

**Arabic (ar)**

```text
يلتقط العميل الأخطاء ويربط الرموز عبر useApiError؛ وعند النجاح يُحدَّث العرض وتظهر إشعارات أو نتائج مترجمة.
```

#### `docs.pages.developer-guide.sections.1.blocks.2.title`

**English (en)**

```text
Conventions to preserve
```

**Arabic (ar)**

```text
عادات يجب الحفاظ عليها
```

#### `docs.pages.developer-guide.sections.1.blocks.2.items.0`

**English (en)**

```text
Never import server database or crypto modules into app components.
```

**Arabic (ar)**

```text
لا تستورد وحدات قاعدة البيانات أو التشفير على الخادم إلى مكونات التطبيق.
```

#### `docs.pages.developer-guide.sections.1.blocks.2.items.1`

**English (en)**

```text
Use useLazyFetch and SSR prefetch; avoid blocking client navigations with top-level non-lazy waits.
```

**Arabic (ar)**

```text
استخدم useLazyFetch والجلب المسبق SSR وتجنب إيقاف تنقل العميل بانتظارات غير كسولة في المستوى الأعلى.
```

#### `docs.pages.developer-guide.sections.1.blocks.2.items.2`

**English (en)**

```text
Keep dependent option forms hydration-safe: let SSR prefetch options, avoid pending-only branches that differ between server and client, and keep controls stable until data resolves.
```

**Arabic (ar)**

```text
اجعل نماذج الخيارات التابعة آمنة للترطيب المائي: اجلب الخيارات مسبقًا في SSR وتجنب الفروع المعتمدة على الانتظار فقط التي تختلف بين الخادم والعميل.
```

#### `docs.pages.developer-guide.sections.1.blocks.2.items.3`

**English (en)**

```text
Use shared types and validation schemas instead of duplicating field names or literal enum strings.
```

**Arabic (ar)**

```text
استخدم الأنواع المشتركة ومخططات التحقق بدل تكرار أسماء الحقول أو القيم الحرفية.
```

#### `docs.pages.developer-guide.sections.2.title`

**English (en)**

```text
Database, migrations and validation
```

**Arabic (ar)**

```text
قاعدة البيانات والترحيلات والتحقق
```

#### `docs.pages.developer-guide.sections.2.blocks.0.title`

**English (en)**

```text
Schema change workflow
```

**Arabic (ar)**

```text
مسار تغيير المخطط
```

#### `docs.pages.developer-guide.sections.2.blocks.0.items.0`

**English (en)**

```text
Edit or add a schema module in server/db/schema and export it through server/db/schema/index.ts.
```

**Arabic (ar)**

```text
عدّل أو أضف وحدة مخطط في server/db/schema وصدّرها عبر server/db/schema/index.ts.
```

#### `docs.pages.developer-guide.sections.2.blocks.0.items.1`

**English (en)**

```text
Run pnpm db:generate, review the generated SQL in server/db/migrations, and add any necessary backfill safely.
```

**Arabic (ar)**

```text
شغّل pnpm db:generate وراجع SQL المولد في server/db/migrations وأضف أي تعبئة بيانات آمنة مطلوبة.
```

#### `docs.pages.developer-guide.sections.2.blocks.0.items.2`

**English (en)**

```text
Run pnpm db:migrate locally and commit schema, migration SQL, and metadata snapshots together.
```

**Arabic (ar)**

```text
شغّل pnpm db:migrate محليًا وارتكب المخطط و SQL الترحيل ولقطات البيانات معًا.
```

#### `docs.pages.developer-guide.sections.2.blocks.0.items.3`

**English (en)**

```text
Update shared types and Zod schemas, services, APIs, localization, FEATURE_MAP.md, and tests.
```

**Arabic (ar)**

```text
حدّث الأنواع المشتركة ومخططات Zod والخدمات وواجهات API والترجمة و FEATURE_MAP.md والاختبارات.
```

#### `docs.pages.developer-guide.sections.2.blocks.1.title`

**English (en)**

```text
Data integrity rules
```

**Arabic (ar)**

```text
قواعد سلامة البيانات
```

#### `docs.pages.developer-guide.sections.2.blocks.1.items.0`

**English (en)**

```text
Use PostgreSQL enums, unique constraints, partial unique indexes, check constraints, and foreign keys for invariants that must not be bypassed.
```

**Arabic (ar)**

```text
استخدم تعدادات PostgreSQL والقيود الفريدة والفهارس الفريدة الجزئية وقيود الفحص والمفاتيح الأجنبية لثوابت لا يمكن تجاوزها.
```

#### `docs.pages.developer-guide.sections.2.blocks.1.items.1`

**English (en)**

```text
Use transactions for multi-row changes and lock rows when concurrent state could change between checks.
```

**Arabic (ar)**

```text
استخدم المعاملات للتغييرات متعددة الصفوف واقفل الصفوف عندما قد تتغير الحالة بالتزامن بين الفحص والتعديل.
```

#### `docs.pages.developer-guide.sections.2.blocks.1.items.2`

**English (en)**

```text
Preserve historical rows where business rules require auditability; hard-delete only where explicitly specified, such as invalidations, replacement assignments, and replacement batches.
```

**Arabic (ar)**

```text
احفظ الصفوف التاريخية حيث تتطلب القواعد التدقيق؛ احذف نهائيًا فقط حيث ينص على ذلك صراحة مثل الإبطالات وتعيينات الاستبدال ودفعات الاستبدال.
```

#### `docs.pages.developer-guide.sections.2.blocks.1.items.3`

**English (en)**

```text
Environment access belongs in server/utils/env.ts with matching safe examples in .env.example.
```

**Arabic (ar)**

```text
الوصول إلى البيئة يوضع في server/utils/env.ts مع أمثلة آمنة مطابقة في .env.example.
```

#### `docs.pages.developer-guide.sections.3.title`

**English (en)**

```text
Localization, RTL, UI and accessibility standards
```

**Arabic (ar)**

```text
معايير الترجمة وRTL والواجهة والوصولية
```

#### `docs.pages.developer-guide.sections.3.blocks.0.title`

**English (en)**

```text
Frontend requirements
```

**Arabic (ar)**

```text
متطلبات الواجهة
```

#### `docs.pages.developer-guide.sections.3.blocks.0.items.0`

**English (en)**

```text
Add every user-facing string to both localization/en.json and localization/ar.json with identical key structures. Never hardcode headings, labels, errors, statuses, or notifications in Vue.
```

**Arabic (ar)**

```text
أضف كل نص ظاهر للمستخدم إلى localization/en.json و localization/ar.json ببنية مفاتيح متطابقة. لا تكتب العناوين أو التسميات أو الأخطاء أو الحالات أو الإشعارات مباشرة في Vue.
```

#### `docs.pages.developer-guide.sections.3.blocks.0.items.1`

**English (en)**

```text
English is the default and fallback locale. Arabic uses /ar and RTL. Use locale-aware date, number, and currency formatting through Vue I18n helpers.
```

**Arabic (ar)**

```text
الإنجليزية هي اللغة الافتراضية والبديلة. العربية تستخدم /ar واتجاه RTL. استخدم تنسيقات التاريخ والأرقام والعملة الواعية للغة عبر Vue I18n.
```

#### `docs.pages.developer-guide.sections.3.blocks.0.items.2`

**English (en)**

```text
Use logical CSS properties such as ms, me, ps, pe, start, end, and text-start rather than left and right specific classes.
```

**Arabic (ar)**

```text
استخدم خصائص CSS منطقية مثل ms و me و ps و pe و start و end و text-start بدل خصائص اليسار واليمين.
```

#### `docs.pages.developer-guide.sections.3.blocks.0.items.3`

**English (en)**

```text
Use Nuxt UI components, Lucide icons, semantic colors, and shared motion classes. Keep page transitions and motion safe under prefers-reduced-motion.
```

**Arabic (ar)**

```text
استخدم مكونات Nuxt UI وأيقونات Lucide والألوان الدلالية وفئات الحركة المشتركة. اجعل انتقالات الصفحات والحركة آمنة تحت prefers-reduced-motion.
```

#### `docs.pages.developer-guide.sections.3.blocks.0.items.4`

**English (en)**

```text
Use AppBreadcrumbs for hierarchy: roots resolve to Dashboard, Account, or Home; ancestor links are clickable; current page has aria-current page.
```

**Arabic (ar)**

```text
استخدم AppBreadcrumbs للتسلسل: الجذور لوحة التحكم أو الحساب أو الرئيسية؛ روابط الأسلاف قابلة للنقر؛ الصفحة الحالية تحمل aria-current page.
```

#### `docs.pages.developer-guide.sections.3.blocks.0.items.5`

**English (en)**

```text
Heavy forms, editors, pickers, and media components use Lazy imports inside Suspense with skeleton fallbacks.
```

**Arabic (ar)**

```text
النماذج الثقيلة والمحررات والمنتقيات ومكونات الوسائط تستخدم استيراد Lazy داخل Suspense مع هياكل بديلة.
```

#### `docs.pages.developer-guide.sections.3.blocks.1.title`

**English (en)**

```text
Checking both locales
```

**Arabic (ar)**

```text
فحص اللغتين
```

#### `docs.pages.developer-guide.sections.3.blocks.1.items.0`

**English (en)**

```text
Test every new page in English and Arabic, desktop and mobile widths, including empty, error, loading, success, and RTL states.
```

**Arabic (ar)**

```text
اختبر كل صفحة جديدة بالإنجليزية والعربية وعلى عرض الحاسوب والجوال مع حالات الفراغ والخطأ والتحميل والنجاح وRTL.
```

#### `docs.pages.developer-guide.sections.3.blocks.1.items.1`

**English (en)**

```text
Verify no horizontal overflow, hydration mismatches, console errors, or uncaught runtime exceptions.
```

**Arabic (ar)**

```text
تحقق من عدم وجود تجاوز أفقي أو اختلاف ترطيب أو أخطاء وحدة تحكم أو استثناءات تشغيل.
```

#### `docs.pages.developer-guide.sections.3.blocks.1.items.2`

**English (en)**

```text
Check that counts, dates, pluralization placeholders, and direction-aware arrows and icons render correctly.
```

**Arabic (ar)**

```text
تحقق من عرض العدادات والتواريخ والجمع والأسهم والحقول الحساسة للاتجاه بشكل صحيح.
```

#### `docs.pages.developer-guide.sections.4.title`

**English (en)**

```text
Quality checks and feature delivery workflow
```

**Arabic (ar)**

```text
فحوص الجودة ومسار تسليم الميزة
```

#### `docs.pages.developer-guide.sections.4.blocks.0.title`

**English (en)**

```text
Required workflow for a change
```

**Arabic (ar)**

```text
المسار المطلوب للتغيير
```

#### `docs.pages.developer-guide.sections.4.blocks.0.items.0`

**English (en)**

```text
Read AGENTS.md and FEATURE_MAP.md first, then inspect the current implementation and MEMORY.md for recent context.
```

**Arabic (ar)**

```text
اقرأ AGENTS.md و FEATURE_MAP.md أولًا ثم افحص التنفيذ الحالي و MEMORY.md للسياق الأخير.
```

#### `docs.pages.developer-guide.sections.4.blocks.0.items.1`

**English (en)**

```text
Implement schema, service, API, shared validation and types, frontend, localization, and documentation together instead of leaving layers inconsistent.
```

**Arabic (ar)**

```text
نفّذ المخطط والخدمة و API والأنواع المشتركة والتحقق والواجهة والترجمة والتوثيق معًا دون ترك الطبقات غير متسقة.
```

#### `docs.pages.developer-guide.sections.4.blocks.0.items.2`

**English (en)**

```text
Run pnpm format:check, pnpm lint, pnpm typecheck, and pnpm build. Run pnpm db:generate after schema edits and confirm no unexpected migration diff.
```

**Arabic (ar)**

```text
شغّل pnpm format:check و pnpm lint و pnpm typecheck و pnpm build. شغّل pnpm db:generate بعد تعديل المخطط وتأكد من عدم وجود فرق ترحيل غير متوقع.
```

#### `docs.pages.developer-guide.sections.4.blocks.0.items.3`

**English (en)**

```text
Test the feature with temporary fixtures for API success, validation errors, permission failures, edge cases, Arabic RTL, loading, empty and error states, and mobile layout. Clean up all temporary rows.
```

**Arabic (ar)**

```text
اختبر الميزة ببيانات مؤقتة لنجاح API وأخطاء التحقق وفشل الصلاحيات والحالات الحدّية وRTL العربية وحالات التحميل والفراغ والخطأ والجوال. نظّف كل الصفوف المؤقتة.
```

#### `docs.pages.developer-guide.sections.4.blocks.0.items.4`

**English (en)**

```text
Update FEATURE_MAP.md and MEMORY.md when routes, business rules, permissions, data constraints, UI conventions, or verification notes change.
```

**Arabic (ar)**

```text
حدّث FEATURE_MAP.md و MEMORY.md عند تغيير المسارات أو قواعد العمل أو الصلاحيات أو قيود البيانات أو معايير الواجهة أو ملاحظات التحقق.
```

#### `docs.pages.developer-guide.sections.4.blocks.0.items.5`

**English (en)**

```text
Commit only when requested, using git add for intended files and pnpm commit with a descriptive message; never bypass checks.
```

**Arabic (ar)**

```text
ارتكب فقط عند الطلب باستخدام git add للملفات المقصودة و pnpm commit برسالة وصفية؛ لا تتجاوز الفحوص أبدًا.
```

#### `docs.pages.developer-guide.sections.4.blocks.1.title`

**English (en)**

```text
Manual and headless checks used for this project
```

**Arabic (ar)**

```text
فحوص يدوية وبرأس بلا واجهة المستخدمة في المشروع
```

#### `docs.pages.developer-guide.sections.4.blocks.1.items.0`

**English (en)**

```text
SSR route crawl checks every public, admin, and customer page returns 200 in both locales with expected direction.
```

**Arabic (ar)**

```text
فحص مسارات SSR يتحقق من إرجاع كل صفحات العامة والمسؤول والعميل 200 في اللغتين مع الاتجاه المتوقع.
```

#### `docs.pages.developer-guide.sections.4.blocks.1.items.1`

**English (en)**

```text
Headless Chrome route crawl checks hydration, headings, navigation, console errors, and runtime exceptions across all routes.
```

**Arabic (ar)**

```text
فحص Chrome بلا واجهة يتحقق من الترطيب والعناوين والتنقل وأخطاء وحدة التحكم والاستثناءات عبر المسارات.
```

#### `docs.pages.developer-guide.sections.4.blocks.1.items.2`

**English (en)**

```text
API smoke tests check read permissions, anonymous and customer rejections, and feature-specific mutation flows.
```

**Arabic (ar)**

```text
اختبارات دخان API تتحقق من صلاحيات القراءة ورفض المجهول والعميل وتدفقات التعديل الخاصة بالميزات.
```

#### `docs.pages.developer-guide.sections.4.blocks.1.items.3`

**English (en)**

```text
Mobile 390px checks verify no horizontal overflow on representative long forms, Arabic pages, and cards.
```

**Arabic (ar)**

```text
فحوص الجوال 390 بكسل تتحقق من عدم التجاوز الأفقي في النماذج الطويلة والصفحات العربية والبطاقات.
```

#### `docs.pages.developer-guide.sections.5.title`

**English (en)**

```text
Troubleshooting and where to look
```

**Arabic (ar)**

```text
استكشاف الأخطاء وأين تبحث
```

#### `docs.pages.developer-guide.sections.5.blocks.0.title`

**English (en)**

```text
Common problem to code map
```

**Arabic (ar)**

```text
خريطة المشكلة إلى الكود
```

#### `docs.pages.developer-guide.sections.5.blocks.0.headers.0`

**English (en)**

```text
Symptom or code
```

**Arabic (ar)**

```text
العرض أو الرمز
```

#### `docs.pages.developer-guide.sections.5.blocks.0.headers.1`

**English (en)**

```text
Where to look
```

**Arabic (ar)**

```text
أين تبحث
```

#### `docs.pages.developer-guide.sections.5.blocks.0.rows.0.0`

**English (en)**

```text
BULK_INVALID_HEADER, BULK_MISSING_FIELDS, BULK_TOO_MANY_LINES
```

**Arabic (ar)**

```text
BULK_INVALID_HEADER و BULK_MISSING_FIELDS و BULK_TOO_MANY_LINES
```

#### `docs.pages.developer-guide.sections.5.blocks.0.rows.0.1`

**English (en)**

```text
Bulk operations guide and server/services/bulk-operations.ts.
```

**Arabic (ar)**

```text
دليل العمليات الجماعية و server/services/bulk-operations.ts.
```

#### `docs.pages.developer-guide.sections.5.blocks.0.rows.1.0`

**English (en)**

```text
SEGMENTS_NO_RESERVE_CODES, SEGMENTS_REPLACEMENT_NOT_FOUND
```

**Arabic (ar)**

```text
SEGMENTS_NO_RESERVE_CODES و SEGMENTS_REPLACEMENT_NOT_FOUND
```

#### `docs.pages.developer-guide.sections.5.blocks.0.rows.1.1`

**English (en)**

```text
Verification and codes guide; server/services/segments.ts.
```

**Arabic (ar)**

```text
دليل التحقق والأكواد؛ server/services/segments.ts.
```

#### `docs.pages.developer-guide.sections.5.blocks.0.rows.2.0`

**English (en)**

```text
CLAIMS_INSUFFICIENT_POINTS, CLAIMS_NOT_REVOKED, CLAIMS_ALREADY_CLAIMED
```

**Arabic (ar)**

```text
CLAIMS_INSUFFICIENT_POINTS و CLAIMS_NOT_REVOKED و CLAIMS_ALREADY_CLAIMED
```

#### `docs.pages.developer-guide.sections.5.blocks.0.rows.2.1`

**English (en)**

```text
Claims and invalidations guide; server/services/claims.ts.
```

**Arabic (ar)**

```text
دليل المطالبات والإبطالات؛ server/services/claims.ts.
```

#### `docs.pages.developer-guide.sections.5.blocks.0.rows.3.0`

**English (en)**

```text
INVENTORY_EXPIRED, INVENTORY_NOT_AVAILABLE, SHOP_ITEMS_HAS_RECORDS
```

**Arabic (ar)**

```text
INVENTORY_EXPIRED و INVENTORY_NOT_AVAILABLE و SHOP_ITEMS_HAS_RECORDS
```

#### `docs.pages.developer-guide.sections.5.blocks.0.rows.3.1`

**English (en)**

```text
Loyalty shop and inventory guide; server/services/shop.ts and admin-shop-items.ts.
```

**Arabic (ar)**

```text
دليل متجر الولاء والمخزون؛ server/services/shop.ts و admin-shop-items.ts.
```

#### `docs.pages.developer-guide.sections.5.blocks.0.rows.4.0`

**English (en)**

```text
MEDIA_IN_USE, CATEGORIES_IN_USE, ROLES_IN_USE, USERS_HAS_RECORDS
```

**Arabic (ar)**

```text
MEDIA_IN_USE و CATEGORIES_IN_USE و ROLES_IN_USE و USERS_HAS_RECORDS
```

#### `docs.pages.developer-guide.sections.5.blocks.0.rows.4.1`

**English (en)**

```text
Catalogue and content or Users, roles and security guides.
```

**Arabic (ar)**

```text
دليل الكتالوج والمحتوى أو دليل المستخدمين والأدوار والأمان.
```

#### `docs.pages.developer-guide.sections.5.blocks.0.rows.5.0`

**English (en)**

```text
AUTH_FORBIDDEN, AUTH_OTP errors
```

**Arabic (ar)**

```text
AUTH_FORBIDDEN وأخطاء AUTH_OTP
```

#### `docs.pages.developer-guide.sections.5.blocks.0.rows.5.1`

**English (en)**

```text
Users, roles and security guide; server/services/auth.ts and middleware.
```

**Arabic (ar)**

```text
دليل المستخدمين والأدوار والأمان؛ server/services/auth.ts والوسائط.
```

#### `docs.pages.developer-guide.sections.5.blocks.1.title`

**English (en)**

```text
Authoritative documentation
```

**Arabic (ar)**

```text
التوثيق المرجعي
```

#### `docs.pages.developer-guide.sections.5.blocks.1.text`

**English (en)**

```text
Use this in-app documentation for understanding workflows and concepts. FEATURE_MAP.md is the authoritative business rule and UI standard source; README.md covers setup commands and environment; MEMORY.md records recent verification notes. The obsolete Architecture directory is removed and should not be used.
```

**Arabic (ar)**

```text
استخدم هذا التوثيق المدمج لفهم المسارات والمفاهيم. يبقى FEATURE_MAP.md مصدر قواعد العمل ومعايير الواجهة المعتمد؛ ويغطي README.md أوامر الإعداد والبيئة؛ ويسجل MEMORY.md ملاحظات التحقق الأخيرة. مجلد Architecture القديم محذوف ولا يجب استخدامه.
```

#### `docs.pages.site-control.title`

**English (en)**

```text
Site control, announcements & service notices
```

**Arabic (ar)**

```text
التحكم بالموقع والإعلانات وإشعارات الخدمة
```

#### `docs.pages.site-control.summary`

**English (en)**

```text
How public site states (live, coming soon, maintenance), the service notice ribbon, public route and API gating, announcements, and the Site control admin category work.
```

**Arabic (ar)**

```text
كيف تعمل حالة الموقع العام (متاح، قريباً، قيد الصيانة) وشريط إشعار الخدمة وتقييد المسارات وواجهات API العامة والإعلانات وفئة التحكم بالموقع في لوحة الإدارة.
```

#### `docs.pages.site-control.sections.0.title`

**English (en)**

```text
Business logic and use cases
```

**Arabic (ar)**

```text
منطق العمل وحالات الاستخدام
```

#### `docs.pages.site-control.sections.0.blocks.0.text`

**English (en)**

```text
Site control lets staff change what visitors see on the public website without deploying code. It stores a single site state, an independent service notice ribbon with localized messages, and keeps announcements in the same admin category.
```

**Arabic (ar)**

```text
يسمح التحكم بالموقع للموظفين بتغيير ما يراه الزوار على الموقع العام دون نشر كود جديد. يحفظ حالة واحدة للموقع وشريط إشعار خدمة مستقلاً برسائل متعددة اللغات، ويجمع الإعلانات في الفئة الإدارية نفسها.
```

#### `docs.pages.site-control.sections.0.blocks.1.title`

**English (en)**

```text
Typical use cases
```

**Arabic (ar)**

```text
حالات الاستخدام الشائعة
```

#### `docs.pages.site-control.sections.0.blocks.1.items.0`

**English (en)**

```text
Switch the public website to a coming soon page while keeping product verification online for QR codes.
```

**Arabic (ar)**

```text
تحويل الموقع العام إلى صفحة قريباً مع إبقاء التحقق من المنتج متاحاً لرموز QR.
```

#### `docs.pages.site-control.sections.0.blocks.1.items.1`

**English (en)**

```text
Put the entire public site, including product verification, under maintenance while staff continue administering the platform.
```

**Arabic (ar)**

```text
وضع الموقع العام بالكامل، بما في ذلك التحقق من المنتج، تحت الصيانة مع استمرار إدارة المنصة للموظفين.
```

#### `docs.pages.site-control.sections.0.blocks.1.items.2`

**English (en)**

```text
Show a short localized service notice ribbon at the top of every page.
```

**Arabic (ar)**

```text
عرض شريط إشعار خدمة قصير ومترجم أعلى جميع الصفحات.
```

#### `docs.pages.site-control.sections.0.blocks.1.items.3`

**English (en)**

```text
Send localized in-app announcements to customers, staff, or everyone from the same Site control category.
```

**Arabic (ar)**

```text
إرسال إعلانات داخلية مترجمة للعملاء أو الموظفين أو الجميع من فئة التحكم بالموقع نفسها.
```

#### `docs.pages.site-control.sections.1.title`

**English (en)**

```text
Site states, ribbon and gating rules
```

**Arabic (ar)**

```text
حالات الموقع والشريط وقواعد التقييد
```

#### `docs.pages.site-control.sections.1.blocks.0.title`

**English (en)**

```text
States and behavior
```

**Arabic (ar)**

```text
الحالات والسلوك
```

#### `docs.pages.site-control.sections.1.blocks.0.items.0`

**English (en)**

```text
live (default): all public pages and APIs work normally. Visiting /coming-soon or /maintenance directly redirects home.
```

**Arabic (ar)**

```text
live (الافتراضي): تعمل جميع الصفحات وواجهات API العامة بشكل طبيعي. وزيارة /coming-soon أو /maintenance مباشرةً تعيد التوجيه إلى الرئيسية.
```

#### `docs.pages.site-control.sections.1.blocks.0.items.1`

**English (en)**

```text
coming_soon: public pages redirect to the localized /coming-soon page. The verification route /verify/[segmentId] stays available, along with its verification and claim APIs, so printed QR codes can still be checked.
```

**Arabic (ar)**

```text
coming_soon: تعيد الصفحات العامة التوجيه إلى صفحة /coming-soon المترجمة. يبقى مسار التحقق /verify/[segmentId] متاحاً مع واجهات التحقق والمطالبة الخاصة به ليبقى فحص رموز QR ممكناً.
```

#### `docs.pages.site-control.sections.1.blocks.0.items.2`

**English (en)**

```text
maintenance: every public route, including /verify/[segmentId], redirects to the localized /maintenance page with HTTP 503. All non-exempt public APIs also return 503.
```

**Arabic (ar)**

```text
maintenance: تعيد جميع المسارات العامة، بما في ذلك /verify/[segmentId]، التوجيه إلى صفحة /maintenance المترجمة بحالة HTTP 503. وتعيد جميع واجهات API العامة غير المستثناة 503 أيضاً.
```

#### `docs.pages.site-control.sections.1.blocks.0.items.3`

**English (en)**

```text
Signed-in staff keep access to public pages and public APIs, plus administration (/admin routes), sign-in (/login), the site status API (/api/site/status), auth and session APIs, Nuxt internal icon APIs, admin APIs, notification APIs, and profile APIs in every state. Signed-in customers remain subject to the selected state like anonymous visitors.
```

**Arabic (ar)**

```text
يحتفظ الموظفون المسجلون بالوصول إلى الصفحات العامة وواجهات API العامة، إضافةً إلى لوحة الإدارة (مسارات /admin) وتسجيل الدخول (/login) وواجهة حالة الموقع (/api/site/status) وواجهات المصادقة والجلسات والأيقونات الداخلية لـ Nuxt والإدارة والإشعارات والملف الشخصي في جميع الحالات. يبقى العملاء المسجلون خاضعين للحالة المختارة مثل الزوار غير المسجلين.
```

#### `docs.pages.site-control.sections.1.blocks.0.items.4`

**English (en)**

```text
The coming soon page notes that product verification remains available; both status pages offer a staff sign-in link.
```

**Arabic (ar)**

```text
تشير صفحة قريباً إلى أن التحقق من المنتج ما زال متاحاً؛ وتعرض صفحتا الحالة رابط دخول الموظفين.
```

#### `docs.pages.site-control.sections.1.blocks.0.items.5`

**English (en)**

```text
If the public status request fails, page routing fails open rather than taking the site offline.
```

**Arabic (ar)**

```text
إذا فشل طلب حالة الموقع العامة، يُسمح بالمرور بدلاً من إيقاف الموقع بالخطأ.
```

#### `docs.pages.site-control.sections.1.blocks.1.title`

**English (en)**

```text
Service notice ribbon
```

**Arabic (ar)**

```text
شريط إشعار الخدمة
```

#### `docs.pages.site-control.sections.1.blocks.1.items.0`

**English (en)**

```text
The ribbon is an independent toggle and works in every state, including coming soon and maintenance.
```

**Arabic (ar)**

```text
الشريط مفتاح مستقل ويعمل في جميع الحالات، بما فيها قريباً والصيانة.
```

#### `docs.pages.site-control.sections.1.blocks.1.items.1`

**English (en)**

```text
When enabled and a message exists, the ribbon renders at the very top of the body across layouts and pages.
```

**Arabic (ar)**

```text
عند تفعيله ووجود رسالة، يظهر الشريط في أعلى الصفحة عبر التخطيطات والصفحات.
```

#### `docs.pages.site-control.sections.1.blocks.1.items.2`

**English (en)**

```text
Messages are stored per locale in site_setting_translations. The active locale message is shown, falling back to English.
```

**Arabic (ar)**

```text
تُحفظ الرسائل لكل لغة في site_setting_translations. تُعرض رسالة لغة الزائر مع الرجوع إلى الإنجليزية.
```

#### `docs.pages.site-control.sections.1.blocks.1.items.3`

**English (en)**

```text
Enabling the ribbon or saving any message requires an English message; Arabic is optional. Each message is trimmed and limited to 500 characters.
```

**Arabic (ar)**

```text
يتطلب تفعيل الشريط أو حفظ أي رسالة وجود رسالة إنجليزية؛ العربية اختيارية. تُقص الرسائل إلى حد أقصى 500 حرف.
```

#### `docs.pages.site-control.sections.1.blocks.1.items.4`

**English (en)**

```text
There is no auto-dismiss; the admin turns the ribbon off when the notice is no longer needed.
```

**Arabic (ar)**

```text
لا يوجد إخفاء تلقائي؛ يوقف المسؤول الشريط عند انتهاء الحاجة إلى الإشعار.
```

#### `docs.pages.site-control.sections.1.blocks.2.title`

**English (en)**

```text
Route and API exemptions
```

**Arabic (ar)**

```text
استثناءات المسارات وواجهات API
```

#### `docs.pages.site-control.sections.1.blocks.2.headers.0`

**English (en)**

```text
Surface
```

**Arabic (ar)**

```text
السطح
```

#### `docs.pages.site-control.sections.1.blocks.2.headers.1`

**English (en)**

```text
Live
```

**Arabic (ar)**

```text
متاح
```

#### `docs.pages.site-control.sections.1.blocks.2.headers.2`

**English (en)**

```text
Coming soon
```

**Arabic (ar)**

```text
قريباً
```

#### `docs.pages.site-control.sections.1.blocks.2.headers.3`

**English (en)**

```text
Maintenance
```

**Arabic (ar)**

```text
قيد الصيانة
```

#### `docs.pages.site-control.sections.1.blocks.2.rows.0.0`

**English (en)**

```text
Public content pages
```

**Arabic (ar)**

```text
صفحات المحتوى العامة
```

#### `docs.pages.site-control.sections.1.blocks.2.rows.0.1`

**English (en)**

```text
Allowed
```

**Arabic (ar)**

```text
مسموح
```

#### `docs.pages.site-control.sections.1.blocks.2.rows.0.2`

**English (en)**

```text
Redirect to /coming-soon
```

**Arabic (ar)**

```text
توجيه إلى /coming-soon
```

#### `docs.pages.site-control.sections.1.blocks.2.rows.0.3`

**English (en)**

```text
Redirect to /maintenance (503)
```

**Arabic (ar)**

```text
توجيه إلى /maintenance (503)
```

#### `docs.pages.site-control.sections.1.blocks.2.rows.1.0`

**English (en)**

```text
Verification page /verify/[segmentId]
```

**Arabic (ar)**

```text
صفحة التحقق /verify/[segmentId]
```

#### `docs.pages.site-control.sections.1.blocks.2.rows.1.1`

**English (en)**

```text
Allowed
```

**Arabic (ar)**

```text
مسموح
```

#### `docs.pages.site-control.sections.1.blocks.2.rows.1.2`

**English (en)**

```text
Allowed
```

**Arabic (ar)**

```text
مسموح
```

#### `docs.pages.site-control.sections.1.blocks.2.rows.1.3`

**English (en)**

```text
Redirect to /maintenance (503)
```

**Arabic (ar)**

```text
توجيه إلى /maintenance (503)
```

#### `docs.pages.site-control.sections.1.blocks.2.rows.2.0`

**English (en)**

```text
Verification and claim APIs
```

**Arabic (ar)**

```text
واجهات التحقق والمطالبات
```

#### `docs.pages.site-control.sections.1.blocks.2.rows.2.1`

**English (en)**

```text
Allowed
```

**Arabic (ar)**

```text
مسموح
```

#### `docs.pages.site-control.sections.1.blocks.2.rows.2.2`

**English (en)**

```text
Allowed
```

**Arabic (ar)**

```text
مسموح
```

#### `docs.pages.site-control.sections.1.blocks.2.rows.2.3`

**English (en)**

```text
503 SITE_MAINTENANCE
```

**Arabic (ar)**

```text
503 SITE_MAINTENANCE
```

#### `docs.pages.site-control.sections.1.blocks.2.rows.3.0`

**English (en)**

```text
Other public APIs (catalogue, shop, account)
```

**Arabic (ar)**

```text
واجهات API العامة الأخرى (الكتالوج والمتجر والحساب)
```

#### `docs.pages.site-control.sections.1.blocks.2.rows.3.1`

**English (en)**

```text
Allowed
```

**Arabic (ar)**

```text
مسموح
```

#### `docs.pages.site-control.sections.1.blocks.2.rows.3.2`

**English (en)**

```text
503 SITE_COMING_SOON
```

**Arabic (ar)**

```text
503 SITE_COMING_SOON
```

#### `docs.pages.site-control.sections.1.blocks.2.rows.3.3`

**English (en)**

```text
503 SITE_MAINTENANCE
```

**Arabic (ar)**

```text
503 SITE_MAINTENANCE
```

#### `docs.pages.site-control.sections.1.blocks.2.rows.4.0`

**English (en)**

```text
/login, /admin and admin/auth APIs
```

**Arabic (ar)**

```text
/login و/admin وواجهات الإدارة والمصادقة
```

#### `docs.pages.site-control.sections.1.blocks.2.rows.4.1`

**English (en)**

```text
Allowed
```

**Arabic (ar)**

```text
مسموح
```

#### `docs.pages.site-control.sections.1.blocks.2.rows.4.2`

**English (en)**

```text
Allowed
```

**Arabic (ar)**

```text
مسموح
```

#### `docs.pages.site-control.sections.1.blocks.2.rows.4.3`

**English (en)**

```text
Allowed
```

**Arabic (ar)**

```text
مسموح
```

#### `docs.pages.site-control.sections.1.blocks.2.rows.5.0`

**English (en)**

```text
Signed-in staff session (public pages and APIs)
```

**Arabic (ar)**

```text
جلسة موظف مسجل (الصفحات العامة وواجهات API)
```

#### `docs.pages.site-control.sections.1.blocks.2.rows.5.1`

**English (en)**

```text
Allowed
```

**Arabic (ar)**

```text
مسموح
```

#### `docs.pages.site-control.sections.1.blocks.2.rows.5.2`

**English (en)**

```text
Allowed
```

**Arabic (ar)**

```text
مسموح
```

#### `docs.pages.site-control.sections.1.blocks.2.rows.5.3`

**English (en)**

```text
Allowed
```

**Arabic (ar)**

```text
مسموح
```

#### `docs.pages.site-control.sections.1.blocks.2.rows.6.0`

**English (en)**

```text
Signed-in customer session
```

**Arabic (ar)**

```text
جلسة عميل مسجل
```

#### `docs.pages.site-control.sections.1.blocks.2.rows.6.1`

**English (en)**

```text
Allowed
```

**Arabic (ar)**

```text
مسموح
```

#### `docs.pages.site-control.sections.1.blocks.2.rows.6.2`

**English (en)**

```text
Redirect to /coming-soon
```

**Arabic (ar)**

```text
توجيه إلى /coming-soon
```

#### `docs.pages.site-control.sections.1.blocks.2.rows.6.3`

**English (en)**

```text
Redirect to /maintenance (503)
```

**Arabic (ar)**

```text
توجيه إلى /maintenance (503)
```

#### `docs.pages.site-control.sections.2.title`

**English (en)**

```text
Administrator workflow
```

**Arabic (ar)**

```text
سير عمل المسؤول
```

#### `docs.pages.site-control.sections.2.blocks.0.items.0`

**English (en)**

```text
Open Dashboard → Site control → Site control (/admin/site-control).
```

**Arabic (ar)**

```text
افتح لوحة التحكم ← التحكم بالموقع ← التحكم بالموقع (/admin/site-control).
```

#### `docs.pages.site-control.sections.2.blocks.0.items.1`

**English (en)**

```text
Choose the public state: Live, Coming soon, or Under maintenance. Read each state description before saving.
```

**Arabic (ar)**

```text
اختر حالة الموقع العام: متاح أو قريباً أو قيد الصيانة. اقرأ وصف كل حالة قبل الحفظ.
```

#### `docs.pages.site-control.sections.2.blocks.0.items.2`

**English (en)**

```text
Toggle Show service notice ribbon, enter the English message and optional Arabic message, then save.
```

**Arabic (ar)**

```text
فعّل خيار عرض شريط إشعار الخدمة وأدخل الرسالة الإنجليزية والرسالة العربية الاختيارية ثم احفظ.
```

#### `docs.pages.site-control.sections.2.blocks.0.items.3`

**English (en)**

```text
Confirm the state badge and ribbon badge update and the success toast appears.
```

**Arabic (ar)**

```text
تأكد من تحديث شارة الحالة وشارة الشريط وظهور إشعار النجاح.
```

#### `docs.pages.site-control.sections.2.blocks.0.items.4`

**English (en)**

```text
Use Announcements in the same Site control sidebar category to compose and send in-app announcements.
```

**Arabic (ar)**

```text
استخدم الإعلانات في فئة التحكم بالموقع نفسها لكتابة الإعلانات الداخلية وإرسالها.
```

#### `docs.pages.site-control.sections.2.blocks.0.items.5`

**English (en)**

```text
Verify the public behavior in a signed-out window or another browser; staff administration stays accessible.
```

**Arabic (ar)**

```text
تحقق من السلوك العام في نافذة غير مسجلة أو متصفح آخر؛ تبقى لوحة إدارة الموظفين متاحة.
```

#### `docs.pages.site-control.sections.2.blocks.1.title`

**English (en)**

```text
Before enabling maintenance
```

**Arabic (ar)**

```text
قبل تفعيل الصيانة
```

#### `docs.pages.site-control.sections.2.blocks.1.text`

**English (en)**

```text
Maintenance blocks all public pages including verification, and the maintenance page returns HTTP 503. Keep staff access to /login and /admin working, and turn the state back to Live once work is complete.
```

**Arabic (ar)**

```text
الصيانة تحجب جميع الصفحات العامة بما فيها التحقق، وتعرض صفحة الصيانة بحالة HTTP 503. حافظ على وصول الموظفين إلى /login و/admin، وأعد الحالة إلى متاح بعد انتهاء العمل.
```

#### `docs.pages.site-control.sections.3.title`

**English (en)**

```text
Permissions, validation and errors
```

**Arabic (ar)**

```text
الصلاحيات والتحقق والأخطاء
```

#### `docs.pages.site-control.sections.3.blocks.0.title`

**English (en)**

```text
Permissions
```

**Arabic (ar)**

```text
الصلاحيات
```

#### `docs.pages.site-control.sections.3.blocks.0.items.0`

**English (en)**

```text
Public gating applies to anonymous visitors and signed-in customers; active staff sessions bypass page redirects and public API 503 gates. Viewing the site control page and GET /api/admin/site-control requires site_control_read.
```

**Arabic (ar)**

```text
ينطبق تقييد الموقع العام على الزوار غير المسجلين والعملاء المسجلين؛ وتتجاوز جلسات الموظفين النشطة إعادة توجيه الصفحات وحجب واجهات API العامة 503. عرض صفحة التحكم بالموقع وGET /api/admin/site-control يتطلب site_control_read.
```

#### `docs.pages.site-control.sections.3.blocks.0.items.1`

**English (en)**

```text
Saving state and ribbon settings with PUT /api/admin/site-control requires site_control_update.
```

**Arabic (ar)**

```text
حفظ الحالة وإعدادات الشريط عبر PUT /api/admin/site-control يتطلب site_control_update.
```

#### `docs.pages.site-control.sections.3.blocks.0.items.2`

**English (en)**

```text
Announcements remain guarded by announcements_read to list and announcements_create to send.
```

**Arabic (ar)**

```text
تبقى الإعلانات محمية بـ announcements_read للعرض وannouncements_create للإرسال.
```

#### `docs.pages.site-control.sections.3.blocks.0.items.3`

**English (en)**

```text
Root bypasses ordinary permission checks. Migration 0016 adds role columns site_control_read and site_control_update with false defaults and backfills them from announcements_read and announcements_create.
```

**Arabic (ar)**

```text
يتجاوز root فحوصات الصلاحيات العادية. يضيف الترحيل 0016 عمودي site_control_read وsite_control_update بقيمة افتراضية false ويعبئهما من announcements_read وannouncements_create.
```

#### `docs.pages.site-control.sections.3.blocks.1.title`

**English (en)**

```text
Errors and validation
```

**Arabic (ar)**

```text
الأخطاء والتحقق
```

#### `docs.pages.site-control.sections.3.blocks.1.headers.0`

**English (en)**

```text
Situation
```

**Arabic (ar)**

```text
الحالة
```

#### `docs.pages.site-control.sections.3.blocks.1.headers.1`

**English (en)**

```text
Result
```

**Arabic (ar)**

```text
النتيجة
```

#### `docs.pages.site-control.sections.3.blocks.1.rows.0.0`

**English (en)**

```text
Unauthenticated admin API request
```

**Arabic (ar)**

```text
طلب API إداري دون تسجيل دخول
```

#### `docs.pages.site-control.sections.3.blocks.1.rows.0.1`

**English (en)**

```text
401 AUTH_REQUIRED
```

**Arabic (ar)**

```text
401 AUTH_REQUIRED
```

#### `docs.pages.site-control.sections.3.blocks.1.rows.1.0`

**English (en)**

```text
Missing site or announcement permission
```

**Arabic (ar)**

```text
غياب صلاحية الموقع أو الإعلانات
```

#### `docs.pages.site-control.sections.3.blocks.1.rows.1.1`

**English (en)**

```text
403 AUTH_FORBIDDEN
```

**Arabic (ar)**

```text
403 AUTH_FORBIDDEN
```

#### `docs.pages.site-control.sections.3.blocks.1.rows.2.0`

**English (en)**

```text
Public API while coming soon
```

**Arabic (ar)**

```text
واجهة API عامة أثناء قريباً
```

#### `docs.pages.site-control.sections.3.blocks.1.rows.2.1`

**English (en)**

```text
503 SITE_COMING_SOON
```

**Arabic (ar)**

```text
503 SITE_COMING_SOON
```

#### `docs.pages.site-control.sections.3.blocks.1.rows.3.0`

**English (en)**

```text
Public API while under maintenance
```

**Arabic (ar)**

```text
واجهة API عامة أثناء الصيانة
```

#### `docs.pages.site-control.sections.3.blocks.1.rows.3.1`

**English (en)**

```text
503 SITE_MAINTENANCE
```

**Arabic (ar)**

```text
503 SITE_MAINTENANCE
```

#### `docs.pages.site-control.sections.3.blocks.1.rows.4.0`

**English (en)**

```text
Invalid state value or invalid body
```

**Arabic (ar)**

```text
قيمة حالة غير صالحة أو بيانات غير صالحة
```

#### `docs.pages.site-control.sections.3.blocks.1.rows.4.1`

**English (en)**

```text
400 validation error
```

**Arabic (ar)**

```text
خطأ تحقق 400
```

#### `docs.pages.site-control.sections.3.blocks.1.rows.5.0`

**English (en)**

```text
Ribbon enabled or any message saved without English
```

**Arabic (ar)**

```text
تفعيل الشريط أو حفظ رسالة دون الإنجليزية
```

#### `docs.pages.site-control.sections.3.blocks.1.rows.5.1`

**English (en)**

```text
400 validation error (English ribbon message required)
```

**Arabic (ar)**

```text
خطأ تحقق 400 (رسالة شريط إنجليزية مطلوبة)
```

#### `docs.pages.site-control.sections.3.blocks.1.rows.6.0`

**English (en)**

```text
Empty or overly long ribbon message
```

**Arabic (ar)**

```text
رسالة شريط فارغة أو طويلة جداً
```

#### `docs.pages.site-control.sections.3.blocks.1.rows.6.1`

**English (en)**

```text
400 validation error (max 500 characters)
```

**Arabic (ar)**

```text
خطأ تحقق 400 (بحد أقصى 500 حرف)
```

#### `docs.pages.site-control.sections.4.title`

**English (en)**

```text
Developer reference
```

**Arabic (ar)**

```text
مرجع المطورين
```

#### `docs.pages.site-control.sections.4.blocks.0.title`

**English (en)**

```text
Data model and services
```

**Arabic (ar)**

```text
نموذج البيانات والخدمات
```

#### `docs.pages.site-control.sections.4.blocks.0.items.0`

**English (en)**

```text
Schema: server/db/schema/site-settings.ts defines site_state enum, singleton site_settings (id = 1, state, ribbon_enabled, updated_by, updated_at with singleton check), and site_setting_translations (unique setting + locale, ribbon_message).
```

**Arabic (ar)**

```text
المخطط: server/db/schema/site-settings.ts يعرّف تعداد site_state وجدول site_settings المفرد (id = 1 وstate وribbon_enabled وupdated_by وupdated_at مع قيد التفرد) وجدول site_setting_translations (تفرد الإعداد واللغة وribbon_message).
```

#### `docs.pages.site-control.sections.4.blocks.0.items.1`

**English (en)**

```text
Role permissions: site_control_read and site_control_update in shared/permissions.ts and server/db/schema/roles.ts; migration server/db/migrations/0016_site_control.sql seeds the singleton row and backfills existing roles.
```

**Arabic (ar)**

```text
صلاحيات الأدوار: site_control_read وsite_control_update في shared/permissions.ts وserver/db/schema/roles.ts؛ والترحيل server/db/migrations/0016_site_control.sql يزرع الصف المفرد ويعبئ الأدوار الحالية.
```

#### `docs.pages.site-control.sections.4.blocks.0.items.2`

**English (en)**

```text
Service: server/services/site-settings.ts exposes getSiteState, getPublicSiteStatus, getAdminSiteControl, and transactional updateSiteControl with per-locale replacement.
```

**Arabic (ar)**

```text
الخدمة: server/services/site-settings.ts يوفر getSiteState وgetPublicSiteStatus وgetAdminSiteControl وupdateSiteControl المعاملاتي مع استبدال الترجمات حسب اللغة.
```

#### `docs.pages.site-control.sections.4.blocks.0.items.3`

**English (en)**

```text
Shared contracts: shared/types/site-control.ts and shared/validation/site-control.ts (siteStateSchema, updateSiteControlSchema, MAX_SITE_RIBBON_MESSAGE_LENGTH = 500).
```

**Arabic (ar)**

```text
العقود المشتركة: shared/types/site-control.ts وshared/validation/site-control.ts (siteStateSchema وupdateSiteControlSchema وMAX_SITE_RIBBON_MESSAGE_LENGTH = 500).
```

#### `docs.pages.site-control.sections.4.blocks.1.title`

**English (en)**

```text
APIs, routing and UI files
```

**Arabic (ar)**

```text
واجهات API والتوجيه والواجهة
```

#### `docs.pages.site-control.sections.4.blocks.1.items.0`

**English (en)**

```text
Public API: GET /api/site/status?locale= returns the site state and ribbon fields (enabled and message) without auth.
```

**Arabic (ar)**

```text
واجهة API العامة: GET /api/site/status?locale= يعيد حالة الموقع وحقلي الشريط enabled وmessage دون مصادقة.
```

#### `docs.pages.site-control.sections.4.blocks.1.items.1`

**English (en)**

```text
Admin APIs: GET and PUT /api/admin/site-control guarded by site_control_read and site_control_update.
```

**Arabic (ar)**

```text
واجهات API الإدارية: GET وPUT /api/admin/site-control محمية بـ site_control_read وsite_control_update.
```

#### `docs.pages.site-control.sections.4.blocks.1.items.2`

**English (en)**

```text
Page gating: app/middleware/site-control.global.ts fetches status through app/composables/useSiteStatus.ts and redirects public routes; app/layouts/status.vue and pages app/pages/coming-soon.vue and app/pages/maintenance.vue render status screens (maintenance sets HTTP 503).
```

**Arabic (ar)**

```text
توجيه الصفحات: app/middleware/site-control.global.ts يجلب الحالة عبر app/composables/useSiteStatus.ts ويعيد توجيه المسارات العامة؛ وapp/layouts/status.vue والصفحتان app/pages/coming-soon.vue وapp/pages/maintenance.vue تعرضان شاشات الحالة (الصيانة تعيد HTTP 503).
```

#### `docs.pages.site-control.sections.4.blocks.1.items.3`

**English (en)**

```text
API gating: server/middleware/site-gate.ts returns 503 for gated /api routes with the exemption lists described above.
```

**Arabic (ar)**

```text
تقييد API: server/middleware/site-gate.ts يعيد 503 لمسارات /api المقيّدة وفق قوائم الاستثناء أعلاه.
```

#### `docs.pages.site-control.sections.4.blocks.1.items.4`

**English (en)**

```text
UI: app/components/SiteRibbon.vue (rendered at the top of app/app.vue), app/components/AdminSiteControlForm.vue, app/pages/admin/site-control.vue, navigation group in app/composables/useAppNavigation.ts, and dashboard quick access in app/pages/admin/index.vue.
```

**Arabic (ar)**

```text
الواجهة: app/components/SiteRibbon.vue (يُعرض أعلى app/app.vue) وapp/components/AdminSiteControlForm.vue وapp/pages/admin/site-control.vue ومجموعة التنقل في app/composables/useAppNavigation.ts والوصول السريع في app/pages/admin/index.vue.
```

#### `docs.pages.site-control.sections.4.blocks.1.items.5`

**English (en)**

```text
Announcements remain in app/pages/admin/announcements and server/services/admin-announcements.ts; the Site control sidebar group contains both Site control and Announcements.
```

**Arabic (ar)**

```text
تبقى الإعلانات في app/pages/admin/announcements وserver/services/admin-announcements.ts؛ وتضم مجموعة التحكم بالموقع كلاً من التحكم بالموقع والإعلانات.
```
