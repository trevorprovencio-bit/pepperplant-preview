(function ($) {
	var root = document.documentElement;

	// Mobile menu.
	var toggle = document.querySelector('.masthead__toggle');
	var nav = document.getElementById('primary-nav');
	function setOpen(open) {
		toggle.setAttribute('aria-expanded', String(open));
		root.classList.toggle('nav-open', open);
	}
	if (toggle && nav) {
		toggle.addEventListener('click', function () { setOpen(toggle.getAttribute('aria-expanded') !== 'true'); });
		document.addEventListener('keydown', function (e) {
			if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') { setOpen(false); toggle.focus(); }
		});
	}

	// Shop flavor filter: works as plain links without JavaScript, filters in place with it.
	var grid = document.querySelector('.shop-wrap .grid');
	var pills = document.querySelectorAll('.filters .pill');
	if (grid && pills.length) {
		var initial = new URLSearchParams(window.location.search).get('flavor');
		if (initial === 'original' || initial === 'extra-hot') {
			grid.setAttribute('data-filter', initial);
			pills.forEach(function (p) { p.setAttribute('aria-pressed', String(p.getAttribute('data-filter') === initial)); });
		}
		pills.forEach(function (pill) {
			pill.addEventListener('click', function (e) {
				e.preventDefault();
				var key = pill.getAttribute('data-filter');
				grid.setAttribute('data-filter', key);
				pills.forEach(function (p) { p.setAttribute('aria-pressed', String(p === pill)); });
				if (window.history && history.replaceState) history.replaceState(null, '', pill.href);
			});
		});
	}

	// Product page: flip the photo card between the bottle and its back label.
	var photo = document.querySelector('.pdp__photo');
	var sides = photo ? photo.querySelectorAll('.pdp__sides button') : [];
	if (sides.length) {
		var front = photo.querySelector('.pdp__face--front');
		var back = photo.querySelector('.pdp__face--back');
		sides.forEach(function (btn) {
			btn.addEventListener('click', function () {
				var side = btn.getAttribute('data-side');
				photo.setAttribute('data-side', side);
				front.hidden = side !== 'front';
				back.hidden = side !== 'back';
				sides.forEach(function (b) { b.setAttribute('aria-pressed', String(b === btn)); });
			});
		});
	}

	// Cart and checkout: keep the free-shipping note in step with the block cart's totals.
	var shipNote = document.querySelector('.free-ship');
	if (shipNote) {
		window.addEventListener('load', function () {
			if (!window.wp || !wp.data || !wp.data.select('wc/store/cart')) return;
			var min = parseFloat(shipNote.getAttribute('data-min')) || 0;
			var symbol = shipNote.getAttribute('data-symbol') || '$';
			var text = shipNote.querySelector('.free-ship__text');
			var bar = shipNote.querySelector('.free-ship__bar span');
			var last = null;
			var render = function () {
				var cart = wp.data.select('wc/store/cart').getCartData();
				var t = wp.data.select('wc/store/cart').getCartTotals();
				if (!t || t.total_items === undefined || !min) return;
				var unit = Math.pow(10, t.currency_minor_unit || 2);
				var subtotal = (parseInt(t.total_items, 10) - parseInt(t.total_discount || 0, 10)) / unit;
				var key = subtotal + '|' + (cart && cart.itemsCount);
				if (key === last) return;
				last = key;
				shipNote.hidden = !(cart && cart.itemsCount > 0);
				var left = Math.max(0, min - subtotal);
				text.textContent = left > 0 ? "You're " + symbol + left.toFixed(2) + ' away from free shipping.' : 'Your order ships free.';
				shipNote.classList.toggle('is-free', left <= 0);
				bar.style.width = Math.min(100, subtotal / min * 100).toFixed(1) + '%';
			};
			wp.data.subscribe(render);
			render();
		});
	}

	// Product page: keep the price in the Add to cart button in step with the quantity.
	var form = document.querySelector('.pdp__form');
	if (form) {
		var unit = parseFloat(form.getAttribute('data-unit')) || 0;
		var symbol = form.getAttribute('data-symbol') || '$';
		var qty = form.querySelector('input.qty');
		var buyBtn = form.querySelector('.single_add_to_cart_button');
		if (qty && buyBtn && unit) {
			qty.addEventListener('input', function () {
				var n = Math.max(1, parseInt(qty.value, 10) || 1);
				buyBtn.textContent = 'Add to cart — ' + symbol + (unit * n).toFixed(2);
			});
		}
	}

	// Signature moment: an ajax add turns the button cap-yellow ("In your cart") and pops the header count.
	if ($) {
		$(document.body).on('added_to_cart', function (e, fragments, hash, $button) {
			var cart = document.querySelector('.cart-link');
			if (cart) {
				cart.classList.remove('is-popping');
				void cart.offsetWidth;
				cart.classList.add('is-popping');
			}
			if (!$button || !$button.length) return;
			var btn = $button[0];
			var label = btn.getAttribute('data-label') || 'Add to cart';
			$button.closest('.cell, .lineup__item, .flavor').addClass('is-in-cart');
			btn.classList.add('is-added');
			btn.textContent = 'In your cart';
			clearTimeout(btn._ppmTimer);
			btn._ppmTimer = setTimeout(function () {
				btn.classList.remove('is-added');
				btn.textContent = label;
			}, 1800);
		});
	}
})(window.jQuery);
