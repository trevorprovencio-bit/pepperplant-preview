/*
 * Motion: hero appear on load, cards rise in on scroll, bottles float.
 * Loaded in <head> so the page can start plain (no flash of the finished hero).
 * Visitors who prefer reduced motion get the finished page with nothing moving.
 */
(function () {
	var root = document.documentElement;
	if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
	root.classList.add('motion');

	// Safety net: never leave content hidden if something below fails.
	var failsafe = setTimeout(function () { root.classList.remove('motion'); }, 4000);

	function stagger(els, start, step) {
		els.forEach(function (el, i) { el.style.setProperty('--d', (start + i * step) + 'ms'); });
	}

	// Headline: wrap words, then group them by line so the headline arrives line by line.
	function splitLines(h) {
		var words = h.textContent.trim().split(/\s+/);
		h.textContent = '';
		var spans = words.map(function (w, i) {
			var s = document.createElement('span');
			s.className = 'm-word';
			s.textContent = w;
			h.appendChild(s);
			if (i < words.length - 1) h.appendChild(document.createTextNode(' '));
			return s;
		});
		var lines = [], top = null;
		spans.forEach(function (s) {
			if (s.offsetTop !== top) { lines.push([]); top = s.offsetTop; }
			lines[lines.length - 1].push(s);
		});
		return lines;
	}

	function hero() {
		var hero = document.querySelector('.hero');
		if (!hero) return;
		var order = [];
		document.querySelectorAll('.masthead__nav, .wordmark, .masthead__contact, .cart-link').forEach(function (el) { el.classList.add('m-in'); order.push(el); });
		stagger(order, 0, 60);
		var t = 180;
		var title = hero.querySelector('.hero__title');
		if (title) {
			title.setAttribute('aria-label', title.textContent.trim());
			title.classList.add('is-split');
			splitLines(title).forEach(function (line) {
				line.forEach(function (w) { w.classList.add('m-in'); w.style.setProperty('--d', t + 'ms'); w.setAttribute('aria-hidden', 'true'); });
				t += 70;
			});
		}
		var sub = hero.querySelector('.hero__sub');
		if (sub) { sub.classList.add('m-in'); sub.style.setProperty('--d', t + 'ms'); t += 70; }
		var sticker = hero.querySelector('.sticker');
		if (sticker) { sticker.classList.add('m-pop'); sticker.style.setProperty('--d', (t + 250) + 'ms'); }
		requestAnimationFrame(function () { requestAnimationFrame(function () { root.classList.add('hero-in'); }); });
	}

	// Cards and flavor panels: rise in when about 30% visible, once. Bottles float only while on screen.
	function sections() {
		var groups = [];
		document.querySelectorAll('.grid--cards').forEach(function (grid) {
			grid.querySelectorAll('.cell').forEach(function (cell, i) {
				cell.classList.add('m-card');
				cell.style.setProperty('--d', (i * 85) + 'ms');
				cell.style.setProperty('--phase', (-i * 0.7) + 's');
				groups.push(cell);
			});
		});
		document.querySelectorAll('.flavor').forEach(function (panel, i) {
			panel.classList.add('m-panel');
			stagger(Array.prototype.slice.call(panel.querySelectorAll('h2, .flavor__text > *, .sizes li')), 0, 70);
			stagger(Array.prototype.slice.call(panel.querySelectorAll('.flavor__art .bottle')), 220, 90);
			panel.querySelectorAll('.flavor__art .bottle').forEach(function (b, j) { b.style.setProperty('--phase', (-(i * 3 + j) * 0.6) + 's'); });
			groups.push(panel);
		});
		var character = document.querySelector('.character');
		if (character) {
			var art = character.querySelector('.character__art');
			art.style.setProperty('--d', '0ms');
			character.querySelectorAll('.character__art .bottle').forEach(function (b, i) {
				b.style.setProperty('--d', (180 + i * 90) + 'ms');
				b.style.setProperty('--phase', (-i * 0.7) + 's');
			});
			stagger(Array.prototype.slice.call(character.querySelectorAll('.character__text > *')), 120, 70);
			groups.push(character);
		}
		var why = document.querySelector('.why');
		if (why) {
			stagger(Array.prototype.slice.call(why.querySelectorAll(':scope > p, :scope > h2')), 0, 70);
			stagger(Array.prototype.slice.call(why.querySelectorAll('.why__card')), 180, 85);
			groups.push(why);
		}
		var photo = document.querySelector('.pdp__photo');
		if (photo) { photo.classList.add('m-photo'); groups.push(photo); }

		var seen = new IntersectionObserver(function (entries) {
			entries.forEach(function (e) {
				if (e.isIntersecting) { e.target.classList.add('is-in'); seen.unobserve(e.target); }
			});
		}, { threshold: 0.3 });
		var live = new IntersectionObserver(function (entries) {
			entries.forEach(function (e) { e.target.classList.toggle('is-live', e.isIntersecting); });
		});
		groups.forEach(function (g) { seen.observe(g); live.observe(g); });
	}

	function start() {
		hero();
		sections();
		clearTimeout(failsafe);
	}
	if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
	else start();
})();
