const scrollBehavior = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth";

document.addEventListener("DOMContentLoaded", () => {
  initMobileNav();
  initArchiveNavigation();
  initCharacterSliders();
  initSpoilerControls();
  initCharacterFilters();
  handleHashHighlight();
  window.addEventListener("hashchange", handleHashHighlight);
});

/* 1. 手機版漢堡選單開合 */
function initMobileNav() {
  const toggleBtn = document.querySelector(".nav-toggle");
  const nav = document.querySelector(".site-nav");
  if (!toggleBtn || !nav) return;

  toggleBtn.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("nav-open");
    toggleBtn.setAttribute("aria-expanded", String(isOpen));
  });
}

/* 2. 可擴充多圖左右拖移 Slider（支援滑鼠拖曳、觸控滑動、左右按鈕與圓點指示） */
function initCharacterSliders() {
  const sliders = document.querySelectorAll(".char-slider");

  sliders.forEach((slider) => {
    const track = slider.querySelector(".slider-track");
    const slides = slider.querySelectorAll(".slide-item");
    const prevBtn = slider.querySelector(".slider-btn.prev");
    const nextBtn = slider.querySelector(".slider-btn.next");
    const dotsContainer = slider.querySelector(".slider-dots");

    if (!track || slides.length === 0) return;

    // 動態產生圓點指示器，方便未來直接新增 .slide-item
    const dots = [];
    slides.forEach((_, idx) => {
      const dot = document.createElement("span");
      dot.className = idx === 0 ? "slider-dot active" : "slider-dot";
      dotsContainer.appendChild(dot);
      dots.push(dot);
    });

    const updateDots = () => {
      const slideWidth = track.clientWidth || 1;
      const currentIndex = Math.round(track.scrollLeft / slideWidth);
      dots.forEach((dot, i) => {
        dot.classList.toggle("active", i === currentIndex);
      });
    };

    track.addEventListener("scroll", updateDots, { passive: true });

    // 左右箭頭按鈕切換
    if (prevBtn) {
      prevBtn.addEventListener("click", () => {
        track.scrollBy({ left: -track.clientWidth, behavior: scrollBehavior() });
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener("click", () => {
        track.scrollBy({ left: track.clientWidth, behavior: scrollBehavior() });
      });
    }

    // 桌機滑鼠左右拖移實作
    let isDown = false;
    let startX = 0;
    let scrollStart = 0;

    track.addEventListener("mousedown", (e) => {
      isDown = true;
      track.classList.add("is-dragging");
      startX = e.pageX - track.offsetLeft;
      scrollStart = track.scrollLeft;
    });

    const stopDragging = () => {
      if (!isDown) return;
      isDown = false;
      track.classList.remove("is-dragging");
      // 放開滑鼠後自動對齊最近一張圖片
      const slideWidth = track.clientWidth || 1;
      const targetIndex = Math.round(track.scrollLeft / slideWidth);
      track.scrollTo({ left: targetIndex * slideWidth, behavior: scrollBehavior() });
    };

    track.addEventListener("mouseleave", stopDragging);
    track.addEventListener("mouseup", stopDragging);

    track.addEventListener("mousemove", (e) => {
      if (!isDown) return;
      e.preventDefault();
      const x = e.pageX - track.offsetLeft;
      const walk = (x - startX) * 1.3;
      track.scrollLeft = scrollStart - walk;
    });
  });
}

/* 3. 單卡與全域防劇透遮罩開關 */
function initSpoilerControls() {
  const spoilerBoxes = document.querySelectorAll(".spoiler-box");
  const globalBtn = document.getElementById("global-spoiler-btn");

  spoilerBoxes.forEach((box) => {
    const btn = box.querySelector(".spoiler-toggle");
    if (!btn) return;

    const content = box.querySelector(".spoiler-content");
    btn.setAttribute("aria-expanded", "false");
    content.setAttribute("aria-hidden", "true");
    btn.addEventListener("click", () => {
      const revealed = box.classList.toggle("is-revealed");
      btn.setAttribute("aria-expanded", String(revealed));
      content.setAttribute("aria-hidden", String(!revealed));
      btn.textContent = revealed ? "隱藏劇透" : "點擊揭露";
    });
  });

  if (globalBtn) {
    globalBtn.addEventListener("click", () => {
      const revealAll = globalBtn.getAttribute("aria-pressed") !== "true";
      globalBtn.setAttribute("aria-pressed", String(revealAll));
      globalBtn.textContent = revealAll ? "隱藏全部正史劇透" : "顯示全部正史劇透";

      spoilerBoxes.forEach((box) => {
        box.classList.toggle("is-revealed", revealAll);
        const btn = box.querySelector(".spoiler-toggle");
        if (btn) {
          btn.textContent = revealAll ? "隱藏劇透" : "點擊揭露";
          btn.setAttribute("aria-expanded", String(revealAll));
        }
        box.querySelector(".spoiler-content").setAttribute("aria-hidden", String(!revealAll));
      });
    });
  }
}

/* 4. 血脈與世代類型篩選 */
function initCharacterFilters() {
  const filterBtns = document.querySelectorAll(".filter-btn");
  const cards = document.querySelectorAll(".char-card");
  if (filterBtns.length === 0) return;

  filterBtns.forEach((btn) => {
    btn.setAttribute("aria-pressed", String(btn.classList.contains("active")));
    btn.addEventListener("click", () => {
      filterBtns.forEach((b) => {
        b.classList.remove("active");
        b.setAttribute("aria-pressed", "false");
      });
      btn.setAttribute("aria-pressed", "true");
      btn.classList.add("active");

      const filter = btn.dataset.filter;
      cards.forEach((card) => {
        const matchAll = filter === "all";
        const matchLineage = card.dataset.lineage === filter;
        const matchGenre = card.dataset.genre === filter;
        card.classList.toggle("is-hidden", !(matchAll || matchLineage || matchGenre));
      });
    });
  });
}

/* 5. 從家族樹點擊跳轉 Hash 時定位並高亮對應角色卡 */
function handleHashHighlight() {
  const hash = window.location.hash;
  if (!hash) return;

  const targetCard = document.getElementById(decodeURIComponent(hash.slice(1)));
  if (targetCard && targetCard.classList.contains("char-card")) {
    targetCard.classList.remove("is-hidden");
    targetCard.scrollIntoView({ behavior: scrollBehavior(), block: "center" });
    targetCard.classList.add("is-targeted");
    setTimeout(() => {
      targetCard.classList.remove("is-targeted");
    }, 2500);
  }
}

/* 6. 主導覽：按住指示線或目前頁籤即可拖曳，放開才正式換頁。 */
function initArchiveNavigation() {
  const nav = document.querySelector(".site-nav");
  if (!nav) return;
  const links = Array.from(nav.querySelectorAll("ul a[href]"));
  const active = links.find(link => link.classList.contains("active") || link.hasAttribute("aria-current"));
  if (links.length < 2 || !active) return;
  const activeIndex = links.indexOf(active);
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const transitionKey = "belmont-nav-transition";
  const indicator = document.createElement("span");
  indicator.className = "nav-indicator";
  indicator.setAttribute("aria-hidden", "true");
  indicator.title = "按住並拖曳，放開切換頁面";
  nav.append(indicator);
  nav.classList.add("nav-enhanced");

  let selected = activeIndex;
  let drag = null;
  let navigating = false;
  let suppressClickUntil = 0;
  let navigationTimer = 0;
  let enterTimer = 0;

  const pageKey = value => {
    const url = new URL(value, location.href);
    return url.pathname.replace(/\/$/, "/index.html") + url.search + url.hash;
  };

  // 頁面仍為獨立 HTML；進入時讀取前一頁的方向，保持返回鍵及網址可用。
  function playArrival() {
    try {
      const raw = sessionStorage.getItem(transitionKey);
      if (!raw) return;
      sessionStorage.removeItem(transitionKey);
      const transfer = JSON.parse(raw);
      if (transfer.to !== pageKey(location.href) || Date.now() - transfer.time > 30000 || reducedMotion.matches) return;
      document.body.style.setProperty("--nav-enter-x", transfer.direction > 0 ? "18px" : "-18px");
      document.body.classList.add("nav-page-entering");
      enterTimer = window.setTimeout(() => document.body.classList.remove("nav-page-entering"), 400);
    } catch (_) {
      // 禁止瀏覽器儲存空間時，正常連結仍可使用。
    }
  }
  playArrival();

  function geometry() {
    const bounds = nav.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return null;
    const boxes = links.map(link => {
      const rect = link.getBoundingClientRect();
      return {
        x: rect.left + rect.width / 2 - bounds.left,
        y: rect.bottom + 2 - bounds.top,
        width: rect.width
      };
    });
    return boxes.every(box => box.width > 0) ? boxes : null;
  }

  function position(x, y, width) {
    indicator.style.setProperty("--nav-x", x - width / 2 + "px");
    indicator.style.setProperty("--nav-y", y - 14 + "px");
    indicator.style.setProperty("--nav-width", width + "px");
    nav.classList.add("nav-ready");
  }

  function highlight(index) {
    selected = index;
    nav.classList.toggle("nav-selecting", index !== activeIndex);
    links.forEach((link, i) => link.classList.toggle("nav-preview", i === index && i !== activeIndex));
  }

  function snap(index, instant = false) {
    highlight(index);
    const boxes = geometry();
    if (!boxes) {
      nav.classList.remove("nav-ready");
      return;
    }
    const box = boxes[index];
    if (instant) nav.classList.add("nav-instant");
    position(box.x, box.y, box.width);
    if (instant) {
      // 尺寸變動只重定位，不播放跨頁動畫。
      void indicator.offsetWidth;
      requestAnimationFrame(() => nav.classList.remove("nav-instant"));
    }
  }

  function refresh() {
    if (!drag && !navigating) snap(selected, true);
  }
  refresh();
  window.addEventListener("resize", refresh);
  if ("ResizeObserver" in window) {
    const observer = new ResizeObserver(refresh);
    observer.observe(nav);
    links.forEach(link => observer.observe(link));
  }
  if (document.fonts) document.fonts.ready.then(refresh);
  document.querySelector(".nav-toggle")?.addEventListener("click", () => requestAnimationFrame(refresh));

  function navigate(index) {
    if (navigating) return;
    const target = links[index];
    snap(index);
    if (pageKey(target.href) === pageKey(location.href)) {
      snap(activeIndex);
      return;
    }
    navigating = true;
    const direction = index < activeIndex ? -1 : 1;
    if (reducedMotion.matches) {
      location.assign(target.href);
      return;
    }
    // 指示線與舊內容同時移動，待動畫結束再載入目的頁。
    document.body.style.setProperty("--nav-exit-x", direction > 0 ? "-18px" : "18px");
    document.body.classList.remove("nav-page-entering");
    window.clearTimeout(enterTimer);
    document.body.classList.add("nav-page-leaving");
    navigationTimer = window.setTimeout(() => {
      try {
        sessionStorage.setItem(transitionKey, JSON.stringify({
          to: pageKey(target.href), direction, time: Date.now()
        }));
      } catch (_) {}
      location.assign(target.href);
    }, 280);
  }

  function updateDrag(event) {
    if (!drag || drag.id !== event.pointerId) return;
    const dx = event.clientX - drag.startX;
    const dy = event.clientY - drag.startY;
    if (!drag.moved && Math.hypot(dx, dy) < 5) return;
    drag.moved = true;
    nav.classList.add("nav-dragging");
    const boxes = geometry();
    if (!boxes) return;
    const clamp = (value, values) => Math.min(Math.max(value, Math.min(...values)), Math.max(...values));
    const x = clamp(drag.origin.x + dx, boxes.map(box => box.x));
    const y = clamp(drag.origin.y + dy, boxes.map(box => box.y));
    const nearest = boxes.reduce((best, box, i) => {
      const distance = (box.x - x) ** 2 + (box.y - y) ** 2;
      return distance < best.distance ? { index:i, distance } : best;
    }, { index:activeIndex, distance:Infinity }).index;
    highlight(nearest);
    // 線條沿水平方向跟隨指標；手機第二列依最近的頁籤對齊。
    position(x, boxes[nearest].y, boxes[nearest].width);
    if (event.cancelable) event.preventDefault();
  }

  nav.addEventListener("pointerdown", event => {
    if (navigating || drag || !event.isPrimary || event.button !== 0 ||
        event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    const handle = event.target.closest(".nav-indicator");
    const link = event.target.closest("a");
    if (!handle && link !== active) return;
    const boxes = geometry();
    if (!boxes) return;
    const capture = handle || active;
    drag = {
      id:event.pointerId, capture, startX:event.clientX, startY:event.clientY,
      origin:boxes[selected], moved:false
    };
    capture.setPointerCapture(event.pointerId);
    if (handle && event.cancelable) event.preventDefault();
  });

  nav.addEventListener("pointermove", updateDrag);

  function finishDrag(event, cancelled) {
    if (!drag || (event && drag.id !== event.pointerId)) return;
    if (!cancelled && event) updateDrag(event);
    const previousDrag = drag;
    const destination = selected;
    drag = null;
    nav.classList.remove("nav-dragging");
    if (previousDrag.capture.hasPointerCapture(previousDrag.id)) {
      previousDrag.capture.releasePointerCapture(previousDrag.id);
    }
    if (cancelled || !previousDrag.moved) {
      snap(activeIndex);
      if (cancelled && previousDrag.moved) suppressClickUntil = performance.now() + 180;
      return;
    }
    suppressClickUntil = performance.now() + 180;
    if (event?.cancelable) event.preventDefault();
    navigate(destination);
  }

  nav.addEventListener("pointerup", event => finishDrag(event, false));
  nav.addEventListener("pointercancel", event => finishDrag(event, true));
  nav.addEventListener("lostpointercapture", event => finishDrag(event, true));
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && drag) finishDrag(null, true);
  });

  // 靜態超連結仍保留，鍵盤操作、新分頁和輔助科技的原生行為不被改動。
  nav.addEventListener("click", event => {
    const link = event.target.closest("a");
    const index = links.indexOf(link);
    if (index < 0 || event.button !== 0 || event.ctrlKey || event.metaKey ||
        event.altKey || event.shiftKey || link.target === "_blank" || link.hasAttribute("download")) return;
    event.preventDefault();
    if (navigating || performance.now() < suppressClickUntil) return;
    navigate(index);
  });

  // 瀏覽器返回/前進若使用 BFCache，不留下舊頁的淡出狀態。
  window.addEventListener("pageshow", event => {
    if (!event.persisted) return;
    window.clearTimeout(navigationTimer);
    window.clearTimeout(enterTimer);
    navigating = false;
    suppressClickUntil = 0;
    if (drag) finishDrag(null, true);
    document.body.classList.remove("nav-page-entering", "nav-page-leaving");
    snap(activeIndex, true);
  });
}
