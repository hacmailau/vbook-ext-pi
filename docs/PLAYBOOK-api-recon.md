# PLAYBOOK — Khảo sát API website trước khi viết extension vBook

Tài liệu quy trình, rút ra từ lần khảo sát `truyendich.us` (xem case study [../truyendichus.md](../truyendichus.md)).
Dùng khi: nhận một website mới và cần biết **API nào ứng với giao diện nào** trước khi viết/sửa extension.

Thời lượng thực tế nếu làm đúng thứ tự: **45–90 phút** cho một site cỡ vừa, ra được SPEC đủ để code.

---

## 0. Nguyên tắc

1. **API-first.** Trước khi nghĩ tới parse HTML, luôn tìm JSON API. HTML chỉ là phương án cuối.
2. **Ba lớp bằng chứng độc lập** — mỗi kết luận phải khớp ≥2 lớp:

   | Lớp | Cách làm | Cho biết |
   |---|---|---|
   | **L1 Tĩnh** | đọc JS bundle | endpoint, tham số, body, cách xử lý lỗi |
   | **L2 Động** | bắt traffic khi mở trang | trang nào gọi API nào, lúc nào |
   | **L3 Trực tiếp** | tự gọi endpoint | shape response, default, giới hạn biên |

3. **Chỉ GET.** Không POST/PUT/DELETE, không tạo token giả, không vượt Turnstile/captcha. Nếu buộc phải có (login, TTS…) thì ghi vào SPEC và **dừng lại hỏi** người dùng chọn phương án.
4. **Ghi số liệu, không ghi cảm nhận.** "size max = 200 (422 `le:200`)", "684 kết quả / 29 trang" — đó là thứ giúp code đúng ngay lần đầu.
5. **Phân biệt `observed` vs `inferred`** trong tài liệu. Suy luận thì ghi rõ là suy luận.

---

## 1. Quy trình 9 bước

### B0. Xác định gốc & hạ tầng (~5 phút)

```bash
nslookup -type=A  <domain>. 8.8.8.8     # dấu "." cuối: không bị nối search suffix của Windows
nslookup -type=NS <domain>. 8.8.8.8     # cùng cặp NS Cloudflare => cùng account
curl -s https://<domain>/robots.txt     # lộ /admin/, /api/, vị trí sitemap
curl -s https://<domain>/sitemap.xml    # sitemapindex => sitemap-static + sitemap-<entity>
```

Phải trả lời:

- Domain nào **canonical**? (`<link rel="canonical">`, JSON-LD `url`, OG)
- Có **mirror** không? → so **SHA-256** của cùng một file tĩnh giữa 2 domain (trùng hash = cùng bản build).
- CDN gì? (Cloudflare: `cf-ray`, `cf-cache-status`, `cdn-cgi/challenge-platform`)
- Khu vực bị chặn trong `robots.txt` (thường lộ `/admin`, `/api`, trap path).
- Có lộ `/openapi.json`, `/api/docs`, `/graphql` không? Thử luôn — nếu có thì xong việc.

### B1. Lập bản đồ **template trang** (không phải từng URL)

Nguồn: `sitemap-static.xml`, menu, và **prefetch trong HTML** (Next.js `?_rsc=` liệt kê sẵn mọi route).

| Template | Ví dụ | Cần khảo sát |
|---|---|---|
| home | `/` | list + section + tab |
| list theo thể loại | `/the-loai/<slug>` | phân trang, filter |
| list theo bộ sưu tập | `/danh-sach/<slug>` | phân trang |
| chi tiết | `/truyen/<slug>` | metadata, mục lục, edition |
| đọc | `.../chuong-<n>` | nội dung, có stream/JS không |
| tìm kiếm | `/tim-kiem?q=` | có API không, page size |
| khám phá/lọc | `/kham-pha` | danh sách filter |
| user | `/tai-khoan` | bỏ qua nếu extension không cần |
| tĩnh | `/chinh-sach`, `/dmca` | bỏ qua |

### B2. Tải HTML từng template → trích chunk JS → tải **hết** chunk

```js
const chunksOf = (html) => [...new Set(
  [...html.matchAll(/\/_next\/static\/chunks\/[A-Za-z0-9().\/_%-]+\.js/g)].map(m => m[0])
)];
```

Bẫy: **mỗi route có chunk riêng** (`app/<route>/page-<hash>.js`). Tải thiếu chunk của một template là thiếu endpoint. Regex thay thế theo framework: `/_astro/…`, `/_nuxt/…`, `/assets/index-<hash>.js`, `app.js`, `bundle.js`.

### B3. Đọc code — tìm đúng 4 thứ

```bash
# 1) base API + env công khai
grep -oh 'NEXT_PUBLIC_[A-Z_]*\|VITE_[A-Z_]*\|REACT_APP_[A-Z_]*' *.js | sort -u

# 2) mọi chỗ gọi API (template string)
grep -oh 'fetch(`[^`]*`' *.js | sort -u
grep -oh '`\${[a-zA-Z_$]*}[^`]\{0,80\}`' *.js | sort -u

# 3) endpoint literal
grep -oh '"/[a-zA-Z0-9][a-zA-Z0-9/_.$-]\{1,60\}"' *.js | sort -u

# 4) wrapper fetch của site (timeout / credentials / map lỗi)
grep -o '.\{200\}NEXT_PUBLIC_API_URL.\{600\}' *.js | head
```

Đọc **wrapper** trước tiên: nó cho biết timeout, `credentials`, cách map 401/403/429 — tức hợp đồng lỗi của backend. Minified vẫn đọc được vì string literal / `method:"POST"` / `JSON.stringify({...})` giữ nguyên; chỉ cần đọc **cửa sổ ±500 ký tự** quanh endpoint, đừng dịch cả bundle.

### B4. Gọi thử từng endpoint (GET-only) + **thử biên**

Khai báo `paths` là danh sách đường dẫn cần thử trên `BASE`. Chạy đoạn mẫu trong môi trường khảo sát có `fetch` bất đồng bộ.

```js
for (const path of paths) {
  const response = await fetch(BASE + path, { method: 'GET' });
  console.log(response.status, new URL(path, BASE).pathname, response.headers.get('content-type'));
}
```

Bảng thử biên (phần đắt giá nhất của cả quy trình):

| Thử | Để biết |
|---|---|
| `?size=1000` | max page size (FastAPI trả `ctx.le` = max) |
| `?page=0` | min page (422 `greater_than_equal`) |
| `?q=` rỗng | param bắt buộc / min length |
| `?sort=xxx` bất kỳ | sort có thật hay fallback im lặng |
| bỏ hết param | giá trị default |
| `id` thay `slug` | khoá nào được chấp nhận |
| `?page=2` trên trang list | **SSR có tôn trọng `page` không** (bẫy lớn) |
| `/api/<entity>` không tham số | danh mục / "all" |
| `/api/<entity>/search?q=` | API tìm kiếm "ẩn" |

Với mỗi response, ghi lại: shape (field nào có/không), enum, field nào `null`, field nào là HTML, timestamp có timezone không.

### B5. Bắt traffic thật → bảng "trang ↔ API"

Đọc code **không** cho biết trang nào gọi API nào (nhiều endpoint nằm trong chunk dùng chung). Dùng browser thật:

- rea MCP: `capture_browser_scenario` (connect mode tới Chrome CDP), lọc request `/api`.
- Hoặc Playwright/Puppeteer: `page.on('request')`.
- Hoặc `mcp__browse__execute` + `page.evaluate(fetch(...))` khi chỉ cần gọi thử.

Khi ghi vào SPEC, giữ method, đường dẫn, status và các trường dữ liệu đã làm sạch. Loại giá trị `Cookie`, `Authorization`, token trong query hoặc đường dẫn và dữ liệu cá nhân khỏi ví dụ. Nếu cần lưu HAR, log hoặc file tải tạm, đặt chúng trong `.monitor/api-recon/` để dùng cục bộ. Thư mục này đã được Git bỏ qua.

Mẹo đã gặp:

- Connect mode vào tab **`about:blank`** rồi để tool tự `goto`; tab đã ở đúng URL đôi khi không capture được gì.
- Trang có service worker → rea từ chối; `environment.service_workers: "allow"` (và biết `request` step sẽ fail).
- Nhớ đóng tab đã mở: `curl -s 127.0.0.1:9222/json/close/<id>`.

### B6. Đối chiếu chéo, tìm chỗ "lệch"

Insight nằm ở chỗ 3 lớp không khớp. Ví dụ thật từ `truyendich.us`:

| L1 (code) | L3 (gọi thật) | Kết luận |
|---|---|---|
| trang search chỉ `router.push('/tim-kiem?q=')` | `GET /api/novels/search?q=kiem` → 200, total 684 | **có** API search mà UI không dùng |
| UI gọi `/api/categories?page=2` | HTML `?page=2` trả **cùng item trang 1** | SSR bỏ qua `page` ⇒ phân trang phải qua API |

Quy tắc: **UI làm gì ≠ API có gì**. Luôn thử path "hợp lý" mà code chưa dùng.

### B7. Viết SPEC theo khuôn cố định (12 mục)

1. TL;DR cho người sắp code (8–10 gạch đầu dòng)
2. Nhận diện domain/hạ tầng (canonical, mirror, CDN, robots)
3. Kiến trúc (BFF? SSR? backend gì? dấu hiệu nhận biết)
4. Mô hình dữ liệu — JSON mẫu **thật** + comment từng field
5. Danh mục endpoint (bảng đánh số) + đánh dấu cái extension cần
6. Chi tiết endpoint đang dùng: param, giới hạn, fallback, lỗi
7. Bảng trang ↔ API (kèm "SSR hay client")
8. Đặc tả script vBook (mục 3 dưới đây)
9. Cạm bẫy (đánh số, mỗi cái kèm cách tránh)
10. Checklist test dạng bảng input → kỳ vọng
11. Phụ lục: selector HTML dự phòng, `curl` mẫu, số liệu đo
12. Việc cần làm tiếp

### B8. Test theo checklist, ghi trạng thái từng script

Chọn 2–3 đầu vào biên có thật cho mỗi script, chẳng hạn truyện nhiều chương, URL có prefix edition, trang cuối hoặc từ khoá có và không dấu. Theo [workflow của repo](WORKFLOW.md#13-vòng-lặp-làm-việc-chuẩn), mở đầu báo cáo bằng `PASS`, `FAIL` hoặc `UNTESTED`, rồi ghi trạng thái từng script và bằng chứng từ `vbook.js`. Nếu thiếu thiết bị hoặc đầu vào thật, ghi `UNTESTED` cùng lý do.

---

## 2. Snippet tái sử dụng

### 2.1 `probe.js` — gọi thử hàng loạt

```js
const BASE = 'https://example.com';
const paths = [
  '/api/items?page=1&size=1',
  '/api/items?size=1000',      // thử trần
  '/api/items?page=0',         // thử sàn
  '/api/search?q=test&size=2',
];
(async () => {
  for (const path of paths) {
    const url = new URL(path, BASE);
    try {
      const response = await fetch(url, { method: 'GET' });
      console.log('GET', url.pathname, response.status, response.headers.get('content-type'));
    } catch {
      console.log('GET', url.pathname, 'lỗi kết nối');
    }
  }
})();
```

### 2.2 Tải HTML template + toàn bộ chunk

```js
const pages = ['/', '/the-loai/x', '/danh-sach/hot', '/truyen/<slug>', '/truyen/<slug>/chuong-1'];
const all = new Set();
for (const p of pages) {
  const html = await (await fetch(BASE + p)).text();
  const cs = [...new Set([...html.matchAll(/\/_next\/static\/chunks\/[A-Za-z0-9().\/_%-]+\.js/g)].map(m => m[0]))];
  cs.forEach(c => all.add(c));
}
for (const c of all) fs.writeFileSync('chunks/' + c.split('/').pop(), await (await fetch(BASE + c)).text());
```

### 2.3 So 2 domain có cùng bản build (chạy trong page context)

```js
const buf = new Uint8Array(await (await fetch(url, { cache: 'no-store' })).arrayBuffer());
const hex = [...new Uint8Array(await crypto.subtle.digest('SHA-256', buf))]
  .map(b => b.toString(16).padStart(2, '0')).join('');
```

### 2.4 Bóc RSC/JSON nhúng trong HTML (escape nhiều tầng)

```js
const text = html.replace(/\\+"/g, '"');   // ĐÚNG
// html.split('\\"').join('"')  // SAI khi escape 2–3 tầng, trả rỗng
```

### 2.5 Lọc request khi capture (rea)

```js
const reqs = (n.events?.items || [])
  .filter(i => i.kind === 'request' || i.kind === 'request-failed')
  .map(i => ({ method: i.method, path: new URL(i.url.url).pathname, outcome: i.kind }))
  .filter(i => /^\/(?:api|graphql)(?:\/|$)/.test(i.path));
```

---

## 3. Ánh xạ kết quả khảo sát → extension vBook

### 3.1 Bảng ánh xạ

| Tìm được gì | Script | Quyết định thiết kế |
|---|---|---|
| Endpoint list + `page`/`size` + `total` | `search.js` | page token = **số trang**; `next` rỗng khi `page*size >= total` |
| Danh mục thể loại (`/api/categories`) | `genre.js` | `input` = `cat:<slug>`, `script` = `search.js` |
| Tab trang chủ (tái dùng list) | `home.js` | `input` = `list:<slug>` / `cat:<slug>` |
| Bộ lọc (status, chapter range, sort) | `explore.js` | mỗi filter = 1 `input` riêng, cùng `search.js` |
| Endpoint chi tiết (metadata + genres) | `detail.js` | trả `genres` là chip; `ongoing = status !== 'completed'` |
| Mục lục phân trang ≤200/lần | `page.js` + `toc.js` | `page.js` trả **URL API tuyệt đối**, `toc.js` nhận cả URL detail và URL API |
| Nội dung chương dạng JSON/HTML | `chap.js` | `fetch` + đổi `<br/><br/>` → `<p>` |
| Nội dung phải JS/stream/Turnstile | `chap.js` | WebView `Engine.newBrowser()` hoặc báo lỗi sớm (xem `truyendichai`) |
| Không có JSON gì cả | `search/detail/toc` | parse HTML; ghi rõ selector vào SPEC mục 11 |

### 3.2 Skeleton `search.js` (dùng cho mọi list)

```js
load('config.js');
var PAGE_SIZE = 24;

function execute(query, page) {
    query = String(query || '').trim();
    var p = parseInt(page || '1', 10) || 1;

    var res;
    if (query.indexOf('list:') === 0)      res = apiGet('/api/lists/' + query.slice(5), { page: p, size: PAGE_SIZE });
    else if (query.indexOf('cat:') === 0)  res = apiGet('/api/categories/' + query.slice(4), { page: p, size: PAGE_SIZE });
    else if (query)                        res = apiGet('/api/search', { q: query, page: p, size: PAGE_SIZE });
    else                                   res = apiGet('/api/lists/new', { page: p, size: PAGE_SIZE });

    if (!res.ok || !res.data) return Response.error('Không tải được danh sách (HTTP ' + res.status + ').');
    var items = (res.data.items || []).map(toItem);
    var total = res.data.total || 0;
    var next = (items.length && p * PAGE_SIZE < total) ? String(p + 1) : '';
    return Response.success(items, next);
}
```

### 3.3 Skeleton `page.js` + `toc.js` (mục lục lớn)

Đặt hai đoạn dưới đây ở hai file riêng. Ví dụ dùng `example.com` và giả định API trả `total` và `items`; điều chỉnh route và tên trường theo SPEC của site. Với site có edition, mang edition từ URL truyện sang từng URL mục lục và URL chương.

**`page.js`** nhận URL chi tiết và trả các URL mục lục tuyệt đối. Lượt gọi đầu chỉ lấy tổng số chương.

```js
function execute(url) {
    var book = /^https:\/\/example\.com\/truyen\/([a-z0-9-]+)\/?$/i.exec(String(url || ''));
    if (!book) return Response.error('URL truyện không hợp lệ.');

    var endpoint = 'https://example.com/api/novels/' + book[1] + '/chapters';
    var response = fetch(endpoint + '?page=1&size=1');
    if (!response.ok) return Response.error('Không tải được mục lục (HTTP ' + response.status + ').');

    var data;
    try { data = response.json(); }
    catch (error) { return Response.error('Mục lục trả dữ liệu JSON không hợp lệ.'); }
    var total = Number(data && data.total);
    if (!isFinite(total) || total < 1) return Response.error('Mục lục chưa có chương hoặc thiếu tổng số chương.');

    var pages = Math.ceil(total / 200);
    var out = [];
    for (var i = 1; i <= pages; i++) out.push(endpoint + '?page=' + i + '&size=200');
    return Response.success(out);
}
```

**`toc.js`** nhận URL do `page.js` trả về hoặc URL chi tiết. Với URL chi tiết, ví dụ tải trang đầu.

```js
function execute(url) {
    var input = String(url || '');
    var page = /^https:\/\/example\.com\/api\/novels\/([a-z0-9-]+)\/chapters\?page=([1-9]\d*)&size=200$/i.exec(input);
    var book = page || /^https:\/\/example\.com\/truyen\/([a-z0-9-]+)\/?$/i.exec(input);
    if (!book) return Response.error('URL mục lục không hợp lệ.');

    var slug = book[1];
    var endpoint = 'https://example.com/api/novels/' + slug + '/chapters';
    var response = fetch(endpoint + '?page=' + (page ? page[2] : '1') + '&size=200');
    if (!response.ok) return Response.error('Không tải được mục lục (HTTP ' + response.status + ').');

    var data;
    try { data = response.json(); }
    catch (error) { return Response.error('Mục lục trả dữ liệu JSON không hợp lệ.'); }
    if (!data || !Array.isArray(data.items) || !data.items.length) {
        return Response.error('Trang mục lục không có chương.');
    }

    return Response.success(data.items.map(function (it) {
        return {
            name: 'Chương ' + it.chapter_number + ': ' + it.title,
            url: 'https://example.com/truyen/' + slug + '/chuong-' + it.chapter_number,
            description: '',
            lock: false,
            pay: false
        };
    }));
}
```

> `page.js` giúp app tải lười: detail chỉ tải trang 1, reader tải hết. Vòng `while` trong `toc.js` chỉ dùng khi mục lục nhỏ (< ~20 trang), nếu không sẽ timeout.

### 3.4 `plugin.json` — 2 điểm hay sai

```json
"regexp": "(?:www\\.)?example\\.com/(?:novel|truyen)/(?:(?:cv|ai)/)?[^/?#]+/?$"
```

- `regexp` chỉ khớp **trang chi tiết**, không khớp URL chương.
- Nếu site có mirror, thêm vào regexp + config `DOMAIN` để đổi `BASE_URL` khi domain gốc bị chặn.

### 3.5 Checklist test cho vBook

```
[ ] genre.js   : đếm số thể loại, có thể loại đầu & cuối
[ ] home.js    : mọi tab đều có item (không tab rỗng)
[ ] explore.js : từng section trả item; chip bấm được
[ ] search.js  : từ khoá thường / có dấu / không dấu; next rỗng ở trang cuối
[ ] search.js  : list:xxx trang cuối đúng số (total/size)
[ ] detail.js  : metadata + genres + ongoing đúng; URL có prefix edition vẫn đúng
[ ] page.js    : số URL = ceil(total/200)
[ ] toc.js     : 200 chương/trang, URL tuyệt đối, không trùng
[ ] chap.js    : chương mới nhất / chương 1 / edition khác / truyện chỉ 1 edition
[ ] lỗi        : domain sai, slug sai, chương không tồn tại → Response.error có nội dung
```

Chạy từ thư mục gốc với URL chi tiết tuyệt đối và số trang tìm kiếm. Các lệnh dưới đây dùng đầu vào trong [ma trận kiểm thử `comnguoinovel`](../comnguoinovel/TESTING.md).

```text
node .agents/skills/vbook-extensions/scripts/vbook.js connect
node .agents/skills/vbook-extensions/scripts/vbook.js test comnguoinovel detail.js https://comnguoinovel.site/truyen/ac-mong-kinh-tap
node .agents/skills/vbook-extensions/scripts/vbook.js test comnguoinovel search.js "ac mong" 1
```

---

## 4. Bảng bẫy (tra nhanh khi bí)

| Bẫy | Triệu chứng | Xử lý |
|---|---|---|
| **SSR bỏ qua `?page=`** | trang 2 trả y trang 1 | phân trang bằng API JSON |
| **TLS chặn theo SNI** | TCP 443 mở, `openssl`/`node` treo, Chrome vẫn vào | probe bằng Chrome thật (CDP/browse); đừng kết luận "site chết" |
| **DNS search suffix** | `nslookup domain` trả `domain.com.vn` | thêm `.` cuối hoặc query `8.8.8.8` |
| **`size` có trần** | 422 khi `size` lớn | đọc `ctx.le` trong lỗi FastAPI |
| **RSC escape nhiều tầng** | `split('\\"')` trả rỗng | `replace(/\\+"/g, '"')` |
| **`content: ""` + `trust_challenge`** | chương rỗng ngẫu nhiên | retry 1 lần → fallback edition khác → báo lỗi |
| **Fallback edition** | `edition_type=translate` trả `edition_name=ai` | luôn đọc `edition_name`/`available_editions` trong response |
| **Timestamp không có `Z`** | giờ VN bị hiểu là UTC | ghi rõ trong SPEC; format thủ công |
| **ID đổi theo edition** | cùng chương 2 id khác nhau | dùng `chapter_number` làm khoá |
| **Service worker** | rea từ chối capture | `service_workers: "allow"`, tránh `request` step |
| **Connect mode 0 request** | capture rỗng | tab `about:blank` rồi để tool navigate |
| **Chunk theo route** | thiếu endpoint | tải chunk của **mọi** template |
| **Ảnh bìa path tương đối** | cover không hiện | `absUrl()`; có thể cần `referrerpolicy: "no-referrer"` |
| **HTML lẫn rác của model** | câu dịch lỗi | không sửa; ghi nhận vào SPEC |

---

## 5. Ưu tiên khi thiếu thời gian

1. **Bắt buộc**: base API → search → detail → toc → chap (đủ để đọc).
2. **Nên có**: genre (từ API categories) → home (tái dùng search).
3. **Cắt được**: explore, login, reading-progress, TTS, translate, crawl.

Nếu thiếu JSON ở một trong 5 mục bắt buộc → đánh giá ngay: HTML parse được không? cần JS/WebView không? cần Turnstile/stream không? Nếu cần → viết `SPEC.md` với phương án A/B/C và **dừng, hỏi người dùng** (bài học `truyendichai`: đừng code mò qua thử thách).

---

## 6. Checklist copy-paste

```
[ ] canonical + mirror + CDN + robots + sitemap
[ ] liệt kê template trang (không phải từng URL)
[ ] tải HTML từng template, trích & tải HẾT chunk JS
[ ] grep: base API, env, fetch(), endpoint literal, wrapper fetch
[ ] probe GET từng endpoint: shape + default + biên (size/page/q/sort/id-vs-slug)
[ ] capture traffic thật → bảng trang ↔ API
[ ] đối chiếu 3 lớp, tìm endpoint "ẩn" (search/all/categories)
[ ] ghi rõ: SSR hay client, auth cần/không, giới hạn, lỗi
[ ] viết SPEC 12 mục + checklist test có input biên
[ ] chỉ GET; không bypass anti-bot; ghi observed vs inferred
```

---

## 7. Case study trong repo

| File | Dùng để xem |
|---|---|
| [../truyendichus.md](../truyendichus.md) | SPEC mẫu đầy đủ: Next.js + FastAPI, 31 endpoint, đặc tả 8 script, không cần Turnstile |
| [../truyendichai/SPEC.md](../truyendichai/SPEC.md) | SPEC mẫu cho site **khó**: Astro, nội dung phải stream dịch + Turnstile, có phần "phương án A/B/C" và kết quả probe PASS/FAIL |
| [WORKFLOW.md](WORKFLOW.md) | quy trình tạo/test/phát hành extension |
| [SYSTEM-OVERVIEW.md](SYSTEM-OVERVIEW.md) | kiến trúc runtime, contract API, CLI |
| [../extension-api.md](../extension-api.md) | contract đầy đủ của engine (fetch, Html, Response, WebView…) |
