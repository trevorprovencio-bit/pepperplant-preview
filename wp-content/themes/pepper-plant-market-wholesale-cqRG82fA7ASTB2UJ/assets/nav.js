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
