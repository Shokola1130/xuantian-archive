# 第十週 AI 協作規則（week10 範圍）

1. 開工先讀 requirements.md、wiki/index.md、workflow/graph.md、wiki/log.md。所有設定為原創虛構。
2. 不改動原專案根目錄的第九週內容；raw/ 原始資料不可無紀錄覆寫。新資料給唯一 S 編號，記錄來源、版本和資料性質。
3. 每篇匯入：讀 raw → 摘取證據卡 ID、主張、原文片語 → 逐張確認 → wiki/<slug>.md → 更新 wiki/index.md、wiki/data.json、wiki/log.md 與 Wiki 網頁。衝突留待人工判斷，禁止自行補造。
4. 先查詢 wiki 並核對覆蓋率，產生 slide-notes/intro.md。每一頁 1–5 個重點，至少 1 個有效證據 ID。總頁數 12–15。只使用 Wiki 中的已確認內容。不得在 HTML 階段新增無來源事實。
5. 依 workflow/graph.md 在渲染前驗證內容，失敗回對應節點，最多 3 次；資料不足則停止。使用同一色彩、相對路徑與繁體中文。鍵盤左右翻頁，手機版可讀。
6. 執行 node scripts/check.mjs（從 week10 目錄），再以瀏覽器檢查實際翻頁、測驗、版面及公開連結。只記錄實際完成的測試；缺測列出。保存檢查結果、修改原因與版本。審查應以新對話獨立核對；若無法執行，明確註記。
7. 不公開個資、API 金鑰或課堂 PDF。不更動舊站發布設定，只有實際確認連結有效才能宣稱已發布。
