/*!
 * Multistep Checkout for WooCommerce — front-end wizard.
 * Copyright (c) 2026 Ali Lashkari (alilashkari.ir). All Rights Reserved.
 *
 * Works on top of the classic WooCommerce checkout form without replacing its markup:
 *   step "info": #customer_details       step "ship": mirrored shipping cards       step "pay": #payment
 * The real shipping radios stay in the form (hidden); our cards only proxy clicks to them,
 * so WooCommerce keeps handling totals, AJAX refresh and server-side validation.
 */
(function ($) {
	'use strict';

	var cfg = window.MSC || {};
	var T = cfg.i18n || {};
	var $form = $('form.checkout, form.woocommerce-checkout').first();
	if (!$form.length) { return; }

	var STEP_ORDER = ['info', 'ship', 'pay'];
	var current = 'info';
	var steps = STEP_ORDER.slice();
	var busy = false;

	function digits(s) {
		s = String(s);
		if (!cfg.persianDigits) { return s; }
		return s.replace(/[0-9]/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'.charAt(+d); });
	}

	/* ---------------------------------------------------------------- build */
	var $nav = $('<ol class="msc-steps" role="list"></ol>');
	var $infoActions = $('<div class="msc-actions msc-actions--info"><button type="button" class="msc-btn msc-btn--primary msc-next"></button></div>');
	var $ship = $('<section class="msc-ship" aria-live="polite"><div class="msc-ship__list"></div>' +
		'<div class="msc-actions"><button type="button" class="msc-btn msc-btn--ghost msc-back"></button>' +
		'<button type="button" class="msc-btn msc-btn--primary msc-next"></button></div></section>');
	var $payBar = $('<div class="msc-paybar"><button type="button" class="msc-btn msc-btn--ghost msc-back"></button></div>');
	var $recap = $('<div class="msc-recap"></div>');
	var $shipLine = $('<div class="msc-ship-line"></div>');

	$ship.find('.msc-back').text(T.back || 'Back');
	$payBar.find('.msc-back').text(T.back || 'Back');

	var $details = $('#customer_details');
	$form.addClass('msc');
	$form.prepend($nav);
	if ($details.length) {
		$details.after($infoActions);
		$infoActions.after($ship);
	} else {
		$nav.after($infoActions);
		$infoActions.after($ship);
	}

	function placePayExtras() {
		var $pay = $('#payment');
		if (!$pay.length) { return; }
		if (!$payBar.parent().length || $payBar.next()[0] !== $pay[0]) {
			$pay.before($recap);
			$pay.before($payBar);
		}
	}

	/* ---------------------------------------------------------------- steps helpers */
	function hasShipping() {
		return $form.find('tr.woocommerce-shipping-totals').length > 0;
	}

	function computeSteps() {
		return hasShipping() ? STEP_ORDER.slice() : ['info', 'pay'];
	}

	function nextOf(id) { var i = steps.indexOf(id); return steps[i + 1] || null; }
	function prevOf(id) { var i = steps.indexOf(id); return i > 0 ? steps[i - 1] : null; }

	function renderNav() {
		$nav.empty();
		steps.forEach(function (id, i) {
			var state = id === current ? 'is-current' : (steps.indexOf(id) < steps.indexOf(current) ? 'is-done' : 'is-todo');
			var $li = $('<li class="msc-step ' + state + '" data-step="' + id + '"></li>');
			var $b = $('<button type="button" class="msc-step__btn"></button>');
			$b.append($('<span class="msc-step__num"></span>').text(digits(i + 1)));
			$b.append($('<span class="msc-step__label"></span>').text(T[id] || id));
			if (id === current) { $b.attr('aria-current', 'step'); }
			$li.append($b);
			$nav.append($li);
		});
		var nextId = nextOf(current);
		var label = nextId === 'ship' ? T.toShip : (nextId === 'pay' ? T.toPay : T.next);
		$infoActions.find('.msc-next').text(label || 'Continue');
		$ship.find('.msc-next').text(T.toPay || 'Continue to payment');
	}

	function applyStep() {
		$form.removeClass('msc-step-info msc-step-ship msc-step-pay').addClass('msc-step-' + current);
		renderNav();
		if (current === 'pay') { renderRecap(); }
	}

	function scrollTop() {
		var top = $form.offset().top - 20;
		if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
			window.scrollTo(0, top);
		} else {
			$('html, body').stop().animate({ scrollTop: top }, 250);
		}
	}

	function go(id, noScroll) {
		if (steps.indexOf(id) < 0) { id = steps[steps.length - 1]; }
		current = id;
		applyStep();
		if (!noScroll) { scrollTop(); }
	}

	/* ---------------------------------------------------------------- validation */
	function clearErr($row) {
		$row.removeClass('msc-invalid').find('.msc-err').remove();
	}

	function markErr($row, msg) {
		clearErr($row);
		$row.addClass('msc-invalid woocommerce-invalid');
		$('<span class="msc-err" role="alert"></span>').text(msg).appendTo($row);
	}

	function validateInfo() {
		var firstBad = null;
		$details.find('.form-row.validate-required, .form-row.validate-email').filter(':visible').each(function () {
			var $row = $(this);
			var $in = $row.find('input, select, textarea').not('[type=hidden]').first();
			if (!$in.length) { return; }
			var val = $.trim(String($in.val() || ''));
			var isCheck = $in.is(':checkbox');
			var ok = true;
			var msg = T.required;
			// let WooCommerce run its own field validators first
			$in.trigger('validate');
			if ($row.hasClass('validate-required')) {
				ok = isCheck ? $in.is(':checked') : val !== '';
			}
			if (ok && $row.hasClass('validate-email') && val !== '' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
				ok = false; msg = T.email;
			}
			if (ok && $row.hasClass('woocommerce-invalid') && !$row.hasClass('msc-invalid')) {
				ok = false; // flagged by WooCommerce's own validator (e.g. phone/postcode)
			}
			if (ok) {
				clearErr($row);
				$row.removeClass('woocommerce-invalid').addClass('woocommerce-validated');
			} else {
				markErr($row, msg);
				if (!firstBad) { firstBad = $in; }
			}
		});
		if (firstBad) {
			firstBad.trigger('focus');
			return false;
		}
		return true;
	}

	$form.on('input change', '.form-row', function () {
		var $row = $(this);
		if ($row.hasClass('msc-invalid')) { clearErr($row); }
	});

	function validateShip() {
		var $groups = $ship.find('.msc-group');
		if (!$groups.length) { return false; }
		var ok = true;
		$groups.each(function () { if ($(this).data('empty')) { ok = false; } });
		return ok;
	}

	function canLeave(id) {
		if (id === 'info') { return validateInfo(); }
		if (id === 'ship') { return !busy && validateShip(); }
		return true;
	}

	/* ---------------------------------------------------------------- navigation events */
	function next() {
		if (!canLeave(current)) { return; }
		var n = nextOf(current);
		if (n) { go(n); }
	}

	$form.on('click', '.msc-next', function (e) { e.preventDefault(); next(); });
	$form.on('click', '.msc-back', function (e) { e.preventDefault(); var p = prevOf(current); if (p) { go(p); } });

	$nav.on('click', '.msc-step__btn', function () {
		var target = $(this).closest('.msc-step').data('step');
		var ti = steps.indexOf(target), ci = steps.indexOf(current);
		if (ti === ci) { return; }
		if (ti < ci) { go(target); return; }
		// moving forward: every step before the target must be valid
		for (var i = ci; i < ti; i++) {
			if (!canLeave(steps[i])) { go(steps[i], true); return; }
		}
		go(target);
	});

	// Enter inside a field must not submit the order before the last step
	$form.on('keydown', 'input:not([type=submit]):not([type=button]), select', function (e) {
		if (e.which === 13 && current !== 'pay') { e.preventDefault(); next(); }
	});

	// Safety net: WooCommerce asks before posting the order; refuse unless we are on the last step
	$form.on('checkout_place_order', function () {
		if (current !== 'pay') { next(); return false; }
		return true;
	});

	// Server-side errors: jump to the step that holds the first problem field
	$(document.body).on('checkout_error', function () {
		var $bad = $();
		$('.woocommerce-error li[data-id], .woocommerce-NoticeGroup-checkout li[data-id]').each(function () {
			var $f = $('#' + $(this).attr('data-id'));
			if ($f.length && !$bad.length) { $bad = $f; }
		});
		if (!$bad.length) { $bad = $form.find('.woocommerce-invalid').first(); }
		if ($bad.length && $details.length && $.contains($details[0], $bad[0]) && current !== 'info') {
			go('info', true);
		}
	});

	/* ---------------------------------------------------------------- shipping mirror */
	function renderShip() {
		var $list = $ship.find('.msc-ship__list').empty();
		var $rows = $form.find('tr.woocommerce-shipping-totals');
		$rows.each(function (idx) {
			var $row = $(this);
			var $grp = $('<div class="msc-group"></div>');
			var title = $.trim($row.find('th').first().text());
			if ($rows.length > 1 && title) { $grp.append($('<h4 class="msc-group__title"></h4>').text(title)); }
			var $methods = $row.find('ul.woocommerce-shipping-methods li, ul#shipping_method li');
			if (!$methods.length) {
				$grp.data('empty', true);
				$grp.append($('<p class="msc-empty"></p>').text(T.noShip || 'No shipping options'));
			}
			$methods.each(function () {
				var $li = $(this);
				var $real = $li.find('input.shipping_method').first();
				if (!$real.length) { return; }
				var isRadio = $real.is(':radio');
				var selected = isRadio ? $real.is(':checked') : true;
				var $card = $('<label class="msc-card"></label>').toggleClass('is-selected', selected);
				var $inp = $('<input type="' + (isRadio ? 'radio' : 'hidden') + '" class="msc-card__input">')
					.attr('name', 'msc_ship_' + idx).prop('checked', selected);
				// copy the label's content into a span (a <label> nested inside our <label> would swallow clicks)
				var $lbl = $('<span class="msc-card__text"></span>').append($li.find('label').first().contents().clone());
				$card.append($inp).append($('<span class="msc-card__dot" aria-hidden="true"></span>')).append($lbl);
				if (isRadio) {
					$inp.on('change', function () {
						if (busy) { return; }
						$grp.find('.msc-card').removeClass('is-selected');
						$card.addClass('is-selected');
						$real[0].click(); // WooCommerce's own handler refreshes the totals
					});
				}
				$grp.append($card);
			});
			$list.append($grp);
		});
		renderShipLine();
	}

	function selectedShipping() {
		var parts = [];
		$form.find('tr.woocommerce-shipping-totals').each(function () {
			var $li = $(this).find('ul.woocommerce-shipping-methods li, ul#shipping_method li').filter(function () {
				var $r = $(this).find('input.shipping_method').first();
				return $r.length && ($r.is(':radio') ? $r.is(':checked') : true);
			}).first();
			if ($li.length) { parts.push($.trim($li.find('label').first().text())); }
		});
		return parts.join(' + ');
	}

	function renderShipLine() {
		var $table = $form.find('.woocommerce-checkout-review-order-table').first();
		if (!hasShipping()) { $shipLine.detach(); return; }
		var sel = selectedShipping();
		$shipLine.empty();
		if (sel) {
			$shipLine.append($('<strong></strong>').text((T.shipVia || 'Shipping') + ': ')).append(document.createTextNode(sel));
		}
		if ($table.length && $shipLine.next()[0] !== $table[0]) { $table.before($shipLine); }
	}

	/* ---------------------------------------------------------------- recap */
	function val(name) { return $.trim(String($form.find('[name="' + name + '"]').first().val() || '')); }

	function renderRecap() {
		$recap.empty();
		if (!cfg.recap || !$details.length) { return; }
		var diff = $('#ship-to-different-address-checkbox').is(':checked');
		var p = diff ? 'shipping_' : 'billing_';
		var name = $.trim(val(p + 'first_name') + ' ' + val(p + 'last_name'));
		var $st = $form.find('[name="' + p + 'state"]').first();
		var state = $st.is('select') ? $.trim($st.find('option:selected').text()) : val(p + 'state');
		var addr = [state, val(p + 'city'), val(p + 'address_1'), val(p + 'address_2')].filter(Boolean).join('، ');
		var phone = val('billing_phone');
		var sel = hasShipping() ? selectedShipping() : '';
		if (!name && !addr) { return; }

		var $head = $('<div class="msc-recap__head"></div>');
		$head.append($('<strong></strong>').text(T.recap || 'Deliver to'));
		$head.append($('<button type="button" class="msc-link"></button>').text(T.edit || 'Edit').on('click', function () { go('info'); }));
		$recap.append($head);
		if (name) { $recap.append($('<div></div>').text(name)); }
		if (addr) { $recap.append($('<div></div>').text(addr)); }
		if (phone) { $recap.append($('<div class="msc-ltr"></div>').text(phone)); }
		if (sel) { $recap.append($('<div class="msc-recap__ship"></div>').text((T.shipVia || 'Shipping') + ': ' + sel)); }
	}

	/* ---------------------------------------------------------------- WooCommerce refresh events */
	$(document.body).on('update_checkout', function () {
		busy = true;
		$form.addClass('msc-busy');
	});

	$(document.body).on('updated_checkout', function () {
		busy = false;
		$form.removeClass('msc-busy');
		var newSteps = computeSteps();
		if (newSteps.join() !== steps.join()) {
			steps = newSteps;
			if (steps.indexOf(current) < 0) { current = current === 'ship' ? 'pay' : 'info'; }
		}
		placePayExtras();
		renderShip();
		applyStep();
	});

	/* ---------------------------------------------------------------- init */
	steps = computeSteps();
	placePayExtras();
	renderShip();
	applyStep();
})(jQuery);
