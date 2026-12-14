const scrollBehavior = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth";

document.addEventListener("DOMContentLoaded", () => {
  initMobileNav();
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