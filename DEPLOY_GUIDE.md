# Triển khai Web Agent Tươi Mỗi Ngày

Web Agent gồm **Next.js App Router, Tailwind CSS và Recharts trên Vercel** cùng **FastAPI trên Render**. Điểm vào backend là `web_app/api/index.py`. API gọi bộ điều phối `agent_core/pipeline.py` dùng cùng bốn Skill Python như CLI. Phiên chạy nhận các sự kiện SSE theo từng Skill và Gate, rồi nhận các bảng và tệp vừa sinh để hiển thị hoặc tải xuống.

## 1. Vì sao dùng Render cho backend

Đo trên bộ phụ thuộc đã khóa trong `web_app/requirements.txt`, target **CPython 3.12, Linux x86_64**, cài các binary wheel vào một thư mục trống với `--no-compile`.

| Hạng mục | Kích thước chưa nén |
|---|---:|
| Phụ thuộc Python | 303.123.137 byte |
| Tổng cùng mã Python và bộ nguồn ZIP | Khoảng 304,6 MB |
| Ngưỡng thiết kế | 250 MB |

Gói vượt ngưỡng thiết kế 250 MB ngay cả trước khi cộng runtime. Repo có [Dockerfile](Dockerfile) và [render.yaml](render.yaml) để chạy backend. Frontend trên Vercel gọi thẳng API bằng `NEXT_PUBLIC_API_URL`. Giới hạn CSV do ứng dụng đặt là 4,2 MB. [Giới hạn Vercel Functions](https://vercel.com/docs/functions/limitations)

`web_app/assets/de07.zip` chứa đúng bộ nguồn giả lập và dùng làm đầu vào chỉ đọc. Mỗi yêu cầu giải nén vào thư mục tạm riêng, ghi kết quả qua staging và trả tệp nén qua SSE. Trình duyệt giữ kết quả của phiên hiện tại để xem và tải. Tải ZIP trước khi tải lại trang nếu cần giữ hồ sơ phiên.

## 2. Chạy toàn bộ ứng dụng trên máy cục bộ

Cài **Python 3.12**, **Node.js 22 trở lên** và **pnpm 10**. Từ thư mục gốc dự án, mở terminal thứ nhất để chạy FastAPI.

```sh
python3.12 -m venv .venv
source .venv/bin/activate
python -m pip install -r web_app/requirements.txt
python -m uvicorn web_app.api.index:app --host 127.0.0.1 --port 8000
```

Mở terminal thứ hai để chạy Next.js. `NEXT_PUBLIC_API_URL` dùng URL gốc của backend, ví dụ `http://127.0.0.1:8000`.

```sh
cd web_app
cp .env.example .env.local
pnpm install --frozen-lockfile
pnpm dev
```

Mở [Web Agent cục bộ](http://localhost:3000) và [Swagger API](http://127.0.0.1:8000/api/docs). Tạo bản production bằng `pnpm build`, rồi xem bằng `pnpm start`. Nếu dùng cổng frontend khác 3000, thêm origin tương ứng vào `DA301_ALLOWED_ORIGINS` trước khi chạy Uvicorn.

Từ thư mục gốc, chạy bộ smoke test thông qua HTTP với backend đang mở.

```sh
python3 web_app/tests/smoke_api.py --url http://127.0.0.1:8000
```

Bộ test kiểm tra API health, danh mục nguồn, Swagger, CORS, chạy bộ chuẩn, thay nguồn A có thay đổi giá, upload replay, upload thiếu cột, hai ca kiểm thử trực tiếp và các phản hồi từ chối tệp. Bản chuẩn đi qua đủ 4 Skill và 4 Gate, trả 19 artefact trong khoảng 2,99 MB SSE. [Log kiểm thử API và Chrome](outputs/logs/web_agent_smoke.log)

## 3. Đưa mã nguồn lên GitHub

1. Tạo hoặc chọn repository GitHub cho dự án DA301.
2. Thêm vào cùng một repository các thư mục `web_app/`, `agent_core/`, `skills/`, tệp `tests/independent_kpi_audit.py`, `Dockerfile`, `render.yaml`, `.dockerignore` và tài liệu này. Giữ `web_app/pnpm-lock.yaml` và `web_app/assets/de07.zip` trong commit. Dockerfile cần truy cập các đường dẫn này từ thư mục gốc repository.
3. Commit và push nhánh muốn triển khai. Đặt thông tin môi trường trong dashboard của nhà cung cấp. `web_app/.env.example` cung cấp cấu hình mẫu cho máy cục bộ.

## 4. Tạo backend FastAPI trên Render

1. Trong Render, chọn **New → Blueprint** và kết nối repository GitHub. Chọn nhánh chứa `render.yaml` ở thư mục gốc.
2. Tạo dịch vụ theo Blueprint. Điền tạm `DA301_ALLOWED_ORIGINS=http://localhost:3000` nếu tên miền Vercel chưa có.
3. Xác nhận runtime **Docker**, Docker Context là `.` và Dockerfile Path là `./Dockerfile`. Blueprint đặt health check `/api/health`. Dockerfile khởi động Uvicorn trên `0.0.0.0` và đọc cổng từ `PORT`.
4. Chờ deploy thành công. Sao chép URL dịch vụ Render, ví dụ `https://da301-tuoi-moi-ngay-api.onrender.com`.
5. Mở `<URL_RENDER>/api/health`, kiểm tra HTTP 200 và `{"status":"ok","dataset":"De_07"}`. Dùng URL đó để thiết lập Vercel ở bước tiếp theo. [Blueprint Render](https://render.com/docs/blueprint-spec) · [Web Services trên Render](https://render.com/docs/web-services)

## 5. Tạo frontend trên Vercel

1. Trong Vercel, chọn **Add New → Project** và import cùng repository GitHub.
2. Chọn **Framework Preset = Next.js**, **Root Directory = web_app**, **Node.js = 24.x**. Giữ cơ chế phát hiện cài đặt tự động theo `pnpm-lock.yaml`. Build dùng `pnpm build`.
3. Thêm biến môi trường `NEXT_PUBLIC_API_URL=https://<tên-dịch-vụ>.onrender.com` vào môi trường Production và Preview nếu dùng preview. Điền URL gốc, bỏ phần `/api`.
4. Deploy và sao chép URL Vercel chính thức. File `web_app/.vercelignore` giữ thư mục API và ZIP nguồn ở phía backend. Khi đổi `NEXT_PUBLIC_API_URL`, tạo deployment frontend mới để Next.js biên dịch giá trị mới. [Monorepos trên Vercel](https://vercel.com/docs/monorepos) · [Package managers](https://vercel.com/docs/package-managers) · [Biến môi trường Next.js](https://nextjs.org/docs/pages/guides/environment-variables)
5. Vào **Render → Environment** và đặt `DA301_ALLOWED_ORIGINS=https://<tên-project>.vercel.app`. Có thể bổ sung các origin chính xác, phân cách bằng dấu phẩy. Mỗi origin chỉ gồm scheme và host, ví dụ `https://da301.example.com,http://localhost:3000`. Deploy lại backend khi đổi biến này.
6. Kiểm tra URL Vercel bằng cửa sổ ẩn danh. Nếu dự án bật Deployment Protection, cấp quyền truy cập cho người chấm hoặc chọn chính sách phù hợp cho URL demo.

## 6. Nghiệm thu trên URL

| Thao tác | Dấu hiệu đạt |
|---|---|
| Mở URL và chọn Bộ chuẩn Đề 07 | Nhãn **API sẵn sàng** xuất hiện. Khu kết quả chờ bạn chạy. |
| Bấm **Chạy Agent (4 Skills)** | Log tiến dần qua 4 Skill và 4 Gate. Đối soát **48.480 = 45.120 + 2.880 + 480** và sai lệch doanh thu bằng 0 VNĐ. |
| Chọn EDA & biểu đồ | Di chuột hoặc chạm vào biểu đồ để đọc số liệu và xem giao dịch ngoại lai. |
| Chọn KPI & chẩn đoán | So sánh Q3/Q4, xem đóng góp nhóm hàng/cửa hàng, rồi so sánh hai nhóm ngày còn hạn. |
| Chạy test replay và test thiếu cột | Replay lần hai có cùng 46.120 khóa. Ca thiếu cột dừng ở Gate 1 và các SHA-256 khớp. |
| Upload CSV | Chọn đúng chế độ **Thay source_A**, **Thay source_B** hoặc **Replay**. Với nguồn lịch sử, Gate 2 áp dụng quy mô De_07 là 24.000 / 24.480 dòng. Replay dùng các cột chuẩn và chạy trên bản sao trạng thái. |
| Tải kết quả | Tải CSV/Markdown/JSON riêng hoặc ZIP. ZIP giữ cấu trúc `data/`, `charts/`, `reports/` để mở báo cáo cùng hình. |

Có thể kiểm tra một lỗi lược đồ bằng tệp `missing.csv` chứa hai dòng sau. Chọn chế độ **Thay source_A.csv** và bấm chạy. Gate 1 phải dừng với thông báo thiếu cột.

```csv
record_id,record_date
TEST001,2025-01-01
```

## 7. Đọc lỗi triển khai

- **API chưa kết nối**. Kiểm tra URL qua `/api/health`, cấu hình origin trên Render và deployment mới nhất trên Vercel.
- **413**. Kiểm tra kích thước tệp CSV. Chọn bộ chuẩn để chạy trực tiếp từ ZIP đã đóng gói.
- **Gate 1 dừng**. Đọc danh sách cột hoặc lỗi cấu trúc trong log. Nguồn B dùng tên có tiền tố `src_`.
- **Gate 2 dừng**. Kiểm tra cả số dòng lẫn khóa nối. Với CSV thay nguồn lịch sử, giữ đúng số dòng của phần xuất tương ứng.
- **Agent đang xử lý một lượt khác**. Chờ lượt chạy hiện tại kết thúc rồi thử lại. Mỗi tiến trình backend chạy một pipeline tại một thời điểm để dùng an toàn các bước tạo biểu đồ.
