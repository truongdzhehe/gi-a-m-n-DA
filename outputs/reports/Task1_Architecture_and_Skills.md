# Task 1 — Kiến trúc và đặc tả Data Analytics Agent

**Tươi Mỗi Ngày, DA301 Đề 07.** Lịch sử bán hàng giả lập từ tháng 01 đến tháng 12/2025 gồm 48.480 dòng nguồn. Agent điều phối bốn mô-đun Python theo cùng hợp đồng tệp cho CLI và Web. Các mẫu số, sai lệch đối soát và kết quả kiểm định do Python tính. Phần diễn giải lấy từ các bảng kết quả.

## 1. Luồng dữ liệu

```mermaid
flowchart TD
  A["Nhận hai nguồn, danh mục và lược đồ"] --> G1{"Gate 1: lược đồ và định dạng"}
  G1 -->|GO| P["Skill 01: chuẩn hóa, khử lặp, cách ly"]
  P --> J["Gom sự kiện, làm giàu, gộp tháng và cửa hàng"]
  J --> G2{"Gate 2: cân bằng dòng và doanh thu"}
  G2 -->|GO| E["Skill 02: EDA và giả thuyết"]
  E --> K["Skill 03: tính sáu KPI"]
  K --> T["Kiểm toán KPI độc lập và độ nhạy ngoại lai"]
  T --> G3{"Gate 3: kiểm toán thống kê và KPI"}
  G3 -->|GO| D["Skill 04: phân rã lợi nhuận và kiểm định"]
  D --> R["Soạn báo cáo và kiểm thử nghiệp vụ"]
  R --> G4{"Gate 4: giới hạn dữ liệu"}
  G4 -->|GO| C["Công bố bộ artefact đã kiểm tra"]
  C --> W["Web Agent, biểu đồ tương tác và tải xuống"]
  G1 -->|STOP| H["Ghi bằng chứng tại staging và yêu cầu người phụ trách duyệt"]
  G2 -->|STOP| H
  G3 -->|STOP| H
  G4 -->|STOP| H
```

| Tầng | Input | Output | Công cụ và trách nhiệm |
|---|---|---|---|
| Nhận dữ liệu | 9 CSV, manifest, từ điển và ánh xạ | Tiêu đề đã đối chiếu, SHA-256, dòng có nguồn và số thứ tự | Python csv và hashlib, Pandas để biểu diễn bảng |
| Chuẩn bị | Hai nguồn đã ánh xạ, danh mục CRM/sản phẩm/cửa hàng | Bảng sạch, bản dư lặp, cách ly, cờ ngoại lai, hồ sơ chất lượng | Pandas, NumPy, Decimal |
| Làm giàu | Bảng sạch, sự kiện, bối cảnh, chỉ tiêu | Sự kiện một dòng mỗi mã, giao dịch đã làm giàu, tổng hợp tháng–đơn vị | Pandas merge có kiểm tra cardinality và Decimal đối soát |
| EDA | Giao dịch đã làm giàu | Thống kê COMPLETED, tương quan, ngoại lai, 4 biểu đồ và H1/H2 | NumPy, Pandas, SciPy, Matplotlib |
| KPI | Giao dịch đã làm giàu và bảng tháng–đơn vị có chỉ tiêu | Sáu KPI toàn chuỗi và tháng–đơn vị, Q3/Q4, cờ mẫu số | Python Decimal và Pandas |
| Chẩn đoán | KPI, giao dịch, giả thuyết EDA | Chênh lệch Q3/Q4, phân rã lợi nhuận, nhóm hạn, 2 kiểm định và biểu đồ | Pandas, SciPy, Matplotlib |
| Kiểm thử | Nguồn thật, bản sao trạng thái replay, fixture lỗi và artefact staging | Log pytest, kiểm toán độc lập, SHA-256 rollback và benchmark | pytest, Python csv và Decimal |
| Báo cáo và Web | Báo cáo và số liệu từ run vượt các Gate | Markdown, CSV, JSON, log theo Skill, biểu đồ tương tác và tải kết quả | FastAPI chạy Python, Next.js App Router, Tailwind CSS và Recharts |

Nguồn lịch sử chỉ đọc. Agent tạo thư mục riêng dưới `outputs/staging/` và ghi toàn bộ kết quả vào đó. Sau kiểm tra, thực hiện thay tệp nguyên tử bằng rename cùng hệ tệp dưới khóa ghi, giữ bản sao trước thay để hoàn tác nếu phát sinh lỗi I/O. Một lỗi Gate giữ bản cũ và ghi lỗi trong staging. Chạy replay trên bản sao độc lập trong `tests/state_copy/`. Trên Web, mỗi yêu cầu có thư mục tạm riêng và gửi log tiến độ theo luồng. Frontend hiển thị kết quả tính của phiên đó.

## 2. Chốt kiểm tra và duyệt của con người

| Chốt | GO — Agent chạy tiếp | STOP / HUMAN REVIEW — dừng và bàn giao | Bằng chứng và chủ trì |
|---|---|---|---|
| Gate 1 · Schema & Ingestion | Đủ tệp, SHA-256 khớp, tiêu đề đủ 12 trường sau ánh xạ, parser đọc đủ số trường của từng dòng. Giá trị riêng lẻ sai kiểu có lý do cách ly | Thiếu tệp/cột, tên cột trùng, ánh xạ không một-một, lỗi cấu trúc CSV, checksum hoặc quy tắc ngày/tiền khác hợp đồng. Người phụ trách xác nhận lại nguồn rồi chạy lại | Manifest, lỗi parser, profile trước xử lý · TV1 |
| Gate 2 · Reconciliation & Anti-Fanout | 24.000 + 24.480 = 48.480, clean + quarantine + duplicates cũng bằng 48.480. Mỗi bản ghi nguồn xuất hiện một lần. Khóa sự kiện duy nhất sau gom. Mỗi nối bảo toàn số giao dịch và đúng từng VNĐ. Khóa tháng–đơn vị và tổng chỉ tiêu được giữ nguyên | Lệch bất kỳ kiểm tra nào, mã trùng khác nội dung, hoặc phình dòng. Người phụ trách truy đến tệp, dòng và phép nối có vấn đề | task2_controls.json, đối soát từng nối · TV1 và TV3 |
| Gate 3 · Statistical & KPI Audit | Tỷ lệ có mẫu số 0/thiếu chỉ tiêu được đánh NA với lý do. Ngoại lai hợp lệ có cờ và phép thử độ nhạy. KPI độc lập khớp tuyệt đối theo độ chính xác lưu. Mỗi chiều đóng góp có sai lệch 0 VNĐ | Xuất số khi mẫu số không hợp lệ, kiểm toán sai, cặp thống kê sai hoặc ngoại lai hợp lệ đảo chiều kết luận lãi gộp trong phép thử độ nhạy. Rà lại quy tắc và dữ liệu gốc trước khi chạy lại | independent_kpi_audit.json, eda_controls.json, diagnostic_controls.json · TV2 và TV3 |
| Gate 4 · Business Guardrail | Báo cáo đặt KPI đúng đơn vị, phạm vi và mẫu số. Nhãn cận hạn là số ngày còn lại lúc bán. Trả hàng theo trạng thái tách khỏi QUALITY_REPORT. Giới hạn dữ liệu hiện diện | Suy ra tồn kho, tỷ lệ hủy, hoàn tiền từ QUALITY_REPORT hoặc diễn giải nhân quả từ tương quan. Nhóm duyệt và sửa văn bản/logic rồi kiểm tra lại | Báo cáo và log Gate 4 · TV4 |

Khi STOP do một kiểm tra kỹ thuật, việc duyệt xác nhận cách khắc phục và yêu cầu chạy lại. Log giữ Gate, trạng thái, lý do, thời gian và tệp artefact liên quan. Chỉ kiểm tra độ nhạy mới loại tạm ngoại lai khỏi một phép so sánh riêng. Kết quả chính dùng toàn bộ tập hợp lệ.

## 3. Hợp đồng tích hợp các Skill

| Skill | Input chính | Output chính | Điểm gọi Python |
|---|---|---|---|
| [01 Data Prep](../../skills/01_data_prep/SKILL.md) | Nguồn CSV + ánh xạ + từ điển | clean, quarantine, duplicates, enriched, tháng–đơn vị, log đối soát | `build_prep(source, stage)` |
| [02 EDA](../../skills/02_eda/SKILL.md) | enriched_transactions.csv | Thống kê, tương quan, ngoại lai, giả thuyết và bốn biểu đồ | `build_eda(data, stage)` |
| [03 KPI](../../skills/03_kpi_engine/SKILL.md) | enriched và tháng–đơn vị có chỉ tiêu | kpi_summary.csv và kpi_monthly_unit.csv | `build_kpi(data, stage)` |
| [04 Diagnostic](../../skills/04_diagnostic_engine/SKILL.md) | enriched, kpi_summary và eda_hypotheses | Cầu nối GP, đóng góp ba chiều, H1/H2, nhóm hạn và hai biểu đồ | `build_diagnostic(data, stage)` |

`data` và `stage` là đường dẫn `Path`. Tiền dùng Decimal. Khóa nối gồm `record_id`, các mã danh mục hoặc `(month, store_id)` đúng cấp. Lợi nhuận gộp ghi nhận trước nối để kiểm tra join và dùng lại ở các tầng sau. KPI tổng tháng–đơn vị dùng tỷ lệ của tổng tử và mẫu số. Context ở cấp giao dịch là thuộc tính bối cảnh. Chỉ tiêu chỉ nối vào bảng tổng tháng–đơn vị.

## 4. Phân công và tích hợp Git

Phương án nhóm bốn thành viên. TV1–TV4 là vị trí cần điền tên theo danh sách chính thức. **R** thực hiện, **A** chịu trách nhiệm cuối cùng, **C** tham vấn, **I** nhận thông tin.

| Đầu việc và sản phẩm bàn giao | TV1 · Dữ liệu | TV2 · EDA | TV3 · KPI/kiểm toán | TV4 · Chẩn đoán/tích hợp |
|---|---|---|---|---|
| 01 · Python làm sạch, bảng dấu vết, anti-fanout, hồ sơ Task 2 | A/R | C | C | I |
| 02 · Thống kê, biểu đồ, ca ngoại lai và H1/H2 | C | A/R | I | C |
| 03 · Sáu KPI, bảng tháng–đơn vị và kiểm toán Decimal độc lập | C | C | A/R | I |
| 04 · Đóng góp, kiểm định, báo cáo Task 4 và hai hành động | I | C | C | A/R |
| Replay, rollback, benchmark và hồ sơ Task 5 | R | C | A | R |
| CLI chung, FastAPI/Next.js, báo cáo cuối và demo | C | R | C | A/R |

Dùng các nhánh `feat/data-prep`, `feat/eda`, `feat/kpi-audit` và `feat/diagnostics-web`. TV1 chốt cột và kiểu dữ liệu trước khi TV2/TV3 tích hợp song song. TV4 nhận bảng KPI và giả thuyết để ghép chẩn đoán, UI và CLI. Pull request có người khác rà soát, kèm pytest và đối soát tương ứng. Chạy smoke test Web và hai lượt benchmark qua cùng CLI tích hợp trước khi gộp vào `main`.

## Giới hạn dữ liệu

Dữ liệu chỉ bao phủ giao dịch bán. Thiếu dữ liệu nhập kho, tồn đầu/cuối kỳ và biên bản hủy hàng. Tỷ lệ hủy hàng và vòng quay tồn kho nằm ngoài phạm vi. Phản hồi QUALITY_REPORT không định danh trả hàng hoặc hoàn tiền.
