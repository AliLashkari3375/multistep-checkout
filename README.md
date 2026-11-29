# Multistep Checkout for WooCommerce

**English** | [فارسی](#فارسی)

Turns the classic WooCommerce checkout into a clean **3-step flow**: **Delivery details → Shipping method → Payment**, with per-step validation, shipping options shown as selectable cards, and a delivery recap before paying. It works on top of the standard checkout form, so WooCommerce keeps handling totals, shipping calculation, payment gateways and final validation.

> The screenshots below were taken from a mock checkout page that reproduces WooCommerce's classic checkout markup.

## ⚠️ License

Published **for source viewing (portfolio) only** and **All Rights Reserved**. Copying, modifying, distributing or using this plugin on any site without the author's written permission is **not allowed**. See [`LICENSE`](./LICENSE).

## Screenshots

| 1. Delivery details | Validation |
|---|---|
| ![Step 1](screenshots/01-info.png) | ![Validation](screenshots/02-validation.png) |

| 2. Shipping method | 3. Payment |
|---|---|
| ![Step 2](screenshots/03-shipping.png) | ![Step 3](screenshots/04-payment.png) |

<img src="screenshots/05-mobile.png" alt="Mobile" width="220">

## Features

- 3 steps with a clickable progress bar; you can always go back, but cannot skip ahead over an invalid step
- Per-step validation of required fields and email (plus WooCommerce's own field validators), with inline messages
- Shipping methods as cards; the real WooCommerce radios stay in the form and keep driving totals (no duplicated inputs)
- Supports several shipping packages and shows a clear message when no shipping option is available
- Delivery recap (name, address, phone, chosen shipping method) before the payment step, with an "Edit" link
- Shipping step is skipped automatically for virtual/downloadable carts
- Enter key never places the order early; the order can only be submitted from the last step
- If the server rejects a field from step 1, the wizard jumps back to it
- RTL-ready, Persian digits and Persian texts on `fa` sites, English elsewhere (texts are filterable with `msc_strings`)
- Accent color and recap can be changed under **WooCommerce → Multistep Checkout**
- HPOS compatible; no database tables; removes its own option on uninstall

## Requirements

WordPress 5.8+, PHP 7.4+, WooCommerce with the **classic** checkout (`[woocommerce_checkout]` or the Elementor Pro Checkout widget). The block-based checkout is not supported and is left untouched.

## Installation (authorized users only)

1. Download `multistep-checkout.zip` from the repository (or Releases).
2. Plugins → Add New → Upload Plugin, then activate.
3. Open the checkout page and test with a real product, once with shipping and once with a virtual product.

## Developer filters

```php
add_filter( 'msc_enabled', '__return_false' );   // disable on some condition (e.g. specific pages)
add_filter( 'msc_strings', function ( $s ) { $s['pay'] = 'Pay'; return $s; } );
```

## Contact for licensing

- Ali Lashkari
- Email: alilashkari020@gmail.com
- Website: https://alilashkari.ir/

---

<div dir="rtl">

<a name="فارسی"></a>

# Multistep Checkout for WooCommerce (چک‌اوت چندمرحله‌ای ووکامرس)

[English](#multistep-checkout-for-woocommerce) | **فارسی**

چک‌اوت کلاسیک ووکامرس را به یک **جریان سه‌مرحله‌ای** تمیز تبدیل می‌کند: **اطلاعات تحویل ← روش ارسال ← پرداخت**، با اعتبارسنجی هر مرحله، نمایش روش‌های ارسال به‌شکل کارت‌های قابل انتخاب و خلاصه‌ی تحویل قبل از پرداخت. روی همان فرم استاندارد چک‌اوت کار می‌کند، پس محاسبه‌ی جمع‌ها، هزینه‌ی ارسال، درگاه‌های پرداخت و اعتبارسنجی نهایی همچنان با خود ووکامرس است.

> اسکرین‌شات‌های زیر از یک صفحه‌ی چک‌اوت نمونه گرفته شده که مارک‌آپ چک‌اوت کلاسیک ووکامرس را بازسازی می‌کند.

## ⚠️ لایسنس

فقط برای **نمایش کد (پورتفولیو)** منتشر شده و **All Rights Reserved** است. کپی، ویرایش، توزیع یا استفاده از این افزونه روی هر سایتی بدون اجازه‌ی کتبی نویسنده **مجاز نیست**. فایل [`LICENSE`](./LICENSE) را ببین.

## اسکرین‌شات‌ها

| ۱. اطلاعات تحویل | اعتبارسنجی |
|---|---|
| ![مرحله ۱](screenshots/01-info.png) | ![اعتبارسنجی](screenshots/02-validation.png) |

| ۲. روش ارسال | ۳. پرداخت |
|---|---|
| ![مرحله ۲](screenshots/03-shipping.png) | ![مرحله ۳](screenshots/04-payment.png) |

<img src="screenshots/05-mobile.png" alt="موبایل" width="220">

## ویژگی‌ها

- سه مرحله با نوار پیشرفت قابل کلیک؛ همیشه می‌شود برگشت، ولی نمی‌شود از روی مرحله‌ی نامعتبر رد شد
- اعتبارسنجی هر مرحله برای فیلدهای الزامی و ایمیل (به‌علاوه‌ی اعتبارسنج‌های خود ووکامرس) با پیام زیر هر فیلد
- روش‌های ارسال به‌شکل کارت؛ رادیوهای اصلی ووکامرس داخل فرم می‌مانند و جمع‌ها را به‌روز می‌کنند (بدون فیلد تکراری)
- پشتیبانی از چند بسته‌ی ارسال و پیام روشن وقتی هیچ روش ارسالی در دسترس نیست
- خلاصه‌ی تحویل (نام، آدرس، تلفن، روش ارسال) قبل از پرداخت، با لینک «ویرایش»
- برای سبد محصولات مجازی/دانلودی مرحله‌ی ارسال خودکار حذف می‌شود
- کلید Enter هرگز سفارش را زودتر ثبت نمی‌کند؛ ثبت سفارش فقط از مرحله‌ی آخر ممکن است
- اگر سرور فیلدی از مرحله‌ی ۱ را رد کند، ویزارد خودکار به همان مرحله برمی‌گردد
- سازگار با RTL؛ در سایت‌های `fa` ارقام و متن‌ها فارسی و در بقیه انگلیسی است (متن‌ها با فیلتر `msc_strings` قابل تغییرند)
- رنگ اصلی و خلاصه‌ی تحویل از **ووکامرس ← Multistep Checkout** قابل تنظیم است
- سازگار با HPOS؛ جدول دیتابیس نمی‌سازد و هنگام حذف، گزینه‌ی خودش را پاک می‌کند

## نیازمندی‌ها

وردپرس ۵٫۸+، پی‌اچ‌پی ۷٫۴+ و ووکامرس با چک‌اوت **کلاسیک** (شورت‌کد `[woocommerce_checkout]` یا ویجت Checkout المنتور پرو). چک‌اوت بلوکی پشتیبانی نمی‌شود و دست‌نخورده می‌ماند.

## نصب (فقط برای کاربران مجاز)

۱. فایل `multistep-checkout.zip` را از ریپو (یا Releases) دانلود کن.
۲. افزونه‌ها ← افزودن ← بارگذاری افزونه، سپس فعال‌سازی.
۳. صفحه‌ی چک‌اوت را با یک محصول واقعی تست کن؛ یک‌بار با ارسال و یک‌بار با محصول مجازی.

## فیلترهای توسعه‌دهنده

```php
add_filter( 'msc_enabled', '__return_false' );   // غیرفعال‌کردن با شرط دلخواه (مثلاً برخی صفحه‌ها)
add_filter( 'msc_strings', function ( $s ) { $s['pay'] = 'پرداخت نهایی'; return $s; } );
```

## تماس برای مجوز استفاده

- علی لشکری
- ایمیل: alilashkari020@gmail.com
- وبسایت: https://alilashkari.ir/

</div>
