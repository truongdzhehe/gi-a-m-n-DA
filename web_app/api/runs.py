"""Per-request execution and browser download data from the DA301 pipeline."""

import base64
import csv
import gzip
import hashlib
import json
import shutil
from pathlib import Path
from tempfile import TemporaryDirectory
from uuid import uuid4

from agent_core.common import require
from agent_core.pipeline import PACKAGED_SOURCE, PREP, pipeline, source_directory

MAX_CSV_BYTES = 4_200_000
MAX_RESULT_BYTES = 4_300_000

TABLES = {
    "profile": "quality_before",
    "eda_monthly": "eda_monthly_trend",
    "eda_shelf": "eda_shelf_day_profile",
    "eda_categories": "eda_group_comparison",
    "outliers": "eda_outlier_examples",
    "kpi": "kpi_summary",
    "quarters": "quarter_comparison",
    "categories": "gp_variance_by_category",
    "stores": "gp_variance_by_store_region",
    "expiry": "near_expiry_comparison",
    "mix": "near_expiry_product_mix",
    "hypotheses": "hypothesis_tests",
}
DOWNLOADS = (
    ("data", "clean.csv"), ("data", "quarantine.csv"), ("data", "duplicates.csv"),
    ("data", "kpi_summary.csv"), ("reports", "Task2_Data_Quality_Report.md"),
    ("reports", "Task3_EDA_Report.md"), ("reports", "Task4_KPI_and_Diagnostic_Report.md"),
    ("data", "task2_controls.json"), ("data", "eda_controls.json"),
    ("data", "diagnostic_controls.json"), ("data", "independent_kpi_audit.json"),
    ("data", "execution_log.json"),
    ("data", "valid_outliers.csv"),
    ("charts", "01_revenue_distribution.png"), ("charts", "02_monthly_trend.png"),
    ("charts", "03_group_comparison.png"), ("charts", "04_shelf_life_vs_discount.png"),
    ("charts", "05_gp_waterfall_q3_q4.png"), ("charts", "06_near_expiry_comparison.png"),
)


def csv_rows(path):
    with path.open(encoding="utf-8-sig", newline="") as handle:
        return list(csv.DictReader(handle, strict=True))


def json_file(path):
    return json.loads(path.read_text(encoding="utf-8"), parse_constant=lambda _: None)


def artifacts(output, files):
    result = []
    for directory, name in files:
        data = (output / directory / name).read_bytes()
        result.append({"name": name, "directory": directory, "bytes": len(data),
                       "gzip_base64": base64.b64encode(gzip.compress(data, mtime=0)).decode("ascii")})
    return result


def dashboard_histogram(clean, expected):
    """Use interpretable 100,000-VND bins and retain all large sales in a tail bin."""
    bins = [0] * 9
    with clean.open(encoding="utf-8-sig", newline="") as handle:
        for row in csv.DictReader(handle, strict=True):
            if row["status"] == "COMPLETED":
                bins[min(int(row["revenue"]) // 100_000, 8)] += 1
    require(sum(bins) == expected, "Gate 3: phân phối Web không khớp số giao dịch hoàn tất")
    return [{"bin": f"{index * 100}–{(index + 1) * 100}" if index < 8 else "≥800", "count": count}
            for index, count in enumerate(bins)]


def stage_upload(source, mode, contents):
    """Overlay a single upload into this request's private copy of the archive."""
    if mode == "standard":
        return
    name = {"replace-a": "source_A.csv", "replace-b": "source_B.csv", "replay": "replay_batch.csv"}[mode]
    (source / name).write_bytes(contents)
    if mode == "replay":
        fields, _, _ = PREP.load_contract(source)
        PREP.sales_source(source / name, {field: field for field in fields})
    manifest = source / "manifest.json"
    entries = json_file(manifest)
    for entry in entries:
        if entry["file"] == name:
            entry["bytes"] = len(contents)
            entry["sha256"] = hashlib.sha256(contents).hexdigest()
    # Gate 1 validates the uploaded schema in the real pipeline. Gate 2 checks the exact historical row counts.
    manifest.write_text(json.dumps(entries, ensure_ascii=False), encoding="utf-8")


def replay_state(source, output, state, *, expect_standard=False):
    state_data = state / "data"
    state_data.mkdir(parents=True)
    historical = output / "data" / "clean.csv"
    shutil.copyfile(historical, state_data / "clean.csv")
    initial_keys = {row["record_id"] for row in csv_rows(historical)}
    first = PREP.replay_once(source, state)
    first_rows = csv_rows(state_data / "clean.csv")
    first_keys = {row["record_id"] for row in first_rows}
    second = PREP.replay_once(source, state)
    second_keys = {row["record_id"] for row in csv_rows(state_data / "clean.csv")}
    same = (first_keys == second_keys and first["after"] == second["after"]
            and first["unique"] == second["unique"] == second["after"]
            and first["revenue"] == second["revenue"])
    require(same, "Gate 2: lượt replay thứ hai thay đổi trạng thái đã hợp lệ")
    if expect_standard:
        require(first["after"] - first["before"] == 1000 and first["duplicates"] == 50
                and second["duplicates"] == 1050, "Gate 2: lô replay chuẩn sai số khóa hoặc bản dư")
    evidence = {"first": first, "second": second, "same_keys": same,
                "key_sha256": hashlib.sha256("\n".join(sorted(second_keys)).encode()).hexdigest()}
    new_rows = [row for row in first_rows if row["record_id"] not in initial_keys]
    return evidence, new_rows


def run_analysis(mode, contents, label, emit):
    run_id = uuid4().hex[:12]
    with TemporaryDirectory(prefix="da301-web-") as temporary, source_directory(archive=PACKAGED_SOURCE) as source:
        parent = Path(temporary)
        output = parent / "outputs"
        try:
            stage_upload(source, mode, contents)
        except (ValueError, UnicodeError, csv.Error) as error:
            emit({"kind": "gate", "gate": 1, "status": "STOP", "message": str(error)})
            raise
        pipeline(source, output, progress=emit)
        replay = None
        files = DOWNLOADS
        if mode == "replay":
            emit({"kind": "log", "message": "Đang chạy lô replay hai lần trên bản sao trạng thái."})
            try:
                replay, added = replay_state(source, output, parent / "state_copy")
            except (ValueError, UnicodeError, csv.Error) as error:
                gate = 1 if "Gate 1" in str(error) else 2
                emit({"kind": "gate", "gate": gate, "status": "STOP", "message": str(error)})
                raise
            (output / "data" / "replay_result.json").write_text(
                json.dumps(replay, ensure_ascii=False, indent=2), encoding="utf-8")
            files += (("data", "replay_result.json"),)
            if added:
                with (output / "data" / "replay_added_transactions.csv").open(
                    "w", encoding="utf-8-sig", newline=""
                ) as stream:
                    writer = csv.DictWriter(stream, fieldnames=list(added[0]))
                    writer.writeheader()
                    writer.writerows(added)
                files += (("data", "replay_added_transactions.csv"),)
        eda = json_file(output / "data" / "eda_controls.json")
        eda["web_histogram"] = dashboard_histogram(output / "data" / "clean.csv", eda["stats"]["n"])
        result = {
            "kind": "result", "run_id": run_id, "input_label": label, "mode": mode, "replay": replay,
            "quality": json_file(output / "data" / "task2_controls.json"),
            "eda": eda,
            "diagnostic": json_file(output / "data" / "diagnostic_controls.json"),
            "tables": {key: csv_rows(output / "data" / f"{filename}.csv") for key, filename in TABLES.items()},
        }
        downloads = artifacts(output, files)
        size = len(json.dumps([result, downloads], ensure_ascii=False).encode("utf-8"))
        require(size <= MAX_RESULT_BYTES, "Gói kết quả vượt ngân sách phản hồi 4,3 MB của Web Agent")
        for download in downloads:
            emit({"kind": "artifact", **download})
        emit(result)


def prepare_check(source, output):
    from agent_core.common import run_staged

    return run_staged(output, "web-test", lambda stage: PREP.build_prep(source, stage))


def run_replay_check(emit):
    with TemporaryDirectory(prefix="da301-web-check-") as temporary, source_directory(archive=PACKAGED_SOURCE) as source:
        parent = Path(temporary)
        output = parent / "outputs"
        emit({"kind": "log", "message": "Đang chuẩn bị trạng thái chuẩn từ 48.480 dòng."})
        prepare_check(source, output)
        emit({"kind": "log", "message": "Đang nạp replay_batch.csv hai lần."})
        evidence, _ = replay_state(source, output, parent / "state_copy", expect_standard=True)
        emit({"kind": "check", "check": "replay", "status": "PASS", **evidence})


def data_hashes(output):
    return {path.name: hashlib.sha256(path.read_bytes()).hexdigest()
            for path in sorted((output / "data").iterdir()) if path.is_file()}


def run_missing_check(emit):
    with TemporaryDirectory(prefix="da301-web-check-") as temporary, source_directory(archive=PACKAGED_SOURCE) as source:
        output = Path(temporary) / "outputs"
        emit({"kind": "log", "message": "Đang tạo bộ kết quả hợp lệ để đối chiếu SHA-256."})
        prepare_check(source, output)
        before = data_hashes(output)
        history = source / "source_A.csv"
        rows = csv_rows(history)
        fields = [name for name in rows[0] if name != "unit_price"]
        with history.open("w", encoding="utf-8-sig", newline="") as handle:
            writer = csv.DictWriter(handle, fieldnames=fields, extrasaction="ignore")
            writer.writeheader()
            writer.writerows(rows)
        emit({"kind": "log", "message": "Đang chạy lại với source_A.csv đã bỏ cột unit_price."})
        try:
            prepare_check(source, output)
        except ValueError as error:
            message = str(error)
            require("Gate 1" in message and "unit_price" in message, message)
        else:
            raise ValueError("Gate 1: kiểm thử thiếu cột đã chạy tiếp ngoài dự kiến")
        after = data_hashes(output)
        require(before and before == after, "Gate 2: một hoặc nhiều tệp công bố thay đổi sau lỗi")
        emit({"kind": "check", "check": "missing-column", "status": "PASS", "gate": 1,
              "rejected": True, "unchanged_files": len(before), "same_hashes": before == after, "message": message})
