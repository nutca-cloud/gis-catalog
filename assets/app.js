(function () {
  "use strict";

  var DATA = window.GIS_CATALOG;
  var GEO = window.GIS_COUNTRIES || {};

  // ---------- Язык ----------
  // База хранится на русском. Английский текст лежит в data/en.js: «русское значение» → «перевод».
  // Фильтры, сортировка и выбор страны внутри работают с русскими значениями, переводится только показ.
  var EN = window.GIS_EN || {};
  var UI = {
    en: {
      searchPh: "Search by name, developer, features…", filters: "Filters", reset: "Reset",
      gOrigin: "Country of origin", gDomain: "Area of expertise", gCoverage: "Coverage", gRegion: "Region",
      gCountries: "Countries covered", gType: "System type", includeGlobal: "include “Worldwide” services",
      tabCards: "Cards", tabMap: "Map", sort: "Sort", sortOrigin: "by country of origin", sortName: "by name",
      sortType: "by system type", empty: "Nothing found. Try changing the filters.", close: "Close",
      mapHint: "The darker the country, the more services originate from it (with the current filters). Click a country to see the list.",
      noData: "No data: the file data/catalog.js was not found.", updated: "Data updated: ", find: "Find…",
      noOptions: "No options", selected: "Selected: ", remove: "Remove", allCountries: "All countries",
      allDomains: "All areas", allRegions: "All regions", anyApi: "Any", allTypes: "All types",
      site: "Website ↗", docs: "Documentation ↗", untitled: "Untitled", more: "Details",
      noMapFiles: "Map files were not found in the assets folder (vendor/d3, vendor/topojson, map/world-50m.js).",
      legend: "Services per country", legendMax: "50+", legendNone: "none", zoomIn: "Zoom in", zoomOut: "Zoom out", world: "Whole world",
      offMap: "Not on the map (country of origin unknown or no coordinates): ",
      madeIn: "Originating from this country: ", noneNow: "No services with the current filters.",
      systems: ["system", "systems"], services: ["service", "services"]
    },
    ru: {
      searchPh: "Поиск по названию, разработчику, функциям…", filters: "Фильтры", reset: "Сбросить",
      gOrigin: "Страна выпуска", gDomain: "Область экспертизы", gCoverage: "Покрытие", gRegion: "Регион",
      gCountries: "Страны покрытия", gType: "Тип системы", includeGlobal: "учитывать сервисы «Весь мир»",
      tabCards: "Карточки", tabMap: "Карта", sort: "Сортировка", sortOrigin: "по стране выпуска", sortName: "по названию",
      sortType: "по типу системы", empty: "Ничего не найдено. Измените фильтры.", close: "Закрыть",
      mapHint: "Чем темнее страна, тем больше сервисов в ней выпущено (с учётом фильтров). Нажмите на страну, чтобы увидеть список.",
      noData: "Нет данных: не найден файл data/catalog.js.", updated: "Данные обновлены: ", find: "Найти…",
      noOptions: "Нет вариантов", selected: "Выбрано: ", remove: "Убрать", allCountries: "Все страны",
      allDomains: "Все области", allRegions: "Все регионы", anyApi: "Любой", allTypes: "Все типы",
      site: "Сайт ↗", docs: "Документация ↗", untitled: "Без названия", more: "Подробнее",
      noMapFiles: "Не найдены файлы карты в папке assets (vendor/d3, vendor/topojson, map/world-50m.js).",
      legend: "Сервисов в стране", legendMax: "50 и больше", legendNone: "нет", zoomIn: "Приблизить", zoomOut: "Отдалить", world: "Весь мир",
      offMap: "Не на карте (страна выпуска не определена или нет координат): ",
      madeIn: "Выпущено в стране: ", noneNow: "С текущими фильтрами сервисов нет.",
      systems: ["система", "системы", "систем"], services: ["сервис", "сервиса", "сервисов"]
    }
  };
  // Основной язык — английский; выбор посетителя запоминается в браузере.
  var lang = "en";
  try { if (localStorage.getItem("gis-lang") === "ru") lang = "ru"; } catch (e) { /* хранилище закрыто */ }
  function L(key) { return UI[lang][key]; }
  function enOf(v) { return Object.prototype.hasOwnProperty.call(EN, v) ? EN[v] : v; }
  function T(v) { return lang === "en" ? enOf(v) : v; }
  function num(n) { return lang === "en" ? n.toLocaleString("en-US") : String(n); }

  if (!DATA) {
    document.querySelector(".content").innerHTML = '<p class="empty">' + L("noData") + "</p>";
    return;
  }

  // ---------- Названия столбцов базы ----------
  var COL = {
    name: "Название", link: "Ссылка", docs: "Документация",
    origin: "Страна выпуска", coverage: "Покрываемая территория", region: "Регион",
    domain: "Область экспертизы", api: "API", type: "Тип системы",
    dev: "Разработчик", func: "Функциональность", latin: "Название латиницей"
  };
  var WORLD = "Весь мир", UNKNOWN = "Не раскрыто";

  // Порядок столбцов в карточке и в режиме «все столбцы».
  // Столбцы, которых нет в списке (новые в базе), добавляются в конец автоматически.
  var ORDER = ["Название", "Название латиницей", "Ссылка", "Область экспертизы", "Регион", "Покрываемая территория", "Города",
    "Функциональность", "Пользователи", "Тип данных", "API", "Стоимость",
    "Страна выпуска", "Тип системы", "Разработчик", "Источники данных", "Частота обновления", "Технологии",
    "Форматы и лицензии", "Особенности", "Документация", "Источники"];
  // Цвет назначается столбцу базы, а не отдельному тегу: все теги одного
  // столбца одного цвета. Природная приглушённая палитра: [фон, текст, цвет метки карты].
  var COLUMN_COLORS = {
    "Страна выпуска":         ["#f0e2d8", "#7a4630", "#a9653f"], // терракота
    "Покрываемая территория": ["#e3e9da", "#4a5d38", "#6f8a55"], // шалфей
    "Регион":                 ["#e9e2e8", "#5a4458", "#866a83"], // вереск
    "Область экспертизы":     ["#e0e6e8", "#3d5560", "#5f7d8a"], // сланец
    "Тип системы":            ["#f2e8d2", "#76581f", "#b08a3e"], // охра, песок
    "API":                    ["#dce8e2", "#30594b", "#4f8270"], // лишайник
    "Тип данных":             ["#e8e2db", "#5a4d42", "#857262"]  // камень
  };
  // Для новых столбцов базы, которых нет в списке выше.
  var EXTRA_COLORS = [
    ["#ebe8d3", "#5c5626", "#8a8240"], // мох
    ["#ece0dc", "#6b413a", "#94625a"], // глина
    ["#dfe5df", "#41513f", "#66785f"]  // хвоя
  ];
  var NEUTRAL = ["#ebe8e3", "#55504a", "#8a847b"];

  // ---------- Подготовка данных ----------
  var columns = {};
  DATA.columns.forEach(function (c) { columns[c.name] = c; });
  var order = ORDER.filter(function (n) { return columns[n]; })
    .concat(DATA.columns.map(function (c) { return c.name; }).filter(function (n) { return ORDER.indexOf(n) < 0; }));
  var titleCol = (DATA.columns.filter(function (c) { return c.type === "title"; })[0] || {}).name || COL.name;

  var extraIndex = 0;
  DATA.columns.forEach(function (c) {
    if (!COLUMN_COLORS[c.name] && c.options) COLUMN_COLORS[c.name] = EXTRA_COLORS[extraIndex++ % EXTRA_COLORS.length];
  });
  function colorOf(colName) { return COLUMN_COLORS[colName] || NEUTRAL; }
  function optionsOf(colName) {
    var c = columns[colName];
    return c && c.options ? c.options.map(function (o) { return o.name; }) : [];
  }
  function arr(v) { return Array.isArray(v) ? v : (v == null || v === "" ? [] : [v]); }
  function val(row, col) { return row.fields[col]; }

  var rows = DATA.rows.map(function (r, i) {
    r._i = i;
    var parts = [];
    Object.keys(r.fields).forEach(function (k) {
      var v = r.fields[k];
      // Поиск находит и русский, и английский текст на любом языке сайта.
      arr(v).forEach(function (x) { var e = enOf(x); parts.push(x); if (e !== x) parts.push(e); });
    });
    r._search = parts.join(" \n ").toLowerCase();
    return r;
  });

  // ---------- Заголовок ----------
  function renderHead() {
    var title = T(DATA.title || "Каталог GIS-систем");
    var gen = DATA.generated_at ? new Date(DATA.generated_at) : null;
    document.documentElement.lang = lang;
    document.title = title;
    document.getElementById("title").textContent = title;
    document.getElementById("meta").textContent = num(rows.length) + " " + plural(rows.length, L("systems")) +
      (gen ? " · " + L("updated") + (lang === "en"
        ? gen.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })
        : gen.toLocaleDateString("ru-RU")) : "");
    document.querySelectorAll("[data-i18n]").forEach(function (el) { el.textContent = L(el.getAttribute("data-i18n")); });
    document.querySelectorAll("[data-i18n-placeholder]").forEach(function (el) { el.placeholder = L(el.getAttribute("data-i18n-placeholder")); });
    document.querySelectorAll("[data-i18n-label]").forEach(function (el) { el.setAttribute("aria-label", L(el.getAttribute("data-i18n-label"))); });
    document.querySelectorAll("[data-lang]").forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.getAttribute("data-lang") === lang));
    });
  }

  // ---------- Утилиты ----------
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (ch) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
    });
  }
  function plural(n, forms) {
    var a = forms[0], b = forms[1], c = forms[2];
    if (lang === "en") return n === 1 ? a : b;
    var m10 = n % 10, m100 = n % 100;
    if (m10 === 1 && m100 !== 11) return a;
    if (m10 >= 2 && m10 <= 4 && (m100 < 10 || m100 >= 20)) return b;
    return c;
  }
  var URL_RE = /((?:https?:\/\/|www\.)[^\s<>"'«»;,]+)/g;
  function linkify(text) {
    var s = String(text), out = "", last = 0, m;
    URL_RE.lastIndex = 0;
    while ((m = URL_RE.exec(s))) {
      var url = m[1], trail = "";
      while (/[.),:!?\]]$/.test(url)) { trail = url.slice(-1) + trail; url = url.slice(0, -1); }
      out += esc(s.slice(last, m.index)) + linkHtml(url) + esc(trail);
      last = m.index + m[1].length;
    }
    return out + esc(s.slice(last));
  }
  function href(url) { return /^https?:\/\//i.test(url) ? url : "https://" + url; }
  // Сайты, перед открытием которых стоит предупредить посетителя (ключ — домен).
  var LINK_WARNINGS = {
    "pnot.gov.st": {
      en: "Caution: the bottom of this site contains unrelated spam links, including links to adult sites. Do not click them.",
      ru: "Осторожно: внизу этого сайта есть посторонние спам-ссылки, в том числе на сайты для взрослых. Не нажимайте на них."
    }
  };
  function linkWarning(url) {
    var m = /^https?:\/\/(?:www\.)?([^\/:?#]+)/i.exec(href(url));
    var w = m && LINK_WARNINGS[m[1].toLowerCase()];
    return w ? w[lang] : "";
  }
  function linkHtml(url, label) {
    var w = linkWarning(url);
    return '<a href="' + esc(href(url)) + '" target="_blank" rel="noopener noreferrer"' +
      (w ? ' class="warn-link" data-warn="' + esc(w) + '" aria-description="' + esc(w) + '"' : "") + ">" +
      esc(label || url) + (w ? '<span class="warn-mark" aria-hidden="true">⚠</span>' : "") + "</a>";
  }
  function isUrl(v) { return /^\S+\.\S+$/.test(v); }
  function shortUrl(url) {
    return String(url).replace(/^https?:\/\//, "").replace(/^www\./, "").replace(/\/$/, "");
  }
  function tag(colName, value) {
    var p = colorOf(colName);
    return '<span class="tag" title="' + esc(T(colName)) + '" style="background:' + p[0] + ";color:" + p[1] + '">' + esc(T(value)) + "</span>";
  }
  function none() { return '<span class="none">—</span>'; }

  function renderValue(colName, v, mode) {
    var c = columns[colName] || { type: "rich_text" };
    if (v == null || v === "" || (Array.isArray(v) && !v.length)) return none();
    if (c.type === "multi_select" || c.type === "select" || c.type === "status") {
      return arr(v).map(function (x) { return tag(colName, x); }).join("");
    }
    if (c.type === "url" && !isUrl(v)) return esc(T(v));
    if (c.type === "url") return linkHtml(v, mode === "short" ? shortUrl(v) : v);
    if (c.type === "title") return esc(T(v));
    if (Array.isArray(v)) return esc(v.map(T).join(", "));
    return linkify(T(v));
  }

  // ---------- Состояние фильтров ----------
  var state = {
    q: "", origin: [], domain: [], region: [], coverage: [], api: [], type: [],
    includeGlobal: true, sort: "Страна выпуска", view: "cards", country: null
  };

  function matches(r, skip) {
    if (state.q && r._search.indexOf(state.q) < 0) return false;
    function anyOf(key, col) {
      if (skip === key || !state[key].length) return true;
      var have = arr(val(r, col));
      return state[key].some(function (x) { return have.indexOf(x) >= 0; });
    }
    if (!anyOf("origin", COL.origin)) return false;
    if (!anyOf("domain", COL.domain)) return false;
    if (!anyOf("api", COL.api)) return false;
    if (!anyOf("type", COL.type)) return false;
    var isGlobal = arr(val(r, COL.region)).indexOf(WORLD) >= 0 || arr(val(r, COL.coverage)).indexOf(WORLD) >= 0;
    if (skip !== "region" && state.region.length) {
      var ok = state.region.some(function (x) { return arr(val(r, COL.region)).indexOf(x) >= 0; });
      if (!ok && !(state.includeGlobal && isGlobal)) return false;
    }
    if (skip !== "coverage" && state.coverage.length) {
      var ok2 = state.coverage.some(function (x) { return arr(val(r, COL.coverage)).indexOf(x) >= 0; });
      if (!ok2 && !(state.includeGlobal && isGlobal)) return false;
    }
    return true;
  }
  function filtered(skip) { return rows.filter(function (r) { return matches(r, skip); }); }
  function counts(key, col) {
    var m = {};
    filtered(key).forEach(function (r) { arr(val(r, col)).forEach(function (x) { m[x] = (m[x] || 0) + 1; }); });
    return m;
  }

  function toggle(list, v) { var i = list.indexOf(v); if (i >= 0) list.splice(i, 1); else list.push(v); }

  // ---------- Раскрывающийся список с поиском ----------
  var openPop = null;
  function multiSelect(elId, key, col, optionsFn, placeholder) {
    var el = document.getElementById(elId);
    el.innerHTML = '<button type="button" class="ms-btn"></button><div class="ms-pop" hidden>' +
      (optionsFn().length > 8 ? '<input type="search">' : "") +
      '<div class="ms-list"></div></div><div class="ms-selected"></div>';
    var btn = el.querySelector(".ms-btn"), pop = el.querySelector(".ms-pop"),
      input = pop.querySelector("input[type=search]") || { value: "", focus: function () {}, addEventListener: function () {} }, list = pop.querySelector(".ms-list"), sel = el.querySelector(".ms-selected");

    function renderList() {
      var c = counts(key, col), q = input.value.trim().toLowerCase();
      var opts = optionsFn().filter(function (o) { return !q || o.toLowerCase().indexOf(q) >= 0 || enOf(o).toLowerCase().indexOf(q) >= 0; });
      list.innerHTML = opts.length ? opts.map(function (o) {
        var on = state[key].indexOf(o) >= 0;
        return '<label class="ms-opt' + (c[o] ? "" : " zero") + '"><input type="checkbox" data-v="' + esc(o) + '"' +
          (on ? " checked" : "") + '><span class="ms-label">' + esc(T(o)) + '</span><span class="n">' + (c[o] || 0) + "</span></label>";
      }).join("") : '<p class="hint">' + L("noOptions") + "</p>";
    }
    function render() {
      var n = state[key].length;
      input.placeholder = L("find");
      btn.innerHTML = n ? L("selected") + n : '<span class="placeholder">' + esc(L(placeholder)) + "</span>";
      sel.innerHTML = state[key].map(function (o) {
        return '<span class="pill" data-v="' + esc(o) + '" title="' + L("remove") + '">' + esc(T(o)) + "</span>";
      }).join("");
      if (!pop.hidden) renderList();
    }
    btn.addEventListener("click", function (e) {
      e.stopPropagation();
      var willOpen = pop.hidden;
      closePops();
      if (willOpen) { pop.hidden = false; openPop = pop; input.value = ""; renderList(); input.focus(); }
    });
    pop.addEventListener("click", function (e) { e.stopPropagation(); });
    input.addEventListener("input", renderList);
    list.addEventListener("change", function (e) {
      if (!e.target.matches("input[type=checkbox]")) return;
      toggle(state[key], e.target.getAttribute("data-v"));
      if (key === "region") pruneCoverage();
      update();
    });
    sel.addEventListener("click", function (e) {
      var t = e.target.closest("[data-v]"); if (!t) return;
      toggle(state[key], t.getAttribute("data-v"));
      if (key === "region") pruneCoverage();
      update();
    });
    return render;
  }
  function closePops() {
    document.querySelectorAll(".ms-pop").forEach(function (p) { p.hidden = true; });
    openPop = null;
  }
  document.addEventListener("click", closePops);
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") { closePops(); closeDrawer(); } });

  // Страны покрытия: при выбранном регионе показываем только страны этого региона.
  function coverageOptions() {
    var all = optionsOf(COL.coverage).filter(function (o) { return o !== WORLD; });
    if (!state.region.length) return all;
    return all.filter(function (country) {
      if (GEO[country] && state.region.indexOf(GEO[country][2]) >= 0) return true;
      return rows.some(function (r) {
        return arr(val(r, COL.coverage)).indexOf(country) >= 0 &&
          state.region.some(function (g) { return arr(val(r, COL.region)).indexOf(g) >= 0; }) &&
          arr(val(r, COL.region)).filter(function (g) { return g !== WORLD; }).length === 1;
      });
    });
  }
  function pruneCoverage() {
    var allowed = coverageOptions();
    state.coverage = state.coverage.filter(function (c) { return allowed.indexOf(c) >= 0; });
  }

  var renderers = [
    multiSelect("f-origin", "origin", COL.origin, function () { return optionsOf(COL.origin); }, "allCountries"),
    multiSelect("f-domain", "domain", COL.domain, function () { return optionsOf(COL.domain); }, "allDomains"),
    multiSelect("f-coverage", "coverage", COL.coverage, coverageOptions, "allCountries"),
    multiSelect("f-region", "region", COL.region, function () { return optionsOf(COL.region); }, "allRegions"),
    multiSelect("f-api", "api", COL.api, function () { return optionsOf(COL.api); }, "anyApi"),
    multiSelect("f-type", "type", COL.type, function () { return optionsOf(COL.type); }, "allTypes")
  ];

  document.getElementById("f-global").addEventListener("change", function (e) { state.includeGlobal = e.target.checked; update(); });
  var qTimer;
  document.getElementById("q").addEventListener("input", function (e) {
    clearTimeout(qTimer);
    qTimer = setTimeout(function () { state.q = e.target.value.trim().toLowerCase(); update(); }, 120);
  });
  document.getElementById("reset").addEventListener("click", function () {
    ["origin", "domain", "region", "coverage", "api", "type"].forEach(function (k) { state[k] = []; });
    state.q = ""; document.getElementById("q").value = "";
    state.includeGlobal = true; document.getElementById("f-global").checked = true;
    update();
  });
  document.getElementById("filters-toggle").addEventListener("click", function () {
    document.getElementById("filters").classList.toggle("show");
  });

  // ---------- Карточки ----------
  var cardsEl = document.getElementById("cards");
  // Какие столбцы-теги показывать на карточке и в каком порядке.
  var GEO_TAGS = [COL.origin, COL.region, COL.coverage];
  var CARD_TAGS = [COL.type, COL.api, COL.domain];
  var MAX_TAGS = 6;
  document.getElementById("sort").addEventListener("change", function (e) { state.sort = e.target.value; renderCards(); });

  function sortKey(r, col) {
    var v = val(r, col);
    return (Array.isArray(v) ? v.map(T).join(", ") : v == null ? "" : T(String(v))).toLowerCase();
  }
  function renderCards() {
    var list = filtered();
    if (state.sort) {
      list.sort(function (a, b) {
        var x = sortKey(a, state.sort), y = sortKey(b, state.sort);
        if (!x && y) return 1; if (x && !y) return -1;
        return x.localeCompare(y, lang) || sortKey(a, titleCol).localeCompare(sortKey(b, titleCol), lang);
      });
    }
    cardsEl.innerHTML = list.map(cardHtml).join("");
    document.getElementById("empty").hidden = list.length > 0;
  }
  function cardHtml(r) {
    var dev = val(r, COL.dev), func = val(r, COL.func), l = val(r, COL.link), d = val(r, COL.docs);
    function tagsOf(c) {
      var vals = arr(val(r, c));
      if (!vals.length) return "";
      var shown = vals.slice(0, MAX_TAGS).map(function (x) {
        return c === COL.api ? tag(c, "API: " + T(x)) : tag(c, x);
      }).join("");
      if (vals.length > MAX_TAGS) shown += '<span class="tag more-tag">+' + (vals.length - MAX_TAGS) + "</span>";
      return shown;
    }
    var geo = GEO_TAGS.filter(function (c) { return columns[c]; }).map(function (c) {
      var t = tagsOf(c);
      return t ? '<div class="geo-row"><span class="geo-label">' + esc(T(c)) + ":</span> " + t + "</div>" : "";
    }).join("");
    var rest = CARD_TAGS.filter(function (c) { return columns[c]; }).map(function (c) {
      var t = tagsOf(c);
      return t ? '<div class="tag-row">' + t + "</div>" : "";
    }).join("");
    var tags = (geo ? '<div class="card-geo">' + geo + "</div>" : "") + (rest ? '<div class="card-tags">' + rest + "</div>" : "");
    var links = [];
    if (l) links.push(linkHtml(l, L("site")));
    if (d && d !== l && isUrl(d)) links.push(linkHtml(d, L("docs")));
    return '<article class="card" data-i="' + r._i + '" tabindex="0">' +
      "<h3>" + esc(T(val(r, titleCol)) || L("untitled")) + "</h3>" + latinHtml(r) +
      (func ? '<p class="card-desc">' + esc(T(func)) + "</p>" : "") +
      '<div class="card-bottom">' + tags + "</div>" +
      '<div class="card-foot">' + links.join("") + '<button type="button" class="more">' + L("more") + '</button></div>' +
      "</article>";
  }
  cardsEl.addEventListener("click", function (e) {
    if (e.target.closest("a")) return;
    var c = e.target.closest(".card"); if (!c) return;
    openDrawer(rows[+c.getAttribute("data-i")]);
  });
  cardsEl.addEventListener("keydown", function (e) {
    if (e.key !== "Enter") return;
    var c = e.target.closest(".card"); if (c) openDrawer(rows[+c.getAttribute("data-i")]);
  });

  function latinHtml(r) {
    var name = val(r, titleCol) || "";
    // В английской версии под переведённым названием показываем исходное.
    if (T(name) !== name) return '<p class="card-latin">' + esc(name) + "</p>";
    var t = val(r, COL.latin);
    if (t && !/[^\u0000-\u024F\u0400-\u04FF\u1E00-\u1EFF\u2000-\u206F«»—–’ʻʼ]/.test(name)) t = "";
    return t ? '<p class="card-latin">' + esc(t) + "</p>" : "";
  }

  // ---------- Карточка сервиса ----------
  var drawer = document.getElementById("drawer"), backdrop = document.getElementById("backdrop");
  var drawerRow = null;
  function openDrawer(r, keepScroll) {
    drawerRow = r;
    document.getElementById("drawer-body").innerHTML =
      "<h2>" + esc(T(val(r, titleCol)) || L("untitled")) + "</h2>" + latinHtml(r) +
      "<dl>" + order.filter(function (c) { return c !== titleCol && c !== COL.latin; }).map(function (c) {
        return "<dt>" + esc(T(c)) + "</dt><dd>" + renderValue(c, val(r, c)) + "</dd>";
      }).join("") + "</dl>";
    drawer.classList.add("open"); drawer.setAttribute("aria-hidden", "false");
    backdrop.hidden = false;
    if (!keepScroll) drawer.scrollTop = 0;
  }
  function closeDrawer() {
    drawerRow = null;
    drawer.classList.remove("open"); drawer.setAttribute("aria-hidden", "true");
    backdrop.hidden = true;
  }
  document.getElementById("drawer-close").addEventListener("click", closeDrawer);
  backdrop.addEventListener("click", closeDrawer);

  // ---------- Карта ----------
  // Локальная векторная карта Natural Earth 1:50m (assets/map/world-50m.js), d3 + topojson.
  // Ничего не грузится из интернета, поэтому карта работает всегда.
  var MAP = null;
  var MAX_ZOOM = 24;
  // Картограмма: чем больше сервисов в стране, тем темнее цвет. Границы классов постоянные,
  // чтобы оттенок значил одно и то же при любых фильтрах. [от, подпись, заливка, цвет цифры]
  var CLASSES = [
    [1, "1", "#d3dbe5", "#0e3866"],
    [2, "2–4", "#b5c1d1", "#0e3866"],
    [5, "5–9", "#93a5bb", "#0a2647"],
    [10, "10–24", "#637c9b", "#ffffff"],
    [25, "25–49", "#3c5e84", "#ffffff"],
    [50, null, "#0e3866", "#ffffff"]
  ];
  function classOf(n) {
    for (var i = CLASSES.length - 1; i >= 0; i--) if (n >= CLASSES[i][0]) return CLASSES[i];
    return null;
  }
  // Точка метки этих стран попадает в море, поэтому контур задан по имени в Natural Earth.
  var SHAPE_NAMES = {
    "Индонезия": "Indonesia", "Филиппины": "Philippines", "Гаити": "Haiti", "Гонконг": "Hong Kong",
    "Макао": "Macao", "Науру": "Nauru", "Маршалловы острова": "Marshall Is.", "Бермуды": "Bermuda", "Монако": "Monaco"
  };
  function byOrigin(list) {
    var m = {};
    list.forEach(function (r) {
      arr(val(r, COL.origin)).forEach(function (c) { (m[c] = m[c] || []).push(r); });
    });
    return m;
  }
  function initMap() {
    if (MAP) return true;
    var el = document.getElementById("map");
    if (!window.d3 || !window.topojson || !window.WORLD_TOPO) {
      el.innerHTML = '<p class="empty">' + L("noMapFiles") + "</p>";
      return false;
    }
    var w = el.clientWidth || 800, h = el.clientHeight || 500;
    var feats = topojson.feature(WORLD_TOPO, WORLD_TOPO.objects.countries).features
      .filter(function (f) { return f.properties.name !== "Antarctica"; });
    var projection = d3.geoNaturalEarth1().fitExtent([[12, 12], [w - 12, h - 12]], { type: "FeatureCollection", features: feats });
    var path = d3.geoPath(projection);

    // Связь «страна из базы» ↔ полигон: ищем полигон, в который попадает точка метки.
    var featureOf = {}, nameOf = new Map();
    Object.keys(GEO).forEach(function (name) {
      var pt = [GEO[name][1], GEO[name][0]];
      for (var i = 0; i < feats.length; i++) {
        if (SHAPE_NAMES[name] ? feats[i].properties.name === SHAPE_NAMES[name] : d3.geoContains(feats[i], pt)) {
          // Контур принадлежит первой стране: Реюньон, например, внутри контура Франции и показан точкой.
          if (!nameOf.has(feats[i])) { featureOf[name] = feats[i]; nameOf.set(feats[i], name); }
          break;
        }
      }
    });

    el.innerHTML = "";
    var wrap = d3.select(el);
    var svg = wrap.append("svg").attr("class", "world").attr("viewBox", "0 0 " + w + " " + h)
      .attr("preserveAspectRatio", "xMidYMid meet");
    var root = svg.append("g");
    var land = root.append("g").attr("class", "land");
    var pins = root.append("g").attr("class", "pins");
    // Контур страны под курсором рисуется отдельным слоем поверх всех стран, точек и цифр.
    var outline = root.append("path").attr("class", "outline").style("display", "none");
    function showOutline(f) {
      if (MAP.counts[nameOf.get(f)]) outline.attr("d", path(f)).style("display", null);
      else hideOutline();
    }
    function hideOutline() { outline.style("display", "none"); }
    var tip = wrap.append("div").attr("class", "map-tip").style("display", "none");
    var ctrl = wrap.append("div").attr("class", "map-ctrl");
    wrap.append("div").attr("class", "map-credit").text("Natural Earth");
    var legend = wrap.append("div").attr("class", "map-legend");
    function renderLabels() {
      legend.html("<b>" + L("legend") + "</b>" +
        CLASSES.map(function (c) { return '<span><i style="background:' + c[2] + '"></i>' + (c[1] || L("legendMax")) + "</span>"; }).join("") +
        '<span><i class="zero"></i>' + L("legendNone") + "</span>");
      ctrl.selectAll("button").attr("title", function () { return L(this.getAttribute("data-t")); });
    }

    land.selectAll("path").data(feats).enter().append("path")
      .attr("class", "country").attr("d", path)
      .on("mousemove", function (e, f) { showTip(e, nameOf.has(f) ? T(nameOf.get(f)) : f.properties.name, f); })
      .on("mouseenter", function (e, f) { showOutline(f); })
      .on("mouseleave", function () { hideTip(); hideOutline(); })
      .on("click", function (e, f) {
        var n = nameOf.get(f);
        if (n && MAP.counts[n]) showCountry(n);
      });

    var k = 1;
    var zoom = d3.zoom().scaleExtent([1, MAX_ZOOM]).translateExtent([[0, 0], [w, h]])
      .on("zoom", function (e) {
        k = e.transform.k;
        root.attr("transform", e.transform);
        layoutPins();
      });
    svg.call(zoom).on("dblclick.zoom", null);

    ctrl.append("button").attr("type", "button").attr("data-t", "zoomIn").text("+")
      .on("click", function () { svg.transition().duration(250).call(zoom.scaleBy, 1.8); });
    ctrl.append("button").attr("type", "button").attr("data-t", "zoomOut").text("−")
      .on("click", function () { svg.transition().duration(250).call(zoom.scaleBy, 1 / 1.8); });
    ctrl.append("button").attr("type", "button").attr("data-t", "world").attr("class", "home").text("⌂")
      .on("click", function () { svg.transition().duration(400).call(zoom.transform, d3.zoomIdentity); });

    function pinTransform(d) { return "translate(" + d.x + "," + d.y + ") scale(" + (1 / k) + ")"; }
    // Размер самой большой части страны на экране (без заморских территорий).
    function shapeSize(f) {
      var g = f.geometry, best = [0, 0], area = 0;
      (g.type === "MultiPolygon" ? g.coordinates : [g.coordinates]).forEach(function (c) {
        var p = { type: "Polygon", coordinates: c }, a = path.area(p);
        if (a > area) { var b = path.bounds(p); area = a; best = [b[1][0] - b[0][0], b[1][1] - b[0][1]]; }
      });
      return best;
    }
    // Цифра видна, только если помещается в страну и не задевает другие; слишком мелкие страны показаны точкой.
    function layoutPins() {
      var placed = [];
      pins.selectAll(".pin-g").attr("transform", pinTransform).each(function (d) {
        var dot = Math.max(d.size[0], d.size[1]) * k < 7;
        var tw = String(d.n).length * 7 + 6, x = d.x * k, y = d.y * k;
        var fits = !dot && d.size[0] * k > tw + 4 && d.size[1] * k > 17 && !placed.some(function (p) {
          return Math.abs(p[0] - x) < (p[2] + tw) / 2 && Math.abs(p[1] - y) < 14;
        });
        if (fits) placed.push([x, y, tw]);
        d3.select(this).classed("dot", dot).classed("label", fits);
      });
    }
    function showTip(e, text, f) {
      var n = f ? MAP.counts[nameOf.get(f)] : null;
      var r = el.getBoundingClientRect();
      tip.style("display", "block")
        .html(esc(text) + (n ? " · " + n + " " + plural(n, L("services")) : ""))
        .style("left", (e.clientX - r.left + 12) + "px").style("top", (e.clientY - r.top + 12) + "px");
    }
    function hideTip() { tip.style("display", "none"); }

    MAP = {
      svg: svg, land: land, pins: pins, zoom: zoom, path: path, projection: projection,
      featureOf: featureOf, nameOf: nameOf, w: w, h: h, counts: {},
      layoutPins: layoutPins, shapeSize: shapeSize, showTip: showTip, hideTip: hideTip, renderLabels: renderLabels
    };
    renderLabels();
    return true;
  }
  function zoomToCountry(country) {
    var f = MAP.featureOf[country];
    var t;
    if (f) {
      var b = MAP.path.bounds(f), dx = b[1][0] - b[0][0], dy = b[1][1] - b[0][1];
      var cx = (b[0][0] + b[1][0]) / 2, cy = (b[0][1] + b[1][1]) / 2;
      var scale = Math.max(1, Math.min(MAX_ZOOM, 0.8 / Math.max(dx / MAP.w, dy / MAP.h)));
      // Страны, которые пересекают край карты (США, Россия), не приближаем слишком сильно.
      if (dx > MAP.w * 0.6) scale = 1.6;
      t = d3.zoomIdentity.translate(MAP.w / 2, MAP.h / 2).scale(scale).translate(-cx, -cy);
    } else if (GEO[country]) {
      var p = MAP.projection([GEO[country][1], GEO[country][0]]);
      t = d3.zoomIdentity.translate(MAP.w / 2, MAP.h / 2).scale(6).translate(-p[0], -p[1]);
    }
    if (t) MAP.svg.transition().duration(600).call(MAP.zoom.transform, t);
  }
  function renderMap() {
    if (!initMap()) return;
    var groups = byOrigin(filtered()), offMap = [], data = [];
    MAP.counts = {};
    Object.keys(groups).forEach(function (country) {
      var g = GEO[country];
      MAP.counts[country] = groups[country].length;
      if (!g) { offMap.push(country); return; }
      var p = MAP.projection([g[1], g[0]]);
      var f = MAP.featureOf[country];
      data.push({ country: country, n: groups[country].length, x: p[0], y: p[1], size: f ? MAP.shapeSize(f) : [0, 0] });
    });
    data.sort(function (a, b) { return b.n - a.n; });

    MAP.land.selectAll("path.country")
      .classed("has", function (f) { var n = MAP.nameOf.get(f); return !!(n && MAP.counts[n]); })
      .classed("active", function (f) { return !!state.country && MAP.nameOf.get(f) === state.country; })
      .style("fill", function (f) { var c = classOf(MAP.counts[MAP.nameOf.get(f)] || 0); return c ? c[2] : null; })
      .filter(".active").raise();

    var sel = MAP.pins.selectAll(".pin-g").data(data, function (d) { return d.country; });
    sel.exit().remove();
    var enter = sel.enter().append("g").attr("class", "pin-g")
      .on("click", function (e, d) { e.stopPropagation(); showCountry(d.country); })
      .on("mousemove", function (e, d) { MAP.showTip(e, T(d.country) + " · " + d.n + " " + plural(d.n, L("services"))); })
      .on("mouseenter", function () { if (this.nextSibling) d3.select(this).raise(); })
      .on("mouseleave", function () { MAP.hideTip(); });
    enter.append("circle").attr("class", "hit").attr("r", 6);
    enter.append("circle").attr("class", "mark").attr("r", 4.5);
    enter.append("text").attr("text-anchor", "middle").attr("dy", "0.35em");
    var all = enter.merge(sel);
    all.classed("active", function (d) { return d.country === state.country; });
    all.select(".mark").style("fill", function (d) { return classOf(d.n)[2]; });
    all.select("text").text(function (d) { return d.n; })
      .style("fill", function (d) { return classOf(d.n)[3]; }).style("stroke", function (d) { return classOf(d.n)[2]; });
    all.order();
    MAP.layoutPins();

    var note = document.getElementById("map-note");
    note.innerHTML = offMap.length ? L("offMap") +
      offMap.map(function (c) {
        return '<button type="button" data-c="' + esc(c) + '">' + esc(T(c)) + " (" + groups[c].length + ")</button>";
      }).join(", ") : "";
    if (state.country) showCountry(state.country, true);
  }
  document.getElementById("map-note").addEventListener("click", function (e) {
    var b = e.target.closest("[data-c]"); if (b) showCountry(b.getAttribute("data-c"));
  });
  function showCountry(country, silent) {
    var prev = state.country;
    state.country = country;
    var list = byOrigin(filtered())[country] || [];
    var panel = document.getElementById("map-panel");
    panel.innerHTML = "<h2>" + tag(COL.origin, country) + "</h2>" +
      '<p class="muted">' + L("madeIn") + list.length + " " + plural(list.length, L("services")) + "</p>" +
      (list.length ? "" : '<p class="muted">' + L("noneNow") + "</p>") +
      list.map(function (r) {
        var l = val(r, COL.link), f = T(val(r, COL.func));
        return '<div class="svc"><h4>' + esc(T(val(r, titleCol))) + "</h4>" + latinHtml(r) +
          "<p>" + renderValue(COL.type, val(r, COL.type)) + arr(val(r, COL.api)).map(function (x) { return tag(COL.api, "API: " + T(x)); }).join("") + "</p>" +
          "<p>" + renderValue(COL.domain, val(r, COL.domain)) + "</p>" +
          (f ? '<p class="muted">' + esc(String(f).length > 220 ? String(f).slice(0, 220) + "…" : f) + "</p>" : "") +
          "<p>" + (l ? linkHtml(l, shortUrl(l)) + " · " : "") +
          '<button type="button" class="more" data-i="' + r._i + '">' + L("more") + '</button></p></div>';
      }).join("");
    if (!silent) { if (prev !== country) renderMap(); if (MAP) zoomToCountry(country); }
  }
  document.getElementById("map-panel").addEventListener("click", function (e) {
    var b = e.target.closest(".more"); if (b) openDrawer(rows[+b.getAttribute("data-i")]);
  });

  // ---------- Предупреждение при наведении на ссылку ----------
  var warnTip = document.createElement("div");
  warnTip.className = "warn-tip";
  warnTip.setAttribute("role", "tooltip");
  warnTip.hidden = true;
  document.body.appendChild(warnTip);
  function showWarn(e) {
    var a = e.target.closest && e.target.closest(".warn-link");
    if (!a) return;
    warnTip.textContent = a.getAttribute("data-warn");
    warnTip.hidden = false;
    var b = a.getBoundingClientRect(), h = warnTip.offsetHeight, w = warnTip.offsetWidth;
    warnTip.style.left = Math.max(8, Math.min(b.left, window.innerWidth - w - 8)) + "px";
    warnTip.style.top = (b.top - h - 8 >= 8 ? b.top - h - 8 : b.bottom + 8) + "px";
  }
  function hideWarn(e) {
    var a = e.target.closest && e.target.closest(".warn-link");
    if (a && !a.contains(e.relatedTarget)) warnTip.hidden = true;
  }
  document.addEventListener("mouseover", showWarn);
  document.addEventListener("focusin", showWarn);
  document.addEventListener("mouseout", hideWarn);
  document.addEventListener("focusout", hideWarn);
  window.addEventListener("scroll", function () { warnTip.hidden = true; }, true);

  // ---------- Вкладки ----------
  document.querySelectorAll(".tab").forEach(function (t) {
    t.addEventListener("click", function () {
      state.view = t.getAttribute("data-view");
      document.querySelectorAll(".tab").forEach(function (x) { x.classList.toggle("active", x === t); });
      document.getElementById("view-cards").hidden = state.view !== "cards";
      document.getElementById("view-map").hidden = state.view !== "map";
      document.getElementById("sort-wrap").style.visibility = state.view === "cards" ? "visible" : "hidden";
      try { history.replaceState(null, "", state.view === "map" ? "#karta" : location.pathname + location.search); } catch (e) { /* file:// */ }
      update();
    });
  });

  // ---------- Переключатель языка ----------
  document.querySelectorAll("[data-lang]").forEach(function (b) {
    b.addEventListener("click", function () {
      var next = b.getAttribute("data-lang");
      if (next === lang) return;
      lang = next;
      try { localStorage.setItem("gis-lang", lang); } catch (e) { /* хранилище закрыто */ }
      renderHead();
      if (MAP) MAP.renderLabels();
      if (state.country && state.view !== "map") showCountry(state.country, true);
      update();
      if (drawerRow) openDrawer(drawerRow, true);
    });
  });

  // ---------- Обновление ----------
  function update() {
    renderers.forEach(function (fn) { fn(); });
    var n = filtered().length;
    document.getElementById("count").textContent = lang === "en"
      ? "Showing " + num(n) + " of " + num(rows.length) : "Показано " + n + " из " + rows.length;
    if (state.view === "cards") renderCards(); else renderMap();
  }

  // Старые ссылки вида #cards совпадали с id блока, и браузер прокручивал к нему страницу.
  if (/^#(cards|table)$/.test(location.hash)) {
    try { history.replaceState(null, "", location.pathname + location.search); } catch (e) { /* file:// */ }
    window.scrollTo(0, 0);
  }
  document.getElementById("sort").value = state.sort;
  renderHead();
  update();
  if (location.hash === "#karta" || location.hash === "#map") document.querySelector('.tab[data-view="map"]').click();
})();
