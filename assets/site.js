/* Shared interactions. All article content remains readable without JavaScript. */
(() => {
  "use strict";
  document.body.classList.add("enhanced");
  const menuButton = document.querySelector(".menu-toggle");
  const navigation = document.querySelector(".site-nav");
  function closeMenu() {
    navigation.classList.remove("is-open");
    menuButton.setAttribute("aria-expanded", "false");
    menuButton.textContent = "目錄 ☰";
  }
  menuButton.addEventListener("click", () => {
    const open = menuButton.getAttribute("aria-expanded") !== "true";
    navigation.classList.toggle("is-open", open);
    menuButton.setAttribute("aria-expanded", String(open));
    menuButton.textContent = open ? "收起 ×" : "目錄 ☰";
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && menuButton.getAttribute("aria-expanded") === "true") {
      closeMenu();
      menuButton.focus();
    }
  });
  window.matchMedia("(max-width: 760px)").addEventListener("change", closeMenu);

  const catalogGrid = document.querySelector("#catalog-grid");
  if (!catalogGrid) return;
  const catalog = window.ARCHIVE_CATALOG || [];
  const cards = Array.from(catalogGrid.querySelectorAll(".catalog-card"));
  const search = document.querySelector("#archive-search");
  const filters = Array.from(document.querySelectorAll(".filter-button"));
  const count = document.querySelector("#result-count");
  const empty = document.querySelector("#empty-state");
  const storageStatus = document.querySelector("#storage-status");
  const storageKey = "xuantian-bookmarks-v1";
  const validIds = new Set(catalog.map(entry => entry.id));
  let bookmarks = new Set();
  let activeCategory = "all";
  let canPersist = true;
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || "[]");
    if (Array.isArray(saved)) bookmarks = new Set(saved.filter(id => validIds.has(id)));
  } catch {
    canPersist = false;
    storageStatus.textContent = "此瀏覽器無法讀取收藏。你仍可在本次瀏覽暫存收藏。";
  }

  function updateCatalog() {
    const query = search.value.trim().toLocaleLowerCase("zh-Hant");
    let visibleCount = 0;
    cards.forEach(card => {
      const entry = catalog.find(item => item.id === card.dataset.id);
      if (!entry) return;
      const text = [entry.title, entry.summary, ...entry.keywords].join(" ").toLocaleLowerCase("zh-Hant");
      const inCategory = activeCategory === "all" || entry.category === activeCategory ||
        (activeCategory === "saved" && bookmarks.has(entry.id));
      const visible = inCategory && text.includes(query);
      card.hidden = !visible;
      if (visible) visibleCount += 1;
    });
    count.textContent = `共 ${visibleCount} 卷典籍`;
    empty.hidden = visibleCount !== 0;
    empty.textContent = activeCategory === "saved" && !query
      ? "尚無收藏。點選典籍右上角的「收藏」，留待下次細讀。"
      : "未找到符合的典籍，試試「雷」「劍」或切換至全部典籍。";
  }

  function syncBookmarkButtons() {
    cards.forEach(card => {
      const button = card.querySelector(".save-button");
      const saved = bookmarks.has(card.dataset.id);
      button.setAttribute("aria-pressed", String(saved));
      button.textContent = saved ? "已收藏 ✓" : "收藏 ＋";
    });
  }

  cards.forEach(card => {
    const button = card.querySelector(".save-button");
    button.hidden = false;
    button.addEventListener("click", () => {
      const id = card.dataset.id;
      if (bookmarks.has(id)) bookmarks.delete(id);
      else bookmarks.add(id);
      try {
        localStorage.setItem(storageKey, JSON.stringify([...bookmarks]));
        canPersist = true;
      } catch {
        canPersist = false;
      }
      storageStatus.textContent = canPersist
        ? "收藏已更新，儲存於此瀏覽器。"
        : "此瀏覽器無法儲存收藏，目前只在本次瀏覽有效。";
      syncBookmarkButtons();
      updateCatalog();
    });
  });
  filters.forEach(button => {
    button.addEventListener("click", () => {
      activeCategory = button.dataset.filter;
      filters.forEach(filter => filter.setAttribute("aria-pressed", String(filter === button)));
      updateCatalog();
    });
  });
  search.addEventListener("input", updateCatalog);
  document.querySelector("#clear-search").addEventListener("click", () => {
    search.value = "";
    updateCatalog();
    search.focus();
  });
  document.querySelector("#search-tools").hidden = false;
  syncBookmarkButtons();
  updateCatalog();
})();

// Final project: rule-based reading route. No external requests or personal data.
(() => {
  const form = document.querySelector("#route-form");
  if (!form) return;
  const roots = {"金":"sword","風":"sword","木":"alchemy","火":"alchemy","水":"water","土":"shield","雷":"thunder","冰":"ice"};
  const schools = {
    sword:["青嵐劍宗","金、風適性常見。先看劍訣及穩定步法。"],
    alchemy:["丹霞谷","木、火適性常見。先看靈植觀察、控火及材料札記。"],
    water:["聽潮閣","水靈根常見。先看水鏡及傳訊紀錄。"],
    shield:["厚土門","土適性常見。先看護陣與陣腳考核。"],
    thunder:["九霄雷宗","雷靈根常見。其他靈根可通過適性考核入門。"],
    ice:["霜華宮","冰、水適性常見。先看冰障及靜息法。"]
  };
  const accepted = {sword:["金","風"],alchemy:["木","火"],water:["水"],shield:["土"],thunder:["雷"],ice:["冰","水"]};
  const focus = {techniques:["pages/techniques.html","功法典籍"],elixirs:["pages/elixirs.html","丹藥與煉製"],beasts:["pages/spirit-beasts.html","靈獸圖鑑"],artifacts:["pages/artifacts.html","法寶圖鑑"]};
  const root = document.querySelector("#root-choice"), goal = document.querySelector("#goal-choice"), choice = document.querySelector("#focus-choice");
  const name = document.querySelector("#route-sect"), reason = document.querySelector("#route-reason"), note = document.querySelector("#route-note"), links = document.querySelector("#route-links");
  function resetResult(){name.textContent="等待選擇";reason.textContent="選擇靈根和興趣後，顯示建議宗門與閱讀順序。所有角色從引氣起步。";note.hidden=true;links.replaceChildren();}
  function addLink(href,label){const li=document.createElement("li"),a=document.createElement("a");a.href=href;a.textContent=label;li.append(a);links.append(li);}
  form.hidden=false;
  form.addEventListener("submit",event=>{
    event.preventDefault();
    const key=goal.value==="auto"?roots[root.value]:goal.value;
    const school=schools[key];links.replaceChildren();
    if(!school){name.textContent="先讀公開引氣教材";reason.textContent="尚未決定靈根與興趣時，先比較八種靈根及六宗，再選擇路線。";}
    else{name.textContent=school[0];reason.textContent=school[1];}
    const mismatch=school && root.value!=="unknown" && !accepted[key].includes(root.value);
    note.hidden=false;
    note.textContent=mismatch?"興趣與常見適性不同：保留選擇，先確認宗門的適性考核。所有角色仍從引氣起步。":"所有角色均從引氣起步，宗門須依考核決定，推薦不保證錄取或進階。";
    addLink("pages/spirit-roots.html","認識靈根系統");
    addLink("pages/sects.html#six-sects","比較六大宗門");
    addLink("pages/cultivation.html","了解修煉境界");
    const [href,label]=focus[choice.value];addLink(href,"延伸閱讀："+label);
  });
  form.addEventListener("reset",resetResult);
})();
