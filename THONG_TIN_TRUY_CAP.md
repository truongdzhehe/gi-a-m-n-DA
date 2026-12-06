# Hồ sơ nộp giữa môn DA301 · Đề 07

**Tươi Mỗi Ngày · Phân tích hiệu quả bán hàng và rủi ro hạn sử dụng**

Mở [README](README.md) để xem demo ba bước, lệnh chạy lại và checklist theo đề.

| Nhóm sản phẩm | Hồ sơ trong gói | Tình trạng |
|---|---|---|
| 1. Agent, hướng dẫn truy cập, mã và dữ liệu gốc | [Hướng dẫn triển khai](DEPLOY_GUIDE.md) · [Bộ điều phối](agent_core/pipeline.py) · [Kiến trúc và bốn Skills](outputs/reports/Task1_Architecture_and_Skills.md) · [Manifest nguồn](Du_lieu/De_07/manifest.json) · [Log chạy Agent](outputs/logs/pipeline_execution.log) · [Log Web](outputs/logs/web_agent_smoke.log) | Mã, cấu hình, thư viện và nguồn có đủ. Bản Web đã được kiểm thử cục bộ. URL nộp và quyền giảng viên truy cập còn chờ xác nhận. |
| 2. Dữ liệu, phân tích và kiểm thử | [Bảng sạch](outputs/data/clean.csv) · [Cách ly](outputs/data/quarantine.csv) · [Bản dư](outputs/data/duplicates.csv) · [Chất lượng](outputs/reports/Task2_Data_Quality_Report.md) · [EDA và biểu đồ](outputs/reports/Task3_EDA_Report.md) · [KPI và bảng đóng góp](outputs/reports/Task4_KPI_and_Diagnostic_Report.md) · [Hồ sơ kiểm thử](outputs/reports/Task5_Testing_and_Audit_Report.md) | Đủ 48.480 dòng nguồn đã được đối soát. Có 16 kiểm thử đạt và 18 phép đối soát KPI khớp. |
| 3. Báo cáo, slide và phân công | [Báo cáo điều hành](outputs/reports/FINAL_EXECUTIVE_REPORT.md) · [Bản HTML có thể in](outputs/reports/FINAL_EXECUTIVE_REPORT.html) · [PowerPoint 12 slide](outputs/reports/DA301_De07_Thuyet_trinh_Rikkei.pptx) · [Phân vai demo](outputs/reports/PRESENTATION_SLIDES_OUTLINE.md#phân-chia-phần-nói-và-câu-hỏi-phản-biện) | Có ba phát hiện, hai hành động, slide và bảng phân công. Bảng phân công hiện dùng TV1–TV4, chờ họ tên chính thức. |

## URL dùng để nộp

- **URL Agent Đề 07** `[DÁN_URL_VERCEL_TẠI_ĐÂY]`. Khi xác nhận URL có thể chạy đủ luồng trực tuyến, điền cùng một địa chỉ ở README, dàn ý và slide 11.
- **Quyền truy cập** Chạy thử qua phiên chưa đăng nhập. Nếu dùng quyền hạn chế, cấp quyền hoặc gửi thông tin truy cập thử cho giảng viên qua kênh riêng.
- **URL người dùng cung cấp** [DuyTruong Insight](https://agent-1911-hehe-55eb.vercel.app/#workspace) hiện chuyển tới trang đăng nhập Vercel từ phiên chưa đăng nhập. Link này nằm trong báo cáo như trang tham chiếu bố cục nghiệm thu Bước 6. Phiên này chưa xác minh được đây là URL chạy đúng Agent Đề 07 trong gói.

## Trước khi nộp

1. Chốt URL và thử luồng chọn bộ Đề 07, chạy Agent, xem và tải kết quả dưới quyền giảng viên.
2. Điền họ tên vào bảng phân công và phân vai demo.
