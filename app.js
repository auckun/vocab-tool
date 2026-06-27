/* 个人英语词汇背诵系统：无框架、localStorage 单页应用 */
(() => {
  "use strict";

  const STORAGE_KEY = "personal-vocab-system-v1";
  const app = document.querySelector("#app");
  const modal = document.querySelector("#modal");
  const modalContent = document.querySelector("#modal-content");
  const toast = document.querySelector("#toast");
  const fileInput = document.querySelector("#json-file-input");

  const icons = {
    back: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>`,
    settings: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z"/><path d="M19.4 15a1.7 1.7 0 0 0 .34 1.88l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06A1.7 1.7 0 0 0 15 19.4a1.7 1.7 0 0 0-1 .6 1.7 1.7 0 0 0-.4 1.1V21a2 2 0 1 1-4 0v-.1A1.7 1.7 0 0 0 8.5 19.4a1.7 1.7 0 0 0-1.88.34l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.7 1.7 0 0 0 4.6 15a1.7 1.7 0 0 0-.6-1 1.7 1.7 0 0 0-1.1-.4H3a2 2 0 1 1 0-4h.1A1.7 1.7 0 0 0 4.6 8.5a1.7 1.7 0 0 0-.34-1.88l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.7 1.7 0 0 0 9 4.6a1.7 1.7 0 0 0 1-.6 1.7 1.7 0 0 0 .4-1.1V3a2 2 0 1 1 4 0v.1A1.7 1.7 0 0 0 15.5 4.6a1.7 1.7 0 0 0 1.88-.34l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.7 1.7 0 0 0 19.4 9c.13.38.34.72.6 1 .3.27.7.42 1.1.4h.1a2 2 0 1 1 0 4h-.1A1.7 1.7 0 0 0 19.4 15Z"/></svg>`,
    speaker: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H2v6h4l5 4V5Z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18 6a8.5 8.5 0 0 1 0 12"/></svg>`,
    close: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>`
  };

  const nowIso = () => new Date().toISOString();
  const newId = (prefix) => `${prefix}-${(crypto.randomUUID?.() || `${Date.now()}-${Math.random()}`).toString()}`;

  function makeWord(word, meaning, hint, acceptedAnswers, similarWords, note, example) {
    const timestamp = nowIso();
    return {
      id: newId("word"), word, meaning, hint,
      phoneticUS: "", phoneticUK: "", audioText: word,
      acceptedAnswers, similarWords, note, example,
      createdAt: timestamp, updatedAt: timestamp
    };
  }

  function createDefaultData() {
    const timestamp = nowIso();
    return {
      appTitle: "个人英语词汇背诵系统",
      collections: [
        {
          id: newId("collection"), name: "雅思阅读词汇", description: "用于整理雅思阅读相关词汇", createdAt: timestamp, updatedAt: timestamp,
          decks: [
            {
              id: newId("deck"), name: "第一类考点词", description: "用于测试核心背词功能", createdAt: timestamp, updatedAt: timestamp,
              words: [
                makeWord("increase", "增加；增长；提高", "以 i 开头，8 个字母，常用于数据、数量、比例的增加", ["rise", "grow"], ["rise", "grow", "expand", "boost"], "increase 偏正式，常用于数量、程度、比例的增加。", "The number of visitors increased steadily."),
                makeWord("decrease", "减少；下降；降低", "以 d 开头，8 个字母，常用于数量或程度的下降", ["decline", "reduce"], ["decline", "reduce", "drop"], "decrease 可作动词或名词，强调数量或程度变小。", "Costs decreased by ten percent."),
                makeWord("maintain", "维持；保持；维护", "以 m 开头，8 个字母，常与水平、状态或设备搭配", ["keep", "preserve"], ["keep", "preserve", "sustain"], "maintain 比 keep 更正式，也可表示维护设备。", "It is important to maintain a healthy balance.")
              ]
            },
            { id: newId("deck"), name: "第二类考点词", description: "预留给后续录入的词表", createdAt: timestamp, updatedAt: timestamp, words: [] }
          ]
        },
        { id: newId("collection"), name: "雅思写作词汇", description: "用于整理雅思写作相关词汇", createdAt: timestamp, updatedAt: timestamp, decks: [] },
        { id: newId("collection"), name: "我的生词本", description: "收集阅读、听力和日常遇到的生词", createdAt: timestamp, updatedAt: timestamp, decks: [] }
      ],
      mistakes: [],
      stats: { totalAttempts: 0, totalCorrect: 0, daily: {}, lastPracticedAt: "", deckLastPracticed: {}, collectionLastPracticed: {} },
      settings: { pronunciation: "en-US", speechRate: 1, autoSpeakInEnglishToChinese: true, autoSpeakAfterAnswer: true }
    };
  }

  function normalizeWordItem(item = {}) {
    const timestamp = nowIso();
    return {
      id: item.id || newId("word"),
      word: String(item.word || "").trim(),
      meaning: String(item.meaning || "").trim(),
      hint: String(item.hint || "").trim(),
      phoneticUS: String(item.phoneticUS || "").trim(),
      phoneticUK: String(item.phoneticUK || "").trim(),
      audioText: String(item.audioText || item.word || "").trim(),
      acceptedAnswers: toStringArray(item.acceptedAnswers),
      similarWords: toStringArray(item.similarWords),
      note: String(item.note || "").trim(),
      example: String(item.example || "").trim(),
      createdAt: item.createdAt || timestamp,
      updatedAt: item.updatedAt || timestamp
    };
  }

  function normalizeData(raw) {
    if (!raw || typeof raw !== "object") return createDefaultData();
    const defaults = createDefaultData();
    const collections = Array.isArray(raw.collections) ? raw.collections.map((collection) => ({
      id: collection.id || newId("collection"),
      name: String(collection.name || "未命名总分类"),
      description: String(collection.description || ""),
      createdAt: collection.createdAt || nowIso(), updatedAt: collection.updatedAt || nowIso(),
      decks: Array.isArray(collection.decks) ? collection.decks.map((deck) => ({
        id: deck.id || newId("deck"), name: String(deck.name || "未命名词表"), description: String(deck.description || ""),
        createdAt: deck.createdAt || nowIso(), updatedAt: deck.updatedAt || nowIso(),
        words: Array.isArray(deck.words) ? deck.words.map(normalizeWordItem).filter((word) => word.word && word.meaning) : []
      })) : []
    })) : defaults.collections;
    return {
      appTitle: String(raw.appTitle || defaults.appTitle), collections,
      mistakes: Array.isArray(raw.mistakes) ? raw.mistakes.filter((item) => item && item.wordId) : [],
      stats: {
        ...defaults.stats, ...(raw.stats || {}),
        daily: { ...(raw.stats?.daily || {}) },
        deckLastPracticed: { ...(raw.stats?.deckLastPracticed || {}) },
        collectionLastPracticed: { ...(raw.stats?.collectionLastPracticed || {}) }
      },
      settings: { ...defaults.settings, ...(raw.settings || {}) }
    };
  }

  function loadData() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? normalizeData(JSON.parse(saved)) : createDefaultData();
    } catch (error) {
      console.error("读取本地数据失败", error);
      return createDefaultData();
    }
  }

  let data = loadData();
  let view = { name: "home", collectionId: null, deckId: null, mistakeCollectionId: "all", mistakeDeckId: "all" };
  let practice = null;
  let toastTimer = null;
  saveData();

  function saveData() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    document.title = data.appTitle;
  }

  function esc(value) {
    return String(value ?? "").replace(/[&<>'"]/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" }[char]));
  }

  function toStringArray(value) {
    if (Array.isArray(value)) return [...new Set(value.map((item) => String(item).trim()).filter(Boolean))];
    if (typeof value !== "string") return [];
    return [...new Set(value.split(/[,，\n]/).map((item) => item.trim()).filter(Boolean))];
  }

  function normalizeAnswer(value) {
    return String(value || "").trim().toLowerCase().replace(/[‐‑‒–—―]/g, "-").replace(/\s*-\s*/g, "-").replace(/\s+/g, " ");
  }

  function localDateKey(date = new Date()) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }

  function formatDateTime(value) {
    if (!value) return "尚未练习";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "尚未练习";
    return new Intl.DateTimeFormat("zh-CN", { month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit" }).format(date);
  }

  function percent(correct, total) {
    return total ? `${Math.round((correct / total) * 100)}%` : "0%";
  }

  function allWordRefs() {
    return data.collections.flatMap((collection) => collection.decks.flatMap((deck) => deck.words.map((word) => ({ word, deck, collection }))));
  }

  function findCollection(id) { return data.collections.find((item) => item.id === id); }
  function findDeck(collectionId, deckId) { return findCollection(collectionId)?.decks.find((item) => item.id === deckId); }
  function findWordRef(wordId) { return allWordRefs().find((item) => item.word.id === wordId); }
  function getMistake(wordId) { return data.mistakes.find((item) => item.wordId === wordId); }
  function countDeckMistakes(deckId) { return data.mistakes.filter((item) => item.deckId === deckId && findWordRef(item.wordId)).length; }
  function countCollectionMistakes(collectionId) { return data.mistakes.filter((item) => item.collectionId === collectionId && findWordRef(item.wordId)).length; }
  function countCollectionWords(collection) { return collection.decks.reduce((sum, deck) => sum + deck.words.length, 0); }

  function showToast(message) {
    clearTimeout(toastTimer);
    toast.textContent = message;
    toast.classList.add("toast--show");
    toastTimer = setTimeout(() => toast.classList.remove("toast--show"), 2800);
  }

  function topbar(title, backAction = "go-home", settings = false) {
    return `<header class="topbar">
      ${backAction ? `<button class="icon-button" data-action="${backAction}" aria-label="返回">${icons.back}</button>` : ""}
      <h1 class="topbar__title ${backAction ? "topbar__title--small" : ""}">${esc(title)}</h1>
      ${settings ? `<button class="icon-button" data-action="open-settings" aria-label="设置">${icons.settings}</button>` : ""}
    </header>`;
  }

  function render() {
    stopSpeaking();
    if (view.name === "home") renderHome();
    else if (view.name === "collection") renderCollection();
    else if (view.name === "deck") renderDeck();
    else if (view.name === "words") renderWords();
    else if (view.name === "settings") renderSettings();
    else if (view.name === "mistakes") renderMistakes();
    else if (view.name === "practice") renderPractice();
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  function renderHome() {
    const today = data.stats.daily[localDateKey()] || { attempts: 0, correct: 0 };
    app.innerHTML = `${topbar(data.appTitle, "", true)}
      <section class="summary-grid" aria-label="今日学习摘要">
        <div class="summary-item"><span class="summary-item__label">今日练习</span><strong class="summary-item__value">${today.attempts}</strong></div>
        <div class="summary-item"><span class="summary-item__label">正确率</span><strong class="summary-item__value">${percent(today.correct, today.attempts)}</strong></div>
        <div class="summary-item"><span class="summary-item__label">错题数</span><strong class="summary-item__value summary-item__value--danger">${data.mistakes.filter((item) => findWordRef(item.wordId)).length}</strong></div>
      </section>
      <div class="section-head"><h2>我的词库</h2><span class="section-head__meta">${allWordRefs().length} 个词</span></div>
      <div class="list">
        ${data.collections.length ? data.collections.map((collection) => `
          <button class="list-row" data-action="open-collection" data-collection-id="${esc(collection.id)}">
            <span class="list-row__content">
              <strong class="list-row__title">${esc(collection.name)}</strong>
              <span class="list-row__desc">${esc(collection.description || "暂无描述")}</span>
              <span class="list-row__meta"><span>${collection.decks.length} 个词表</span><span>${countCollectionWords(collection)} 词</span><span>${countCollectionMistakes(collection.id)} 个错题</span><span>最近：${esc(formatDateTime(data.stats.collectionLastPracticed[collection.id]))}</span></span>
            </span><span class="list-row__arrow" aria-hidden="true">›</span>
          </button>`).join("") : `<div class="empty-state"><h3>还没有总分类</h3><p>先创建一个总分类，再在里面建立词表。</p></div>`}
      </div>
      <div class="actions">
        <button class="button button--primary button--block" data-action="new-collection">新建总分类</button>
      </div>
      <div class="actions actions--three">
        <button class="button" data-action="choose-practice" data-scope="all">练习全部</button>
        <button class="button" data-action="open-mistakes">全部错题</button>
        <button class="button" data-action="open-import-export">导入 / 导出</button>
      </div>`;
  }

  function renderCollection() {
    const collection = findCollection(view.collectionId);
    if (!collection) return navigate("home");
    app.innerHTML = `${topbar(collection.name, "go-home")}
      <section class="info-panel">
        <h2>${esc(collection.name)}</h2><p>${esc(collection.description || "暂无描述")}</p>
        <div class="info-panel__stats"><span>${collection.decks.length} 个词表</span><span>${countCollectionWords(collection)} 个单词</span><span>${countCollectionMistakes(collection.id)} 个错题</span><span>最近：${esc(formatDateTime(data.stats.collectionLastPracticed[collection.id]))}</span></div>
      </section>
      <div class="section-head"><h2>词表</h2><span class="section-head__meta">点击进入</span></div>
      <div class="list">
        ${collection.decks.length ? collection.decks.map((deck) => `
          <button class="list-row" data-action="open-deck" data-deck-id="${esc(deck.id)}">
            <span class="list-row__content"><strong class="list-row__title">${esc(deck.name)}</strong><span class="list-row__desc">${esc(deck.description || "暂无描述")}</span>
            <span class="list-row__meta"><span>${deck.words.length} 词</span><span>${countDeckMistakes(deck.id)} 个错题</span><span>最近：${esc(formatDateTime(data.stats.deckLastPracticed[deck.id]))}</span></span></span>
            <span class="list-row__arrow" aria-hidden="true">›</span>
          </button>`).join("") : `<div class="empty-state"><h3>还没有词表</h3><p>建立第一个具体词表，随后就能添加单词。</p></div>`}
      </div>
      <div class="actions"><button class="button button--primary" data-action="new-deck">新建词表</button></div>
      <div class="actions actions--two">
        <button class="button" data-action="choose-practice" data-scope="collection" data-collection-id="${esc(collection.id)}">练习本分类全部词</button>
        <button class="button" data-action="choose-practice" data-scope="collection" data-collection-id="${esc(collection.id)}" data-mistakes-only="true">练习本分类错题</button>
        <button class="button" data-action="edit-collection">修改总分类</button>
        <button class="button button--danger" data-action="delete-collection">删除总分类</button>
      </div>`;
  }

  function renderDeck() {
    const collection = findCollection(view.collectionId);
    const deck = findDeck(view.collectionId, view.deckId);
    if (!collection || !deck) return navigate("home");
    app.innerHTML = `${topbar(deck.name, "back-to-collection")}
      <section class="info-panel"><h2>${esc(deck.name)}</h2><p>${esc(deck.description || "暂无描述")}</p>
        <div class="info-panel__stats"><span>${deck.words.length} 个单词</span><span>${countDeckMistakes(deck.id)} 个错题</span><span>最近：${esc(formatDateTime(data.stats.deckLastPracticed[deck.id]))}</span></div>
      </section>
      <div class="actions">
        <button class="button button--primary" data-action="start-practice" data-scope="deck" data-type="e2c">英文选中文</button>
        <button class="button button--primary" data-action="start-practice" data-scope="deck" data-type="c2e">中文填英文</button>
        <button class="button" data-action="start-practice" data-scope="deck" data-type="mixed">随机练习</button>
        <button class="button" data-action="choose-practice" data-scope="deck" data-mistakes-only="true">只练本词表错题</button>
      </div>
      <div class="actions actions--two">
        <button class="button" data-action="open-words">查看全部单词</button>
        <button class="button" data-action="new-word">添加新单词</button>
        <button class="button" data-action="edit-deck">修改词表信息</button>
        <button class="button button--danger" data-action="delete-deck">删除词表</button>
      </div>`;
  }

  function renderWords() {
    const deck = findDeck(view.collectionId, view.deckId);
    if (!deck) return navigate("home");
    app.innerHTML = `${topbar(`${deck.name} · 单词`, "back-to-deck")}
      <div class="section-head"><h2>全部单词</h2><span class="section-head__meta">${deck.words.length} 词</span></div>
      <div class="list">
        ${deck.words.length ? deck.words.map((word) => `<article class="word-row">
          <div class="word-row__top"><h3 class="word-row__word">${esc(word.word)}</h3><button class="speak-button" data-action="speak-word" data-word-id="${esc(word.id)}" aria-label="朗读 ${esc(word.word)}">${icons.speaker}</button></div>
          <p class="word-row__meaning">${esc(word.meaning)}</p>
          ${(word.phoneticUS || word.phoneticUK) ? `<p class="word-row__phonetic">${word.phoneticUS ? `美 ${esc(word.phoneticUS)}` : ""}${word.phoneticUS && word.phoneticUK ? " · " : ""}${word.phoneticUK ? `英 ${esc(word.phoneticUK)}` : ""}</p>` : ""}
          <div class="word-row__actions"><button class="button" data-action="edit-word" data-word-id="${esc(word.id)}">编辑</button><button class="button button--danger" data-action="delete-word" data-word-id="${esc(word.id)}">删除</button></div>
        </article>`).join("") : `<div class="empty-state"><h3>这个词表还是空的</h3><p>添加一个单词，或从 JSON 词库导入。</p></div>`}
      </div>
      <div class="actions"><button class="button button--primary" data-action="new-word">添加新单词</button></div>`;
  }

  function renderSettings() {
    const today = data.stats.daily[localDateKey()] || { attempts: 0, correct: 0 };
    app.innerHTML = `${topbar("设置与统计", "go-home")}
      <section class="stat-list">
        <div class="stat-card"><span class="stat-card__label">今日练习</span><strong class="stat-card__value">${today.attempts}</strong></div>
        <div class="stat-card"><span class="stat-card__label">今日正确率</span><strong class="stat-card__value">${percent(today.correct, today.attempts)}</strong></div>
        <div class="stat-card"><span class="stat-card__label">总练习</span><strong class="stat-card__value">${data.stats.totalAttempts}</strong></div>
        <div class="stat-card"><span class="stat-card__label">总正确率</span><strong class="stat-card__value">${percent(data.stats.totalCorrect, data.stats.totalAttempts)}</strong></div>
      </section>
      <form id="settings-form" class="form">
        <div class="field"><label for="app-title">网页总标题</label><input id="app-title" name="appTitle" required maxlength="60" value="${esc(data.appTitle)}" /></div>
        <div class="field"><label for="pronunciation">默认发音</label><select id="pronunciation" name="pronunciation"><option value="en-US" ${data.settings.pronunciation === "en-US" ? "selected" : ""}>美音（en-US）</option><option value="en-GB" ${data.settings.pronunciation === "en-GB" ? "selected" : ""}>英音（en-GB）</option></select></div>
        <div class="field"><label for="speech-rate">默认速度</label><select id="speech-rate" name="speechRate"><option value="1" ${Number(data.settings.speechRate) === 1 ? "selected" : ""}>正常（1.0）</option><option value="0.75" ${Number(data.settings.speechRate) === 0.75 ? "selected" : ""}>慢速（0.75）</option></select></div>
        <label class="checkbox-field"><input type="checkbox" name="autoSpeakInEnglishToChinese" ${data.settings.autoSpeakInEnglishToChinese ? "checked" : ""} /><span>英文选中文时自动朗读</span></label>
        <label class="checkbox-field"><input type="checkbox" name="autoSpeakAfterAnswer" ${data.settings.autoSpeakAfterAnswer ? "checked" : ""} /><span>答题后自动朗读正确答案</span></label>
        <button class="button button--primary" type="submit">保存设置</button>
      </form>
      <p class="support-note">语音朗读由浏览器的 Web Speech API 提供。不同设备上的可用声音可能不同。</p>
      <section class="danger-zone"><h3>清空本地数据</h3><p>将删除本浏览器中的全部词库、错题和统计，并恢复 3 个测试词。建议先导出备份。</p><button class="button button--danger" data-action="reset-data">清空并恢复初始数据</button></section>`;
  }

  function navigate(name, extra = {}) {
    view = { ...view, name, ...extra };
    render();
  }

  function renderMistakes() {
    const selectedCollection = view.mistakeCollectionId;
    const selectedDeck = view.mistakeDeckId;
    const collectionOptions = data.collections.map((collection) => `<option value="${esc(collection.id)}" ${selectedCollection === collection.id ? "selected" : ""}>${esc(collection.name)}</option>`).join("");
    const deckSource = selectedCollection === "all" ? data.collections.flatMap((collection) => collection.decks) : (findCollection(selectedCollection)?.decks || []);
    const deckOptions = deckSource.map((deck) => `<option value="${esc(deck.id)}" ${selectedDeck === deck.id ? "selected" : ""}>${esc(deck.name)}</option>`).join("");
    const items = data.mistakes.map((mistake) => ({ mistake, ref: findWordRef(mistake.wordId) })).filter(({ mistake, ref }) => ref && (selectedCollection === "all" || mistake.collectionId === selectedCollection) && (selectedDeck === "all" || mistake.deckId === selectedDeck));
    app.innerHTML = `${topbar("错题本", "go-home")}
      <section class="info-panel"><h2>${items.length} 个待复习词</h2><p>普通随机练习中，错题的抽中权重为普通词的 3 倍；连续答对后权重会逐步降低。</p></section>
      <div class="form-actions">
        <div class="field"><label for="mistake-collection">总分类</label><select id="mistake-collection" data-action="filter-mistake-collection"><option value="all">全部总分类</option>${collectionOptions}</select></div>
        <div class="field"><label for="mistake-deck">词表</label><select id="mistake-deck" data-action="filter-mistake-deck"><option value="all">全部词表</option>${deckOptions}</select></div>
      </div>
      <div class="actions"><button class="button button--primary" data-action="choose-filtered-mistake-practice" ${items.length ? "" : "disabled"}>练习当前筛选错题</button></div>
      <div class="list">
        ${items.length ? items.map(({ mistake, ref }) => `<article class="word-row">
          <div class="word-row__top"><h3 class="word-row__word">${esc(ref.word.word)}</h3><button class="speak-button" data-action="speak-word" data-word-id="${esc(ref.word.id)}" aria-label="朗读">${icons.speaker}</button></div>
          <p class="word-row__meaning">${esc(ref.word.meaning)}</p>
          <p class="word-row__phonetic">${esc(ref.collection.name)} · ${esc(ref.deck.name)} · 错 ${Number(mistake.wrongCount || 0)} 次 · 错后答对 ${Number(mistake.correctAfterWrongCount || 0)} 次 · ${mistake.mistakeType === "synonym-confusion" ? "近义词混淆" : "完全错误"}</p>
          <div class="word-row__actions"><button class="button button--danger" data-action="remove-mistake" data-word-id="${esc(ref.word.id)}">移出错题本</button></div>
        </article>`).join("") : `<div class="empty-state"><h3>当前没有错题</h3><p>答错或近义词混淆的单词会出现在这里。</p></div>`}
      </div>`;
  }

  function getPracticePool(scope, collectionId, deckId, mistakesOnly) {
    let refs = allWordRefs();
    if (scope === "collection") refs = refs.filter((item) => item.collection.id === collectionId);
    if (scope === "deck") refs = refs.filter((item) => item.collection.id === collectionId && item.deck.id === deckId);
    if (mistakesOnly) refs = refs.filter((item) => Boolean(getMistake(item.word.id)));
    return refs;
  }

  function weightedPick(refs) {
    const weighted = refs.map((ref) => {
      const mistake = getMistake(ref.word.id);
      let weight = mistake ? 3 : 1;
      if (mistake && Number(mistake.correctAfterWrongCount || 0) >= 2) weight = 2;
      if (mistake && Number(mistake.correctAfterWrongCount || 0) >= 4) weight = 1;
      return { ref, weight };
    });
    const total = weighted.reduce((sum, item) => sum + item.weight, 0);
    let cursor = Math.random() * total;
    for (const item of weighted) {
      cursor -= item.weight;
      if (cursor <= 0) return item.ref;
    }
    return weighted.at(-1)?.ref;
  }

  function shuffle(items) {
    const output = [...items];
    for (let index = output.length - 1; index > 0; index -= 1) {
      const swap = Math.floor(Math.random() * (index + 1));
      [output[index], output[swap]] = [output[swap], output[index]];
    }
    return output;
  }

  function startPractice(scope, type, mistakesOnly = false, collectionId = view.collectionId, deckId = view.deckId) {
    const pool = getPracticePool(scope, collectionId, deckId, mistakesOnly);
    if (!pool.length) {
      showToast(mistakesOnly ? "这个范围暂时没有错题" : "这个范围还没有单词");
      return;
    }
    practice = { scope, type, mistakesOnly, collectionId, deckId, pool, current: null, questionType: null, answered: false, feedback: null, selectedMeaning: "", answeredCount: 0, sessionCorrect: 0, recentWordIds: [] };
    prepareQuestion();
    closeModal();
    navigate("practice");
  }

  function prepareQuestion() {
    if (!practice) return;
    let candidates = practice.pool.filter((item) => !practice.recentWordIds.slice(-2).includes(item.word.id));
    if (!candidates.length) candidates = practice.pool;
    practice.current = weightedPick(candidates);
    practice.recentWordIds.push(practice.current.word.id);
    practice.questionType = practice.type === "mixed" ? (Math.random() < 0.5 ? "e2c" : "c2e") : practice.type;
    practice.answered = false;
    practice.feedback = null;
    practice.selectedMeaning = "";
    if (practice.questionType === "e2c") {
      const uniqueMeanings = [...new Set(practice.pool.map((item) => item.word.meaning))];
      const globalMeanings = [...new Set(allWordRefs().map((item) => item.word.meaning))];
      const distractors = shuffle([...new Set([...uniqueMeanings, ...globalMeanings])].filter((meaning) => meaning !== practice.current.word.meaning)).slice(0, 3);
      practice.options = shuffle([practice.current.word.meaning, ...distractors]);
    }
  }

  function renderPractice() {
    if (!practice?.current) return navigate("home");
    const { word, deck, collection } = practice.current;
    const questionNumber = practice.answeredCount + (practice.answered ? 0 : 1);
    const typeLabel = practice.questionType === "e2c" ? "英文选中文" : "中文填英文";
    const firstChar = word.word.trim().charAt(0) || "?";
    const letterCount = word.word.replace(/[^a-zA-Z]/g, "").length;
    app.innerHTML = `<div class="practice-shell">
      ${topbar(typeLabel, "exit-practice")}
      <div class="practice-progress"><span>本次第 ${questionNumber} 题</span><div class="progress-bar"><span style="width:${Math.min(100, (practice.answeredCount % 10) * 10)}%"></span></div><span>答对 ${practice.sessionCorrect}</span></div>
      <section class="question-card">
        <span class="question-card__label">${esc(collection.name)} · ${esc(deck.name)}</span>
        ${practice.questionType === "e2c" ? `
          <h2 class="question-card__word">${esc(word.word)}</h2>
          <button class="speak-button" data-action="speak-current" aria-label="朗读单词">${icons.speaker}</button>` : `
          <h2 class="question-card__meaning">${esc(word.meaning)}</h2>
          <p class="question-card__hint">首字母：${esc(firstChar)} · ${letterCount} 个英文字母${word.hint ? `<br>${esc(word.hint)}` : ""}</p>`}
      </section>
      ${practice.questionType === "e2c" ? renderChoices() : renderAnswerInput()}
      ${practice.answered ? renderFeedback() : ""}
    </div>`;
    if (!practice.answered && practice.questionType === "e2c" && data.settings.autoSpeakInEnglishToChinese) setTimeout(() => speakWord(word), 80);
    if (!practice.answered && practice.questionType === "c2e") setTimeout(() => document.querySelector("#answer-input")?.focus(), 80);
  }

  function renderChoices() {
    return `<div class="choices">${practice.options.map((meaning) => {
      let className = "choice";
      if (practice.answered && meaning === practice.current.word.meaning) className += " choice--correct";
      else if (practice.answered && meaning === practice.selectedMeaning) className += " choice--wrong";
      return `<button class="${className}" data-action="answer-choice" data-meaning="${esc(meaning)}" ${practice.answered ? "disabled" : ""}>${esc(meaning)}</button>`;
    }).join("")}</div>${practice.options.length < 4 ? `<p class="support-note">当前词库的不同中文释义不足 4 个，已显示全部可用选项。</p>` : ""}`;
  }

  function renderAnswerInput() {
    if (practice.answered) return "";
    return `<form id="answer-form" class="answer-form"><label class="field" for="answer-input"><span>请输入目标英文单词或短语</span><input id="answer-input" class="answer-input" name="answer" autocomplete="off" autocapitalize="none" spellcheck="false" required /></label><button class="button button--primary" type="submit">提交答案</button></form>`;
  }

  function renderFeedback() {
    const word = practice.current.word;
    const feedback = practice.feedback;
    const kindClass = feedback.kind === "correct" ? "feedback--correct" : feedback.kind === "confusion" ? "feedback--confusion" : "feedback--wrong";
    const heading = feedback.kind === "correct" ? "完全正确" : feedback.kind === "confusion" ? `意思接近，但目标词是 ${esc(word.word)}` : `错误，正确答案是 ${esc(word.word)}`;
    return `<section class="feedback ${kindClass}"><h3>${heading}</h3>${feedback.message ? `<p>${esc(feedback.message)}</p>` : ""}
      <div class="feedback__detail">
        <p><strong>${esc(word.word)}</strong>：${esc(word.meaning)}</p>
        ${(word.phoneticUS || word.phoneticUK) ? `<p>${word.phoneticUS ? `美式 ${esc(word.phoneticUS)}` : ""}${word.phoneticUS && word.phoneticUK ? " · " : ""}${word.phoneticUK ? `英式 ${esc(word.phoneticUK)}` : ""}</p>` : ""}
        ${word.note ? `<p><strong>备注：</strong>${esc(word.note)}</p>` : ""}
        ${word.example ? `<p><strong>例句：</strong>${esc(word.example)}</p>` : ""}
      </div>
      <div class="feedback__actions"><button class="button" data-action="speak-current">${icons.speaker} 朗读</button><button class="button button--primary" data-action="next-question">下一题</button></div>
    </section>`;
  }

  function recordAttempt(ref, isCorrect, mistakeType = null) {
    const timestamp = nowIso();
    const today = localDateKey();
    const daily = data.stats.daily[today] || { attempts: 0, correct: 0 };
    daily.attempts += 1;
    if (isCorrect) daily.correct += 1;
    data.stats.daily[today] = daily;
    data.stats.totalAttempts = Number(data.stats.totalAttempts || 0) + 1;
    if (isCorrect) data.stats.totalCorrect = Number(data.stats.totalCorrect || 0) + 1;
    data.stats.lastPracticedAt = timestamp;
    data.stats.deckLastPracticed[ref.deck.id] = timestamp;
    data.stats.collectionLastPracticed[ref.collection.id] = timestamp;
    let mistake = getMistake(ref.word.id);
    if (!isCorrect) {
      if (!mistake) {
        mistake = { wordId: ref.word.id, deckId: ref.deck.id, collectionId: ref.collection.id, wrongCount: 0, correctAfterWrongCount: 0, lastWrongAt: timestamp, mistakeType: mistakeType || "wrong" };
        data.mistakes.push(mistake);
      }
      mistake.wrongCount = Number(mistake.wrongCount || 0) + 1;
      mistake.correctAfterWrongCount = 0;
      mistake.lastWrongAt = timestamp;
      mistake.mistakeType = mistakeType || "wrong";
    } else if (mistake) {
      mistake.correctAfterWrongCount = Number(mistake.correctAfterWrongCount || 0) + 1;
    }
    saveData();
  }

  function answerChoice(meaning) {
    if (!practice || practice.answered) return;
    const answeredWord = practice.current.word;
    const correct = meaning === practice.current.word.meaning;
    practice.selectedMeaning = meaning;
    practice.answered = true;
    practice.answeredCount += 1;
    if (correct) practice.sessionCorrect += 1;
    practice.feedback = { kind: correct ? "correct" : "wrong", message: correct ? "选择正确。" : "已加入错题本。" };
    recordAttempt(practice.current, correct, correct ? null : "wrong");
    renderPractice();
    if (data.settings.autoSpeakAfterAnswer) setTimeout(() => speakWord(answeredWord), 80);
  }

  function answerText(input) {
    if (!practice || practice.answered) return;
    const answeredWord = practice.current.word;
    const target = normalizeAnswer(practice.current.word.word);
    const answer = normalizeAnswer(input);
    const accepted = practice.current.word.acceptedAnswers.map(normalizeAnswer);
    let kind = "wrong";
    let isCorrect = false;
    let message = "已加入错题本。";
    if (answer === target) {
      kind = "correct";
      isCorrect = true;
      message = "拼写与目标词完全一致。";
    } else if (accepted.includes(answer)) {
      kind = "confusion";
      message = `“${input.trim()}”可以表达相近意思，但本题训练的是目标词。已加入复习。`;
    }
    practice.answered = true;
    practice.answeredCount += 1;
    if (isCorrect) practice.sessionCorrect += 1;
    practice.feedback = { kind, message };
    recordAttempt(practice.current, isCorrect, kind === "confusion" ? "synonym-confusion" : kind === "wrong" ? "wrong" : null);
    renderPractice();
    if (data.settings.autoSpeakAfterAnswer) setTimeout(() => speakWord(answeredWord), 80);
  }

  function openModal(html, onOpen) {
    modalContent.innerHTML = html;
    modal.hidden = false;
    document.body.style.overflow = "hidden";
    setTimeout(() => {
      modalContent.querySelector("input, textarea, select, button")?.focus();
      onOpen?.();
    }, 0);
  }

  function closeModal() {
    modal.hidden = true;
    modalContent.innerHTML = "";
    document.body.style.overflow = "";
  }

  function modalHeader(title) {
    return `<div class="modal__header"><h2 id="modal-title">${esc(title)}</h2><button class="icon-button" type="button" data-action="close-modal" aria-label="关闭">${icons.close}</button></div>`;
  }

  function openCollectionForm(collection = null) {
    openModal(`${modalHeader(collection ? "修改总分类" : "新建总分类")}
      <form id="collection-form" class="form">
        <div class="field"><label for="collection-name">总分类名称</label><input id="collection-name" name="name" required maxlength="80" value="${esc(collection?.name || "")}" placeholder="例如：雅思阅读词汇" /></div>
        <div class="field"><label for="collection-description">描述</label><textarea id="collection-description" name="description" maxlength="300" placeholder="这个总分类用来整理什么？">${esc(collection?.description || "")}</textarea></div>
        <div class="form-actions"><button class="button" type="button" data-action="close-modal">取消</button><button class="button button--primary" type="submit">保存</button></div>
      </form>`);
    document.querySelector("#collection-form").addEventListener("submit", (event) => {
      event.preventDefault();
      const form = new FormData(event.currentTarget);
      const timestamp = nowIso();
      if (collection) {
        collection.name = String(form.get("name")).trim();
        collection.description = String(form.get("description")).trim();
        collection.updatedAt = timestamp;
      } else {
        data.collections.push({ id: newId("collection"), name: String(form.get("name")).trim(), description: String(form.get("description")).trim(), createdAt: timestamp, updatedAt: timestamp, decks: [] });
      }
      saveData(); closeModal(); render(); showToast("总分类已保存");
    });
  }

  function openDeckForm(deck = null) {
    const collection = findCollection(view.collectionId);
    if (!collection) return;
    openModal(`${modalHeader(deck ? "修改词表" : "新建词表")}
      <form id="deck-form" class="form">
        <div class="field"><label for="deck-name">词表名称</label><input id="deck-name" name="name" required maxlength="80" value="${esc(deck?.name || "")}" placeholder="例如：第一类考点词" /></div>
        <div class="field"><label for="deck-description">描述</label><textarea id="deck-description" name="description" maxlength="300">${esc(deck?.description || "")}</textarea></div>
        <div class="form-actions"><button class="button" type="button" data-action="close-modal">取消</button><button class="button button--primary" type="submit">保存</button></div>
      </form>`);
    document.querySelector("#deck-form").addEventListener("submit", (event) => {
      event.preventDefault();
      const form = new FormData(event.currentTarget);
      const timestamp = nowIso();
      if (deck) {
        deck.name = String(form.get("name")).trim(); deck.description = String(form.get("description")).trim(); deck.updatedAt = timestamp;
      } else {
        collection.decks.push({ id: newId("deck"), name: String(form.get("name")).trim(), description: String(form.get("description")).trim(), createdAt: timestamp, updatedAt: timestamp, words: [] });
        collection.updatedAt = timestamp;
      }
      saveData(); closeModal(); render(); showToast("词表已保存");
    });
  }

  function openWordForm(word = null) {
    const deck = findDeck(view.collectionId, view.deckId);
    if (!deck) return;
    openModal(`${modalHeader(word ? "编辑单词" : "添加新单词")}
      <form id="word-form" class="form">
        <div class="field"><label for="word-text">英文单词或短语 *</label><input id="word-text" name="word" required maxlength="160" autocapitalize="none" value="${esc(word?.word || "")}" /></div>
        <div class="field"><label for="word-meaning">中文核心意思 *</label><textarea id="word-meaning" name="meaning" required maxlength="500">${esc(word?.meaning || "")}</textarea></div>
        <div class="field"><label for="word-hint">提示</label><textarea id="word-hint" name="hint" maxlength="500" placeholder="首字母、词长、语境等">${esc(word?.hint || "")}</textarea></div>
        <div class="field"><label for="phonetic-us">美式音标</label><input id="phonetic-us" name="phoneticUS" maxlength="100" value="${esc(word?.phoneticUS || "")}" /></div>
        <div class="field"><label for="phonetic-uk">英式音标</label><input id="phonetic-uk" name="phoneticUK" maxlength="100" value="${esc(word?.phoneticUK || "")}" /></div>
        <div class="field"><label for="audio-text">实际朗读文本</label><input id="audio-text" name="audioText" maxlength="200" value="${esc(word?.audioText || word?.word || "")}" /><small>留空时自动使用英文单词或短语。</small></div>
        <div class="field"><label for="accepted-answers">可接受答案</label><textarea id="accepted-answers" name="acceptedAnswers" maxlength="1000" placeholder="rise, grow">${esc(word?.acceptedAnswers?.join(", ") || "")}</textarea><small>可用英文逗号、中文逗号或换行分隔。</small></div>
        <div class="field"><label for="similar-words">近义词 / 对应词</label><textarea id="similar-words" name="similarWords" maxlength="1000">${esc(word?.similarWords?.join(", ") || "")}</textarea><small>可用英文逗号、中文逗号或换行分隔。</small></div>
        <div class="field"><label for="word-note">备注 / 辨析</label><textarea id="word-note" name="note" maxlength="2000">${esc(word?.note || "")}</textarea></div>
        <div class="field"><label for="word-example">例句</label><textarea id="word-example" name="example" maxlength="2000">${esc(word?.example || "")}</textarea></div>
        <div class="form-actions"><button class="button" type="button" data-action="close-modal">取消</button><button class="button button--primary" type="submit">保存单词</button></div>
      </form>`);
    document.querySelector("#word-form").addEventListener("submit", (event) => {
      event.preventDefault();
      const form = new FormData(event.currentTarget);
      const wordText = String(form.get("word")).trim();
      const duplicate = deck.words.find((item) => normalizeAnswer(item.word) === normalizeAnswer(wordText) && item.id !== word?.id);
      if (duplicate) { showToast("这个词表中已存在相同单词"); return; }
      const timestamp = nowIso();
      const values = {
        word: wordText, meaning: String(form.get("meaning")).trim(), hint: String(form.get("hint")).trim(),
        phoneticUS: String(form.get("phoneticUS")).trim(), phoneticUK: String(form.get("phoneticUK")).trim(),
        audioText: String(form.get("audioText")).trim() || wordText,
        acceptedAnswers: toStringArray(String(form.get("acceptedAnswers"))), similarWords: toStringArray(String(form.get("similarWords"))),
        note: String(form.get("note")).trim(), example: String(form.get("example")).trim(), updatedAt: timestamp
      };
      if (word) Object.assign(word, values);
      else deck.words.push({ id: newId("word"), ...values, createdAt: timestamp });
      deck.updatedAt = timestamp;
      saveData(); closeModal(); render(); showToast("单词已保存");
    });
  }

  function openPracticeChooser({ scope = "all", collectionId = null, deckId = null, mistakesOnly = false } = {}) {
    const pool = getPracticePool(scope, collectionId, deckId, mistakesOnly);
    if (!pool.length) { showToast(mistakesOnly ? "当前范围没有错题" : "当前范围没有单词"); return; }
    openModal(`${modalHeader(mistakesOnly ? "选择错题练习方式" : "选择练习方式")}
      <p class="support-note">当前范围共 ${pool.length} 个词。随机混合会在两种题型之间切换。</p>
      <div class="actions"><button class="button button--primary" data-action="modal-start-practice" data-scope="${esc(scope)}" data-type="e2c" data-collection-id="${esc(collectionId || "")}" data-deck-id="${esc(deckId || "")}" data-mistakes-only="${mistakesOnly}">英文选中文</button><button class="button button--primary" data-action="modal-start-practice" data-scope="${esc(scope)}" data-type="c2e" data-collection-id="${esc(collectionId || "")}" data-deck-id="${esc(deckId || "")}" data-mistakes-only="${mistakesOnly}">中文填英文</button><button class="button" data-action="modal-start-practice" data-scope="${esc(scope)}" data-type="mixed" data-collection-id="${esc(collectionId || "")}" data-deck-id="${esc(deckId || "")}" data-mistakes-only="${mistakesOnly}">随机混合练习</button></div>`);
  }

  function openImportExport() {
    openModal(`${modalHeader("导入 / 导出")}
      <div class="info-panel"><h2>JSON 数据</h2><p>导入采用合并方式：保留现有数据，并默认跳过同一词表中的重复单词。</p></div>
      <div class="actions"><button class="button button--primary" data-action="trigger-import">选择 JSON 文件导入</button><button class="button" data-action="export-json">导出完整备份 JSON</button></div>
      <p class="support-note">完整备份包含标题、分类、词表、单词、错题、统计和设置。也支持导入包含 <code>name</code> 与 <code>words</code> 的单个词表 JSON。</p>`);
  }

  function exportJson() {
    const json = JSON.stringify(data, null, 2);
    const blob = new Blob([json], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url; anchor.download = `vocab-backup-${localDateKey()}.json`;
    document.body.appendChild(anchor); anchor.click(); anchor.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast("完整备份已导出");
  }

  function importCollections(collections, report) {
    collections.forEach((incomingCollection) => {
      if (!incomingCollection || typeof incomingCollection !== "object" || !Array.isArray(incomingCollection.decks)) throw new Error("总分类缺少 decks 数组");
      const name = String(incomingCollection.name || "未命名总分类").trim();
      let collection = data.collections.find((item) => item.id === incomingCollection.id || item.name.trim() === name);
      if (!collection) {
        collection = { id: incomingCollection.id && !findCollection(incomingCollection.id) ? incomingCollection.id : newId("collection"), name, description: String(incomingCollection.description || ""), createdAt: incomingCollection.createdAt || nowIso(), updatedAt: incomingCollection.updatedAt || nowIso(), decks: [] };
        data.collections.push(collection); report.collections.push(name);
      }
      incomingCollection.decks.forEach((incomingDeck) => importDeckIntoCollection(incomingDeck, collection, report));
    });
  }

  function importDeckIntoCollection(incomingDeck, collection, report) {
    if (!incomingDeck || typeof incomingDeck !== "object" || !Array.isArray(incomingDeck.words)) throw new Error("词表缺少 words 数组");
    const name = String(incomingDeck.name || "未命名词表").trim();
    let deck = collection.decks.find((item) => item.id === incomingDeck.id || item.name.trim() === name);
    if (!deck) {
      const idExists = data.collections.some((item) => item.decks.some((existing) => existing.id === incomingDeck.id));
      deck = { id: incomingDeck.id && !idExists ? incomingDeck.id : newId("deck"), name, description: String(incomingDeck.description || ""), createdAt: incomingDeck.createdAt || nowIso(), updatedAt: incomingDeck.updatedAt || nowIso(), words: [] };
      collection.decks.push(deck); report.decks.push(`${collection.name} → ${name}`);
    }
    incomingDeck.words.forEach((incomingWord) => {
      if (!incomingWord || typeof incomingWord !== "object" || !String(incomingWord.word || "").trim() || !String(incomingWord.meaning || "").trim()) throw new Error(`词表“${name}”中存在缺少 word 或 meaning 的记录`);
      if (deck.words.some((item) => normalizeAnswer(item.word) === normalizeAnswer(incomingWord.word))) { report.skipped += 1; return; }
      const normalized = normalizeWordItem(incomingWord);
      if (allWordRefs().some((item) => item.word.id === normalized.id)) normalized.id = newId("word");
      deck.words.push(normalized); report.imported += 1;
    });
    deck.updatedAt = nowIso(); collection.updatedAt = nowIso();
  }

  function mergeImportedData(parsed) {
    const report = { imported: 0, skipped: 0, collections: [], decks: [] };
    if (Array.isArray(parsed?.collections)) {
      importCollections(parsed.collections, report);
      if (typeof parsed.appTitle === "string" && parsed.appTitle.trim()) data.appTitle = parsed.appTitle.trim();
      if (parsed.settings && typeof parsed.settings === "object") data.settings = { ...data.settings, ...parsed.settings };
      if (parsed.stats && typeof parsed.stats === "object") {
        data.stats.totalAttempts = Math.max(Number(data.stats.totalAttempts || 0), Number(parsed.stats.totalAttempts || 0));
        data.stats.totalCorrect = Math.max(Number(data.stats.totalCorrect || 0), Number(parsed.stats.totalCorrect || 0));
        data.stats.lastPracticedAt = [data.stats.lastPracticedAt, parsed.stats.lastPracticedAt].filter(Boolean).sort().at(-1) || "";
        for (const [date, stats] of Object.entries(parsed.stats.daily || {})) {
          const current = data.stats.daily[date] || { attempts: 0, correct: 0 };
          data.stats.daily[date] = { attempts: Math.max(Number(current.attempts || 0), Number(stats.attempts || 0)), correct: Math.max(Number(current.correct || 0), Number(stats.correct || 0)) };
        }
        Object.assign(data.stats.deckLastPracticed, parsed.stats.deckLastPracticed || {});
        Object.assign(data.stats.collectionLastPracticed, parsed.stats.collectionLastPracticed || {});
      }
      (Array.isArray(parsed.mistakes) ? parsed.mistakes : []).forEach((incoming) => {
        if (!findWordRef(incoming.wordId)) return;
        const existing = getMistake(incoming.wordId);
        if (existing) {
          existing.wrongCount = Math.max(Number(existing.wrongCount || 0), Number(incoming.wrongCount || 0));
          existing.correctAfterWrongCount = Math.max(Number(existing.correctAfterWrongCount || 0), Number(incoming.correctAfterWrongCount || 0));
          if (String(incoming.lastWrongAt || "") > String(existing.lastWrongAt || "")) { existing.lastWrongAt = incoming.lastWrongAt; existing.mistakeType = incoming.mistakeType || existing.mistakeType; }
        } else data.mistakes.push(incoming);
      });
    } else {
      const incomingDeck = parsed?.deck && typeof parsed.deck === "object" ? parsed.deck : (parsed && Array.isArray(parsed.words) ? parsed : null);
      if (!incomingDeck) throw new Error("未找到完整备份的 collections，或单个词表的 words 数组");
      const requestedCollectionName = String(parsed.collectionName || parsed.collection?.name || "导入词库").trim();
      let collection = data.collections.find((item) => item.id === parsed.collectionId || item.name.trim() === requestedCollectionName);
      if (!collection) {
        collection = { id: newId("collection"), name: requestedCollectionName, description: String(parsed.collectionDescription || parsed.collection?.description || "由 JSON 导入创建"), createdAt: nowIso(), updatedAt: nowIso(), decks: [] };
        data.collections.push(collection); report.collections.push(collection.name);
      }
      importDeckIntoCollection(incomingDeck, collection, report);
    }
    data.mistakes = data.mistakes.filter((item) => findWordRef(item.wordId));
    saveData();
    return report;
  }

  async function handleImportFile(file) {
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const report = mergeImportedData(parsed);
      closeModal(); navigate("home");
      const created = [...report.collections.map((name) => `总分类“${name}”`), ...report.decks.map((name) => `词表“${name}”`)];
      showToast(`成功导入 ${report.imported} 个词，跳过 ${report.skipped} 个重复词${created.length ? `；创建 ${created.join("、")}` : ""}`);
    } catch (error) {
      console.error(error);
      showToast(`导入失败：${error instanceof SyntaxError ? "JSON 格式错误" : error.message}`);
    } finally {
      fileInput.value = "";
    }
  }

  function getPreferredVoice(lang = data.settings.pronunciation) {
    if (!("speechSynthesis" in window)) return null;
    const voices = window.speechSynthesis.getVoices();
    const exact = voices.find((voice) => voice.lang.toLowerCase() === lang.toLowerCase());
    if (exact) return exact;
    const regional = voices.find((voice) => voice.lang.toLowerCase().startsWith(lang.slice(0, 2).toLowerCase()));
    return regional || voices.find((voice) => voice.lang.toLowerCase().startsWith("en")) || null;
  }

  function stopSpeaking() {
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  }

  function speakWord(wordItem, options = {}) {
    if (!("speechSynthesis" in window) || !("SpeechSynthesisUtterance" in window)) {
      showToast("当前浏览器不支持语音朗读，请尝试使用 Chrome、Edge 或 Safari。");
      return;
    }
    const text = String(wordItem?.audioText || wordItem?.word || "").trim();
    if (!text) return;
    const lang = options.lang || data.settings.pronunciation || "en-US";
    stopSpeaking();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang;
    utterance.rate = Number(options.rate ?? data.settings.speechRate ?? 1);
    const voice = getPreferredVoice(lang);
    if (voice) utterance.voice = voice;
    window.speechSynthesis.speak(utterance);
  }

  function deleteCollection() {
    const collection = findCollection(view.collectionId);
    if (!collection) return;
    if (!window.confirm(`确定删除总分类“${collection.name}”吗？其中的 ${collection.decks.length} 个词表和全部单词也会删除。此操作不能撤销。`)) return;
    data.collections = data.collections.filter((item) => item.id !== collection.id);
    data.mistakes = data.mistakes.filter((item) => item.collectionId !== collection.id);
    delete data.stats.collectionLastPracticed[collection.id];
    collection.decks.forEach((deck) => delete data.stats.deckLastPracticed[deck.id]);
    saveData(); navigate("home"); showToast("总分类已删除");
  }

  function deleteDeck() {
    const collection = findCollection(view.collectionId);
    const deck = findDeck(view.collectionId, view.deckId);
    if (!collection || !deck) return;
    if (!window.confirm(`确定删除词表“${deck.name}”及其中 ${deck.words.length} 个单词吗？此操作不能撤销。`)) return;
    collection.decks = collection.decks.filter((item) => item.id !== deck.id);
    collection.updatedAt = nowIso();
    data.mistakes = data.mistakes.filter((item) => item.deckId !== deck.id);
    delete data.stats.deckLastPracticed[deck.id];
    saveData(); navigate("collection", { deckId: null }); showToast("词表已删除");
  }

  function deleteWord(wordId) {
    const deck = findDeck(view.collectionId, view.deckId);
    const word = deck?.words.find((item) => item.id === wordId);
    if (!deck || !word) return;
    if (!window.confirm(`确定删除单词“${word.word}”吗？相关错题记录也会删除。`)) return;
    deck.words = deck.words.filter((item) => item.id !== wordId);
    deck.updatedAt = nowIso();
    data.mistakes = data.mistakes.filter((item) => item.wordId !== wordId);
    saveData(); render(); showToast("单词已删除");
  }

  function exitPractice() {
    const previous = practice;
    practice = null;
    if (previous?.scope === "deck" && findDeck(previous.collectionId, previous.deckId)) navigate("deck", { collectionId: previous.collectionId, deckId: previous.deckId });
    else if (previous?.scope === "collection" && findCollection(previous.collectionId)) navigate("collection", { collectionId: previous.collectionId, deckId: null });
    else navigate("home");
  }

  function handleAction(target) {
    const action = target.dataset.action;
    if (!action) return;
    if (action === "go-home") navigate("home", { collectionId: null, deckId: null });
    else if (action === "open-settings") navigate("settings");
    else if (action === "open-collection") navigate("collection", { collectionId: target.dataset.collectionId, deckId: null });
    else if (action === "back-to-collection") navigate("collection", { deckId: null });
    else if (action === "open-deck") navigate("deck", { deckId: target.dataset.deckId });
    else if (action === "back-to-deck") navigate("deck");
    else if (action === "open-words") navigate("words");
    else if (action === "open-mistakes") navigate("mistakes", { mistakeCollectionId: "all", mistakeDeckId: "all" });
    else if (action === "new-collection") openCollectionForm();
    else if (action === "edit-collection") openCollectionForm(findCollection(view.collectionId));
    else if (action === "delete-collection") deleteCollection();
    else if (action === "new-deck") openDeckForm();
    else if (action === "edit-deck") openDeckForm(findDeck(view.collectionId, view.deckId));
    else if (action === "delete-deck") deleteDeck();
    else if (action === "new-word") openWordForm();
    else if (action === "edit-word") openWordForm(findDeck(view.collectionId, view.deckId)?.words.find((item) => item.id === target.dataset.wordId));
    else if (action === "delete-word") deleteWord(target.dataset.wordId);
    else if (action === "close-modal") closeModal();
    else if (action === "open-import-export") openImportExport();
    else if (action === "trigger-import") fileInput.click();
    else if (action === "export-json") exportJson();
    else if (action === "choose-practice") openPracticeChooser({ scope: target.dataset.scope, collectionId: target.dataset.collectionId || view.collectionId, deckId: target.dataset.deckId || view.deckId, mistakesOnly: target.dataset.mistakesOnly === "true" });
    else if (action === "start-practice" || action === "modal-start-practice") startPractice(target.dataset.scope, target.dataset.type, target.dataset.mistakesOnly === "true", target.dataset.collectionId || view.collectionId, target.dataset.deckId || view.deckId);
    else if (action === "answer-choice") answerChoice(target.dataset.meaning);
    else if (action === "next-question") { prepareQuestion(); renderPractice(); }
    else if (action === "exit-practice") exitPractice();
    else if (action === "speak-current") speakWord(practice?.current?.word);
    else if (action === "speak-word") speakWord(findWordRef(target.dataset.wordId)?.word);
    else if (action === "remove-mistake") {
      const ref = findWordRef(target.dataset.wordId);
      if (ref && window.confirm(`确定将“${ref.word.word}”移出错题本吗？`)) { data.mistakes = data.mistakes.filter((item) => item.wordId !== target.dataset.wordId); saveData(); render(); showToast("已移出错题本"); }
    }
    else if (action === "choose-filtered-mistake-practice") {
      if (view.mistakeDeckId !== "all") {
        const ref = allWordRefs().find((item) => item.deck.id === view.mistakeDeckId);
        openPracticeChooser({ scope: "deck", collectionId: ref?.collection.id, deckId: view.mistakeDeckId, mistakesOnly: true });
      } else if (view.mistakeCollectionId !== "all") openPracticeChooser({ scope: "collection", collectionId: view.mistakeCollectionId, mistakesOnly: true });
      else openPracticeChooser({ scope: "all", mistakesOnly: true });
    }
    else if (action === "reset-data") {
      if (window.confirm("确定清空本浏览器中的全部数据吗？建议先导出备份。清空后会恢复少量演示数据。")) { stopSpeaking(); data = createDefaultData(); saveData(); navigate("home"); showToast("本地数据已清空并恢复初始内容"); }
    }
  }

  function handleClick(event) {
    const target = event.target.closest("[data-action]");
    if (!target || target.disabled) return;
    handleAction(target);
  }

  app.addEventListener("click", handleClick);
  modal.addEventListener("click", handleClick);

  app.addEventListener("submit", (event) => {
    if (event.target.id === "answer-form") {
      event.preventDefault();
      answerText(new FormData(event.target).get("answer"));
    } else if (event.target.id === "settings-form") {
      event.preventDefault();
      const form = new FormData(event.target);
      data.appTitle = String(form.get("appTitle")).trim() || "个人英语词汇背诵系统";
      data.settings.pronunciation = String(form.get("pronunciation"));
      data.settings.speechRate = Number(form.get("speechRate"));
      data.settings.autoSpeakInEnglishToChinese = form.has("autoSpeakInEnglishToChinese");
      data.settings.autoSpeakAfterAnswer = form.has("autoSpeakAfterAnswer");
      saveData(); render(); showToast("设置已保存");
    }
  });

  app.addEventListener("change", (event) => {
    if (event.target.dataset.action === "filter-mistake-collection") {
      view.mistakeCollectionId = event.target.value;
      view.mistakeDeckId = "all";
      renderMistakes();
    } else if (event.target.dataset.action === "filter-mistake-deck") {
      view.mistakeDeckId = event.target.value;
      renderMistakes();
    }
  });

  fileInput.addEventListener("change", () => handleImportFile(fileInput.files?.[0]));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !modal.hidden) closeModal();
    if (event.key === "Enter" && view.name === "practice" && practice?.answered && !modal.hidden) return;
    if (event.key === "Enter" && view.name === "practice" && practice?.answered) { event.preventDefault(); prepareQuestion(); renderPractice(); }
  });
  window.addEventListener("beforeunload", stopSpeaking);
  if ("speechSynthesis" in window) window.speechSynthesis.onvoiceschanged = () => getPreferredVoice();

  // 便于后续扩展和调试，核心朗读函数使用清晰的固定命名。
  window.vocabSpeech = { speakWord, getPreferredVoice, stopSpeaking };
  render();
})();
