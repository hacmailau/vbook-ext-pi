# Quy trình tạo, test và phát hành extension

## 1. Quy trình làm việc với coding agent

Dùng [AGENTS.md](../AGENTS.md) ở thư mục gốc làm nguồn hướng dẫn chung cho mọi coding agent. Nếu công cụ không tự nạp file này, thêm câu “Đọc `AGENTS.md` ở thư mục gốc và làm theo trước khi sửa” vào yêu cầu. Với công cụ có file hướng dẫn riêng, có thể đặt câu đó trong file mà công cụ đọc.

### 1.1 Chuẩn bị một lần

1. Bật developer server trên điện thoại bằng cách chạm 7 lần vào tên phiên bản để mở Dev mode.
2. Trong `.agents/skills/vbook-extensions/scripts/`, sao chép `servers.example.json` thành `servers.json` và điền URL developer server vào danh sách `servers`. `servers.json` bị Git bỏ qua.
3. Kiểm tra kết nối từ thư mục gốc của repo.

```text
node .agents/skills/vbook-extensions/scripts/vbook.js connect
```

### 1.2 Chọn mode theo yêu cầu

| Bạn muốn | Mode | Yêu cầu mẫu |
|---|---|---|
| Tạo extension mới từ URL | CREATE | `Dùng skill vbook-extensions, tạo extension comic từ https://site/truyen/x` |
| Sửa extension hỏng | FIX | `Dùng skill vbook-extensions, fix extension X: detail trả rỗng` |
| Kiểm tra, không sửa | TEST | `Dùng skill vbook-extensions, test toàn bộ script của X` |
| Quét sức khoẻ nhiều ext | AUDIT | `Dùng skill vbook-extensions, audit toàn bộ extension trong repo` |
| Chuẩn hoá code, giữ hành vi | REFACTOR | `Dùng skill vbook-extensions, refactor X theo template novel` |
| Chỉ build/install | — | `build extension X` (đọc `reference/cli.md`) |

### 1.3 Vòng lặp làm việc chuẩn

1. Kiểm tra Git theo `AGENTS.md`, sau đó đọc skill và tài liệu mà mode yêu cầu.
2. Khi sửa lỗi, tái hiện lỗi với input thật. Nếu chưa rõ nguyên nhân, ưu tiên kiểm tra chỉ đọc hoặc dùng probe tạm và dọn probe sau khi dùng. Khi có nhiều phương án cần người dùng chọn hoặc cách sửa ảnh hưởng ngoài phạm vi đã giao, ghi bằng chứng và các phương án vào `<ext>/SPEC.md`, rồi hỏi trước khi sửa.
3. Sửa trong phạm vi yêu cầu. Chạy `vbook.js` cho từng script bị ảnh hưởng và các script phụ thuộc theo thứ tự `detail → page → toc → chap → track` khi extension có các script đó. Nếu đổi `config.js`, test lại toàn bộ chuỗi liên quan. Kiểm tra field, URL tuyệt đối, số lượng item và host theo checklist của skill.
4. Xem lại diff. Mở đầu báo cáo test hoặc fix bằng trạng thái `PASS`, `FAIL` hoặc `UNTESTED`, rồi liệt kê trạng thái từng script kèm kết quả `vbook.js` hoặc lý do chưa test. Trong FIX mode, dừng sửa sau tối đa ba vòng sửa và test lại nếu lỗi vẫn còn. Khi bàn giao hoặc dừng vì chưa thể xử lý tiếp, cập nhật `<ext>/HANDOFF.md` với bằng chứng, điều kiện kết nối liên quan và bước tiếp theo.

### 1.4 Lệnh CLI thường dùng

```bash
node .agents/skills/vbook-extensions/scripts/vbook.js connect
node .agents/skills/vbook-extensions/scripts/vbook.js test <ext> detail.js <url>
node .agents/skills/vbook-extensions/scripts/vbook.js test <ext> search.js "tien" 1
node .agents/skills/vbook-extensions/scripts/vbook.js testall <ext...> --query tien --timeout 45000 --json report.json
node .agents/skills/vbook-extensions/scripts/vbook.js build <ext> [out.zip]
node .agents/skills/vbook-extensions/scripts/vbook.js install <ext> [--no-icon]
```

`testall` là triage: WORK / MOVED / AUTH-MSG / EMPTY / CRASH / UNREACHABLE / BAD_PLUGIN. Không được xoá extension chỉ vì một lần probe.

### 1.5 Ranh giới trách nhiệm

| Việc | Ai làm |
|---|---|
| Đọc/soạn code, chọn selector, chạy CLI, đọc log | AI |
| Cấp URL thật, bật dev mode, quyết định xoá extension | Bạn |
| Build / install / commit / push | Theo quyền thao tác đã nêu trong `AGENTS.md` |

### 1.6 Chạy kiểm tra trong Zed

Mở thư mục gốc của repo trong Zed, rồi dùng `task: spawn` để chọn task. Terminal
của Zed cần có Git, Node.js và Python 3. `Repo: Check` gọi `check_repo.py` qua
`node scripts/check_repo.cjs`, dùng lệnh `python` trên Windows và `python3`
trên Linux. Các task vBook dùng cấu hình thiết bị ở mục 1.1 hoặc biến môi trường
`VBOOK_SERVER` của tiến trình Zed. Với worktree mới, chuẩn bị kết nối riêng vì
`servers.json` bị Git bỏ qua. Khi dùng USB trên Windows, xem mục kết nối trong
[`HANDOFF.md`](../HANDOFF.md).

#### Tiêu chí nghiệm thu Phase 1

| Kiểm tra | Cách thử và điều kiện đạt |
|---|---|
| Cấu hình dự án | Mở repo trong Zed trên Windows. `task: spawn` hiện đủ 5 task bên dưới. Mở `src/search.js` của một extension, kiểm tra điều hướng tới một hàm trong file và lưu một chỉnh sửa có thể hoàn tác. Git diff chỉ phản ánh nội dung đã chỉnh. `.scratch/` và `report.json` vẫn có thể mở khi tồn tại. |
| `Repo: Check` | Chạy từ một file trong thư mục extension. Task chạy ở gốc worktree, in `OK` và thoát `0`. Với một chỉnh sửa vô hại chưa lưu, ví dụ thêm một dòng trống vào tài liệu, editor lưu buffer trước khi chạy. Hoàn tác chỉnh sửa kiểm tra sau đó. |
| `Git: Status` | Đầu ra khớp `git status --short --branch` tại gốc, gồm cả nhánh và file chưa track nếu có. |
| `Git: Diff Summary vs HEAD` | Đầu ra khớp `git diff --stat HEAD --` tại gốc. Dùng Git Panel hoặc diff đầy đủ để review nội dung và xem file chưa track. |
| `vBook: Connect` | Chạy với developer server đã cấu hình. CLI nhận diện đúng thiết bị và thoát `0`. Nếu chưa kết nối được, ghi lý do và đánh dấu kiểm thử runtime `UNTESTED`. |
| `vBook: Search Smoke Test (3 extensions)` | Sau khi kết nối, chạy task và xác nhận editor lưu cả các buffer đang sửa. Task đạt tiêu chí tích hợp khi chạy hết và tạo `report.json` mới ở gốc worktree với đúng ba mục cho `comnguoinovel`, `truyendichai` và `truyendichus`, đều ghi `search.js`. Ghi trạng thái từng extension. Kết quả kiểm thử runtime chỉ đạt khi cả ba là `WORK`. |
| Cấu hình cục bộ | Từ gốc, `git check-ignore .env .env.local .claude/settings.local.json report.json .agents/skills/vbook-extensions/scripts/servers.json` liệt kê đủ năm đường dẫn và `git ls-files --` với cùng danh sách cho kết quả rỗng. |

`testall` có thể thoát `0` với kết quả khác `WORK` và ghi báo cáo từng phần
trong lúc chạy. Đối chiếu tổng kết của lần chạy hiện tại với báo cáo. Khi nghiệm
thu một sửa đổi extension, chạy các script bị ảnh hưởng theo mục 1.3.

## 2. Phát triển extension mới

Nguồn chuẩn: `extension-api.md` (contract engine) + `extension_docs.md` (REST của dev server).
CLI `vbook.js` chỉ là wrapper của 4 endpoint đó, nên mọi thứ dưới đây test được ngay trên máy.

### 2.1 Chọn `type` và bộ script

| type | Script bắt buộc | Optional | Nội dung `chap` |
|---|---|---|---|
| `novel` | `search`, `detail`, `toc`, `chap` | `page`, `home`, `explore`, `genre` | HTML string (+ `data2` = tiêu đề chương) |
| `comic` | `search`, `detail`, `toc`, `chap` | `page`, `home`, `explore`, `genre` | **array** ảnh (string hoặc object) |
| `audio` | `search`, `detail`, `toc`, `chap`, `track` | `page`, `home`, `explore`, `genre` | `[{ title, data }]` → `track` |
| `video` | `search`, `detail`, `toc`, `chap`, `track` | `page`, `home`, `explore`, `genre` | `[{ title, data }]` → `track` |
| `tts` | `voice`, `tts` | — | base64 audio trong `data` |
| `translate` | `language`, `translate` | `model`, `style` | string hoặc `{ text, segments }` |
| `ai` | `chatStream` | — | stream qua `ai.emitToken` |

- `explore` khai báo thì `home` bị bỏ qua.
- `search` chỉ phục vụ màn search; các tab list chạy script do `home`/`genre`/`explore` chỉ định.
- Script nào khai trong `plugin.json.script` **phải** tồn tại trong `src/`.

### 2.2 Cấu trúc package

```
<ext>/
  plugin.json      # manifest (<= 2 MB; quá thì app đọc thành {})
  icon.png         # optional, <= 5 MB, app scale về 200x200
  src/             # script PHẢI nằm trực tiếp ở đây, không dùng thư mục con
    config.js detail.js toc.js chap.js search.js ...
```

Giới hạn: 1 script ≤ 10 MB, file trong `src/` con bị bỏ qua. `load('x.js')` chỉ đọc file top-level
và là thay thế text (không lồng nhau), nên shared helper phải nằm cùng cấp.

### 2.3 `plugin.json` tối thiểu

```json
{
  "metadata": {
    "name": "Ten Nguon",
    "author": "vBook",
    "version": 1,
    "source": "https://example.com",
    "description": "Mo ta ngan",
    "locale": "vi",
    "regexp": "(https?://)?(www\\.)?example\\.com/.+",
    "type": "comic",
    "nsfw": false,
    "encrypt": true
  },
  "script": { "search": "search.js", "detail": "detail.js", "toc": "toc.js", "chap": "chap.js" },
  "config": { "DOMAIN": { "title": "Domain", "default": "https://example.com", "mode": "input" } }
}
```

Bẫy:

- `regexp` so khớp **toàn bộ URL** (Kotlin `String.matches`). `example\\.com` không bao giờ khớp;
  dùng `(https?://)?(www\\.)?example\\.com/.+`. Chỉ có ý nghĩa với novel/comic/audio/video.
- `version` phải là số nguyên (`"1.2"` đọc thành 0).
- `encrypt: true` → chỉ build qua `/extension/build` mới sinh script mã hoá; app giải mã bằng key
  từ `source` + `author`.
- `source` là base cho mọi link tương đối; `config.DOMAIN.default` phải bằng `metadata.source`.

### 2.4 Ba loại `config` — đừng lẫn

| Loại | Khai báo | Script đọc bằng |
|---|---|---|
| Static | `config: { KEY: { title, default, mode, values, format } }` | hằng số được **inject** vào script, luôn là **string** |
| Dynamic | `script.config = "config.js"` trả về cùng shape | `localConfig.getItem(key)` — trả `null` nếu chưa set, **không** trả `default` |
| Connection / engine | bare value: `"thread_num": 2, "delay": 500, "ignore": true` | app tự đọc; `"2"` (có nháy) **không** được đọc |

- Static value luôn là string: `FLAG === "true"`, `parseInt(PAGE_SIZE)`; `localConfig.getItem`
  **không** đọc static.
- Key static phải là JS identifier hợp lệ và **không trùng** `let`/`const` trong script, nếu không
  toàn bộ script chết bằng SyntaxError.
- `mode`: `input` | `select` | `toggle` | `list` | `database`. `mode: "list"` lưu JSON array dạng string.
- `mode: "database"` khai báo bảng `localDatabase` cùng tên key, không inject hằng số.
- `timeout` không phải connection key — đặt trong `fetch(url, { timeout: ms })`.
- Engine keys cũng là bare value: tts `preload_size`/`preload_parallel`/`max_length`,
  translate `support_auto_detect`/`max_line`/`max_length`. Quên `max_length` (> 0) thì TTS gọi
  từng ký tự một.

### 2.5 Quy trình test tăng dần

```bash
EXT=mysite
# 1) detail trước — lấy URL detail thật
node .agents/skills/vbook-extensions/scripts/vbook.js test $EXT detail.js https://example.com/truyen/x
# 2) (page →) toc — dùng URL thật trong data.url của detail
node .agents/skills/vbook-extensions/scripts/vbook.js test $EXT toc.js https://example.com/truyen/x
# 3) chap — dùng URL thật của chương đầu
node .agents/skills/vbook-extensions/scripts/vbook.js test $EXT chap.js https://example.com/truyen/x/chuong-1
# 4) search (query, page)
node .agents/skills/vbook-extensions/scripts/vbook.js test $EXT search.js "tien hiep" 1
# 5) home / genre / explore (không tham số)
node .agents/skills/vbook-extensions/scripts/vbook.js test $EXT explore.js
# 6) audio/video: chap → track với data thật của track đầu
node .agents/skills/vbook-extensions/scripts/vbook.js test $EXT track.js "<data cua track>"
# 7) tts / translate / ai
node .agents/skills/vbook-extensions/scripts/vbook.js test $EXT voice.js
node .agents/skills/vbook-extensions/scripts/vbook.js test $EXT tts.js "Xin chao" vi-VN-Standard-A
node .agents/skills/vbook-extensions/scripts/vbook.js test $EXT translate.js "Hello" en vi chapterContent
node .agents/skills/vbook-extensions/scripts/vbook.js test $EXT chat_stream.js '[{"role":"user","content":"hi"}]' ""
```

Quy tắc:

- `code:0` **chưa** phải pass — đối chiếu `data` với bảng field trong `extension-api.md`
  (`reference/verify-checklist.md`): field đủ, URL tuyệt đối, số item hợp lý, host khớp `metadata.source`.
- `/extension/test` **không** trim `/` cuối URL như app thật — tự xử lý nếu site cần.
- Mọi tham số `execute(...)` đều là string.

### 2.6 Bẫy thường gặp (từ mục Troubleshooting của API)

| Triệu chứng | Nguyên nhân |
|---|---|
| Không mở được URL chia sẻ | `regexp` không khớp toàn bộ URL |
| Setting không có tác dụng | so sánh string với `false`; dùng `=== "true"` |
| Mọi script SyntaxError | key config không phải JS identifier hoặc trùng `let`/`const` |
| Link tương đối sai | thiếu `host` (đừng gửi `""`), `//cdn…` phải thêm `https:`, `page.js` phải trả URL tuyệt đối |
| `json()` throw | request lỗi (`status` 504) — luôn `if (!res.ok) return Response.error(...)` |
| `next` page lỗi | `Response.success(items, next)` cần **string**, `""` khi hết |
| comic 0 ảnh | `chap` trả string/object thay vì array |
| video/audio không phát | `chap` trả bare string; `track.type` sai case (`Native`); `native` nhận page URL |
| server không nhớ lựa chọn | `title` của track trùng hoặc rỗng |
| ảnh cover 403 | thêm `referrerpolicy: "no-referrer"` / `"origin"` |
| iOS lỗi lạ | native call trả `undefined` thay vì throw — check giá trị, đừng chỉ `try/catch` |

### 2.7 Phát hành

1. Xác nhận phạm vi phát hành từ yêu cầu của người dùng. Một yêu cầu chỉ build hoặc chỉ install đi theo hướng dẫn CLI của skill.
2. Tăng `metadata.version` đúng một lần cho bản phát hành. Dùng `vbook.js build <ext>` để tạo lại `<ext>/plugin.zip`. Cài thử bằng `vbook.js install <ext>` khi được yêu cầu.
3. Đồng bộ `version` và metadata liên quan trong mọi registry đang liệt kê extension. Ví dụ, `9router-translate` có trong cả `plugin.json` và `translate.json`. Xác minh `path` trỏ đến ZIP của extension trên nhánh `main`.
4. Chạy `python scripts/check_repo.py` và kiểm tra diff. Khi được yêu cầu commit, đưa thay đổi source, manifest, ZIP và registry của bản phát hành vào cùng commit. Khi được yêu cầu push lên `main`, lưu ý đây là nhánh mà URL cài đặt vBook tải về.

### 2.8 Done nghĩa là

- Mọi script khai trong `plugin.json` đều PASS với dữ liệu thật, không có field rỗng bất thường.
- `regexp` khớp một URL detail thật; `page` (nếu có) trả ≥ 1 URL tuyệt đối và `toc` ra chương cho từng trang.
- Chuỗi phụ thuộc đã test: `detail → page → toc → chap → track`, `search → detail`,
  `explore` + từng section `script`.
- Không còn comment giảng dạy của template; `config` không trùng tên biến.
