# 貝爾蒙特家族正史導覽官網（House of Belmont）— 專案規格與進度紀錄（PRD.md）

## 1. 專案定位與受眾
* **核心定位：** 專注於《惡魔城》遊戲正史（1094–1999 年）的「反劇透新手導覽站」，釐清歷代血緣脈絡與聖鞭傳承斷層。
* **目標受眾：** 18–28 歲輕度玩家與 Netflix 動畫觀眾（痛點：Fandom 維基容易劇透結局、分不清各代年代與莫里斯家族代管原因）。
* **核心轉化目標（CTA）：** 引導訪客依遊玩偏好選擇對應的現代平台合輯（Anniversary / Advance / Dominus Collection、Requiem、2026 新作《貝爾蒙特的詛咒》）。

---

## 2. 視覺風格與色票變數（`style.css`）
* **設計語言：** 古典歐洲族譜手稿風（對稱佈局、低對比中性細線框、襯線標題＋無襯線內文）；金色集中於品牌、年代與傳承線，血紅用於主要操作與劇透語意。移除背景光暈與雙重卡片框。
* **字型載入：** 三頁共用 Google Fonts 的 Noto Sans TC（400／500／700）與 Noto Serif TC（400／700），採 `display=swap`，保留本機中文字型備援。
* **CSS `:root` 變數：**
  * `--bg-primary: #0B0E17`（暗夜藍黑主背景）
  * `--bg-surface: #131826`（深淵石板藍卡片底色）
  * `--accent-blood: #9E1B22`（暗夜血紅強調色／CTA／劇透警告）
  * `--accent-gold: #D4AF37`（品牌／年份／傳承線／`.active` 指示線）
  * `--text-primary: #EAE6DF`（羊皮紙白主文字）
  * `--text-secondary: #AAA59D`（褪色銀灰次要文字）
  * `--text-muted: #969188`（輔助資訊）
  * `--border-subtle: rgba(234, 230, 223, 0.10)`（一般卡片與分隔線）

---

## 3. 網站架構與檔案路徑規範
嚴格限定純原生前端（HTML5 + CSS3 + Vanilla JS），**明文禁止 Vue、React、Vite、Tailwind 等任何框架**，所有檔案置於同一根目錄：

```text
/ (專案根目錄)
├── PRD.md            # 本專案規格與開發進度紀錄
├── index.html        # 首頁（Hero 視覺、聖鞭傳承法則、新手補完指南）
├── lineage.html      # 血緣族譜（1094–1999 直系與莫里斯旁系分支樹）
├── characters.html   # 正史獵人圖鑑（9 位角色、左右拖移圖片 Slider、防劇透開關）
├── style.css         # 全站共用樣式表（含 :root 變數與 max-width: 768px RWD）
├── script.js         # 全站共用原生腳本（漢堡選單、Slider 拖移、劇透遮罩、篩選、Hash 高亮）
└── images/           # 角色立繪與遊戲截圖資料夾（需自行建立並放入圖檔）
```

---

## 4. 9 位正史角色與 `images/` 圖檔對照表
每張角色卡的 `.char-slider` 固定為 `aspect-ratio: 3 / 4`，未放圖時自動顯示哥德家徽備援框；放入以下對應檔名後即自動顯示並支援左右拖移切換（可直接在 `.slider-track` 內複製 `.slide-item` 擴充第 3 張以上）：

| 錨點 ID | 角色名稱 | 活躍年代 | 血脈分類 (`data-lineage`) | 世代類型 (`data-genre`) | 預設主圖檔名 | 擴充圖檔名 |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `#leon` | 里昂·貝爾蒙特 | 1094 | `belmont` | `classic` | `leon-1.jpg` | `leon-2.jpg` |
| `#trevor` | 特雷弗·貝爾蒙特 | 1476 | `belmont` | `classic` | `trevor-1.jpg` | `trevor-2.jpg` |
| `#rose` | 蘿絲·貝爾蒙特 | 1499 | `belmont` | `metroidvania` | `rose-1.jpg` | `rose-2.jpg` |
| `#christopher` | 克里斯多福·貝爾蒙特 | 1576–1591 | `belmont` | `classic` | `christopher-1.jpg` | `christopher-2.jpg` |
| `#simon` | 西蒙·貝爾蒙特 | 1691–1698 | `belmont` | `classic` | `simon-1.jpg` | `simon-2.jpg` |
| `#juste` | 祖斯特·貝爾蒙特 | 1748 | `belmont` | `metroidvania` | `juste-1.jpg` | `juste-2.jpg` |
| `#richter` | 里希特·貝爾蒙特 | 1792–1797 | `belmont` | `metroidvania` | `richter-1.jpg` | `richter-2.jpg` |
| `#john-jonathan` | 約翰＆喬納森·莫里斯 | 1917–1944 | `morris` | `metroidvania` | `morris-1.jpg` | `morris-2.jpg` |
| `#julius` | 尤里烏斯·貝爾蒙特 | 1999 / 2035 | `belmont` | `metroidvania` | `julius-1.jpg` | `julius-2.jpg` |

---

## 5. 技術護欄與互動規格
* **導覽列狀態：** 各分頁對應連結加上 `class="active"` 與 `aria-current="page"`，顯示 `2px solid var(--accent-gold)` 底部指示線。
* **RWD 斷點：** 1025px 以上圖鑑／入門指南三欄，769–1024px 兩欄，768px 以下單欄並顯示漢堡選單；聖鞭介紹維持桌機兩欄、手機單欄。`lineage.html` 手機版採左側 `3px` 聖金實線（直系）與 `margin-left: 1.25rem` 血紅虛線縮排（旁系）。頁首與族譜首節點間距固定 32px。
* **間距與操作：** 卡片內距與網格間距統一 24px，其他間距以 4px 為單位；按鈕使用 8px 圓角，提供明確 `:focus-visible`，篩選按鈕至少 44px 高。
* **原生 JS 模組（`script.js`）：**
  1. `initMobileNav()`：768px 以下漢堡選單開合。
  2. `initCharacterSliders()`：支援滑鼠拖曳、觸控滑動、左右箭頭切換與動態圓點生成。
  3. `initSpoilerControls()`：單卡獨立切換與全域一鍵顯示／隱藏劇透遮罩。
  4. `initCharacterFilters()`：依 `all` / `belmont` / `morris` / `classic` / `metroidvania` 即時過濾卡片。
  5. `handleHashHighlight()`：從族譜點擊跳轉（如 `characters.html#rose`）或頁內 hash 改變時自動定位，使用靜態聖金邊框提示 2.5 秒。
* **動態與輔助科技：** `prefers-reduced-motion` 下停用 CSS 轉場與 JS 平滑捲動；劇透開關同步 `aria-expanded` 與內容 `aria-hidden`，篩選同步 `aria-pressed`。劇透保留既有模糊遮罩與版面高度。

---

## 6. 目前開發進度與下次待辦（Next Steps）
- [x] 完成五維度 PRD 需求訪談與架構定案
- [x] 建立 `index.html`、`lineage.html`、`characters.html`、`style.css`、`script.js` 基礎程式碼
- [x] 在專案根目錄建立 `images/` 資料夾並放入 9 位角色立繪圖檔
- [ ] 使用 VS Code Live Server 測試桌機與 `768px` 以下手機版 RWD 版面
- [x] 依 unslop 局部精修，完成 Chrome 三頁截圖與 29 項排版／互動檢查（詳見 `.unslop-audit/report.md`）
- [ ] 依實際圖片比例微調 `object-position`（避免角色頭部被裁切）或新增細節功能
