<?php
/**
 * Plugin Name: Multistep Checkout for WooCommerce
 * Plugin URI: https://github.com/AliLashkari3375/multistep-checkout
 * Description: چک‌اوت سه‌مرحله‌ای ووکامرس (اطلاعات تحویل ← روش ارسال ← پرداخت) با اعتبارسنجی هر مرحله. Turns the classic WooCommerce checkout into 3 steps: delivery details → shipping method → payment.
 * Version: 1.0.0
 * Author: Ali Lashkari
 * Author URI: https://alilashkari.ir/
 * Text Domain: multistep-checkout
 * Requires at least: 5.8
 * Requires PHP: 7.4
 * Requires Plugins: woocommerce
 * License: All Rights Reserved
 *
 * Copyright (c) 2026 Ali Lashkari. All Rights Reserved. See LICENSE.
 * کپی، ویرایش، توزیع یا فروش بدون اجازه‌ی کتبی نویسنده مجاز نیست.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

define( 'MSC_VER', '1.0.0' );
define( 'MSC_URL', plugin_dir_url( __FILE__ ) );
define( 'MSC_DEV_NAME', 'Ali Lashkari' );
define( 'MSC_DEV_EMAIL', 'alilashkari020@gmail.com' );
define( 'MSC_DEV_WEBSITE', 'alilashkari.ir' );

/* ----------------------------------------------------------------------
 * Compatibility: this plugin only changes the front-end of the checkout page,
 * it never touches orders, so it is compatible with HPOS.
 * ------------------------------------------------------------------- */
add_action( 'before_woocommerce_init', function () {
	if ( class_exists( '\Automattic\WooCommerce\Utilities\FeaturesUtil' ) ) {
		\Automattic\WooCommerce\Utilities\FeaturesUtil::declare_compatibility( 'custom_order_tables', __FILE__, true );
	}
} );

/* ----------------------------------------------------------------------
 * Settings
 * ------------------------------------------------------------------- */
function msc_defaults() {
	return array(
		'enabled' => 1,
		'color'   => '#2563eb',
		'recap'   => 1,
	);
}

function msc_opt( $key ) {
	$o = wp_parse_args( get_option( 'msc_options', array() ), msc_defaults() );
	return isset( $o[ $key ] ) ? $o[ $key ] : null;
}

add_action( 'admin_menu', function () {
	add_submenu_page( 'woocommerce', 'Multistep Checkout', 'Multistep Checkout', 'manage_woocommerce', 'multistep-checkout', 'msc_settings_page' );
} );

add_action( 'admin_init', function () {
	register_setting( 'msc', 'msc_options', array(
		'sanitize_callback' => function ( $in ) {
			$in    = is_array( $in ) ? $in : array();
			$color = isset( $in['color'] ) ? sanitize_hex_color( $in['color'] ) : '';
			return array(
				'enabled' => empty( $in['enabled'] ) ? 0 : 1,
				'color'   => $color ? $color : msc_defaults()['color'],
				'recap'   => empty( $in['recap'] ) ? 0 : 1,
			);
		},
	) );
} );

function msc_dev_footer() {
	echo '<p class="description" style="margin-top:24px">توسعه: <strong>' . esc_html( MSC_DEV_NAME ) . '</strong> — ' .
		'<a href="' . esc_url( 'https://' . MSC_DEV_WEBSITE ) . '" target="_blank" rel="noopener">' . esc_html( MSC_DEV_WEBSITE ) . '</a> — ' .
		'<a href="mailto:' . esc_attr( MSC_DEV_EMAIL ) . '">' . esc_html( MSC_DEV_EMAIL ) . '</a></p>';
}

function msc_settings_page() {
	if ( ! current_user_can( 'manage_woocommerce' ) ) {
		return;
	}
	$o = wp_parse_args( get_option( 'msc_options', array() ), msc_defaults() );
	?>
	<div class="wrap">
		<h1>Multistep Checkout</h1>
		<form method="post" action="options.php">
			<?php settings_fields( 'msc' ); ?>
			<table class="form-table" role="presentation">
				<tr>
					<th scope="row">فعال‌سازی</th>
					<td><label><input type="checkbox" name="msc_options[enabled]" value="1" <?php checked( $o['enabled'], 1 ); ?>> چک‌اوت سه‌مرحله‌ای فعال باشد</label></td>
				</tr>
				<tr>
					<th scope="row">رنگ اصلی</th>
					<td><input type="text" name="msc_options[color]" value="<?php echo esc_attr( $o['color'] ); ?>" class="regular-text" style="direction:ltr" placeholder="#2563eb"><p class="description">کد هگز، مثل <code>#2563eb</code>.</p></td>
				</tr>
				<tr>
					<th scope="row">خلاصه‌ی تحویل</th>
					<td><label><input type="checkbox" name="msc_options[recap]" value="1" <?php checked( $o['recap'], 1 ); ?>> در مرحله‌ی پرداخت، آدرس و روش ارسال انتخاب‌شده نمایش داده شود</label></td>
				</tr>
			</table>
			<?php submit_button(); ?>
		</form>
		<h2>نکته‌ها</h2>
		<ul style="list-style:disc;padding-inline-start:20px">
			<li>این افزونه فقط روی چک‌اوت <strong>کلاسیک</strong> ووکامرس (شورت‌کد <code>[woocommerce_checkout]</code> یا ویجت Checkout المنتور) کار می‌کند؛ چک‌اوت بلوکی پشتیبانی نمی‌شود.</li>
			<li>اگر محصولات نیاز به ارسال ندارند، مرحله‌ی «روش ارسال» خودکار حذف می‌شود.</li>
			<li>اعتبارسنجی نهایی همچنان سمت سرور ووکامرس انجام می‌شود.</li>
		</ul>
		<?php msc_dev_footer(); ?>
	</div>
	<?php
}

add_filter( 'plugin_row_meta', function ( $links, $file ) {
	if ( plugin_basename( __FILE__ ) === $file ) {
		$links[] = '<a href="' . esc_url( 'https://' . MSC_DEV_WEBSITE ) . '" target="_blank" rel="noopener">' . esc_html( MSC_DEV_NAME ) . '</a>';
		$links[] = '<a href="mailto:' . esc_attr( MSC_DEV_EMAIL ) . '">' . esc_html( MSC_DEV_EMAIL ) . '</a>';
	}
	return $links;
}, 10, 2 );

/* ----------------------------------------------------------------------
 * Front-end
 * ------------------------------------------------------------------- */

/** Run only on the classic checkout form (not the thank-you page, pay-for-order page or block checkout). */
function msc_is_active_page() {
	if ( ! function_exists( 'is_checkout' ) || ! is_checkout() || ! msc_opt( 'enabled' ) ) {
		return false;
	}
	if ( function_exists( 'is_wc_endpoint_url' ) && ( is_wc_endpoint_url( 'order-received' ) || is_wc_endpoint_url( 'order-pay' ) ) ) {
		return false;
	}
	if ( function_exists( 'has_block' ) && has_block( 'woocommerce/checkout' ) ) {
		return false;
	}
	return (bool) apply_filters( 'msc_enabled', true );
}

function msc_strings() {
	$fa = ( 0 === strpos( (string) determine_locale(), 'fa' ) );
	$s  = $fa ? array(
		'info'      => 'اطلاعات تحویل',
		'ship'      => 'روش ارسال',
		'pay'       => 'پرداخت',
		'next'      => 'ادامه',
		'toShip'    => 'ادامه به روش ارسال',
		'toPay'     => 'ادامه به پرداخت',
		'back'      => 'بازگشت',
		'required'  => 'این فیلد الزامی است',
		'email'     => 'ایمیل معتبر نیست',
		'fix'       => 'لطفاً فیلدهای مشخص‌شده را کامل کنید.',
		'recap'     => 'تحویل به',
		'shipVia'   => 'ارسال',
		'noShip'    => 'روش ارسالی در دسترس نیست. آدرس را بررسی کنید.',
		'edit'      => 'ویرایش',
		'updating'  => 'در حال به‌روزرسانی…',
		'stepOf'    => 'مرحله',
	) : array(
		'info'      => 'Delivery details',
		'ship'      => 'Shipping method',
		'pay'       => 'Payment',
		'next'      => 'Continue',
		'toShip'    => 'Continue to shipping',
		'toPay'     => 'Continue to payment',
		'back'      => 'Back',
		'required'  => 'This field is required',
		'email'     => 'Enter a valid email address',
		'fix'       => 'Please complete the highlighted fields.',
		'recap'     => 'Deliver to',
		'shipVia'   => 'Shipping',
		'noShip'    => 'No shipping options are available. Please check your address.',
		'edit'      => 'Edit',
		'updating'  => 'Updating…',
		'stepOf'    => 'Step',
	);
	return apply_filters( 'msc_strings', $s );
}

add_action( 'wp_enqueue_scripts', function () {
	if ( ! msc_is_active_page() ) {
		return;
	}
	wp_enqueue_style( 'msc', MSC_URL . 'assets/css/msc.css', array(), MSC_VER );
	wp_add_inline_style( 'msc', ':root{--msc-accent:' . esc_attr( msc_opt( 'color' ) ) . ';}' );
	wp_enqueue_script( 'msc', MSC_URL . 'assets/js/msc.js', array( 'jquery', 'wc-checkout' ), MSC_VER, array( 'in_footer' => true ) );
	wp_localize_script( 'msc', 'MSC', array(
		'i18n'          => msc_strings(),
		'recap'         => (bool) msc_opt( 'recap' ),
		'persianDigits' => ( 0 === strpos( (string) determine_locale(), 'fa' ) ),
	) );
} );
