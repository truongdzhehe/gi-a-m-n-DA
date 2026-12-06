"use client";

import type { ReactNode } from "react";
import { CheckCircle2, ChevronDown } from "lucide-react";
import type { CsvRow, Replay, RunResult } from "../lib/agent";
import { amount, category, coefficient, count, percent } from "../lib/format";
import { EdaPlots, ProfitChart } from "./plots";

export function GridTable({ labels, rows, label }: { labels: string[]; rows: ReactNode[][]; label: string }) {
  return <div className="table-scroll" tabIndex={0} aria-label={label}>
    <table aria-label={label}>
      <thead><tr>{labels.map((title) => <th key={title} scope="col">{title}</th>)}</tr></thead>
      <tbody>
        {rows.length ? rows.map((cells, i) => <tr key={i}>{cells.map((cell, j) => (
          j === 0 ? <th key={j} scope="row">{cell}</th> : <td key={j}>{cell}</td>
        ))}</tr>) : <tr><td colSpan={labels.length}>Không có bản ghi trong phiên chạy.</td></tr>}
      </tbody>
    </table>
  </div>;
}

function Stat({ title, value, detail }: { title: string; value: string; detail?: string }) {
  return <div className="stat">
    <dt>{title}</dt>
    <dd>{value}</dd>
    {detail && <p>{detail}</p>}
  </div>;
}

function statusYear(period: string) {
  return period === "2025" ? "Cả năm 2025" : period.replace("-", " / ");
}

export function Quality({ run }: { run: RunResult }) {
  const q = run.quality;
  return <div className="space-y-5">
    <section>
      <h2>Đối soát dữ liệu nguồn</h2>
      <p className="section-intro">Hai tệp lịch sử đi qua chuẩn hóa, cách ly và khử lặp trước khi nối bảng.</p>
      <dl className="stats-grid">
        <Stat title="Dòng nguồn" value={count(q.raw)} detail={`A ${count(q.source_A)} · B ${count(q.source_B)}`} />
        <Stat title="Giao dịch sạch" value={count(q.clean)} detail={`${count(q.outliers)} ngoại lai hợp lệ`} />
        <Stat title="Dòng cách ly" value={count(q.quarantine)} detail={percent(q.quarantine / q.raw) + " số dòng nguồn"} />
        <Stat title="Bản dư lặp" value={count(q.duplicates)} detail={percent(q.duplicates / q.raw) + " số dòng nguồn"} />
      </dl>
      <div className="fact mt-4"><CheckCircle2 size={18} aria-hidden /> <span><strong>{count(q.raw)} = {count(q.clean)} + {count(q.quarantine)} + {count(q.duplicates)}</strong> · đối soát từng dòng nguồn</span></div>
    </section>
    <section>
      <h3 className="table-title">Nối bảng và chỉ tiêu</h3>
      <GridTable label="Đối soát nối bảng" labels={["Kiểm tra", "Kết quả"]} rows={[
        ["Giao dịch sau làm giàu", count(q.enriched)],
        ["Doanh thu trước nối", `${count(q.revenue_before)} VNĐ`],
        ["Doanh thu sau nối", `${count(q.revenue_after)} VNĐ`],
        ["Sai lệch doanh thu", `${count(q.join_delta)} VNĐ`],
        ["Dòng sự kiện → khóa giao dịch", `${count(q.event_rows)} → ${count(q.event_keys)}`],
        ["Khóa sự kiện ngoài tập sạch", count(q.event_unmatched)],
        ["Khóa tháng–đơn vị / thiếu chỉ tiêu", `${count(q.monthly_unit_keys)} / ${count(q.monthly_missing_target)}`],
      ]} />
    </section>
    <details>
      <summary>Thống kê dữ liệu trước xử lý<ChevronDown size={17} aria-hidden /></summary>
      <GridTable label="Chất lượng trước xử lý" labels={["Cột", "Khuyết", "Tỷ lệ khuyết", "Mã sai", "Lỗi khác"]}
        rows={run.tables.profile.map((row) => [row.field, count(row.missing_count), percent(row.missing_rate), count(row.invalid_reference), count(row.invalid_other)])} />
    </details>
    {run.replay && <section>
      <h3 className="table-title">Kết quả lô replay tải lên</h3>
      <p className="section-intro">KPI phía trên giữ phạm vi lịch sử 2025. Replay cập nhật bản sao trạng thái của phiên.</p>
      <ReplayTable evidence={run.replay} />
    </section>}
  </div>;
}

export function Eda({ run }: { run: RunResult }) {
  const stats = run.eda.stats, corr = run.eda.correlation;
  return <div className="space-y-5">
    <section>
      <h2>Khảo sát giao dịch hoàn tất</h2>
      <p className="section-intro">{count(stats.n)} giao dịch · doanh thu tính bằng VNĐ/giao dịch.</p>
      <dl className="stats-grid">
        <Stat title="Doanh thu bình quân" value={amount(stats.mean)} />
        <Stat title="Doanh thu trung vị" value={amount(stats.median)} />
        <Stat title="Độ lệch chuẩn mẫu" value={amount(stats.std)} detail={`ddof = ${stats.ddof}`} />
        <Stat title="Spearman ρ" value={coefficient(corr.rho)} detail={`${count(corr.N_valid)} cặp · loại ${count(corr.N_excluded)}`} />
      </dl>
      <p className="mt-3 text-sm text-slate-600">
        P25 {amount(stats.p25)}, P75 {amount(stats.p75)} VNĐ. Kiểm định Spearman có p {corr.p_display.startsWith("<") ? corr.p_display : `= ${corr.p_display}`}.
      </p>
    </section>
    <EdaPlots run={run} />
    <section>
      <h3 className="table-title">Ngoại lai hợp lệ được giữ lại</h3>
      <GridTable label="Ngoại lai giao dịch" labels={["Mã giao dịch", "Cửa hàng", "Mặt hàng", "Số lượng", "Doanh thu (VNĐ)", "Ngày còn"]}
        rows={run.tables.outliers.map((row) => [row.record_id, row.unit_name, row.item_name, count(row.quantity), count(row.revenue), count(row.shelf_days_remaining)])} />
    </section>
  </div>;
}

const quarterMetrics: Record<string, string> = {
  revenue: "Doanh thu (VNĐ)", gross_profit: "Lợi nhuận gộp (VNĐ)",
  gross_margin: "Biên lợi nhuận gộp", completed_count: "Giao dịch hoàn tất",
};

export function Kpi({ run }: { run: RunResult }) {
  const year = run.tables.kpi.find((row) => row.period === "2025");
  const delta = run.diagnostic.total_delta_gp;
  const quarterValue = (value: string, key: string) => key === "gross_margin" ? percent(value) : count(value);
  const nearLabels = ["Nhóm hạn sử dụng", "Giao dịch", "Hoàn tất", "Tỷ trọng doanh thu", "Giảm giá TB", "Biên gộp", "RETURNED", "Có sự kiện"];
  return <div className="space-y-5">
    <section>
      <h2>KPI và chẩn đoán Q3–Q4</h2>
      <p className="section-intro">So sánh cùng phạm vi cửa hàng trong năm 2025. Các tỷ lệ lấy từ tổng tử số và mẫu số.</p>
      {year && <dl className="stats-grid">
        <Stat title="Doanh thu 2025" value={count(year.revenue)} detail="VNĐ" />
        <Stat title="Lợi nhuận gộp 2025" value={count(year.gross_profit)} detail="VNĐ" />
        <Stat title="Hoàn thành chỉ tiêu 2025" value={percent(year.target_attainment)} />
        <Stat title="Δ lợi nhuận gộp Q4–Q3" value={count(delta)} detail="VNĐ" />
      </dl>}
    </section>
    <section>
      <h3 className="table-title">Năm KPI chung và tỷ trọng bán cận hạn</h3>
      <GridTable label="KPI theo kỳ" labels={["Kỳ", "Doanh thu (VNĐ)", "LN gộp (VNĐ)", "Biên gộp", "AOV (VNĐ)", "Đạt chỉ tiêu", "Bán cận hạn"]}
        rows={run.tables.kpi.map((row) => [statusYear(row.period), count(row.revenue), count(row.gross_profit), percent(row.gross_margin),
          amount(row.aov), percent(row.target_attainment), percent(row.near_share)])} />
    </section>
    <section>
      <h3 className="table-title">Chênh lệch Q3–Q4</h3>
      <GridTable label="So sánh quý 3 và quý 4" labels={["Chỉ số", "Q3", "Q4", "Δ Q4 − Q3", "Thay đổi"]}
        rows={run.tables.quarters.map((row) => [quarterMetrics[row.metric] ?? row.metric,
          quarterValue(row.Q3, row.metric), quarterValue(row.Q4, row.metric),
          row.metric === "gross_margin" && row.delta ? `${amount(Number(row.delta) * 100)} điểm %` : count(row.delta), percent(row.relative_change)])} />
    </section>
    <div className="grid gap-4 xl:grid-cols-2">
      <ProfitChart rows={run.tables.categories} categoryMode />
      <ProfitChart rows={run.tables.stores} />
    </div>
    <details>
      <summary>Danh sách đóng góp theo cửa hàng<ChevronDown size={17} aria-hidden /></summary>
      <GridTable label="Đóng góp của cửa hàng" labels={["Cửa hàng", "Vùng", "Q3 (VNĐ)", "Q4 (VNĐ)", "Δ (VNĐ)"]}
        rows={run.tables.stores.map((row) => [row.unit_name, row.region, count(row.Q3), count(row.Q4), count(row.Delta_GP)])} />
    </details>
    <section>
      <h3 className="table-title">So sánh nhóm cận hạn và nhóm bình thường</h3>
      <GridTable label="So sánh hai nhóm hạn sử dụng" labels={nearLabels}
        rows={run.tables.expiry.map((row) => [row.expiry_group === "near" ? "Cận hạn ≤ 3 ngày" : "Bình thường > 3 ngày",
          count(row.n_all), count(row.n_completed), percent(row.revenue_share), percent(row.mean_discount), percent(row.gross_margin),
          percent(row.returned_status_rate), percent(row.quality_event_rate)])} />
      <p className="mt-3 text-sm text-slate-600">RETURNED là trạng thái giao dịch. Dữ liệu sự kiện chỉ ghi nhận phản hồi chất lượng. Chỉ số tồn kho và hủy hàng nằm ngoài phạm vi.</p>
    </section>
    <details>
      <summary>Cơ cấu nhóm hàng và kiểm định giả thuyết<ChevronDown size={17} aria-hidden /></summary>
      <GridTable label="Cơ cấu nhóm hàng theo nhóm hạn" labels={["Nhóm hàng", "Cận hạn", "Cơ cấu cận hạn", "Bình thường", "Cơ cấu bình thường"]}
        rows={run.tables.mix.map((row) => [category[row.category] ?? row.category, count(row.near), percent(row.near_share_in_group),
          count(row.normal), percent(row.normal_share_in_group)])} />
      <GridTable label="Kết quả kiểm định" labels={["Giả thuyết", "Phép kiểm định", "p Holm", "Kết luận"]}
        rows={run.tables.hypotheses.map((row: CsvRow) => [row.id, row.method,
          row.p_holm ? Number(row.p_holm).toPrecision(3) : "NA", row.result])} />
    </details>
  </div>;
}

export function ReplayTable({ evidence }: { evidence: Replay }) {
  return <>
    <GridTable label="Kết quả kiểm thử replay" labels={["Lượt", "Dòng trước", "Dòng sau", "Khóa duy nhất", "Bản dư lặp", "Doanh thu (VNĐ)"]}
      rows={[evidence.first, evidence.second].map((row, index) => [index + 1, count(row.before), count(row.after),
        count(row.unique), count(row.duplicates), count(row.revenue)])} />
    <p className="mt-3 text-sm text-slate-600">Tập khóa hai lượt {evidence.same_keys ? "trùng khớp" : "khác nhau"}.</p>
  </>;
}
