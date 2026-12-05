(function () {
  "use strict";

  const STORE_KEY = "en-tracker-v2";
  const GH_KEY = "en-tracker-gh";
  const PACKS_CACHE_KEY = "en-tracker-packs-cache";
  const THEME_KEY = "en-tracker-theme";
  const TAB_KEY = "en-tracker-tab";

  const START = "2026-10-18";
  const DEFAULT_REVIEW = "2027-01-05";
  const TRAIN_N = 10;
  const TRAIN_MIN = 5;
  const INT = [1, 2, 4, 7, 15, 30, 60];

  const LESSONS = [
    [1, "Говорим о себе", 12, 9],
    [2, "I, we, you, they", 16, 14],
    [3, "I, we, you, they: предложения сложнее", 20, 19],
    [4, "Тест 1: простые предложения", 24, 24],
    [5, "I like, I want, I'd like", 26, 26],
    [6, "he, she, it", 32, 31],
    [7, "Все местоимения: обобщение", 37, 34],
    [8, "Тест 2: разные местоимения", 42, 38],
    [9, "like и need", 45, 40],
    [10, "Артикль: I have, I see", 51, 44],
    [11, "Артикль в разных конструкциях", 57, 47],
    [12, "Отрицание don't / doesn't", 63, 50],
    [13, "Вопрос Do / Does", 70, 54],
    [14, "Вопросительные слова", 77, 57],
    [15, "Вопросительные конструкции", 85, 61],
    [16, "Тест 3: Present Simple", 90, 65],
    [17, "to be: am, is, are", 93, 67],
    [18, "to be: краткая форма", 102, 71],
    [19, "to be: отрицание", 111, 75],
    [20, "to be: отрицание, краткая форма", 117, 79],
    [21, "to be: вопрос", 122, 82],
    [22, "to be: специальный вопрос", 130, 86],
    [23, "Тест 4: to be", 136, 90],
    [24, "Present Simple: итоговый урок", 138, 92],
    [25, "Future Simple: will", 147, 97],
    [26, "Future: краткая форма", 150, 101],
    [27, "Future: отрицание", 154, 105],
    [28, "Future: отрицание, краткая форма", 157, 109],
    [29, "Future: вопрос", 160, 112],
    [30, "Future: специальный вопрос", 163, 115],
    [31, "Тест 5: Future Simple", 167, 120],
    [32, "Past Simple: правильные глаголы 1", 170, 122],
    [33, "Past Simple: правильные глаголы 2", 174, 126],
    [34, "40 неправильных глаголов 1", 178, 130],
    [35, "40 неправильных глаголов 2", 182, 133],
    [36, "40 неправильных глаголов 3", 185, 137],
    [37, "40 неправильных глаголов 4", 188, 141],
    [38, "40 неправильных глаголов 5", 191, 144],
    [39, "40 неправильных глаголов 6", 194, 147],
    [40, "Тест 6: неправильные глаголы", 198, 151],
    [41, "Past: отрицание didn't", 202, 154],
    [42, "Past: вопрос did", 205, 158],
    [43, "Past: специальный вопрос", 209, 161],
    [44, "was / were", 213, 164],
    [45, "wasn't / weren't", 216, 167],
    [46, "Вопрос Was / Were", 220, 170],
    [47, "was / were: специальный вопрос", 223, 173],
    [48, "Past Simple: итоговый урок", 226, 179],
    [49, "Тест 7: Past Simple", 234, 181],
    [50, "Итоговый тест", 237, 183]
  ].map(([n, t, sp, wp]) => ({ n, t, sp, wp }));

  const SECTIONS = [
    [1, "Present Simple: настоящее время"],
    [25, "Future Simple: будущее время"],
    [32, "Past Simple: прошедшее время"]
  ];

  const ERR = {
    article: "артикли",
    verb_form: "форма глагола",
    to_be: "глагол to be",
    word_order: "порядок слов",
    preposition: "предлоги",
    word_choice: "выбор слова",
    missing_word: "пропущенное слово",
    other: "другое"
  };

  const SEED_VOCAB = [
    ["work", "работать", 1],
    ["live", "жить", 1],
    ["study", "учиться / учить", 1],
    ["speak english", "говорить по-английски", 1],
    ["understand", "понимать", 1],
    ["know", "знать", 2],
    ["see", "видеть", 2],
    ["city", "город", 2],
    ["job", "работа (должность)", 2],
    ["good", "хороший", 2],
    ["every day", "каждый день", 3],
    ["at home", "дома", 3],
    ["in the morning", "утром", 3],
    ["on monday", "в понедельник", 3],
    ["go to work", "ходить на работу", 3],
    ["friend", "друг", 3],
    ["like", "нравиться / любить", 5],
    ["want", "хотеть", 5],
    ["would like", "хотел бы", 5],
    ["coffee", "кофе", 5],
    ["tea", "чай", 5],
    ["food", "еда", 5],
    ["new", "новый", 5],
    ["brother", "брат", 6],
    ["family", "семья", 6],
    ["help", "помогать / помощь", 6],
    ["car", "машина", 6],
    ["phone", "телефон", 6],
    ["need", "нуждаться / нужно", 6],
    ["water", "вода", 6],
    ["home", "дом / домой", 6],
    ["time", "время", 6]
  ];

  const MON = ["января", "февраля", "марта", "апреля", "мая", "июня", "июля", "августа", "сентября", "октября", "ноября", "декабря"];
  const WD = ["вс", "пн", "вт", "ср", "чт", "пт", "сб"];

  // ---------- утилиты ----------
  const pad = (n) => String(n).padStart(2, "0");
  const key = (d) => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  const parse = (k) => {
    const [y, m, d] = k.split("-").map(Number);
    return new Date(y, m - 1, d);
  };
  const add = (k, n) => {
    const d = parse(k);
    d.setDate(d.getDate() + n);
    return key(d);
  };
  const todayK = () => key(new Date());
  const human = (k) => {
    const d = parse(k);
    return d.getDate() + " " + MON[d.getMonth()];
  };
  const $ = (id) => document.getElementById(id);

  function el(tag, attrs, ...kids) {
    const e = document.createElement(tag);
    if (attrs) {
      for (const a in attrs) {
        const v = attrs[a];
        if (v == null || v === false) continue;
        if (a === "class") e.className = v;
        else if (a === "text") e.textContent = v;
        else if (a.startsWith("on")) e.addEventListener(a.slice(2), v);
        else e.setAttribute(a, v === true ? "" : v);
      }
    }
    for (const k of kids) {
      if (k != null && k !== false) e.append(k);
    }
    return e;
  }

  function debounce(fn, ms) {
    let t;
    return (...a) => {
      clearTimeout(t);
      t = setTimeout(() => fn(...a), ms);
    };
  }

  const ls = {
    get(k, d) {
      try {
        const v = localStorage.getItem(k);
        return v == null ? d : JSON.parse(v);
      } catch (e) {
        return d;
      }
    },
    set(k, v) {
      try {
        localStorage.setItem(k, JSON.stringify(v));
      } catch (e) {}
    }
  };

  let toastT;
  function toast(t) {
    const e = $("toast");
    e.textContent = t;
    e.hidden = false;
    clearTimeout(toastT);
    toastT = setTimeout(() => {
      e.hidden = true;
    }, 2600);
  }

  const canSpeak = (() => {
    try {
      return "speechSynthesis" in window && typeof SpeechSynthesisUtterance === "function";
    } catch (e) {
      return false;
    }
  })();

  function speak(t) {
    if (!canSpeak) return;
    try {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(t);
      u.lang = "en-US";
      u.rate = 0.88;
      const v = speechSynthesis.getVoices().find((x) => /^en(-|_)/i.test(x.lang));
      if (v) u.voice = v;
      speechSynthesis.speak(u);
    } catch (e) {}
  }

  const vid = (w) =>
    w.toLowerCase().replace(/[’']/g, "").replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "").slice(0, 80) || "_";

  const mask = (en) =>
    en.split(/\s+/).map((w) => (w ? w[0] + w.slice(1).replace(/[a-zA-Z]/g, "_") : "")).join(" ");

  function utf8ToB64(str) {
    const bytes = new TextEncoder().encode(str);
    let bin = "";
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin);
  }

  function b64ToUtf8(b64) {
    const clean = b64.replace(/\s+/g, "");
    const bin = atob(clean);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder("utf-8").decode(bytes);
  }

  // ---------- состояние и начальный seed (Урок 6) ----------
  function createInitialState() {
    const now = new Date().toISOString();
    const lessons = {};
    for (let n = 1; n <= 5; n++) {
      lessons["l" + n] = { read: true, t1: true, done: true, doneDate: "2026-11-19" };
    }
    const vocab = {};
    for (const [w, ru, les] of SEED_VOCAB) {
      vocab[vid(w)] = {
        w: w.toLowerCase(),
        ru,
        kind: /\s/.test(w) ? "phrase" : "word",
        lesson: les,
        src: "seed",
        added: now
      };
    }
    return {
      days: {},
      lessons,
      vocab,
      sessions: {},
      parking: {},
      meta: { updatedAt: now, reviewDate: DEFAULT_REVIEW }
    };
  }

  function normalizeState(raw) {
    const base = createInitialState();
    if (!raw || typeof raw !== "object") return base;
    return {
      days: raw.days && typeof raw.days === "object" ? raw.days : {},
      lessons: raw.lessons && typeof raw.lessons === "object" ? raw.lessons : base.lessons,
      vocab: raw.vocab && typeof raw.vocab === "object" ? raw.vocab : base.vocab,
      sessions: raw.sessions && typeof raw.sessions === "object" ? raw.sessions : {},
      parking: raw.parking && typeof raw.parking === "object" ? raw.parking : {},
      meta: Object.assign({ updatedAt: new Date().toISOString(), reviewDate: DEFAULT_REVIEW }, raw.meta || {})
    };
  }

  let S = normalizeState(ls.get(STORE_KEY, null));
  ls.set(STORE_KEY, S);

  let PACKS = ls.get(PACKS_CACHE_KEY, { version: 1, maxLesson: 16, items: [] });

  // ---------- GitHub Sync ----------
  let ghConf = Object.assign({ owner: "FaridRomelo", repo: "english-tracker-data", token: "" }, ls.get(GH_KEY, null) || {});
  let ghSha = null;
  let ghSyncing = false;

  function setSyncLabel(text, mode) {
    const elSync = $("sync");
    elSync.textContent = text;
    elSync.className = "sync" + (mode ? " " + mode : "");
    const st = $("gh-status");
    if (st) {
      st.textContent = text;
      st.className = "gh-status" + (mode ? " " + mode : "");
    }
  }

  function hasGh() {
    return !!(ghConf.owner && ghConf.repo && ghConf.token);
  }

  function ghUrl() {
    return (
      "https://api.github.com/repos/" +
      encodeURIComponent(ghConf.owner.trim()) +
      "/" +
      encodeURIComponent(ghConf.repo.trim()) +
      "/contents/data.json"
    );
  }

  function ghHeaders() {
    return {
      Authorization: "Bearer " + ghConf.token.trim(),
      Accept: "application/vnd.github+json",
      "Content-Type": "application/json"
    };
  }

  async function pushToGitHub(isRetry) {
    if (!hasGh()) {
      setSyncLabel("Локально на устройстве", "");
      return;
    }
    if (ghSyncing && !isRetry) return;
    ghSyncing = true;
    setSyncLabel("Синхронизация…", "");

    try {
      const body = {
        message: "Sync progress " + new Date().toISOString().slice(0, 19),
        content: utf8ToB64(JSON.stringify(S, null, 2))
      };
      if (ghSha) body.sha = ghSha;

      const res = await fetch(ghUrl(), {
        method: "PUT",
        headers: ghHeaders(),
        body: JSON.stringify(body)
      });

      if (res.status === 409 && !isRetry) {
        const cur = await fetch(ghUrl(), { headers: ghHeaders(), cache: "no-store" });
        if (cur.ok) {
          const j = await cur.json();
          ghSha = j.sha || null;
          ghSyncing = false;
          return pushToGitHub(true);
        }
      }

      if (!res.ok) {
        const msg = res.status === 401 || res.status === 403 ? "Ошибка токена GitHub (" + res.status + ")" : "GitHub ошибка (" + res.status + ")";
        setSyncLabel(msg, "err");
        ghSyncing = false;
        return;
      }

      const out = await res.json();
      if (out && out.content && out.content.sha) ghSha = out.content.sha;
      setSyncLabel("Сохранено на GitHub ✓", "ok");
    } catch (e) {
      setSyncLabel("Офлайн — сохранено локально", "");
    } finally {
      ghSyncing = false;
    }
  }

  const schedulePush = debounce(() => pushToGitHub(false), 1500);

  function saveState(skipPush) {
    S.meta.updatedAt = new Date().toISOString();
    ls.set(STORE_KEY, S);
    if (!skipPush && hasGh()) schedulePush();
  }

  async function syncFromGitHub(forcePull) {
    if (!hasGh()) {
      setSyncLabel("Локально на устройстве", "");
      return;
    }
    setSyncLabel("Проверяю GitHub…", "");
    try {
      const res = await fetch(ghUrl(), { headers: ghHeaders(), cache: "no-store" });
      if (res.status === 404) {
        ghSha = null;
        await pushToGitHub(false);
        return;
      }
      if (!res.ok) {
        setSyncLabel("Ошибка GitHub (" + res.status + ")", "err");
        return;
      }
      const data = await res.json();
      ghSha = data.sha || null;
      const remoteRaw = JSON.parse(b64ToUtf8(data.content || ""));
      const remote = normalizeState(remoteRaw);
      const rTime = Date.parse((remote.meta && remote.meta.updatedAt) || "") || 0;
      const lTime = Date.parse((S.meta && S.meta.updatedAt) || "") || 0;

      if (forcePull || rTime > lTime) {
        S = remote;
        ls.set(STORE_KEY, S);
        if (tab !== "train") renderAll();
        else renderHero();
        setSyncLabel("Подтянуто с GitHub ✓", "ok");
      } else if (lTime > rTime) {
        await pushToGitHub(false);
      } else {
        setSyncLabel("Сохранено на GitHub ✓", "ok");
      }
    } catch (e) {
      setSyncLabel("Офлайн — данные на устройстве", "");
    }
  }

  // ---------- помощники данных ----------
  const day = (k) => Object.assign({}, S.days[k] || {});
  function putDay(k, d) {
    S.days[k] = d;
    saveState();
  }
  const L = (n) => Object.assign({}, S.lessons["l" + n] || {});
  function putL(n, v) {
    S.lessons["l" + n] = v;
    saveState();
  }
  const isDoneL = (n) => !!(S.lessons["l" + n] && S.lessons["l" + n].done);
  const curN = () => {
    for (const x of LESSONS) if (!isDoneL(x.n)) return x.n;
    return 50;
  };
  const lessonOf = (n) => LESSONS[n - 1];
  const doneCount = () => LESSONS.filter((x) => isDoneL(x.n)).length;

  function dayDone(k) {
    const d = S.days[k];
    if (!d) return false;
    if (d.les && Object.keys(d.les).length) return true;
    if (d.train && (d.train.done || 0) >= TRAIN_MIN) return true;
    if (d.words) return true;
    return false;
  }

  function chain() {
    let d = todayK();
    if (!dayDone(d)) d = add(d, -1);
    let n = 0;
    let miss = 0;
    while (d >= START) {
      if (dayDone(d)) {
        n++;
        miss = 0;
      } else {
        miss++;
        if (miss >= 2) break;
      }
      d = add(d, -1);
    }
    return n;
  }

  // ---------- слова ----------
  const wordList = () => Object.entries(S.vocab).filter(([, v]) => v && v.w);
  const status = (v) => (!v.seen ? "new" : (v.box || 0) >= 3 ? "known" : "learning");
  const dueOf = (v) => v.due || todayK();
  const isDue = (v) => !!v.seen && dueOf(v) <= todayK() && (v.box || 0) < INT.length;

  // ---------- вкладки ----------
  let tab = ls.get(TAB_KEY, "today");
  function showTab(t) {
    tab = t;
    if (t !== "train") ls.set(TAB_KEY, t);
    document.querySelectorAll("nav.tabs button").forEach((b) =>
      b.setAttribute("aria-selected", String(b.dataset.tab === t || (t === "train" && b.dataset.tab === "today")))
    );
    for (const v of ["today", "train", "words", "books", "more"]) {
      $("v-" + v).hidden = v !== t;
    }
    window.scrollTo(0, 0);
  }
  document.querySelectorAll("nav.tabs button").forEach((b) =>
    b.addEventListener("click", () => {
      if (b.dataset.tab === "today" && T.items.length && !T.finished) showTab("train");
      else {
        showTab(b.dataset.tab);
        renderAll();
      }
    })
  );

  // ---------- СЕГОДНЯ ----------
  function renderHero() {
    const n = curN();
    const done = doneCount();
    const ws = wordList().map(([, v]) => v);
    const known = ws.filter((v) => status(v) === "known").length;
    const i = el("i");
    i.style.width = Math.round((done / 50) * 100) + "%";
    const h = $("hero");
    h.textContent = "";
    h.append(
      el("span", { class: "eyebrow", text: "«Английский с нуля» + рабочая тетрадь" }),
      el("div", { class: "big" }, "Урок ", el("b", { text: String(n) }), " из 50"),
      el("div", {
        class: "pbar",
        role: "progressbar",
        "aria-valuemin": "0",
        "aria-valuemax": "50",
        "aria-valuenow": String(done),
        "aria-label": "Пройдено уроков"
      }, i),
      el(
        "div",
        { class: "stats" },
        el("span", null, el("b", { text: String(chain()) }), " дн. подряд"),
        el("span", null, el("b", { text: String(ws.length) }), " слов"),
        el("span", null, el("b", { text: String(known) }), " знаю")
      )
    );
  }

  function renderDayState() {
    const box = $("daystate");
    box.textContent = "";
    const t = todayK();
    const y = add(t, -1);
    const y2 = add(t, -2);
    if (dayDone(t)) {
      box.append(el("div", { class: "donebar", text: "✓ День засчитан. Можно остановиться, а можно сделать ещё." }));
      return;
    }
    const any = Object.keys(S.days).some((k) => k < y && dayDone(k));
    if (!any) return;
    if (!dayDone(y) && !dayDone(y2) && y2 >= START) {
      box.append(el("div", { class: "warn", text: "Два дня без занятий, цепочка сбросилась. Начинаем новую прямо сейчас — хватит 5 предложений." }));
    } else if (!dayDone(y)) {
      box.append(el("div", { class: "warn", text: "Вчера был пропуск. Сегодня хотя бы 5 предложений: два дня подряд пропускать нельзя." }));
    }
  }

  function tickBtn(on, title, sub, onclick) {
    return el(
      "button",
      { class: "tick", type: "button", "aria-pressed": String(!!on), onclick },
      el("span", { class: "box", "aria-hidden": "true", text: on ? "✓" : "" }),
      el("span", { class: "t" }, el("span", { text: title }), sub ? el("small", { text: sub }) : null)
    );
  }

  function touchLesson(n) {
    const k = todayK();
    const d = day(k);
    d.les = Object.assign({}, d.les, { [n]: true });
    putDay(k, d);
  }

  function lessonControls(n, compact) {
    const x = lessonOf(n);
    const s = L(n);
    const wrap = el("div", { class: "stack" });
    const set = (f, v) => {
      const s2 = L(n);
      s2[f] = v;
      putL(n, s2);
      if (v) touchLesson(n);
      renderAll();
    };
    const mistInp = (f) => {
      const inp = el("input", {
        type: "number",
        min: "0",
        max: "99",
        inputmode: "numeric",
        "aria-label": "Ошибок",
        value: s[f] != null ? String(s[f]) : ""
      });
      inp.addEventListener("change", () => {
        const s2 = L(n);
        if (inp.value === "") delete s2[f];
        else s2[f] = Math.max(0, parseInt(inp.value, 10) || 0);
        putL(n, s2);
        toast("Сохранено");
      });
      return el("span", { class: "mist" }, "ошибок", inp);
    };
    const t1 = 2 * n - 1;
    const t2 = 2 * n;
    wrap.append(
      el(
        "ul",
        { class: "steps" },
        el("li", { class: "step" }, tickBtn(s.read, "Прочитал урок в самоучителе", "«Английский с нуля», с. " + x.sp, () => set("read", !s.read))),
        el("li", { class: "step" }, tickBtn(s.t1, "Начальный тест в тетради", "тест " + t1 + ", урок " + n + " тетради, с. " + x.wp, () => set("t1", !s.t1)), mistInp("m1")),
        el("li", { class: "step" }, tickBtn(s.t2, "Продвинутый тест (по желанию)", "тест " + t2, () => set("t2", !s.t2)), mistInp("m2"))
      )
    );
    if (!compact) {
      wrap.append(
        el(
          "div",
          { class: "row" },
          el(
            "button",
            {
              class: "btn ghost",
              type: "button",
              onclick: () => {
                $("bulk-lesson").value = String(n);
                showTab("words");
                renderAll();
              }
            },
            "Aa Слова урока"
          )
        )
      );
    }
    const can = !!(s.read && s.t1);
    wrap.append(
      el(
        "div",
        { class: "row" },
        s.done
          ? el(
              "button",
              {
                class: "btn ghost",
                type: "button",
                onclick: () => {
                  const s2 = L(n);
                  s2.done = false;
                  delete s2.doneDate;
                  putL(n, s2);
                  renderAll();
                }
              },
              "Снять отметку «пройден»"
            )
          : el(
              "button",
              {
                class: "btn okb",
                type: "button",
                disabled: !can,
                onclick: () => {
                  const s2 = L(n);
                  s2.done = true;
                  s2.doneDate = todayK();
                  putL(n, s2);
                  touchLesson(n);
                  toast("Урок " + n + " пройден! Осталось " + (50 - doneCount()));
                  renderAll();
                }
              },
              n < 50 ? "Урок пройден → урок " + (n + 1) : "Книга пройдена!"
            ),
        !can && !s.done ? el("span", { class: "small muted", text: "Сначала урок и начальный тест" }) : null
      )
    );
    return wrap;
  }

  function renderLessonCard() {
    const c = $("lesson-card");
    if (c.contains(document.activeElement) && document.activeElement.tagName === "INPUT") return;
    const n = curN();
    const x = lessonOf(n);
    c.textContent = "";
    c.append(
      el("div", { class: "lesson-h" }, el("h2", { text: "Урок " + n + ": " + x.t }), el("span", { class: "chip en", text: "шаг 1" })),
      lessonControls(n, false),
      el("p", { class: "small muted", text: "Ошибся в тесте и не понимаешь почему? Скинь фото страницы в чат Antigravity — разберём." })
    );
  }

  function renderTrainCard() {
    const c = $("train-card");
    c.textContent = "";
    const d = S.days[todayK()] || {};
    const tr = d.train || { done: 0, ok: 0 };
    const n = curN();
    const maxPack = PACKS.maxLesson || 16;
    const loadedCount = (PACKS.items || []).filter((it) => it.lesson <= n).length;

    c.append(
      el("div", { class: "lesson-h" }, el("h2", { text: "Тренировка предложениями" }), el("span", { class: "chip en", text: "шаг 2" })),
      el("p", { class: "small", text: "Говори предложение на iPhone через микрофон клавиатуры или печатай. Подсказки по клику и озвучка 🔊 работают даже офлайн." }),
      tr.done ? el("span", { class: "chip ok", style: "align-self:flex-start", text: "сегодня: " + tr.done + " предложений, верно " + tr.ok }) : null,
      el(
        "div",
        { class: "row" },
        el("button", { class: "btn", type: "button", onclick: () => startTraining(TRAIN_N) }, T.items.length && !T.finished ? "Продолжить" : "Начать: " + TRAIN_N + " предложений"),
        el("button", { class: "btn ghost", type: "button", onclick: () => startTraining(TRAIN_MIN) }, "Нет сил: " + TRAIN_MIN)
      ),
      el("p", { class: "small muted", text: "Доступно в офлайн-банке до урока " + Math.min(n, maxPack) + ": " + loadedCount + " предложений." }),
      n > maxPack
        ? el("div", { class: "warn", text: "Ты дошёл до урока " + n + ", а офлайн-банк пока загружен по урок " + maxPack + ". Напиши в Antigravity — добавлю свежую пачку для уроков " + (maxPack + 1) + "+." })
        : null
    );
  }

  function renderNote() {
    const t = todayK();
    const nt = $("note");
    const d = S.days[t] || {};
    const sun = parse(t).getDay() === 0;
    $("note-label").textContent = sun ? "Наблюдение дня · воскресный обзор" : "Наблюдение дня";
    nt.placeholder = sun
      ? "Что получилось за неделю? Где споткнулся и почему? Что одно улучшу на следующей неделе?"
      : "Что получилось, что мешало, что заметил";
    if (nt.dataset.day !== t) {
      nt.dataset.day = t;
      delete nt.dataset.dirty;
      nt.value = d.note || "";
      $("note-saved").textContent = "";
    } else if (document.activeElement !== nt && !nt.dataset.dirty) {
      nt.value = d.note || "";
    }
  }

  const saveNote = debounce(() => {
    const nt = $("note");
    const k = nt.dataset.day || todayK();
    const d = day(k);
    const v = nt.value;
    if ((d.note || "") !== v) {
      if (v) d.note = v;
      else delete d.note;
      putDay(k, d);
      $("note-saved").textContent = "Сохранено";
    }
    delete nt.dataset.dirty;
  }, 700);

  $("note").addEventListener("input", (e) => {
    e.target.dataset.dirty = "1";
    $("note-saved").textContent = "Сохраняю…";
    saveNote();
  });

  function renderStrip() {
    const s = $("strip");
    s.textContent = "";
    const t = todayK();
    for (let i = 13; i >= 0; i--) {
      const k = add(t, -i);
      const dn = dayDone(k);
      s.append(
        el(
          "div",
          { class: "d", title: human(k) + (dn ? ": засчитан" : "") },
          el("div", { class: "c" + (dn ? " y" : "") + (k === t ? " t" : "") }),
          el("span", { text: WD[parse(k).getDay()] })
        )
      );
    }
  }

  // ---------- ТРЕНИРОВКА И УМНАЯ ПРОВЕРКА ----------
  const T = { items: [], i: 0, res: [], peeks: {}, phase: "q", finished: false, count: TRAIN_N, toastMin: false };

  function recentErrors() {
    const ss = Object.values(S.sessions).sort((a, b) => String(b.created || "").localeCompare(String(a.created || ""))).slice(0, 3);
    const cnt = {};
    for (const s of ss) {
      for (const it of s.items || []) {
        if (it.err && it.err !== "none" && ERR[it.err]) cnt[it.err] = (cnt[it.err] || 0) + 1;
      }
    }
    return cnt;
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function pickTrainingItems(count) {
    const n = curN();
    const all = (PACKS.items || []).filter((it) => it.lesson <= n);
    if (!all.length) return [];

    const todayDoneIds = new Set(((S.days[todayK()] || {}).doneIds) || []);
    const errWeights = recentErrors();
    const dueWords = new Set(wordList().map(([, v]) => v).filter(isDue).map((v) => v.w.toLowerCase()));

    const scoreItem = (it) => {
      let sc = 0;
      if (!todayDoneIds.has(it.id)) sc += 50;
      if (it.lesson === n) sc += 30;
      else if (it.lesson >= n - 2) sc += 15;
      if (it.err && errWeights[it.err]) sc += errWeights[it.err] * 8;
      if ((it.words || []).some((w) => dueWords.has(String(w).toLowerCase()))) sc += 12;
      sc += Math.random() * 10;
      return sc;
    };

    const currentPool = shuffle(all.filter((it) => it.lesson === n && !todayDoneIds.has(it.id)));
    const otherPool = all.filter((it) => it.lesson !== n || todayDoneIds.has(it.id)).sort((a, b) => scoreItem(b) - scoreItem(a));

    const targetCur = Math.ceil(count / 2);
    const picked = currentPool.slice(0, targetCur);
    const used = new Set(picked.map((x) => x.id));

    for (const it of otherPool) {
      if (picked.length >= count) break;
      if (!used.has(it.id)) {
        picked.push(it);
        used.add(it.id);
      }
    }
    return picked.slice(0, count);
  }

  function startTraining(count) {
    if (T.items.length && !T.finished) {
      showTab("train");
      renderTrain();
      return;
    }
    const items = pickTrainingItems(count);
    if (!items.length) {
      toast("Пока нет загруженных предложений для тренировки");
      return;
    }
    Object.assign(T, { items, i: 0, res: [], peeks: {}, phase: "q", finished: false, count, toastMin: false });
    showTab("train");
    renderTrain();
  }

  const CONTRACTIONS = [
    [/\bi'd\b/g, "i would"],
    [/\bdon't\b/g, "do not"],
    [/\bdoesn't\b/g, "does not"],
    [/\bdidn't\b/g, "did not"],
    [/\bwon't\b/g, "will not"],
    [/\bi'm\b/g, "i am"],
    [/\bhe's\b/g, "he is"],
    [/\bshe's\b/g, "she is"],
    [/\bit's\b/g, "it is"],
    [/\bwe're\b/g, "we are"],
    [/\byou're\b/g, "you are"],
    [/\bthey're\b/g, "they are"],
    [/\bwhat's\b/g, "what is"],
    [/\bwhere's\b/g, "where is"]
  ];

  const HOMOPHONES = [
    new Set(["to", "two", "too"]),
    new Set(["for", "four"]),
    new Set(["one", "won"]),
    new Set(["know", "no"]),
    new Set(["write", "right"]),
    new Set(["buy", "by"]),
    new Set(["see", "sea"]),
    new Set(["hear", "here"]),
    new Set(["their", "there"]),
    new Set(["our", "hour"]),
    new Set(["sun", "son"])
  ];

  function normTokens(str) {
    let s = String(str || "")
      .toLowerCase()
      .replace(/[’`]/g, "'")
      .replace(/[.,!?;:"()«»—–-]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    for (const [re, rep] of CONTRACTIONS) s = s.replace(re, rep);
    return s ? s.split(" ") : [];
  }

  function tokenMatch(a, b) {
    if (a === b) return true;
    for (const grp of HOMOPHONES) {
      if (grp.has(a) && grp.has(b)) return true;
    }
    return false;
  }

  function tokensEqual(t1, t2) {
    if (t1.length !== t2.length) return false;
    for (let i = 0; i < t1.length; i++) {
      if (!tokenMatch(t1[i], t2[i])) return false;
    }
    return true;
  }

  function diagnoseMistake(ansStr, item) {
    const low = String(ansStr || "").toLowerCase().replace(/[’`]/g, "'").replace(/[.,!?;:"]/g, " ").replace(/\s+/g, " ").trim();
    const targetLow = String(item.en || "").toLowerCase();

    if (/\b(i am|he is|she is|it is|we are|you are|they are|im|hes|shes)\s+[a-z]+\b/.test(low) && !/\b(am|is|are)\b/.test(targetLow)) {
      return "Лишний глагол am / is / are перед обычным действием. В Present Simple он не нужен. " + (item.tip || "");
    }
    if (/\b(he|she|it)\s+do\s+not\b|\b(he|she|it)\s+don't\b/.test(low)) {
      return "С he / she / it отрицание строится через doesn't (does not), а не don't.";
    }
    if (/\bdoes(n't|\s+not)\s+[a-z]+s\b/.test(low) && /\b(doesn't|does not|does)\b/.test(targetLow)) {
      return "После doesn't / does у основного глагола окончание -s убирается.";
    }
    if (/\b(he|she|it)\s+have\b/.test(low) && /\bhas\b/.test(targetLow)) {
      return "С he / she / it используется has, а не have.";
    }
    if (/\b(he|she|it)\s+(work|live|study|speak|go|want|like|need|help|understand|know|see|drink|play|watch|buy)\b/.test(low)) {
      return "Не забудь окончание -s / -es у глагола после he / she / it! " + (item.tip || "");
    }
    if (/\b(want|wants|like|likes|need|needs)\s+(work|study|speak|eat|buy|help)\b/.test(low) && /\bto\s+(work|study|speak|eat|buy|help)\b/.test(targetLow)) {
      return "Между двумя глаголами не хватает частицы to (например, want to work).";
    }
    const targetTokens = normTokens(item.en);
    const userTokens = normTokens(ansStr);
    const hasArtTarget = targetTokens.some((w) => w === "a" || w === "an" || w === "the");
    const hasArtUser = userTokens.some((w) => w === "a" || w === "an" || w === "the");
    if (hasArtTarget && !hasArtUser) {
      return "Пропущен артикль (a / an / the). " + (item.tip || "");
    }
    return item.tip || "Сравни свой вариант со строкой ниже и произнеси правильный ответ два раза вслух.";
  }

  function evaluateAnswer(raw, item) {
    const userTokens = normTokens(raw);
    const candidates = [item.en].concat(Array.isArray(item.accept) ? item.accept : []);
    for (const cand of candidates) {
      if (tokensEqual(userTokens, normTokens(cand))) {
        return {
          ok: true,
          fixed: item.en,
          explain: cand !== item.en ? "Верно! (Тоже правильный вариант: «" + item.en + "»)" : "",
          err: "none"
        };
      }
    }
    return {
      ok: false,
      fixed: item.en,
      explain: diagnoseMistake(raw, item),
      err: item.err || "other"
    };
  }

  function buildDiffLine(userRaw, targetEn) {
    const uToks = normTokens(userRaw);
    const tToks = normTokens(targetEn);
    const wrap = el("div", { class: "diff-line" });
    tToks.forEach((tw, idx) => {
      const uw = uToks[idx];
      if (uw && tokenMatch(uw, tw)) {
        wrap.append(el("span", { class: "diff-ok", text: tw }));
      } else {
        wrap.append(el("span", { class: "diff-bad", text: uw || "…" }));
        wrap.append(el("span", { class: "diff-ok", text: tw }));
      }
    });
    return wrap;
  }

  function sentenceNode(it, idx) {
    const ru = it.ru;
    const low = ru.toLowerCase();
    const marks = [];
    (it.hints || []).forEach((h, hi) => {
      const p = low.indexOf(h.ru.toLowerCase());
      if (p >= 0 && !marks.some((m) => p < m.e && p + h.ru.length > m.s)) {
        marks.push({ s: p, e: p + h.ru.length, hi });
      }
    });
    marks.sort((a, b) => a.s - b.s);
    const box = el("div", { class: "ru" });
    let pos = 0;
    const pk = T.peeks[idx] || {};
    for (const m of marks) {
      if (m.s > pos) box.append(ru.slice(pos, m.s));
      const lv = pk[m.hi] || 0;
      box.append(
        el(
          "span",
          {
            class: "chunk" + (lv ? " p" + lv : ""),
            role: "button",
            tabindex: "0",
            "aria-label": "Подсказка: " + ru.slice(m.s, m.e),
            onclick: () => peek(idx, m.hi),
            onkeydown: (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                peek(idx, m.hi);
              }
            }
          },
          ru.slice(m.s, m.e)
        )
      );
      pos = m.e;
    }
    if (pos < ru.length) box.append(ru.slice(pos));
    return { box, free: (it.hints || []).map((h, hi) => hi).filter((hi) => !marks.some((m) => m.hi === hi)) };
  }

  function peek(idx, hi) {
    if (T.phase !== "q") return;
    const pk = (T.peeks[idx] = T.peeks[idx] || {});
    pk[hi] = Math.min(2, (pk[hi] || 0) + 1);
    renderTrain(true);
  }

  function renderTrain(keepInput) {
    const c = $("train");
    const prev = $("tr-ans");
    const val = prev ? prev.value : "";
    c.textContent = "";
    const close = el(
      "button",
      {
        class: "linkbtn",
        type: "button",
        onclick: () => {
          showTab("today");
          renderAll();
        }
      },
      "✕ на главный экран"
    );

    if (T.finished && T.res.length) {
      renderSummary(c, close);
      return;
    }
    const it = T.items[T.i];
    if (!it) {
      c.append(close);
      return;
    }

    const bar = el("i");
    bar.style.width = Math.round((T.i / T.items.length) * 100) + "%";
    c.append(
      el(
        "div",
        { class: "tr-top" },
        el("span", { class: "num small muted", text: T.i + 1 + " / " + T.items.length + " · урок " + it.lesson + (it.focus ? " · " + it.focus : "") }),
        close
      ),
      el("div", { class: "tr-bar" }, bar)
    );

    const { box, free } = sentenceNode(it, T.i);
    c.append(el("span", { class: "eyebrow", text: "Скажи по-английски" }), box);

    const pk = T.peeks[T.i] || {};
    const shown = (it.hints || []).map((h, hi) => ({ h, hi, lv: pk[hi] || 0 })).filter((x) => x.lv > 0);
    if (shown.length) {
      c.append(el("div", { class: "hint" }, ...shown.map((x) => el("span", { lang: "en", text: x.h.ru + " → " + (x.lv >= 2 ? x.h.en : mask(x.h.en)) }))));
    }
    if (free.length && T.phase === "q") {
      c.append(el("div", { class: "row" }, ...free.map((hi) => el("button", { class: "say-btn", type: "button", onclick: () => peek(T.i, hi) }, "подсказка: " + it.hints[hi].ru))));
    }

    if (T.phase === "q") {
      if ((it.hints || []).length) {
        c.append(el("p", { class: "small muted", text: "Нажми на подчёркнутое: 1 раз — первые буквы, 2 раза — перевод." }));
      }
      const ta = el("textarea", {
        id: "tr-ans",
        lang: "en",
        rows: "2",
        autocapitalize: "off",
        "aria-label": "Твой перевод",
        placeholder: "Нажми сюда → микрофон на клавиатуре iPhone → скажи по-английски"
      });
      ta.value = keepInput ? val : "";
      ta.addEventListener("keydown", (e) => {
        if (e.key === "Enter" && !e.shiftKey) {
          e.preventDefault();
          checkAnswer();
        }
      });
      c.append(
        ta,
        el(
          "div",
          { class: "row" },
          el("button", { class: "btn", type: "button", onclick: checkAnswer }, "Проверить"),
          el("button", { class: "btn ghost", type: "button", onclick: () => submitAnswer("") }, "Не знаю")
        )
      );
      if (keepInput) ta.focus();
    } else {
      const r = T.res[T.i];
      c.append(
        el(
          "div",
          { class: "verdict " + (r.ok ? "ok" : "bad") },
          el("span", { class: "h", text: r.ok ? "✓ Верно" : "Правильно так:" }),
          r.ans ? el("span", { class: "your", lang: "en", text: "Ты сказал: " + r.ans }) : null,
          !r.ok && r.ans ? buildDiffLine(r.ans, r.fixed || it.en) : null,
          el(
            "div",
            { class: "row" },
            el("span", { class: "en", lang: "en", text: r.fixed || it.en }),
            canSpeak ? el("button", { class: "say-btn", type: "button", "aria-label": "Послушать", onclick: () => speak(r.fixed || it.en) }, "🔊 Послушать") : null
          ),
          r.explain ? el("span", { class: "small", text: r.explain }) : null,
          !r.ok ? el("span", { class: "small muted", text: "Скажи правильный вариант вслух два раза, прежде чем идти дальше." }) : null
        ),
        el("div", { class: "row" }, el("button", { class: "btn", type: "button", onclick: nextItem }, T.i + 1 < T.items.length ? "Дальше" : "Итоги"))
      );
    }
  }

  function checkAnswer() {
    const ta = $("tr-ans");
    const v = ta ? ta.value.trim() : "";
    if (!v) {
      toast("Сначала скажи или напиши предложение");
      return;
    }
    submitAnswer(v);
  }

  // Синхронная проверка: важно для работы speechSynthesis по клику в iOS Safari!
  function submitAnswer(ans) {
    const it = T.items[T.i];
    const idx = T.i;
    const r = ans
      ? evaluateAnswer(ans, it)
      : { ok: false, fixed: it.en, explain: it.tip || "Скажи правильный вариант вслух 2 раза.", err: it.err || "missing_word" };

    r.ans = ans;
    const pk = T.peeks[idx] || {};
    const peeked = (it.hints || []).filter((h, hi) => (pk[hi] || 0) >= 2).map((h) => h.en.toLowerCase());
    r.peeks = Object.values(pk).reduce((a, b) => a + b, 0);

    T.res[idx] = r;
    T.phase = "a";

    const t = todayK();
    for (const w of it.words || []) {
      const id = vid(w);
      const v = S.vocab[id];
      if (!v) continue;
      const nv = Object.assign({}, v);
      const lw = String(w).toLowerCase();
      nv.seen = (nv.seen || 0) + 1;
      nv.last = t;
      const wasPeeked = peeked.some((p) => p.includes(lw) || lw.includes(p));
      if (r.ok && !wasPeeked) {
        nv.box = Math.min(INT.length - 1, (nv.box || 0) + 1);
        nv.due = add(t, INT[nv.box]);
      } else if (!r.ok) {
        nv.box = 0;
        nv.due = add(t, 1);
      } else {
        nv.due = add(t, 1);
      }
      S.vocab[id] = nv;
    }

    const d = day(t);
    d.train = Object.assign({ done: 0, ok: 0 }, d.train);
    d.train.done++;
    if (r.ok) d.train.ok++;
    const doneIds = new Set(d.doneIds || []);
    doneIds.add(it.id);
    d.doneIds = [...doneIds].slice(-80);
    putDay(t, d);

    if (d.train.done === TRAIN_MIN && !T.toastMin) {
      T.toastMin = true;
      toast("5 предложений: день засчитан ✓");
    }

    renderTrain();
    renderHero();
    if (canSpeak) speak(r.fixed || it.en);
  }

  function nextItem() {
    if (T.i + 1 < T.items.length) {
      T.i++;
      T.phase = "q";
      renderTrain();
    } else {
      T.finished = true;
      saveSession();
      renderTrain();
    }
  }

  function saveSession() {
    const id = "s" + Date.now().toString(36);
    const items = T.items
      .map((it, i) => {
        const r = T.res[i];
        if (!r) return null;
        return {
          ru: it.ru,
          en: it.en,
          ans: r.ans || "",
          ok: !!r.ok,
          fixed: r.fixed || "",
          explain: r.explain || "",
          err: r.err || "",
          peeks: r.peeks || 0
        };
      })
      .filter(Boolean);
    S.sessions[id] = {
      date: todayK(),
      created: new Date().toISOString(),
      lesson: curN(),
      total: items.length,
      ok: items.filter((x) => x.ok).length,
      items
    };
    saveState();
  }

  function renderSummary(c, close) {
    const n = T.res.filter(Boolean).length;
    const ok = T.res.filter((r) => r && r.ok).length;
    const pk = T.res.reduce((a, r) => a + ((r && r.peeks) || 0), 0);
    const cnt = {};
    T.res.forEach((r) => {
      if (r && !r.ok && r.err && ERR[r.err]) cnt[r.err] = (cnt[r.err] || 0) + 1;
    });
    const top = Object.entries(cnt).sort((a, b) => b[1] - a[1])[0];

    c.append(
      el("div", { class: "tr-top" }, el("h2", { text: "Итоги" }), close),
      el("div", { class: "stats" }, el("span", null, el("b", { text: ok + " из " + n }), " верно"), el("span", null, el("b", { text: String(pk) }), " подсказок")),
      el("p", {
        class: "small",
        text: top
          ? "Чаще всего ошибка: " + ERR[top[0]] + ". Следующая тренировка сделает упор на это."
          : ok === n
          ? "Без ошибок. Отлично!"
          : "Слова и темы, где были ошибки, вернутся в приоритет завтра."
      }),
      el(
        "div",
        { class: "stack" },
        ...T.items.map((it, i) => {
          const r = T.res[i];
          if (!r) return null;
          return el(
            "div",
            { class: "verdict " + (r.ok ? "ok" : "bad") },
            el("span", { class: "small", text: it.ru }),
            el("span", { class: "en", lang: "en", style: "font-size:15px", text: (r.ok ? "✓ " : "✗ ") + (r.fixed || it.en) }),
            !r.ok && r.explain ? el("span", { class: "small", text: r.explain }) : null
          );
        })
      ),
      el(
        "div",
        { class: "row" },
        el("button", { class: "btn", type: "button", onclick: () => { T.items = []; startTraining(TRAIN_MIN); } }, "Ещё 5"),
        el(
          "button",
          {
            class: "btn ghost",
            type: "button",
            onclick: () => {
              T.items = [];
              T.res = [];
              showTab("today");
              renderAll();
            }
          },
          "Готово"
        )
      )
    );
  }

  // ---------- СЛОВА ----------
  let wFilter = "all";

  function renderLessonSelect() {
    const s = $("bulk-lesson");
    if (!s.options.length) {
      LESSONS.forEach((x) => s.append(el("option", { value: String(x.n), text: "Урок " + x.n + ": " + x.t })));
    }
    s.value = String(curN());
  }

  function addWord(en, ru, lesson, src, skipSave) {
    en = String(en).trim();
    ru = String(ru || "").trim();
    if (!en) return false;
    const id = vid(en);
    const prev = S.vocab[id];
    S.vocab[id] = Object.assign({}, prev || {}, {
      w: en.toLowerCase(),
      ru: ru || (prev && prev.ru) || "",
      kind: /\s/.test(en) ? "phrase" : "word",
      lesson: lesson || (prev && prev.lesson) || curN(),
      src: (prev && prev.src) || src || "manual",
      added: (prev && prev.added) || new Date().toISOString()
    });
    if (!skipSave) saveState();
    return !prev;
  }

  function noteWords(k) {
    const t = todayK();
    const d = day(t);
    d.words = (d.words || 0) + k;
    putDay(t, d);
  }

  function renderWords() {
    const all = wordList().map(([id, v]) => Object.assign({ id }, v));
    const c = { all: all.length, new: 0, learning: 0, known: 0 };
    all.forEach((v) => c[status(v)]++);
    $("w-stats").textContent = "на повтор сегодня: " + all.filter(isDue).length;

    const f = $("w-filters");
    f.textContent = "";
    [
      ["all", "Все"],
      ["new", "Новые"],
      ["learning", "Учу"],
      ["known", "Знаю"]
    ].forEach(([k, t]) =>
      f.append(
        el(
          "button",
          {
            type: "button",
            "aria-pressed": String(wFilter === k),
            onclick: () => {
              wFilter = k;
              renderWords();
            }
          },
          t + " " + c[k]
        )
      )
    );

    const ul = $("wl");
    ul.textContent = "";
    const list = all
      .filter((v) => wFilter === "all" || status(v) === wFilter)
      .sort((a, b) => String(b.added || b.last || "").localeCompare(String(a.added || a.last || "")) || String(a.w).localeCompare(String(b.w)));

    if (!list.length) {
      ul.append(el("li", { class: "muted small", text: all.length ? "В этом фильтре пусто." : "Пока пусто. Добавь слова вручную." }));
      return;
    }

    for (const v of list) {
      const st = status(v);
      const del = el("button", { class: "linkbtn", type: "button", text: "удалить" });
      del.addEventListener("click", () => {
        if (del.dataset.arm) {
          delete S.vocab[v.id];
          saveState();
          renderWords();
          renderHero();
        } else {
          del.dataset.arm = "1";
          del.textContent = "ещё раз";
          setTimeout(() => {
            delete del.dataset.arm;
            del.textContent = "удалить";
          }, 4000);
        }
      });
      ul.append(
        el(
          "li",
          null,
          el(
            "span",
            { style: "min-width:0" },
            el("span", { class: "w", lang: "en", text: v.w }),
            el("span", { class: "muted", text: " — " + (v.ru || "") }),
            v.lesson ? el("span", { class: "muted small", text: " · урок " + v.lesson }) : null
          ),
          el(
            "span",
            { class: "row", style: "gap:6px" },
            canSpeak ? el("button", { class: "say-btn", type: "button", "aria-label": "Послушать " + v.w, onclick: () => speak(v.w) }, "🔊") : null,
            el("span", { class: "chip" + (st === "known" ? " ok" : st === "learning" ? " gold" : ""), text: st === "known" ? "знаю" : st === "learning" ? "учу" : "новое" }),
            del
          )
        )
      );
    }
  }

  $("man").addEventListener("submit", (e) => {
    e.preventDefault();
    const en = $("man-en").value;
    const ru = $("man-ru").value;
    if (!en.trim()) return;
    const isNew = addWord(en, ru, curN(), "manual");
    $("man-en").value = "";
    $("man-ru").value = "";
    toast(isNew ? "Слово добавлено" : "Слово обновлено");
    if (isNew) noteWords(1);
    renderWords();
    renderHero();
    $("man-en").focus();
  });

  $("bulk-add").addEventListener("click", () => {
    const raw = $("bulk-text").value.trim();
    if (!raw) {
      toast("Вставь список строк: слово — перевод");
      return;
    }
    const les = parseInt($("bulk-lesson").value, 10) || curN();
    let added = 0;
    for (const line of raw.split(/\r?\n/)) {
      const clean = line.trim();
      if (!clean) continue;
      const parts = clean.split(/\s*(?:—|–|-|=|\t)\s*/);
      const en = (parts[0] || "").trim();
      const ru = parts.slice(1).join(" - ").trim();
      if (en && addWord(en, ru, les, "bulk", true)) added++;
    }
    if (added) noteWords(added);
    else saveState();
    $("bulk-text").value = "";
    $("bulk-details").open = false;
    toast("Добавлено новых слов: " + added);
    renderWords();
    renderHero();
  });

  // ---------- КНИГИ ----------
  let openLes = null;
  function renderBooks() {
    const box = $("books");
    if (box.contains(document.activeElement) && document.activeElement.tagName === "INPUT") return;
    box.textContent = "";
    const cur = curN();
    SECTIONS.forEach(([from, title], si) => {
      const to = si + 1 < SECTIONS.length ? SECTIONS[si + 1][0] - 1 : 50;
      box.append(el("h3", { class: "sec", text: title }));
      const ul = el("ul", { class: "les" });
      for (const x of LESSONS.filter((z) => z.n >= from && z.n <= to)) {
        const s = S.lessons["l" + x.n] || {};
        const isOpen = openLes === x.n;
        const li = el("li");
        li.append(
          el(
            "button",
            {
              class: "les-row" + (s.done ? " done" : "") + (x.n === cur && !s.done ? " cur" : ""),
              type: "button",
              "aria-expanded": String(isOpen),
              onclick: () => {
                openLes = isOpen ? null : x.n;
                renderBooks();
              }
            },
            el("span", { class: "n", text: s.done ? "✓" : String(x.n) }),
            el("span", { class: "tt", text: x.t }),
            s.m1 != null ? el("span", { class: "chip", text: "ошибок " + s.m1 }) : null,
            el("span", { class: "pg", text: "с. " + x.sp + " · т. " + x.wp })
          )
        );
        if (isOpen) li.append(el("div", { class: "les-body" }, lessonControls(x.n, true)));
        ul.append(li);
      }
      box.append(ul);
    });
  }

  // ---------- ЕЩЁ ----------
  function renderMore() {
    const rev = (S.meta && S.meta.reviewDate) || DEFAULT_REVIEW;
    $("pk-date").value = rev;
    const days = Math.round((parse(rev) - parse(todayK())) / 864e5);
    $("pk-days").textContent = days > 0 ? "до разбора " + days + " дн." : days === 0 ? "разбор сегодня" : "пора разобрать";

    const ul = $("pk-list");
    ul.textContent = "";
    const list = Object.entries(S.parking).sort((a, b) => String(a[1].created || "").localeCompare(String(b[1].created || "")));
    if (!list.length) ul.append(el("li", { class: "muted", text: "Пока пусто." }));
    for (const [id, x] of list) {
      const del = el("button", { class: "linkbtn", type: "button", text: "убрать" });
      del.addEventListener("click", () => {
        if (del.dataset.arm) {
          delete S.parking[id];
          saveState();
          renderMore();
        } else {
          del.dataset.arm = "1";
          del.textContent = "ещё раз";
          setTimeout(() => {
            delete del.dataset.arm;
            del.textContent = "убрать";
          }, 4000);
        }
      });
      ul.append(
        el(
          "li",
          { style: "display:flex;gap:10px;justify-content:space-between;align-items:baseline" },
          el("span", null, el("b", { text: x.text }), x.why ? el("span", { class: "muted small", text: " — " + x.why }) : null),
          el("span", { style: "display:flex;gap:8px;flex:none" }, el("span", { class: "dd", text: human(x.date || todayK()) }), del)
        )
      );
    }

    const an = $("all-notes");
    an.textContent = "";
    Object.keys(S.days)
      .filter((k) => S.days[k] && S.days[k].note)
      .sort()
      .reverse()
      .forEach((k) => an.append(el("li", null, el("span", { class: "dd", text: WD[parse(k).getDay()] + " " + human(k) }), S.days[k].note)));
    if (!an.children.length) an.append(el("li", { class: "muted", text: "Пока нет." }));

    if (document.activeElement !== $("gh-owner")) $("gh-owner").value = ghConf.owner || "FaridRomelo";
    if (document.activeElement !== $("gh-repo")) $("gh-repo").value = ghConf.repo || "english-tracker-data";
    if (document.activeElement !== $("gh-token")) $("gh-token").value = ghConf.token || "";
  }

  $("pk-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const t = $("pk-text").value.trim();
    if (!t) return;
    const id = "pk" + Date.now().toString(36);
    S.parking[id] = { text: t.slice(0, 300), date: todayK(), created: new Date().toISOString() };
    saveState();
    $("pk-text").value = "";
    renderMore();
    toast("Идея на парковке до даты разбора");
  });

  $("pk-date").addEventListener("change", () => {
    if (!$("pk-date").value) return;
    S.meta.reviewDate = $("pk-date").value;
    saveState();
    renderMore();
    toast("Дата разбора обновлена");
  });

  $("gh-save").addEventListener("click", () => {
    ghConf = {
      owner: $("gh-owner").value.trim() || "FaridRomelo",
      repo: $("gh-repo").value.trim() || "english-tracker-data",
      token: $("gh-token").value.trim()
    };
    ls.set(GH_KEY, ghConf);
    if (!ghConf.token) {
      toast("Вставь Fine-grained токен GitHub");
      return;
    }
    syncFromGitHub(false);
  });

  $("gh-pull").addEventListener("click", () => {
    if (!hasGh()) {
      toast("Сначала заполни настройки GitHub и токен");
      return;
    }
    syncFromGitHub(true);
  });

  $("gh-off").addEventListener("click", () => {
    ghConf.token = "";
    ghSha = null;
    ls.set(GH_KEY, ghConf);
    $("gh-token").value = "";
    setSyncLabel("Локально на устройстве", "");
    toast("Синхронизация с GitHub отключена");
  });

  $("exp-btn").addEventListener("click", () => {
    const blob = new Blob([JSON.stringify(S, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = el("a", { href: url, download: "english-tracker-" + todayK() + ".json" });
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });

  $("imp-json").addEventListener("change", async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      S = normalizeState(parsed);
      saveState();
      renderAll();
      toast("Резервная копия загружена");
    } catch (err) {
      toast("Не получилось прочитать JSON файл");
    } finally {
      e.target.value = "";
    }
  });

  function applyTheme(t) {
    if (t === "light" || t === "dark") document.documentElement.setAttribute("data-theme", t);
    else document.documentElement.removeAttribute("data-theme");
  }
  const savedTheme = ls.get(THEME_KEY, "auto");
  applyTheme(savedTheme);
  $("theme-sel").value = savedTheme;
  $("theme-sel").addEventListener("change", () => {
    const t = $("theme-sel").value;
    ls.set(THEME_KEY, t);
    applyTheme(t);
  });

  // ---------- запуск ----------
  function renderAll() {
    renderHero();
    renderDayState();
    renderLessonCard();
    renderTrainCard();
    renderNote();
    renderStrip();
    renderLessonSelect();
    renderWords();
    renderBooks();
    renderMore();
  }

  showTab(tab === "train" ? "today" : tab);
  renderAll();
  setSyncLabel(hasGh() ? "Проверяю GitHub…" : "Локально на устройстве", "");

  fetch("./packs.json", { cache: "no-store" })
    .then((r) => (r.ok ? r.json() : null))
    .then((data) => {
      if (data && Array.isArray(data.items) && data.items.length) {
        PACKS = data;
        ls.set(PACKS_CACHE_KEY, data);
        if (tab !== "train") renderTrainCard();
      }
    })
    .catch(() => null);

  if (hasGh()) syncFromGitHub(false);

  let lastToday = todayK();
  setInterval(() => {
    const t = todayK();
    if (t !== lastToday) {
      lastToday = t;
      if (tab !== "train") renderAll();
    }
  }, 60000);

  if ("serviceWorker" in navigator) {
    try {
      navigator.serviceWorker.register("./sw.js").catch(() => null);
    } catch (e) {}
  }
})();
