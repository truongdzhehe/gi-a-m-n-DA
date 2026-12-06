# Hiệu quả bán hàng và rủi ro hạn sử dụng

**Tươi Mỗi Ngày · DA301 Đề 07 · Bước 6 Nghiệm thu & xuất báo cáo**

| Phạm vi nghiệm thu | Nội dung |
|---|---|
| Dữ liệu | Giao dịch bán giả lập từ tháng 01 đến tháng 12/2025. Số liệu báo cáo tính theo VNĐ. |
| So sánh | Q3 (tháng 07–09) và Q4 (tháng 10–12) trên cùng 30 cửa hàng. |
| Web tham chiếu | DuyTruong Insight · Xem trước theo bộ lọc, Điều chỉnh phân tích, Nghiệm thu kết quả và Lịch sử báo cáo. |
| Nguồn số liệu | Kết quả Python đã đối soát trong `outputs/`. Biên gộp tính từ doanh thu ghi nhận và giá vốn trực tiếp. |

[DuyTruong Insight · Bước 6](https://agent-1911-hehe-55eb.vercel.app/#workspace) · [Kiến trúc và hợp đồng dữ liệu](Task1_Architecture_and_Skills.md)

## Tóm tắt điều hành

**Cửa hàng và nhóm hàng nào đóng góp vào biến động lợi nhuận gộp?** Lợi nhuận gộp Q4 giảm **250.567.638 VNĐ** so với Q3, tương đương **39,10%**. Cả 30 cửa hàng và 4 nhóm hàng đều giảm. **Rau củ** giảm nhiều nhất, **100.378.078 VNĐ**. Ba cửa hàng giảm nhiều nhất cùng ở vùng Nam, gồm **U023 giảm 14.461.764 VNĐ**, **U017 giảm 14.075.532 VNĐ** và **U008 giảm 13.053.119 VNĐ**.

**Giao dịch cận hạn có đặc điểm gì?** Giao dịch còn tối đa 3 ngày chiếm **26,13%** số giao dịch hoàn tất và **22,21%** doanh thu. Nhóm này giảm giá bình quân **25,92%** và đạt biên gộp **4,94%**. Nhóm còn hơn 3 ngày lần lượt ở mức **7,91%** và **23,65%**. [Đóng góp theo nhóm hàng](../data/gp_variance_by_category.csv) · [Đóng góp theo cửa hàng](../data/gp_variance_by_store_region.csv) · [So sánh hai nhóm hạn](../data/near_expiry_comparison.csv)

## Xem trước theo bộ lọc hiện tại

| KPI toàn chuỗi năm 2025 | Giá trị | Cách đọc |
|---|---:|---|
| Doanh thu | 11.885.129.350 VNĐ | Doanh thu ghi nhận sau giảm giá trên giao dịch hoàn tất. |
| Lợi nhuận gộp | 2.317.100.698 VNĐ | Doanh thu trừ giá vốn trực tiếp. |
| Biên lợi nhuận gộp | 19,50% | Lợi nhuận gộp chia doanh thu ghi nhận. |
| Giá trị giao dịch hoàn tất bình quân (AOV) | 298.366,45 VNĐ | Doanh thu chia 39.834 giao dịch hoàn tất. |
| Tỷ lệ hoàn thành chỉ tiêu | 96,85% | Doanh thu chia chỉ tiêu 12.271.337.479 VNĐ trên cùng phạm vi. |
| Tỷ trọng bán cận hạn | 26,13% | 10.410 giao dịch hoàn tất còn tối đa 3 ngày chia 39.834 giao dịch hoàn tất. |

Số liệu dùng toàn bộ giao dịch hợp lệ trong năm. Khi thay đổi kỳ hoặc phạm vi cửa hàng, tổng hợp lại doanh thu và chỉ tiêu ở cấp tháng–cửa hàng trước khi tính tỷ lệ. Bước 6 trên Web có tham số biên lợi nhuận ước tính cho kịch bản. Nếu thử tham số này, ghi rõ giả định và lưu riêng kết quả kịch bản. [Bảng KPI theo kỳ](../data/kpi_summary.csv) · [KPI theo tháng và cửa hàng](../data/kpi_monthly_unit.csv)

## Ba phát hiện trọng tâm

### 1. Biên gộp thu hẹp cùng thời điểm doanh thu giảm trong Q4

| Chỉ số | Q3/2025 | Q4/2025 | Chênh lệch |
|---|---:|---:|---:|
| Doanh thu | 3.080.606.126 VNĐ | 2.642.238.330 VNĐ | −438.367.796 VNĐ |
| Lợi nhuận gộp | 640.899.766 VNĐ | 390.332.128 VNĐ | −250.567.638 VNĐ |
| Biên lợi nhuận gộp | 20,80% | 14,77% | −6,03 điểm % |
| Giao dịch hoàn tất | 10.167 | 9.767 | −400 |

Mức giảm doanh thu là **14,23%**, trong khi lãi gộp giảm **39,10%**. Rau củ chiếm **40,06%** tổng mức giảm lãi gộp. U023 giảm **14.461.764 VNĐ**, U017 giảm **14.075.532 VNĐ** và U008 giảm **13.053.119 VNĐ**. Phân rã theo nhóm hàng, cửa hàng và kênh lần lượt khớp biến động toàn chuỗi, với sai lệch **0 VNĐ** ở từng chiều. [So sánh quý](../data/quarter_comparison.csv) · [Đối soát phân rã](../data/diagnostic_controls.json)

![Cầu nối lợi nhuận gộp Q3 và Q4 năm 2025 theo nhóm hàng](../charts/05_gp_waterfall_q3_q4.png)

### 2. Một nhóm nhỏ đơn lớn kéo bình quân lên trên mức điển hình

Trên **39.834 giao dịch hoàn tất**, Mean **298.366,45 VNĐ** cao hơn Median **258.084 VNĐ** khoảng **40.282,45 VNĐ/giao dịch**. Có **399 giao dịch** giá trị lớn nhất đóng góp **6,68%** doanh thu. Độ lệch chuẩn mẫu là **397.216,79 VNĐ** `ddof=1`. Một nửa các giao dịch nằm trong khoảng **142.936–393.432 VNĐ**. Khi lập mục tiêu theo giá trị đơn, dùng Median và khoảng P25–P75 để định vị mặt bằng thông thường, rồi theo dõi riêng các đơn lớn. [Thống kê mô tả](../data/eda_summary_stats.csv) · [Báo cáo EDA](Task3_EDA_Report.md)

![Phân phối doanh thu trên các giao dịch hoàn tất](../charts/01_revenue_distribution.png)

### 3. Giảm giá tăng rõ ở nhóm cận hạn, kể cả khi đối chiếu trong cùng nhóm hàng

Spearman **ρ = −0,55550** trên **39.834 cặp** hợp lệ, với **p < 10⁻³⁰⁰** được ghi nhận theo ngưỡng biểu diễn. Hệ số âm cho thấy ngày còn hạn càng ít thường đi kèm mức giảm giá cao hơn. H1 được ủng hộ khi đối chiếu trong cùng cửa hàng và nhóm hàng, **p Holm = 1,86 × 10⁻⁹**. H2 về khác biệt cơ cấu nhóm hàng có **p Holm = 0,8005**, chưa đủ bằng chứng ủng hộ. Dữ liệu quan sát có thể chịu ảnh hưởng của khuyến mại, mùa vụ và cách định giá theo cửa hàng.

| Chỉ số | Cận hạn ≤3 ngày | Bình thường >3 ngày |
|---|---:|---:|
| Giao dịch hoàn tất | 10.410 | 29.424 |
| Tỷ trọng doanh thu | 22,21% | 77,79% |
| Giảm giá bình quân | 25,92% | 7,91% |
| Biên lợi nhuận gộp | 4,94% | 23,65% |
| Tỷ lệ trạng thái RETURNED | 4,85% | 5,02% |
| Tỷ lệ có phản hồi chất lượng | 76,08% | 75,26% |

Hai tỷ lệ cuối dùng toàn bộ giao dịch hợp lệ trong từng nhóm hạn. `QUALITY_REPORT` là sự kiện phản hồi chất lượng. [Tương quan](../data/eda_correlation.csv) · [Kiểm định H1/H2](../data/hypothesis_tests.csv) · [So sánh hai nhóm hạn](../data/near_expiry_comparison.csv)

![So sánh nhóm giao dịch cận hạn và nhóm bình thường](../charts/06_near_expiry_comparison.png)

## Hai hành động đề xuất

### 1. Thử chính sách giảm giá cận hạn có ngưỡng biên gộp

| Mục | Phương án |
|---|---|
| Đối tượng áp dụng | Rau củ tại **U017 và U023**. Rau củ ở U017 có biên gộp cận hạn **−3,52%** trên 83 giao dịch hoàn tất. Lãi gộp rau củ ở U023 giảm **7.256.864 VNĐ** từ Q3 sang Q4. |
| Cách thực hiện | Thử mức giảm giá theo số ngày còn hạn do nhóm kinh doanh duyệt. Giữ một nhóm so sánh trong cùng SKU, cửa hàng và khung bán. Rà soát số giao dịch hoàn tất và lợi nhuận gộp sau mỗi kỳ thử. |
| KPI theo dõi | Biên gộp và lãi gộp mỗi giao dịch cận hạn. Theo dõi thêm tỷ trọng bán cận hạn, mức giảm giá thực tế và số giao dịch hoàn tất để quan sát quy mô bán. |
| Giới hạn và điều kiện | Kiểm soát thay đổi giá vốn, mùa vụ và khuyến mại giữa hai nhóm. Thử nghiệm chỉ đánh giá kết quả bán. Đánh giá hiệu quả tồn kho hoặc hàng hủy cần bổ sung dữ liệu kho và biên bản hủy hàng. |

### 2. Rà soát chất lượng và danh mục ở nhóm hàng suy giảm

| Mục | Phương án |
|---|---|
| Đối tượng áp dụng | **Thịt tại U008** và **rau củ tại U023**. Lãi gộp thịt của U008 giảm **5.582.105 VNĐ** giữa hai quý. Hai tổ hợp được chọn từ mức giảm lãi gộp quan sát. |
| Cách thực hiện | Rà soát SKU theo cửa hàng và tuần bán. Đối chiếu số giao dịch, thay đổi giá vốn, mức giảm giá, trạng thái RETURNED và phản hồi chất lượng. Chuyển trường hợp cần xác minh cho cửa hàng kiểm tra lô, hạn và điều kiện bảo quản. |
| KPI theo dõi | Lợi nhuận gộp và biên gộp theo SKU/cửa hàng. Tỷ lệ RETURNED và tỷ lệ có phản hồi chất lượng tính trên toàn bộ giao dịch hợp lệ của nhóm tương ứng. |
| Giới hạn và điều kiện | Xác nhận nội dung phản hồi trước khi kết luận nguyên nhân chất lượng hoặc điều chỉnh danh mục. Quyết định về quy mô tồn hoặc hủy hàng cần hồ sơ nhập kho, tồn đầu/cuối kỳ và biên bản hủy hàng. |

[Bảng căn cứ theo cửa hàng và nhóm hàng](../data/step6_action_baselines.csv)

## Nghiệm thu kết quả

| Chốt | Kết quả nghiệm thu kỹ thuật |
|---|---|
| Gate 1 · Lược đồ nguồn | PASS. Đầu vào được đối chiếu lược đồ và SHA-256. |
| Gate 2 · Đối soát và chống nhân dòng | PASS. **48.480 = 45.120 sạch + 2.880 cách ly + 480 dư lặp**. Sau nối giữ 45.120 giao dịch, Δ doanh thu **0 VNĐ**. Có 87 ngoại lai hợp lệ được giữ lại. |
| Gate 3 · Kiểm toán KPI và thống kê | PASS. **18/18** đối soát KPI độc lập khớp. Mỗi chiều phân rã lợi nhuận có sai lệch **0 VNĐ**. |
| Gate 4 · Giới hạn nghiệp vụ | PASS. Dữ liệu gồm bán hàng và phản hồi chất lượng. Tỷ lệ hủy hàng và vòng quay tồn kho nằm ngoài phạm vi báo cáo. |
| Kiểm thử lặp và rollback | **16/16** test đạt. Hai lượt replay giữ cùng bộ **46.120** khóa ở lần thứ hai. Ca thiếu cột giữ nguyên SHA-256 của kết quả trước đó. |

[Đối soát dữ liệu](Task2_Data_Quality_Report.md) · [Kiểm toán KPI JSON](../data/independent_kpi_audit.json) · [Hồ sơ Task 5](Task5_Testing_and_Audit_Report.md)

**Người nghiệm thu chuyên môn:** ____________________  
**Ngày và ý kiến nghiệm thu:** ____________________

## Phân công và lịch sử báo cáo

| Vai trò | Thành viên | Phần việc và đóng góp | Bằng chứng bàn giao |
|---|---|---|---|
| TV1 · Dữ liệu | Điền tên | Chuẩn hóa, cách ly, khử lặp, nối dữ liệu, ghi dấu vết và đối soát Gate 2. Trình diễn chọn nguồn và kiểm tra số dòng. | [Báo cáo chất lượng và đối soát](Task2_Data_Quality_Report.md) |
| TV2 · EDA | Điền tên | Tính thống kê mô tả, kiểm ngoại lai hợp lệ, chọn hệ số tương quan, dựng biểu đồ và hình thành giả thuyết. Trình diễn tab EDA. | [Báo cáo EDA](Task3_EDA_Report.md) |
| TV3 · KPI và kiểm toán | Điền tên | Tính sáu KPI, thiết lập quy tắc mẫu số, kiểm toán độc lập và chạy các ca replay, thiếu cột. Giải thích công thức và phép kiểm trên Web. | [Bảng KPI](../data/kpi_summary.csv) · [Hồ sơ kiểm thử](Task5_Testing_and_Audit_Report.md) |
| TV4 · Chẩn đoán và bàn giao | Điền tên | Phân rã biến động, kiểm định H1/H2, đề xuất hành động, tích hợp Web Agent và điều phối nghiệm thu. Trình diễn tải hồ sơ phiên chạy. | [Báo cáo chẩn đoán](Task4_KPI_and_Diagnostic_Report.md) · [Log thử Web](../logs/web_agent_smoke.log) |

Tên thành viên và người nghiệm thu điền theo danh sách chính thức. Phiên bản hồ sơ **06/12/2026** dùng kết quả lịch sử năm 2025. Khi đổi phạm vi hoặc tham số kịch bản, lưu phiên bản riêng và ghi người duyệt tại **Lịch sử báo cáo & người nghiệm thu**.
