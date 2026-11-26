# Graph／Loop 設計

```mermaid
flowchart TD
A[確認需求和原始資料] --> B[逐篇 Ingest：證據卡及 Wiki]
B --> C{原文證據／一致性}
C -->|不符| B
C -->|通過| D[查 Wiki／覆蓋率]
D --> E{六來源覆蓋？}
E -->|不足| D
E -->|通過| F[大綱與逐頁內容稿]
F --> G{引用 ID／內容閘門}
G -->|不符| F
G -->|通過| H[生成 HTML]
H --> I{連結／渲染及功能檢查}
I -->|不符| H
I -->|通過| J[發布並記錄]
```

每一個節點保留獨立產物：原始資料 raw/、wiki/、slide-notes/、slides/、workflow/report.md。資料不足即停止；局部退回最多三次，仍失敗需人工處理。本次以 AI 協作及可執行檢查實作流程原型，不宣稱為全自動 LLM API 系統。
