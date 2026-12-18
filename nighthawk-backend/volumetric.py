"""CSV parsing and safe CSV serialization for NightHawk."""
from __future__ import annotations

import csv
import io
import math
import re
from pathlib import Path

MAX_CSV_BYTES = 10 * 1024 * 1024  # 10 MB upload ceiling
MAX_VOLUMETRIC_POINTS = 100_000
_FORMULA_PREFIXES = ("=", "+", "-", "@", "\t", "\r")


def sanitize_csv_cell(value: object) -> object:
    """Neutralize spreadsheet formula injection for untrusted strings (e.g., Wi-Fi SSIDs)."""
    if not isinstance(value, str):
        return value
    if value.startswith(("\t", "\r", "\n")) or value.lstrip().startswith(_FORMULA_PREFIXES):
        return "'" + value
    return value


def parse_volumetric_csv(content: str) -> list[dict[str, float]]:
    if len(content.encode("utf-8")) > MAX_CSV_BYTES:
        raise ValueError("CSV payload exceeds the 10 MB safety limit.")
    reader = csv.DictReader(io.StringIO(content))
    headers = {str(name).strip().lower(): name for name in (reader.fieldnames or [])}
    if not {"x", "y", "z"}.issubset(headers) or not ({"rssi_dbm", "rssi"} & set(headers)):
        raise ValueError("CSV needs x,y,z and rssi_dbm (or rssi) columns.")
    rssi_column = headers.get("rssi_dbm") or headers["rssi"]
    points: list[dict[str, float]] = []
    for line_no, row in enumerate(reader, start=2):
        if not row or not any((value or "").strip() for value in row.values()):
            continue
        try:
            point = {
                "x": float(row[headers["x"]]),
                "y": float(row[headers["y"]]),
                "z": float(row[headers["z"]]),
                "rssi_dbm": float(row[rssi_column]),
            }
        except (TypeError, ValueError, KeyError) as exc:
            raise ValueError(f"Invalid numeric value on CSV line {line_no}.") from exc
        if not all(math.isfinite(value) for value in point.values()):
            raise ValueError(f"Non-finite value on CSV line {line_no}.")
        if any(abs(point[key]) > 10000 for key in ("x", "y", "z")) or not -120 <= point["rssi_dbm"] <= -10:
            raise ValueError(f"Out-of-range value on CSV line {line_no}.")
        points.append(point)
        if len(points) > MAX_VOLUMETRIC_POINTS:
            raise ValueError("CSV contains more than 100,000 points.")
    if not points:
        raise ValueError("CSV contains no valid data rows.")
    return points


def safe_source_name(filename: str) -> str:
    cleaned = re.sub(r"[\x00-\x1f\x7f]+", "_", Path(filename).name).strip()
    return cleaned[:160] or "uploaded.csv"
