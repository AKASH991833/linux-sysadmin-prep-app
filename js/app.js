/* Linux Prep - offline learning + interview practice app */
(function () {
  "use strict";
  var C = window.CONTENT;
  var TOPICS = C.topics;
  var BY = {};
  TOPICS.forEach(function (t) { BY[t.id] = t; });
  var LS = "linuxprep.v2";
  var OLD_LS = "linuxprep.v1";
  var DEF = { theme: null, answered: {}, seen: {}, bookmarks: [], last: null };

  function load() {
    try {
      var raw = localStorage.getItem(LS);
      if (!raw) {
        // v1 stored a tapped option index, and v1.0.1 reorders every question's options,
        // so old answers would point at the wrong option. Keep bookmarks, theme and the
        // last topic; drop the answered map and the read markers.
        var legacy = localStorage.getItem(OLD_LS);
        if (legacy) {
          var old = JSON.parse(legacy), carried = JSON.parse(JSON.stringify(DEF));
          carried.theme = old.theme || null;
          carried.bookmarks = Array.isArray(old.bookmarks) ? old.bookmarks : [];
          carried.last = old.last || null;
          try { localStorage.setItem(LS, JSON.stringify(carried)); } catch (e) {}
          return carried;
        }
        return JSON.parse(JSON.stringify(DEF));
      }
      var s = JSON.parse(raw);
      Object.keys(DEF).forEach(function (k) { if (s[k] === undefined) s[k] = DEF[k]; });
      return s;
    } catch (e) { return JSON.parse(JSON.stringify(DEF)); }
  }
  var S = load();
  function save() { try { localStorage.setItem(LS, JSON.stringify(S)); } catch (e) {} }

  /* ---------------- icons ---------------- */
  var P = {
    terminal: '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M7 9l3 3-3 3M13 15h4"/>',
    folder: '<path d="M3 7a2 2 0 012-2h4l2 2h6a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2z"/>',
    file: '<path d="M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8z"/><path d="M14 3v5h5"/>',
    lock: '<rect x="4" y="10" width="16" height="11" rx="2.5"/><path d="M8 10V7a4 4 0 018 0v3"/>',
    users: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><path d="M16 5.5a3 3 0 010 5.8M17 20c0-2.2-.7-4.2-1.8-5.5"/>',
    disk: '<ellipse cx="12" cy="6" rx="8" ry="3"/><path d="M4 6v6c0 1.7 3.6 3 8 3s8-1.3 8-3V6"/><path d="M4 12v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6"/>',
    layers: '<path d="M12 3l9 5-9 5-9-5 9-5z"/><path d="M3 12l9 5 9-5"/><path d="M3 16.5l9 5 9-5"/>',
    network: '<rect x="9" y="3" width="6" height="5" rx="1.5"/><rect x="2" y="16" width="6" height="5" rx="1.5"/><rect x="16" y="16" width="6" height="5" rx="1.5"/><path d="M12 8v4M5 16v-2h14v2"/>',
    cpu: '<rect x="6" y="6" width="12" height="12" rx="2.5"/><rect x="10" y="10" width="4" height="4" rx="1"/><path d="M9 2v3M15 2v3M9 19v3M15 19v3M2 9h3M2 15h3M19 9h3M19 15h3"/>',
    gear: '<circle cx="12" cy="12" r="3.2"/><path d="M19.4 15a1.7 1.7 0 00.3 1.9l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-2.9 1.2 2 2 0 11-4 0 1.7 1.7 0 00-2.9-1.2l-.1.1a2 2 0 11-2.8-2.8l.1-.1A1.7 1.7 0 003 15a2 2 0 010-4 1.7 1.7 0 001.2-2.9l-.1-.1a2 2 0 112.8-2.8l.1.1A1.7 1.7 0 009 4.6a2 2 0 014 0 1.7 1.7 0 002.9 1.2l.1-.1a2 2 0 112.8 2.8l-.1.1A1.7 1.7 0 0021 11a2 2 0 010 4z"/>',
    box: '<path d="M21 8l-9-5-9 5 9 5 9-5z"/><path d="M3 8v8l9 5 9-5V8"/><path d="M12 13v8"/>',
    shield: '<path d="M12 3l8 3v6c0 5-3.4 8.2-8 9-4.6-.8-8-4-8-9V6l8-3z"/>',
    key: '<circle cx="8" cy="12" r="4"/><path d="M12 12h9M17 12v4M20 12v3"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z"/>',
    wifi: '<path d="M2.5 9a15 15 0 0119 0M5.5 12.5a10.5 10.5 0 0113 0M8.5 16a6 6 0 017 0"/><circle cx="12" cy="19.5" r="1.2" fill="currentColor" stroke="none"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5.5l3.5 2"/>',
    code: '<path d="M8 8l-4 4 4 4M16 8l4 4-4 4M14 5l-4 14"/>',
    filetext: '<path d="M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>',
    activity: '<path d="M3 12h4l3 8 4-16 3 8h4"/>',
    shieldcheck: '<path d="M12 3l8 3v6c0 5-3.4 8.2-8 9-4.6-.8-8-4-8-9V6l8-3z"/><path d="M9 12l2.2 2.2L15.5 10"/>',
    archive: '<rect x="3" y="4" width="18" height="4.5" rx="1.5"/><path d="M5 8.5V19a2 2 0 002 2h10a2 2 0 002-2V8.5"/><path d="M10 13h4"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M16.5 16.5L21 21"/>',
    bookmark: '<path d="M6 4h12v17l-6-4-6 4z"/>',
    book: '<path d="M4 5.5A2.5 2.5 0 016.5 3H20v15H6.5A2.5 2.5 0 004 20.5z"/><path d="M4 20.5A2.5 2.5 0 016.5 18H20v3H6.5"/>',
    bolt: '<path d="M13 2L4.5 13.5H11l-1 8.5 8.5-11.5H12z"/>',
    chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    chev: '<path d="M9 6l6 6-6 6"/>',
    back: '<path d="M15 6l-6 6 6 6"/>',
    check: '<path d="M4 12.5l5 5L20 6.5"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    speaker: '<path d="M4 10v4h3l5 4V6L7 10z"/><path d="M16 9a4 4 0 010 6M19 6.5a7.5 7.5 0 010 11"/>',
    moon: '<path d="M20 14.5A8.5 8.5 0 019.5 4a8.5 8.5 0 1010.5 10.5z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M19 5l-1.5 1.5M6.5 17.5L5 19"/>',
    refresh: '<path d="M20 12a8 8 0 10-2.6 5.9"/><path d="M20 5v6h-6"/>',
    arrow: '<path d="M5 12h13M13 6l6 6-6 6"/>'
  };
  function ic(n, s, sw) {
    return '<svg width="' + (s || 20) + '" height="' + (s || 20) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' + (sw || 1.8) + '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (P[n] || P.file) + '</svg>';
  }
  var TILE = ["#E8EEFF|#1D4ED8", "#FFF1E5|#B54708", "#EEE9FF|#5B24E0", "#E7F8EE|#0E8A45", "#FFE9E9|#C02626", "#E6F6FA|#0E7490", "#F1ECFF|#6D28D9", "#EAF3FF|#1E40AF", "#FFF6DC|#92400E", "#E9F7EF|#166534", "#FDEBF3|#9D174D", "#E8F1FF|#1D4ED8"];
  function tileStyle(i) { var p = TILE[i % TILE.length].split("|"); return "background:" + p[0] + ";color:" + p[1]; }

  /* ---------------- helpers ---------------- */
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function qTotal(t) { return t.qa.length + t.mcq.length; }
  function doneCount(t) {
    var a = S.answered[t.id] || {}, s = S.seen[t.id] || {};
    return Object.keys(a).length + Object.keys(s).length;
  }
  function pct(a, b) { return b ? Math.min(100, Math.round((a / b) * 100)) : 0; }
  function bm(type, tid, idx) { return type + ":" + tid + ":" + idx; }
  function isBm(type, tid, idx) { return S.bookmarks.indexOf(bm(type, tid, idx)) !== -1; }
  function toggleBm(type, tid, idx) {
    var k = bm(type, tid, idx), i = S.bookmarks.indexOf(k);
    if (i === -1) S.bookmarks.push(k); else S.bookmarks.splice(i, 1);
    save();
  }
  function theme() { return document.documentElement.getAttribute("data-theme") || "light"; }
  function applyTheme() {
    var t = S.theme;
    if (!t) t = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", t);
    var m = document.querySelector('meta[name="theme-color"]');
    if (m) m.setAttribute("content", t === "dark" ? "#0E0C17" : "#4B24E0");
  }
  function speak(text) {
    if (!("speechSynthesis" in window)) return false;
    window.speechSynthesis.cancel();
    var u = new SpeechSynthesisUtterance(text);
    u.lang = "en-IN"; u.rate = 0.92; u.pitch = 1;
    window.speechSynthesis.speak(u);
    return true;
  }

  /* ---------------- routing ---------------- */
  function route() {
    var h = location.hash.replace(/^#\/?/, "");
    var p = h.split("/").filter(Boolean);
    if (p[0] === "t" && p[1] && BY[p[1]]) return { v: "topic", id: p[1], tab: p[2] || "learn", idx: parseInt(p[3] || "0", 10) || 0 };
    if (p[0] === "practice") return { v: "practice" };
    if (p[0] === "saved") return { v: "saved" };
    if (p[0] === "progress") return { v: "progress" };
    return { v: "topics" };
  }
  function go(h) { if (location.hash === "#" + h) render(); else location.hash = h; }
  window.addEventListener("hashchange", function () { window.scrollTo(0, 0); render(); });

  /* ---------------- shell ---------------- */
  function nav(active) {
    var items = [["topics", "Topics", "book", "#/"], ["practice", "Practice", "bolt", "#/practice"], ["saved", "Saved", "bookmark", "#/saved"], ["progress", "Progress", "chart", "#/progress"]];
    return '<nav class="bottomnav" aria-label="Main"><div class="inner">' + items.map(function (it) {
      return '<button class="navitem' + (active === it[0] ? " active" : "") + '" data-go="' + it[3] + '" aria-label="' + it[1] + '">' + ic(it[2], 21) + '<span>' + it[1] + '</span></button>';
    }).join("") + '</div></nav>';
  }
  function topbar() {
    return '<div class="topbar">' +
      '<div class="brand"><span class="logo">' + ic("terminal", 19, 2.1) + '</span>Linux Prep</div>' +
      '<div class="spacer"></div>' +
      '<button class="iconbtn plain" id="themeBtn" aria-label="Toggle dark mode">' + ic(theme() === "dark" ? "sun" : "moon", 21) + '</button>' +
      '</div>';
  }
  function penguin() {
    return '<svg class="art" viewBox="0 0 120 120" aria-hidden="true">' +
      '<ellipse cx="60" cy="112" rx="34" ry="6" fill="rgba(0,0,0,.18)"/>' +
      '<path d="M60 12c17 0 28 14 28 34v34c0 12-9 20-28 20s-28-8-28-20V46c0-20 11-34 28-34z" fill="#171426"/>' +
      '<path d="M60 34c11 0 18 10 18 24v20c0 8-6 13-18 13s-18-5-18-13V58c0-14 7-24 18-24z" fill="#F4F1FF"/>' +
      '<circle cx="50" cy="46" r="5.5" fill="#fff"/><circle cx="70" cy="46" r="5.5" fill="#fff"/>' +
      '<circle cx="51" cy="47" r="2.4" fill="#171426"/><circle cx="69" cy="47" r="2.4" fill="#171426"/>' +
      '<path d="M60 52l7 6-7 6-7-6z" fill="#FFB020"/>' +
      '<path d="M32 60c-6 8-7 18-4 26 2 6 8 7 11 3" fill="#171426"/>' +
      '<path d="M88 60c6 8 7 18 4 26-2 6-8 7-11 3" fill="#171426"/>' +
      '<rect x="44" y="80" width="34" height="20" rx="3" fill="#8B5CF6"/><rect x="47" y="83" width="28" height="14" rx="2" fill="#C9B6FF"/>' +
      '<rect x="38" y="98" width="46" height="4" rx="2" fill="#A78BFA"/>' +
      '</svg>';
  }

  /* ---------------- topics view ---------------- */
  var filter = "All";
  function viewTopics() {
    var started = S.last && BY[S.last.id];
    var last = started ? BY[S.last.id] : TOPICS[0];
    var dn = doneCount(last), tt = qTotal(last);
    var list = TOPICS.filter(function (t) { return filter === "All" || t.level === filter; });
    return topbar() +
      '<h1 class="title">Linux SysAdmin</h1>' +
      (last ?
        '<div class="continue">' + penguin() +
        '<div class="k">' + (started ? 'Continue learning' : 'Start learning') + '</div>' +
        '<h2>' + esc(last.title) + '</h2>' +
        '<div class="sub">' + dn + ' of ' + tt + ' questions</div>' +
        '<div class="bar"><i style="width:' + pct(dn, tt) + '%"></i></div>' +
        '<button class="go" data-go="#/t/' + last.id + '/' + (started ? (S.last.tab || "learn") : "learn") + '" aria-label="Continue ' + esc(last.title) + '"></button>' +
        '</div>' : "") +
      '<div class="section-head"><h2>Topics</h2><div class="spacer"></div>' +
      '<button class="iconbtn plain" id="searchBtn" aria-label="Search">' + ic("search", 21) + '</button></div>' +
      '<div class="chips">' + ["All", "Basic", "Intermediate", "Advanced"].map(function (f) {
        return '<button class="chip' + (filter === f ? " active" : "") + '" data-filter="' + f + '">' + f + '</button>';
      }).join("") + '</div>' +
      '<div class="topics">' + list.map(function (t, i) {
        var n = qTotal(t);
        return '<button class="topic" data-go="#/t/' + t.id + '/learn">' +
          '<span class="tile" style="' + tileStyle(i) + '">' + ic(t.icon, 22) + '</span>' +
          '<span class="topic-body"><h3>' + esc(t.title) + '</h3><p>' + n + ' questions &middot; ' + t.level + '</p></span>' +
          '<span class="chev">' + ic("chev", 18) + '</span></button>';
      }).join("") + '</div>' +
      '<div class="footnote">' + C.stats.learn + ' lessons &middot; ' + C.stats.commands + ' commands &middot; ' + C.stats.qa + ' interview Q&amp;A &middot; ' + C.stats.mcq + ' MCQs</div>' +
      nav("topics");
  }

  /* ---------------- topic view ---------------- */
  function viewTopic(r) {
    var t = BY[r.id];
    var tab = ["learn", "qa", "mcq"].indexOf(r.tab) === -1 ? "learn" : r.tab;
    S.last = { id: t.id, tab: tab }; save();
    var head = '<div class="dhead">' +
      '<button class="iconbtn" data-go="#/" aria-label="Back">' + ic("back", 22) + '</button>' +
      '<h1>' + esc(t.title) + '</h1>' +
      '<button class="iconbtn' + (isBm("topic", t.id, 0) ? " on" : "") + '" data-bm="topic:' + t.id + ':0" aria-label="Bookmark topic">' + ic("bookmark", 21) + '</button>' +
      '</div>' +
      '<div class="tabs">' + [["learn", "Learn"], ["qa", "Q&amp;A"], ["mcq", "MCQ"]].map(function (x) {
        return '<button class="tab' + (tab === x[0] ? " active" : "") + '" data-go="#/t/' + t.id + '/' + x[0] + '">' + x[1] + '</button>';
      }).join("") + '</div>';
    var body = tab === "learn" ? learnTab(t) : tab === "qa" ? qaTab(t, r.idx) : mcqTab(t, r.idx);
    return head + body + nav("");
  }

  function learnTab(t) {
    var html = '<p style="color:var(--muted);font-size:14.5px;margin:0 0 14px">' + esc(t.summary) + '</p>';
    html += t.learn.map(function (l, i) {
      var b = "";
      if (l.b) {
        b = '<div class="breakdown">' + l.b.rows.map(function (row, j) {
          return '<div class="brow b' + (j % 4) + '"><b>' + esc(row[0]) + '</b><span class="who">' + esc(row[1]) + '</span><span class="val">' + esc(row[2] || "") + '</span></div>';
        }).join("") + '</div>';
      }
      var ex = l.ex ? '<div class="lbl" style="margin-top:14px">Example</div><div class="cmd"><span class="p">$</span> ' + esc(l.ex.replace(/^\$\s*/, "")) + (l.o ? '\n<span class="o">' + esc(l.o) + '</span>' : "") + '</div>' : "";
      return '<div class="card">' +
        '<h3 class="ct">' + esc(l.t) + '</h3>' +
        '<div class="lbl">Definition</div>' +
        '<p class="d">' + esc(l.d) + '</p>' + b + ex +
        (l.h ? '<div class="hint"><span class="bulb">' + ic("bolt", 20) + '</span><div><p class="t">Hinglish</p><p>' + esc(l.h) + '</p></div></div>' : "") +
        '<button class="iconbtn plain" style="margin-top:10px;width:36px;height:36px' + (isBm("learn", t.id, i) ? ';color:var(--brand)' : '') + '" data-bm="learn:' + t.id + ':' + i + '" aria-label="Bookmark lesson">' + ic("bookmark", 19) + '</button>' +
        '</div>';
    }).join("");

    html += '<div class="section-head" style="margin-top:22px"><h2>Commands</h2></div>' +
      '<div class="cmdtbl">' + t.commands.map(function (c) {
        return '<div class="crow"><code>' + esc(c.c) + '</code><p>' + esc(c.w) + '</p>' +
          '<div class="ex">$ ' + esc(c.e) + '</div>' +
          (c.y ? '<p style="margin-top:8px;font-size:13.5px;color:var(--muted)">' + esc(c.y) + '</p>' : "") + '</div>';
      }).join("") + '</div>';

    html += '<div style="margin-top:18px"><button class="btn" data-go="#/t/' + t.id + '/mcq">Try an MCQ ' + ic("arrow", 18) + '</button></div>';
    return html;
  }

  function qaTab(t, i) {
    var n = t.qa.length;
    if (i < 0) i = 0; if (i >= n) i = n - 1;
    var q = t.qa[i];
    S.seen[t.id] = S.seen[t.id] || {}; S.seen[t.id][i] = true; save();
    return '<div class="qtop"><span class="levelchip">' + esc(q.lv || t.level) + '</span><span class="qcount">Question ' + (i + 1) + ' / ' + n + '</span></div>' +
      '<h2 class="qtext">' + esc(q.q) + '</h2>' +
      '<div class="lbl">Answer</div>' +
      '<p class="answer">' + esc(q.a) + '</p>' +
      '<div class="qactions">' +
      '<button class="btn ghost sm" data-bm="qa:' + t.id + ':' + i + '" aria-label="Bookmark question">' + ic("bookmark", 18) + (isBm("qa", t.id, i) ? "Saved" : "Save") + '</button>' +
      (("speechSynthesis" in window) ? '<button class="btn ghost sm" data-speak="' + esc(q.q + ". " + q.a) + '" aria-label="Read aloud">' + ic("speaker", 18) + 'Listen</button>' : "") +
      '</div>' +
      '<div class="qactions">' +
      '<button class="btn ghost sm" ' + (i === 0 ? "disabled" : "") + ' data-go="#/t/' + t.id + '/qa/' + (i - 1) + '" aria-label="Previous question">' + ic("back", 18) + 'Prev</button>' +
      '<button class="btn sm" style="flex:1" ' + (i >= n - 1 ? "disabled" : "") + ' data-go="#/t/' + t.id + '/qa/' + (i + 1) + '" aria-label="Next question">Next question ' + ic("arrow", 18) + '</button>' +
      '</div>' +
      '<div style="margin-top:16px"><button class="btn ghost" data-go="#/t/' + t.id + '/mcq">Practise this topic with MCQs ' + ic("arrow", 18) + '</button></div>';
  }

  function mcqTab(t, i) {
    var n = t.mcq.length;
    var ans = (S.answered[t.id] || {});
    var answeredCount = Object.keys(ans).length;
    if (i < 0) i = 0;
    if (i >= n) {
      return '<div class="card" style="text-align:center;padding:28px 18px">' +
        '<div style="display:flex;justify-content:center;color:var(--ok);margin-bottom:8px">' + ic("check", 40, 2.4) + '</div>' +
        '<h3 class="ct" style="margin-bottom:4px">Topic complete</h3>' +
        '<p class="d">You answered ' + answeredCount + ' of ' + n + ' MCQs in ' + esc(t.title) + '.</p>' +
        '<div style="margin-top:16px"><button class="btn" data-go="#/t/' + t.id + '/mcq/0">Review from start</button></div>' +
        '<div style="margin-top:10px"><button class="btn ghost" data-go="#/t/' + t.id + '/qa">Go to Q&amp;A</button></div>' +
        '</div>';
    }
    var m = t.mcq[i];
    var chosen = ans[i];
    var done = chosen !== undefined;
    var ok = done && chosen === m.a;
    var opts = m.o.map(function (o, j) {
      var cls = "opt";
      if (done) {
        if (j === m.a) cls += " correct";
        else if (j === chosen) cls += " wrong";
      }
      var mk = done && j === m.a ? ic("check", 20, 2.4) : (done && j === chosen ? ic("x", 20, 2.4) : "");
      return '<button class="' + cls + '" data-ans="' + j + '" ' + (done ? "disabled" : "") + '>' +
        '<span class="k">' + "ABCD"[j] + '</span><span class="t">' + esc(o) + '</span><span class="mk">' + mk + '</span></button>';
    }).join("");
    var exp = done ? '<div class="explain' + (ok ? "" : " bad") + '"><span class="ic">' + (ok ? '<span style="color:var(--ok)">' + ic("check", 24, 2.4) + '</span>' : '<span style="color:var(--warn)">' + ic("bolt", 22) + '</span>') + '</span><div><h4>' + (ok ? "Correct!" : "Not quite") + '</h4><p>' + esc(m.e) + '</p></div></div>' : "";
    return '<div class="mtop"><span>Question ' + (i + 1) + ' / ' + n + '</span><span class="bar"><i style="width:' + pct(i + (done ? 1 : 0), n) + '%"></i></span></div>' +
      '<h2 class="qtext">' + esc(m.q) + '</h2>' +
      '<div class="opts">' + opts + '</div>' + exp +
      '<div style="display:flex;gap:8px;margin-top:16px">' +
      '<button class="btn ghost sm" ' + (i === 0 ? "disabled" : "") + ' data-go="#/t/' + t.id + '/mcq/' + (i - 1) + '">' + ic("back", 18) + '</button>' +
      '<button class="btn" style="flex:1" ' + (done ? "" : "disabled") + ' data-go="#/t/' + t.id + '/mcq/' + (i + 1) + '">' + (i >= n - 1 ? "Finish" : "Next question") + ' ' + ic("arrow", 18) + '</button>' +
      '</div>' +
      '<div style="margin-top:12px;text-align:center"><button class="btn ghost sm" data-bm="mcq:' + t.id + ':' + i + '" style="margin:0 auto">' + ic("bookmark", 17) + (isBm("mcq", t.id, i) ? "Saved" : "Save this question") + '</button></div>';
  }

  /* ---------------- practice ---------------- */
  var PR = { active: false, list: [], i: 0, correct: 0, scope: "all", count: 10 };
  function viewPractice() {
    if (PR.active) return practiceRun();
    var avail = PR.scope === "all" ? C.stats.mcq : BY[PR.scope].mcq.length;
    var counts = [10, 20, 50].filter(function (c) { return c <= avail; });
    if (!counts.length) counts = [Math.min(avail, 10)];
    if (counts.indexOf(PR.count) === -1) PR.count = counts[0];
    return topbar() +
      '<h1 class="title">Practice</h1>' +
      '<p style="color:var(--muted);margin:-6px 0 18px;font-size:15px">Mixed MCQs from every topic, one question at a time.</p>' +
      '<div class="card"><div class="lbl">Choose a topic</div><div class="chips" style="padding-bottom:0;margin-top:8px">' +
      '<button class="chip' + (PR.scope === "all" ? " active" : "") + '" data-scope="all">All topics</button>' +
      TOPICS.map(function (t) { return '<button class="chip' + (PR.scope === t.id ? " active" : "") + '" data-scope="' + t.id + '">' + esc(t.title) + '</button>'; }).join("") +
      '</div></div>' +
      '<div class="card"><div class="lbl">How many questions</div><div class="chips" style="padding-bottom:0;margin-top:8px">' +
      counts.map(function (c) { return '<button class="chip' + (PR.count === c ? " active" : "") + '" data-count="' + c + '">' + c + '</button>'; }).join("") +
      '</div><p style="color:var(--muted);font-size:13.5px;margin:12px 0 0">' + avail + ' MCQs available in this scope.</p></div>' +
      '<button class="btn" data-start="1">Start practice ' + ic("arrow", 18) + '</button>' +
      nav("practice");
  }
  function practiceRun() {
    if (PR.i >= PR.list.length) {
      var p = pct(PR.correct, PR.list.length);
      return topbar() + '<div class="card" style="text-align:center;padding:30px 18px;margin-top:20px">' +
        '<div style="font-size:44px;font-weight:800;letter-spacing:-.03em">' + PR.correct + '/' + PR.list.length + '</div>' +
        '<p class="d" style="margin-top:4px">' + (p >= 80 ? "Strong. Keep this pace." : p >= 50 ? "Good base. Revise the missed topics." : "Revise the lessons, then try again.") + '</p>' +
        '<div style="margin-top:18px"><button class="btn" data-restart="1">Practise again</button></div>' +
        '<div style="margin-top:10px"><button class="btn ghost" data-exit="1">Back to practice setup</button></div></div>' + nav("practice");
    }
    var item = PR.list[PR.i], t = BY[item.topic], m = t.mcq[item.idx];
    var answered = item.picked !== undefined, ok = answered && item.picked === m.a;
    var opts = m.o.map(function (o, j) {
      var cls = "opt";
      if (answered) { if (j === m.a) cls += " correct"; else if (j === item.picked) cls += " wrong"; }
      var mk = answered && j === m.a ? ic("check", 20, 2.4) : (answered && j === item.picked ? ic("x", 20, 2.4) : "");
      return '<button class="' + cls + '" data-pick="' + j + '" ' + (answered ? "disabled" : "") + '><span class="k">' + "ABCD"[j] + '</span><span class="t">' + esc(o) + '</span><span class="mk">' + mk + '</span></button>';
    }).join("");
    return topbar() +
      '<div class="mtop"><span>' + (PR.i + 1) + ' / ' + PR.list.length + '</span><span class="bar"><i style="width:' + pct(PR.i + (answered ? 1 : 0), PR.list.length) + '%"></i></span><span>' + PR.correct + ' correct</span></div>' +
      '<div class="levelchip" style="display:inline-block;margin-bottom:10px">' + esc(t.title) + '</div>' +
      '<h2 class="qtext">' + esc(m.q) + '</h2>' +
      '<div class="opts">' + opts + '</div>' +
      (answered ? '<div class="explain' + (ok ? "" : " bad") + '"><span class="ic">' + (ok ? '<span style="color:var(--ok)">' + ic("check", 24, 2.4) + '</span>' : '<span style="color:var(--warn)">' + ic("bolt", 22) + '</span>') + '</span><div><h4>' + (ok ? "Correct!" : "Not quite") + '</h4><p>' + esc(m.e) + '</p></div></div>' : "") +
      '<div style="margin-top:16px"><button class="btn" ' + (answered ? "" : "disabled") + ' data-next="1">' + (PR.i >= PR.list.length - 1 ? "See result" : "Next question") + ' ' + ic("arrow", 18) + '</button></div>' +
      '<div style="margin-top:10px;text-align:center"><button class="btn ghost sm" data-exit="1" style="margin:0 auto">End practice</button></div>' +
      nav("practice");
  }
  function startPractice() {
    var pool = [];
    var src = PR.scope === "all" ? TOPICS : [BY[PR.scope]];
    src.forEach(function (t) { t.mcq.forEach(function (_, idx) { pool.push({ topic: t.id, idx: idx, picked: undefined }); }); });
    for (var i = pool.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var tmp = pool[i]; pool[i] = pool[j]; pool[j] = tmp; }
    PR.list = pool.slice(0, Math.min(PR.count, pool.length));
    PR.i = 0; PR.correct = 0; PR.active = true;
    render();
  }

  /* ---------------- saved ---------------- */
  var savedFilter = "all";
  function viewSaved() {
    var items = S.bookmarks.map(function (k) {
      var p = k.split(":"), type = p[0], tid = p[1], idx = parseInt(p[2], 10);
      return { type: type, t: BY[tid], idx: idx };
    }).filter(function (x) { return x.t && (savedFilter === "all" || x.type === savedFilter); });
    var segs = [["all", "All"], ["qa", "Q&amp;A"], ["mcq", "MCQ"], ["learn", "Lessons"], ["topic", "Topics"]];
    return topbar() + '<h1 class="title">Saved</h1>' +
      '<div class="chips">' + segs.map(function (s) { return '<button class="chip' + (savedFilter === s[0] ? " active" : "") + '" data-saved="' + s[0] + '">' + s[1] + '</button>'; }).join("") + '</div>' +
      (items.length ? '<div class="res">' + items.map(function (x) {
        var label = x.type === "qa" ? "Q&A" : x.type === "mcq" ? "MCQ" : x.type === "learn" ? "Lesson" : "Topic";
        var title, sub, href;
        if (x.type === "qa") { title = x.t.qa[x.idx].q; sub = x.t.qa[x.idx].a; href = "#/t/" + x.t.id + "/qa/" + x.idx; }
        else if (x.type === "mcq") { title = x.t.mcq[x.idx].q; sub = "Answer: " + "ABCD"[x.t.mcq[x.idx].a] + " - " + x.t.mcq[x.idx].e; href = "#/t/" + x.t.id + "/mcq/" + x.idx; }
        else if (x.type === "learn") { title = x.t.learn[x.idx].t; sub = x.t.learn[x.idx].d; href = "#/t/" + x.t.id + "/learn"; }
        else { title = x.t.title; sub = x.t.summary; href = "#/t/" + x.t.id + "/learn"; }
        return '<button class="res-item" data-go="' + href + '"><div class="rt">' + label + ' &middot; ' + esc(x.t.title) + '</div><h4>' + esc(title) + '</h4><p>' + esc(sub) + '</p></button>';
      }).join("") + '</div>' : '<div class="empty">Nothing saved yet.<br>Tap the bookmark icon on a question or lesson.</div>') +
      nav("saved");
  }

  /* ---------------- progress ---------------- */
  function viewProgress() {
    var answered = 0, correct = 0, seenQa = 0;
    TOPICS.forEach(function (t) {
      var a = S.answered[t.id] || {};
      Object.keys(a).forEach(function (k) { answered++; if (a[k] === t.mcq[+k].a) correct++; });
      seenQa += Object.keys(S.seen[t.id] || {}).length;
    });
    var totalItems = C.stats.mcq + C.stats.qa;
    return topbar() + '<h1 class="title">Progress</h1>' +
      '<div class="statgrid">' +
      '<div class="stat"><b>' + answered + '</b><span>MCQs answered</span></div>' +
      '<div class="stat"><b>' + (answered ? Math.round((correct / answered) * 100) + "%" : "-") + '</b><span>Accuracy</span></div>' +
      '<div class="stat"><b>' + seenQa + '</b><span>Q&amp;A read</span></div>' +
      '<div class="stat"><b>' + pct(answered + seenQa, totalItems) + '%</b><span>Course complete</span></div>' +
      '</div>' +
      '<div class="card"><div class="lbl" style="margin-bottom:6px">By topic</div>' +
      TOPICS.map(function (t) {
        var d = doneCount(t), n = qTotal(t);
        return '<div class="prow"><span class="nm">' + esc(t.title) + '</span><span class="bar"><i style="width:' + pct(d, n) + '%"></i></span><span class="pc">' + pct(d, n) + '%</span></div>';
      }).join("") + '</div>' +
      '<button class="btn ghost" id="resetBtn">' + ic("refresh", 18) + 'Reset all progress</button>' +
      nav("progress");
  }

  /* ---------------- search ---------------- */
  var SEARCH_INDEX = null;
  function buildIndex() {
    if (SEARCH_INDEX) return SEARCH_INDEX;
    var idx = [];
    TOPICS.forEach(function (t) {
      idx.push({ kind: "Topic", title: t.title, body: t.summary, href: "#/t/" + t.id + "/learn", topic: t.title });
      t.learn.forEach(function (l) { idx.push({ kind: "Lesson", title: l.t, body: l.d + " " + (l.h || ""), href: "#/t/" + t.id + "/learn", topic: t.title }); });
      t.commands.forEach(function (c) { idx.push({ kind: "Command", title: c.c, body: c.w + " " + c.e, href: "#/t/" + t.id + "/learn", topic: t.title }); });
      t.qa.forEach(function (q, i) { idx.push({ kind: "Q&A", title: q.q, body: q.a, href: "#/t/" + t.id + "/qa/" + i, topic: t.title }); });
      t.mcq.forEach(function (m, i) { idx.push({ kind: "MCQ", title: m.q, body: m.o.join(" "), href: "#/t/" + t.id + "/mcq/" + i, topic: t.title }); });
    });
    SEARCH_INDEX = idx;
    return idx;
  }
  function openSearch() {
    var el = document.getElementById("search");
    el.hidden = false;
    el.innerHTML = '<div class="sin">' + ic("search", 20) + '<input id="sq" placeholder="Search topics, commands, questions" autocomplete="off" autocapitalize="off"><button class="iconbtn plain" id="closeSearch" aria-label="Close search">' + ic("x", 22) + '</button></div><div class="res" id="sres"><div class="empty">Type to search ' + C.stats.qa + ' Q&amp;A, ' + C.stats.mcq + ' MCQs and ' + C.stats.commands + ' commands.</div></div>';
    var input = document.getElementById("sq");
    input.focus();
    input.addEventListener("input", function () {
      var q = input.value.trim().toLowerCase();
      var box = document.getElementById("sres");
      if (q.length < 2) { box.innerHTML = '<div class="empty">Type at least 2 characters.</div>'; return; }
      var hits = buildIndex().filter(function (x) { return (x.title + " " + x.body + " " + x.topic).toLowerCase().indexOf(q) !== -1; }).slice(0, 40);
      box.innerHTML = hits.length ? hits.map(function (h) {
        return '<button class="res-item" data-go="' + h.href + '" data-close-search="1"><div class="rt">' + h.kind + ' &middot; ' + esc(h.topic) + '</div><h4>' + esc(h.title) + '</h4><p>' + esc(h.body) + '</p></button>';
      }).join("") : '<div class="empty">No results for that search.</div>';
    });
    document.getElementById("closeSearch").onclick = closeSearch;
  }
  function closeSearch() {
    var el = document.getElementById("search");
    el.hidden = true; el.innerHTML = "";
  }

  /* ---------------- render + events ---------------- */
  function render() {
    var r = route();
    var html = r.v === "topics" ? viewTopics() : r.v === "topic" ? viewTopic(r) : r.v === "practice" ? viewPractice() : r.v === "saved" ? viewSaved() : viewProgress();
    document.getElementById("app").innerHTML = html;
  }

  document.addEventListener("click", function (e) {
    if (e.target.closest("#themeBtn")) { S.theme = theme() === "dark" ? "light" : "dark"; save(); applyTheme(); render(); return; }
    if (e.target.closest("#searchBtn")) { openSearch(); return; }
    if (e.target.closest("#resetBtn")) { if (confirm("Reset all progress and saved items?")) { S = JSON.parse(JSON.stringify(DEF)); save(); applyTheme(); render(); } return; }
    var el = e.target.closest("[data-go],[data-filter],[data-bm],[data-speak],[data-ans],[data-scope],[data-count],[data-start],[data-pick],[data-next],[data-restart],[data-exit],[data-saved],[data-close-search]");
    if (!el) return;
    if (el.hasAttribute("data-close-search")) closeSearch();
    if (el.dataset.go) { go(el.dataset.go.replace(/^#/, "")); return; }
    if (el.dataset.filter) { filter = el.dataset.filter; render(); return; }
    if (el.dataset.saved) { savedFilter = el.dataset.saved; render(); return; }
    if (el.dataset.bm) { var p = el.dataset.bm.split(":"); toggleBm(p[0], p[1], +p[2]); render(); return; }
    if (el.dataset.speak) { speak(el.dataset.speak); return; }
    if (el.dataset.ans !== undefined && el.dataset.ans !== "") {
      var r = route(); var t = BY[r.id];
      S.answered[t.id] = S.answered[t.id] || {};
      if (S.answered[t.id][r.idx] === undefined) { S.answered[t.id][r.idx] = +el.dataset.ans; save(); }
      render(); return;
    }
    if (el.dataset.scope) { PR.scope = el.dataset.scope; render(); return; }
    if (el.dataset.count) { PR.count = +el.dataset.count; render(); return; }
    if (el.dataset.start) { startPractice(); return; }
    if (el.dataset.pick !== undefined && el.dataset.pick !== "") {
      var it = PR.list[PR.i];
      if (it && it.picked === undefined) { it.picked = +el.dataset.pick; if (it.picked === BY[it.topic].mcq[it.idx].a) PR.correct++; render(); }
      return;
    }
    if (el.dataset.next) { PR.i++; render(); window.scrollTo(0, 0); return; }
    if (el.dataset.restart) { startPractice(); return; }
    if (el.dataset.exit) { PR.active = false; PR.list = []; PR.i = 0; PR.correct = 0; render(); return; }
  });

  /* ---------------- boot ---------------- */
  applyTheme();
  if (!location.hash) location.hash = "#/";
  render();
  if ("serviceWorker" in navigator && location.protocol.indexOf("http") === 0) {
    window.addEventListener("load", function () { navigator.serviceWorker.register("sw.js").catch(function () {}); });
  }
})();
