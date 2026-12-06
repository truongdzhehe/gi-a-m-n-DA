# Task 5 — Hồ sơ kiểm thử và kiểm toán độc lập

## Kết quả pytest

Chạy `pytest -v -s` trên Python 3.12 với bộ 48.480 dòng lịch sử và lô replay thực. **16 kiểm thử đạt** trong 6,690 giây, gồm 8 ca yêu cầu, một kiểm thử hồi quy kiểm toán và 7 ca xác thực nguồn/lược đồ. Dữ liệu nguồn lấy từ bản sao tải lại đã khớp SHA-256 của cả 12 tệp.

| Test ID | Đầu vào | Kỳ vọng | Kết quả thực tế | Kết luận |
| --- | --- | --- | --- | --- |
| T01 | Nguồn B, fixture DD/MM/YYYY và tiền có dấu phẩy | Ngày ISO, mã in hoa, tiền chính xác sau ánh xạ | Đối chiếu cột src_ với dòng nguồn và mẫu 12,050.50 → 12050.50, 09/10/2025 → 2025-10-09 | Pass |
| T02 | Hai nguồn lịch sử | Mỗi record_id giữ một bản, bản dư có đủ dấu vết | 480 bản dư có mã EXACT_DUPLICATE và tham chiếu bản giữ lại | Pass |
| T03 | Lịch sử và bốn dòng giả lập thiếu khóa/ngày/giá hoặc mã sai | Cách ly, giữ giá trị gốc, ghi lý do và vị trí nguồn | 2.880 dòng cách ly. Bốn trường hợp fixture giữ nguyên giá trị lỗi | Pass |
| T04 | Đơn COMPLETED có doanh thu lớn nhất và bảng sạch | Giữ ngoại lai hợp lệ và ghi cờ, lý do | 87 dòng sạch có cờ. Đơn lớn nhất vẫn nằm trong clean.csv | Pass |
| T05 | events.csv, events_agg, clean, enriched và bảng tháng–đơn vị | Khóa sự kiện duy nhất, số giao dịch và doanh thu giữ nguyên | 72.485 sự kiện → 36.231 khóa. 45.120 dòng trước/sau nối, Δ doanh thu 0 VNĐ | Pass |
| T06 | Số tiền sát 0,5 VNĐ và KPI có mẫu số 0 | ROUND_HALF_UP, NULL và cờ theo KPI | 10,5 → 11 VNĐ. Bốn tỷ lệ trả None và có bốn cờ zero_denominator | Pass |
| T07 | replay_batch.csv trên bản sao tests/state_copy/replay | Lượt hai không tăng số khóa và không đổi doanh thu | 45.120 → 46.120 → 46.120 khóa. Doanh thu hai lượt 12.147.105.564 VNĐ | Pass |
| T08 | Bản sao source_A.csv bị bỏ unit_price | Gate 1 dừng và SHA-256 kết quả đã công bố giữ nguyên | Gate 1 báo thiếu unit_price. 8/8 CSV khớp SHA-256 trước/sau | Pass |
| T09 | Sáu KPI của 2025, Q3 và Q4 sau khi sửa phép chia số đếm | Đối soát độc lập cả tiền và tỷ trọng | 18/18 kiểm tra chênh lệch đúng 0 | Pass |

[Log pytest đầy đủ](../logs/pytest_evidence.log) · [Mã kiểm thử](../../tests/test_agent_pipeline.py)

## Nạp lại và rollback

| Lượt | Dòng trước | Dòng sau | Khóa duy nhất | Bản dư lặp | Doanh thu trạng thái (VNĐ) |
| --- | --- | --- | --- | --- | --- |
| 1 | 45120 | 46120 | 46120 | 50 | 12.147.105.564 |
| 2 | 46120 | 46120 | 46120 | 1050 | 12.147.105.564 |

Hai tập khóa bằng nhau. SHA-256 của danh sách khóa đã sắp xếp là `245c617ba2712a659a3c88703752f62bd986ffd1ccb0f307d8720c002647014a`. Doanh thu ở đây gồm lô thử tháng 01/2026 và chỉ thuộc bản sao kiểm thử. Log lưu SHA-256 trước/sau của từng tệp trong ca thiếu cột.

## Kiểm toán KPI độc lập

Script dùng csv và Decimal, đọc trường lượng, giá bán, giá vốn, giảm giá và trạng thái từ bảng sạch. Chỉ tiêu được đọc lại từ targets.csv gốc. Doanh thu được làm tròn từng giao dịch và các tỷ lệ so sánh đúng theo độ chính xác lưu 12 chữ số thập phân.

| Kỳ | KPI | Tính độc lập | Kết quả Agent | Diff | Kết luận |
| --- | --- | --- | --- | --- | --- |
| 2025 | revenue | 11885129350 | 11885129350 | 0 | Pass |
| 2025 | gross_profit | 2317100698 | 2317100698 | 0 | Pass |
| 2025 | gross_margin | 0.194957970567 | 0.194957970567 | 0 | Pass |
| 2025 | aov | 298366.454536325752 | 298366.454536325752 | 0 | Pass |
| 2025 | target_attainment | 0.968527625480 | 0.968527625480 | 0 | Pass |
| 2025 | near_share | 0.261334538334 | 0.261334538334 | 0 | Pass |
| Q3-2025 | revenue | 3080606126 | 3080606126 | 0 | Pass |
| Q3-2025 | gross_profit | 640899766 | 640899766 | 0 | Pass |
| Q3-2025 | gross_margin | 0.208043397886 | 0.208043397886 | 0 | Pass |
| Q3-2025 | aov | 303000.504180190813 | 303000.504180190813 | 0 | Pass |
| Q3-2025 | target_attainment | 0.980950688784 | 0.980950688784 | 0 | Pass |
| Q3-2025 | near_share | 0.258778400708 | 0.258778400708 | 0 | Pass |
| Q4-2025 | revenue | 2642238330 | 2642238330 | 0 | Pass |
| Q4-2025 | gross_profit | 390332128 | 390332128 | 0 | Pass |
| Q4-2025 | gross_margin | 0.147727827414 | 0.147727827414 | 0 | Pass |
| Q4-2025 | aov | 270527.114774239787 | 270527.114774239787 | 0 | Pass |
| Q4-2025 | target_attainment | 0.966012099522 | 0.966012099522 | 0 | Pass |
| Q4-2025 | near_share | 0.263028565578 | 0.263028565578 | 0 | Pass |

[Mã kiểm toán](../../tests/independent_kpi_audit.py) · [Bằng chứng kiểm toán JSON](../data/independent_kpi_audit.json)

## Benchmark hai lượt liên tiếp

| Lượt | Thời gian thực (giây) | Đầu vào | Kết quả |
| --- | --- | --- | --- |
| 1 | 6,270 | 48.480 dòng + bảng phụ | 4 Skill và 4 Gate đạt |
| 2 | 4,520 | Cùng bộ đầu vào | 4 Skill và 4 Gate đạt |

24/24 CSV đầu ra có cùng SHA-256 giữa hai lượt. Đây là thời gian thực trên máy cục bộ. [Kết quả benchmark](../data/benchmark.json)

## Lỗi phát hiện và sửa

**Trước.** Kiểm toán độc lập dừng ở Gate 3 khi tính tỷ trọng bán cận hạn. Phép chia hai số đếm kiểu int tạo float, sau đó gọi `quantize()` và nhận `AttributeError: 'float' object has no attribute 'quantize'`. Bộ công bố trước đó được giữ qua staging. [Log lỗi trước khi sửa](../logs/task5_audit_before_fix.log)

**Sau.** Chuyển cả tử và mẫu sang Decimal trước phép chia và giữ mẫu số 0 trả NULL. Kiểm thử hồi quy T09 xác nhận cả 3 kỳ, với tỷ trọng bán cận hạn và tất cả KPI khớp đúng, diff bằng 0. Pipeline chạy lại đến Gate 4. [Log lần chạy hợp lệ](../logs/pipeline_execution.log)

## Giới hạn dữ liệu

Dữ liệu chỉ bao phủ giao dịch bán và sự kiện phản hồi chất lượng. Thiếu dữ liệu nhập kho, tồn đầu/cuối kỳ và biên bản hủy hàng. Tỷ lệ hủy hàng và vòng quay tồn kho nằm ngoài phạm vi phân tích.
