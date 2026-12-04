# Upstream tracking: 9router-translate

## Nguồn kế thừa

- **Upstream repo:** `https://github.com/Darkrai9x/vbook-extensions.git`
- **Branch:** `master`
- **Path:** `deepseek-translate/`
- **Bản kế thừa ban đầu (`v1`, commit `ad79596`):** tách từ `deepseek-translate/` tại upstream commit `234437463aa01c488c621c04d7c140b259f8f228` (`2026-11-03`, `Keep AI translations in the chosen language`).

## Thiết lập riêng của 9Router (giữ nguyên khi đồng bộ)

- [plugin.json](plugin.json): `metadata.name`, `metadata.source`, `metadata.description`, `config.support_url`, `metadata.version` độc lập theo chu kỳ phát hành của `9router-translate`.
- [src/llm.js](src/llm.js): `LLM_NAME = "9Router"`, `LLM_ENDPOINT`, `LLM_DEFAULT_MODEL`, `LLM_ANALYSIS_MODEL`, bảng `LLM_MODEL_INFO`, và bỏ logic `thinking` riêng của DeepSeek.
- [src/model.js](src/model.js): danh sách model được phép chọn từ Codebuddy, Command Code, Mistral, Kiro và OpenAI Codex.
- [icon.png](icon.png): icon riêng của `9router-translate`.
- [src/config.js](src/config.js): ngoài đồng bộ upstream, giữ tự khởi tạo prompt mặc định `bien-tap` trong `initializeTranslationPrompts()` khi `stored === undefined`.

## Lịch sử đồng bộ từ upstream

| Ngày | Upstream commit | Source SHA (theo commit message) | Phạm vi áp dụng | Ghi chú |
|---|---|---|---|---|
| 2026-11-03 | `234437463aa01c488c621c04d7c140b259f8f228` | `a7ba483077e0e2097cc7808c1120074f80a797a9` | `v1` (`ad79596`) | Mốc gốc: 9/11 file `src/` trùng khớp 100%, `llm.js`/`model.js`/`plugin.json` tuỳ biến cho 9Router. |
| 2026-12-04 | `c0390bc41b87353bf8a929f936d5579cd2a716a9` | `a59c18c311487cece89e5e3e531bda509f7ca1a9` | `v4` | Thêm style `"bien-tap"` (`Biên tập convert`) trong `src/prompts.js` và bỏ qua `translationNonChineseNote` cho `styleId === "bien-tap"` trong `src/translate.js`. |
