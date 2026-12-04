# Kiểm tra danh sách model

- `model.js` — PASS trên vBook qua USB. Trả đúng 18 model theo thứ tự trong danh sách đã cung cấp.
- `translate.js` — UNTESTED với 9Router. Lệnh thử dịch Anh → Việt bằng `cmc/zai-org/GLM-5.4` chạy đến bước kiểm tra API key. Phiên thử trên thiết bị thiếu key.
- `analyze-memory.js` — UNTESTED. Cần API key và ngữ cảnh truyện trong vBook.
- Kiểm tra tĩnh xác nhận bộ chọn và cấu hình request khớp đủ 18 ID cùng giới hạn output. `python scripts/check_repo.py` trả về OK.

Để kiểm tra bản dịch thực tế, dùng phiên vBook đã cấu hình API key. Kiểm tra thêm một lựa chọn cũ đã bị loại để xác nhận bản dịch dùng lại model mặc định `cbai/deepseek-v4.1-flash`.
