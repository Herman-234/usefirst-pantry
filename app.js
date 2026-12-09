/* UseFirst — plain JavaScript, no frameworks. Data lives in localStorage only. */
(function () {
  'use strict';

  var KEY = 'usefirst-v1';
  var DAY = 86400000;

  /* Dish ideas keyed by ingredient word — the "what to cook" hook. */
  var RECIPES = {
    tomato: ['Tomato & egg stir-fry', 'Fresh tomato soup'],
    egg: ['Omelette', 'Egg fried rice'],
    chicken: ['Garlic chicken', 'Chicken fried rice'],
    rice: ['Fried rice', 'Rice porridge'],
    potato: ['Mashed potatoes', 'Potato soup'],
    onion: ['Caramelised onions', 'French onion soup'],
    milk: ['Pancakes', 'Cream soup'],
    bread: ['French toast', 'Bread pudding'],
    spinach: ['Sautéed spinach with garlic', 'Spinach soup'],
    banana: ['Banana pancakes', 'Banana smoothie'],
    carrot: ['Carrot soup', 'Glazed carrots'],
    cheese: ['Cheese omelette', 'Grilled cheese'],
    beef: ['Beef stir-fry', 'Beef soup'],
    fish: ['Pan-fried fish', 'Fish soup'],
    garlic: ['Garlic butter pasta', 'Garlic roast vegetables'],
    mushroom: ['Mushroom stir-fry', 'Cream of mushroom soup'],
    cabbage: ['Stir-fried cabbage', 'Cabbage soup'],
    apple: ['Apple crumble', 'Apple smoothie'],
    yogurt: ['Yogurt parfait', 'Smoothie bowl'],
    yoghurt: ['Yogurt parfait', 'Smoothie bowl']
  };

  function todayMidnight() {
    var d = new Date(); d.setHours(0, 0, 0, 0); return d;
  }
  function daysLeft(expiryISO) {
    var p = expiryISO.split('-');
    var exp = new Date(+p[0], +p[1] - 1, +p[2]);
    return Math.round((exp - todayMidnight()) / DAY);
  }
  function fmtDate(iso) {
    var p = iso.split('-');
    return new Date(+p[0], +p[1] - 1, +p[2]).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  }
  function money(n) { return '$' + (Math.round(n * 100) / 100).toFixed(2); }
  function uid() { return 'i' + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36); }
  function isoPlus(days) {
    var d = new Date(todayMidnight().getTime() + days * DAY);
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  function seedItems() {
    return [
      { id: uid(), name: 'Chicken breast', cat: 'Meat & Fish', qty: 600, unit: 'g', expiry: isoPlus(1), price: 4.20, addedAt: Date.now() - 5000 },
      { id: uid(), name: 'Spinach', cat: 'Vegetables', qty: 200, unit: 'g', expiry: isoPlus(0), price: 1.20, addedAt: Date.now() - 4000 },
      { id: uid(), name: 'Tomatoes', cat: 'Vegetables', qty: 500, unit: 'g', expiry: isoPlus(2), price: 1.50, addedAt: Date.now() - 3000 },
      { id: uid(), name: 'Bread loaf', cat: 'Bread & Bakery', qty: 1, unit: 'pcs', expiry: isoPlus(1), price: 2.10, addedAt: Date.now() - 2000 },
      { id: uid(), name: 'Milk', cat: 'Dairy & Eggs', qty: 1, unit: 'L', expiry: isoPlus(4), price: 1.90, addedAt: Date.now() - 1000 },
      { id: uid(), name: 'Eggs', cat: 'Dairy & Eggs', qty: 12, unit: 'pcs', expiry: isoPlus(5), price: 2.80, addedAt: Date.now() },
      { id: uid(), name: 'Bananas', cat: 'Fruit', qty: 6, unit: 'pcs', expiry: isoPlus(-1), price: 1.00, addedAt: Date.now() - 6000 },
      { id: uid(), name: 'Rice', cat: 'Pantry & Dry Goods', qty: 2, unit: 'kg', expiry: isoPlus(90), price: 3.00, addedAt: Date.now() - 7000 }
    ];
  }

  var state = load();
  var editingId = null;

  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) {
        var s = JSON.parse(raw);
        if (s && Array.isArray(s.items)) return s;
      }
    } catch (e) { /* corrupted storage: start fresh */ }
    var fresh = { items: seedItems(), shop: [{ id: uid(), text: 'Milk', done: false }], usedCount: 3 };
    save(fresh);
    return fresh;
  }
  function save(s) {
    try { localStorage.setItem(KEY, JSON.stringify(s || state)); } catch (e) { /* storage full/blocked */ }
  }

  /* ---------- helpers ---------- */
  function statusOf(it) {
    var d = daysLeft(it.expiry);
    if (d < 0) return 'expired';
    if (d <= 3) return 'soon';
    return 'fresh';
  }
  function statusLabel(it) {
    var d = daysLeft(it.expiry);
    if (d < 0) return 'Expired ' + Math.abs(d) + 'd ago';
    if (d === 0) return 'Expires today';
    if (d === 1) return 'Expires tomorrow';
    if (d <= 3) return 'Expires in ' + d + ' days';
    return 'Good for ' + d + ' days';
  }
  function dishesFor(name) {
    var n = name.toLowerCase();
    for (var k in RECIPES) {
      if (n.indexOf(k) !== -1) return RECIPES[k];
    }
    return ['Stir-fry, soup or omelette — use it any way you like'];
  }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /* ---------- render ---------- */
  var $ = function (id) { return document.getElementById(id); };

  function render() {
    var items = state.items;
    var soon = items.filter(function (i) { return statusOf(i) === 'soon'; });
    var expired = items.filter(function (i) { return statusOf(i) === 'expired'; });
    var atRisk = soon.concat(expired).reduce(function (sum, i) { return sum + (i.price || 0); }, 0);

    $('stat-total').textContent = items.length;
    $('stat-soon').textContent = soon.length;
    $('stat-expired').textContent = expired.length;
    $('stat-value').textContent = money(atRisk);
    $('used-count').textContent = state.usedCount;

    renderUseFirst(items);
    renderList();
    renderShop();
  }

  function renderUseFirst(items) {
    var box = $('use-first-list');
    var cand = items
      .filter(function (i) { return statusOf(i) !== 'expired'; })
      .sort(function (a, b) { return daysLeft(a.expiry) - daysLeft(b.expiry); })
      .slice(0, 3);
    if (!cand.length) {
      box.innerHTML = '<p class="use-first-empty">Nothing is expiring soon. Add items with a use-by date and they will show up here first.</p>';
      return;
    }
    box.innerHTML = cand.map(function (it) {
      var dishes = dishesFor(it.name);
      return '<div class="use-first-item"><strong>' + esc(it.name) + '</strong> ' +
        '<span class="when">' + esc(statusLabel(it)) + '</span>' +
        '<span class="dish">Try: ' + esc(dishes.join(' · ')) + '</span></div>';
    }).join('');
  }

  function renderList() {
    var q = ($('search').value || '').toLowerCase();
    var f = $('filter').value;
    var s = $('sort').value;
    var list = state.items.filter(function (it) {
      if (q && it.name.toLowerCase().indexOf(q) === -1 && it.cat.toLowerCase().indexOf(q) === -1) return false;
      if (f === 'soon') return statusOf(it) === 'soon';
      if (f === 'expired') return statusOf(it) === 'expired';
      if (f === 'fresh') return statusOf(it) === 'fresh';
      return true;
    });
    list.sort(function (a, b) {
      if (s === 'name') return a.name.localeCompare(b.name);
      if (s === 'added') return b.addedAt - a.addedAt;
      return daysLeft(a.expiry) - daysLeft(b.expiry);
    });

    $('count-label').textContent = '(' + list.length + ')';
    $('empty-msg').hidden = list.length !== 0;
    $('item-list').innerHTML = list.map(function (it) {
      var st = statusOf(it);
      var cls = st === 'soon' ? 'soon' : (st === 'expired' ? 'expired' : '');
      var badge = st === 'soon' ? 'soon' : (st === 'expired' ? 'expired' : 'fresh');
      var price = it.price ? ' · ' + money(it.price) : '';
      return '<li class="item ' + cls + '">' +
        '<div class="item-head"><p class="item-name">' + esc(it.name) + '</p>' +
        '<span class="badge ' + badge + '">' + esc(statusLabel(it)) + '</span></div>' +
        '<p class="item-meta">' + esc(it.cat) + ' · ' + esc(it.qty) + ' ' + esc(it.unit) +
        ' · use by ' + esc(fmtDate(it.expiry)) + price + '</p>' +
        '<div class="item-actions">' +
        '<button class="btn used" data-act="used" data-id="' + it.id + '">✓ Used it</button>' +
        '<button class="btn" data-act="shop" data-id="' + it.id + '">+ Shopping list</button>' +
        '<button class="btn" data-act="edit" data-id="' + it.id + '">Edit</button>' +
        '<button class="btn danger" data-act="del" data-id="' + it.id + '">Delete</button>' +
        '</div></li>';
    }).join('');
  }

  function renderShop() {
    $('shop-list').innerHTML = state.shop.map(function (s) {
      return '<li class="' + (s.done ? 'done' : '') + '">' +
        '<input type="checkbox" data-shop="' + s.id + '"' + (s.done ? ' checked' : '') + ' aria-label="Bought ' + esc(s.text) + '">' +
        '<span>' + esc(s.text) + '</span>' +
        '<button class="shop-del" data-shopdel="' + s.id + '" aria-label="Remove">×</button></li>';
    }).join('');
  }

  /* ---------- events ---------- */
  $('add-form').addEventListener('submit', function (e) {
    e.preventDefault();
    var name = $('f-name').value.trim();
    if (!name) return;
    var data = {
      name: name,
      cat: $('f-cat').value,
      qty: parseFloat($('f-qty').value) || 1,
      unit: $('f-unit').value,
      expiry: $('f-expiry').value,
      price: parseFloat($('f-price').value) || 0
    };
    if (!data.expiry) { alert('Please pick a use-by date.'); return; }
    if (editingId) {
      var it = state.items.find(function (x) { return x.id === editingId; });
      if (it) Object.assign(it, data);
      editingId = null;
      $('submit-btn').textContent = '+ Add item';
      $('cancel-edit').hidden = true;
    } else {
      data.id = uid();
      data.addedAt = Date.now();
      state.items.push(data);
    }
    save(); e.target.reset(); $('f-qty').value = 1; $('f-expiry').value = isoPlus(7); render();
  });

  $('cancel-edit').addEventListener('click', function () {
    editingId = null;
    $('add-form').reset(); $('f-qty').value = 1; $('f-expiry').value = isoPlus(7);
    $('submit-btn').textContent = '+ Add item';
    $('cancel-edit').hidden = true;
  });

  $('item-list').addEventListener('click', function (e) {
    var b = e.target.closest('[data-act]');
    if (!b) return;
    var id = b.getAttribute('data-id');
    var it = state.items.find(function (x) { return x.id === id; });
    if (!it) return;
    var act = b.getAttribute('data-act');
    if (act === 'used') {
      state.usedCount += 1;
      state.items = state.items.filter(function (x) { return x.id !== id; });
      save(); render();
    } else if (act === 'del') {
      if (confirm('Delete "' + it.name + '"?')) {
        state.items = state.items.filter(function (x) { return x.id !== id; });
        save(); render();
      }
    } else if (act === 'shop') {
      state.shop.push({ id: uid(), text: it.name, done: false });
      save(); render();
    } else if (act === 'edit') {
      editingId = id;
      $('f-name').value = it.name;
      $('f-cat').value = it.cat;
      $('f-qty').value = it.qty;
      $('f-unit').value = it.unit;
      $('f-expiry').value = it.expiry;
      $('f-price').value = it.price || '';
      $('submit-btn').textContent = 'Save changes';
      $('cancel-edit').hidden = false;
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  });

  $('shop-form').addEventListener('submit', function (e) {
    e.preventDefault();
    var t = $('shop-input').value.trim();
    if (!t) return;
    state.shop.push({ id: uid(), text: t, done: false });
    save(); e.target.reset(); render();
  });

  $('shop-list').addEventListener('change', function (e) {
    var id = e.target.getAttribute('data-shop');
    if (!id) return;
    var s = state.shop.find(function (x) { return x.id === id; });
    if (s) { s.done = e.target.checked; save(); render(); }
  });
  $('shop-list').addEventListener('click', function (e) {
    var id = e.target.getAttribute('data-shopdel');
    if (!id) return;
    state.shop = state.shop.filter(function (x) { return x.id !== id; });
    save(); render();
  });
  $('clear-checked').addEventListener('click', function () {
    state.shop = state.shop.filter(function (x) { return !x.done; });
    save(); render();
  });

  $('search').addEventListener('input', renderList);
  $('filter').addEventListener('change', renderList);
  $('sort').addEventListener('change', renderList);

  $('export-btn').addEventListener('click', function () {
    var blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'usefirst-pantry.json';
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  });
  $('import-btn').addEventListener('click', function () { $('import-file').click(); });
  $('import-file').addEventListener('change', function (e) {
    var f = e.target.files[0];
    if (!f) return;
    var r = new FileReader();
    r.onload = function () {
      try {
        var s = JSON.parse(r.result);
        if (s && Array.isArray(s.items)) {
          state = { items: s.items, shop: Array.isArray(s.shop) ? s.shop : [], usedCount: s.usedCount || 0 };
          save(); render();
        } else { alert('That file does not look like UseFirst data.'); }
      } catch (err) { alert('Could not read that file.'); }
    };
    r.readAsText(f);
    e.target.value = '';
  });
  $('reset-btn').addEventListener('click', function () {
    if (confirm('Replace your pantry with the sample pantry?')) {
      state = { items: seedItems(), shop: [{ id: uid(), text: 'Milk', done: false }], usedCount: 3 };
      save(); render();
    }
  });

  /* default date = 7 days from now */
  $('f-expiry').value = isoPlus(7);
  render();
})();
