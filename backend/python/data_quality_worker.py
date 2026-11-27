from __future__ import annotations

import argparse
import csv
import json
import math
import re
import sys
import zipfile
from pathlib import Path
from typing import Any

import numpy as np
import pandas as pd
from pandas.api import types as pandas_types

MAX_ROWS = 1_000_000
MAX_COLUMNS = 250
MAX_WORKBOOK_CONTENT_BYTES = 1_000_000_000
MAX_DISPLAYED_ISSUES = 3_000
MISSING_MARKERS = {"", "na", "n/a", "null", "none", "nan"}
EMAIL_PATTERN = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
URL_PATTERN = re.compile(r"^https?://\S+\.\S+$", re.IGNORECASE)
PHONE_PATTERN = re.compile(r"^\+?[0-9][0-9 ().-]{5,}[0-9]$")
POSTAL_PATTERN = re.compile(r"^[A-Za-z0-9][A-Za-z0-9 -]{1,11}$")
NUMERIC_NAME_PATTERN = re.compile(
    r"(amount|price|sales|quantity|qty|count|stock|cost|revenue|total|number|units?)",
    re.IGNORECASE,
)


def json_value(value: Any) -> Any:
    if value is None or value is pd.NA:
        return None
    if isinstance(value, (pd.Timestamp,)):
        return value.isoformat()
    if isinstance(value, (np.integer,)):
        return int(value)
    if isinstance(value, (np.floating, float)):
        return float(value) if math.isfinite(float(value)) else None
    if isinstance(value, (np.bool_, bool)):
        return bool(value)
    if pd.isna(value):
        return None
    if isinstance(value, str):
        return value if len(value) <= 500 else f"{value[:497]}..."
    if isinstance(value, int):
        return value
    return str(value)


def read_dataframe(file_path: Path) -> tuple[pd.DataFrame, str | None]:
    extension = file_path.suffix.lower()
    if extension == ".csv":
        with file_path.open("r", encoding="utf-8-sig", errors="replace", newline="") as stream:
            sample = stream.read(64 * 1024)
        if not sample.strip():
            raise ValueError("Le fichier CSV est vide.")
        try:
            delimiter = csv.Sniffer().sniff(sample, delimiters=",;\t|").delimiter
        except csv.Error:
            delimiter = ","
        frame = pd.read_csv(
            file_path,
            sep=delimiter,
            encoding="utf-8-sig",
            encoding_errors="replace",
            low_memory=False,
            nrows=MAX_ROWS + 1,
        )
        sheet_name = None
    elif extension in {".xlsx", ".xls"}:
        if extension == ".xlsx":
            try:
                with zipfile.ZipFile(file_path) as archive:
                    expanded_size = sum(entry.file_size for entry in archive.infolist())
            except zipfile.BadZipFile as error:
                raise ValueError("Le classeur XLSX est endommagé.") from error
            if expanded_size > MAX_WORKBOOK_CONTENT_BYTES:
                raise ValueError("Le classeur XLSX dépasse la limite de contenu décompressé.")
        with pd.ExcelFile(file_path) as workbook:
            if not workbook.sheet_names:
                raise ValueError("Le classeur ne contient aucune feuille.")
            sheet_name = workbook.sheet_names[0]
            frame = pd.read_excel(
                workbook,
                sheet_name=sheet_name,
                nrows=MAX_ROWS + 1,
            )
    else:
        raise ValueError("Format non pris en charge. Utilisez CSV, XLSX ou XLS.")

    if frame.empty and len(frame.columns) == 0:
        raise ValueError("Aucune colonne n’a été détectée dans le fichier.")
    if len(frame) > MAX_ROWS:
        raise ValueError(f"Le fichier dépasse la limite de {MAX_ROWS:,} lignes.")
    if len(frame.columns) > MAX_COLUMNS:
        raise ValueError(f"Le fichier dépasse la limite de {MAX_COLUMNS} colonnes.")
    if any(not isinstance(column, str) or not column.strip() for column in frame.columns):
        frame.columns = [
            str(column).strip() if str(column).strip() else f"Colonne {index + 1}"
            for index, column in enumerate(frame.columns)
        ]
    return frame, sheet_name


def infer_data_type(series: pd.Series, column_name: str) -> str:
    if pandas_types.is_bool_dtype(series.dtype):
        return "Booléen"
    if pandas_types.is_numeric_dtype(series.dtype):
        return "Numérique"
    if pandas_types.is_datetime64_any_dtype(series.dtype):
        return "Date / heure"
    non_null = series.dropna()
    if non_null.empty:
        return "Vide"
    if re.search(r"(date|time|timestamp)", column_name, re.IGNORECASE):
        parsed = pd.to_datetime(non_null, errors="coerce", format="mixed")
        if parsed.notna().mean() >= 0.8:
            return "Date / heure"
    numeric = pd.to_numeric(non_null, errors="coerce")
    if numeric.notna().mean() >= 0.8:
        return "Numérique (texte)"
    return "Texte"


def analyze_file(
    file_path: Path,
    key_columns: list[str] | None = None,
    outlier_method: str = "both",
) -> dict[str, Any]:
    frame, sheet_name = read_dataframe(file_path)
    keys = list(dict.fromkeys(key_columns or []))
    missing_keys = [column for column in keys if column not in frame.columns]
    if missing_keys:
        raise ValueError("Une ou plusieurs colonnes clés sont absentes du fichier.")
    if outlier_method not in {"iqr", "z_score", "both"}:
        raise ValueError("Méthode de détection des valeurs atypiques invalide.")

    issues: list[dict[str, Any]] = []
    issue_counts: dict[str, int] = {}

    def add_issue_group(
        issue_type: str,
        severity: str,
        column: str,
        row_indices: np.ndarray,
        values: pd.Series,
    ) -> None:
        if len(row_indices) == 0:
            return
        issue_counts[issue_type] = issue_counts.get(issue_type, 0) + len(row_indices)
        remaining = MAX_DISPLAYED_ISSUES - len(issues)
        for row_index in row_indices[: max(remaining, 0)]:
            issues.append(
                {
                    "column": column,
                    "rowNumber": int(row_index) + 2,
                    "value": json_value(values.iloc[int(row_index)]),
                    "type": issue_type,
                    "severity": severity,
                }
            )

    row_duplicates = frame.duplicated(keep="first").to_numpy()
    duplicate_indices = np.flatnonzero(row_duplicates)
    if len(duplicate_indices):
        issue_counts["Ligne dupliquée"] = len(duplicate_indices)
        remaining = MAX_DISPLAYED_ISSUES - len(issues)
        for row_index in duplicate_indices[: max(remaining, 0)]:
            row = frame.iloc[int(row_index)]
            value = {
                str(column): json_value(row[column])
                for column in frame.columns[:5]
            }
            issues.append(
                {
                    "column": "Toutes les colonnes",
                    "rowNumber": int(row_index) + 2,
                    "value": value,
                    "type": "Ligne dupliquée",
                    "severity": "Moyenne",
                }
            )

    duplicate_key_count = 0
    if keys:
        complete_keys = frame[keys].notna().all(axis=1)
        duplicate_key_mask = complete_keys & frame.duplicated(subset=keys, keep="first")
        duplicate_key_indices = np.flatnonzero(duplicate_key_mask.to_numpy())
        duplicate_key_count = len(duplicate_key_indices)
        key_value = frame[keys].astype("string").fillna("").agg(" | ".join, axis=1)
        add_issue_group(
            "Clé non unique",
            "Élevée",
            ", ".join(keys),
            duplicate_key_indices,
            key_value,
        )

    profiles: list[dict[str, Any]] = []
    missing_by_column: list[dict[str, Any]] = []
    numeric_columns: list[str] = []
    total_missing = 0
    for column in frame.columns:
        series = frame[column]
        null_indices = np.flatnonzero(series.isna().to_numpy())
        total_missing += len(null_indices)
        add_issue_group("Valeur manquante", "Moyenne", str(column), null_indices, series)

        data_type = infer_data_type(series, str(column))
        if pandas_types.is_numeric_dtype(series.dtype) and not pandas_types.is_bool_dtype(series.dtype):
            numeric_columns.append(str(column))
        non_null = series.dropna()
        samples = [json_value(value) for value in non_null.drop_duplicates().head(3).tolist()]
        profile = {
            "name": str(column),
            "dataType": data_type,
            "nonNullCount": int(series.notna().sum()),
            "nullCount": int(len(null_indices)),
            "missingPercent": round((len(null_indices) / max(len(frame), 1)) * 100, 2),
            "uniqueCount": int(series.nunique(dropna=True)),
            "samples": samples,
        }
        profiles.append(profile)
        missing_by_column.append({"column": str(column), "missing": int(len(null_indices))})

        string_values = series.astype("string")
        non_null_strings = string_values.dropna()
        if len(non_null_strings):
            formula_mask = non_null_strings.str.match(r"^\s*[=+\-@]", na=False)
            formula_indices = non_null_strings.index[formula_mask].to_numpy(dtype=int)
            add_issue_group(
                "Formule potentielle",
                "Élevée",
                str(column),
                formula_indices,
                series,
            )

            whitespace_mask = non_null_strings.ne(non_null_strings.str.strip())
            whitespace_indices = non_null_strings.index[whitespace_mask].to_numpy(dtype=int)
            add_issue_group(
                "Espaces incohérents",
                "Faible",
                str(column),
                whitespace_indices,
                series,
            )

            casefold = non_null_strings.str.casefold()
            variant_counts = non_null_strings.groupby(casefold).transform("nunique")
            casing_indices = non_null_strings.index[variant_counts.gt(1)].to_numpy(dtype=int)
            add_issue_group(
                "Casse incohérente",
                "Faible",
                str(column),
                casing_indices,
                series,
            )

        lower_name = str(column).lower()
        format_pattern: re.Pattern[str] | None = None
        if "email" in lower_name or "e-mail" in lower_name:
            format_pattern = EMAIL_PATTERN
        elif "url" in lower_name or "website" in lower_name or "site_web" in lower_name:
            format_pattern = URL_PATTERN
        elif "phone" in lower_name or "telephone" in lower_name or "téléphone" in lower_name:
            format_pattern = PHONE_PATTERN
        elif "postal" in lower_name or "zip" in lower_name or "postcode" in lower_name:
            format_pattern = POSTAL_PATTERN
        if format_pattern:
            invalid_mask = series.notna() & ~string_values.str.fullmatch(format_pattern, na=False)
            add_issue_group(
                "Format invalide",
                "Élevée",
                str(column),
                np.flatnonzero(invalid_mask.to_numpy()),
                series,
            )

        if re.search(r"(date|time|timestamp)", str(column), re.IGNORECASE) and len(non_null_strings):
            parsed_dates = pd.to_datetime(non_null_strings, errors="coerce", format="mixed")
            invalid_date_indices = parsed_dates.index[parsed_dates.isna()].to_numpy(dtype=int)
            add_issue_group(
                "Date invalide",
                "Élevée",
                str(column),
                invalid_date_indices,
                series,
            )

        if len(non_null) and (
            NUMERIC_NAME_PATTERN.search(str(column))
            or 0.5 <= pd.to_numeric(non_null, errors="coerce").notna().mean() < 1
        ):
            numeric_values = pd.to_numeric(non_null, errors="coerce")
            invalid_numeric_indices = numeric_values.index[numeric_values.isna()].to_numpy(dtype=int)
            add_issue_group(
                "Valeur numérique invalide",
                "Élevée",
                str(column),
                invalid_numeric_indices,
                series,
            )

    iqr_outlier_count = 0
    for column in numeric_columns:
        series = frame[column]
        values = series.dropna().astype(float)
        if len(values) < 4:
            continue
        outlier_mask = pd.Series(False, index=values.index)
        if outlier_method in {"iqr", "both"}:
            q1 = values.quantile(0.25)
            q3 = values.quantile(0.75)
            spread = q3 - q1
            iqr_mask = (values < q1 - 1.5 * spread) | (values > q3 + 1.5 * spread)
            iqr_outlier_count += int(iqr_mask.sum())
            outlier_mask |= iqr_mask
        if outlier_method in {"z_score", "both"}:
            standard_deviation = values.std(ddof=0)
            if standard_deviation > 0:
                outlier_mask |= ((values - values.mean()).abs() / standard_deviation) > 3
        outlier_indices = outlier_mask.index.to_numpy(dtype=int)
        add_issue_group("Valeur atypique", "Moyenne", column, outlier_indices, series)

    total_issues = sum(issue_counts.values())
    cell_count = max(len(frame) * len(frame.columns), 1)
    quality_score = max(0, min(100, round(100 - (total_issues / cell_count) * 100)))
    duplicate_rows = int(len(duplicate_indices))
    suggestions: list[dict[str, Any]] = []

    def suggest(action: str, label: str, count: int) -> None:
        if count:
            suggestions.append({"action": action, "label": label, "affectedCount": int(count)})

    suggest("trim_whitespace", "Supprimer les espaces au début et à la fin", issue_counts.get("Espaces incohérents", 0))
    suggest("normalize_missing", "Normaliser les marqueurs de valeurs manquantes", total_missing)
    suggest("drop_duplicate_rows", "Supprimer les lignes entièrement dupliquées", duplicate_rows)
    suggest("deduplicate_keys", "Conserver la première ligne pour chaque clé", duplicate_key_count)
    numeric_missing = sum(int(frame[column].isna().sum()) for column in numeric_columns)
    categorical_missing = sum(
        int(frame[column].isna().sum())
        for column in frame.columns
        if not pandas_types.is_numeric_dtype(frame[column].dtype)
        and not pandas_types.is_bool_dtype(frame[column].dtype)
    )
    suggest("fill_numeric_missing", "Compléter les nombres manquants par la médiane", numeric_missing)
    suggest("fill_categorical_missing", "Compléter les valeurs manquantes par la valeur la plus fréquente", categorical_missing)
    if outlier_method in {"iqr", "both"}:
        suggest("cap_iqr_outliers", "Limiter les valeurs numériques atypiques aux bornes IQR", iqr_outlier_count)
    suggest("neutralize_formulas", "Neutraliser les valeurs interprétées comme formules dans un tableur", issue_counts.get("Formule potentielle", 0))
    if not suggestions:
        suggestions.append(
            {
                "action": "export_unchanged",
                "label": "Exporter une copie validée sans modification",
                "affectedCount": 0,
            }
        )

    type_distribution: dict[str, int] = {}
    for profile in profiles:
        kind = str(profile["dataType"])
        type_distribution[kind] = type_distribution.get(kind, 0) + 1

    return {
        "fileName": file_path.name,
        "sheetName": sheet_name,
        "profile": {
            "rows": int(len(frame)),
            "columns": int(len(frame.columns)),
            "totalCells": int(len(frame) * len(frame.columns)),
            "duplicateRows": duplicate_rows,
            "duplicateKeys": int(duplicate_key_count),
            "nullValues": int(total_missing),
            "qualityScore": int(quality_score),
        },
        "columns": profiles,
        "missingByColumn": missing_by_column,
        "typeDistribution": type_distribution,
        "issueCounts": issue_counts,
        "totalIssues": int(total_issues),
        "displayedIssueCount": len(issues),
        "issuesTruncated": total_issues > len(issues),
        "issues": issues,
        "suggestions": suggestions,
    }


def clean_file(
    source_path: Path,
    output_path: Path,
    actions: list[str],
    key_columns: list[str] | None = None,
) -> dict[str, int]:
    allowed_actions = {
        "trim_whitespace",
        "normalize_missing",
        "drop_duplicate_rows",
        "deduplicate_keys",
        "fill_numeric_missing",
        "fill_categorical_missing",
        "cap_iqr_outliers",
        "neutralize_formulas",
        "export_unchanged",
    }
    if not actions or any(action not in allowed_actions for action in actions):
        raise ValueError("Sélectionnez au moins une action de nettoyage proposée.")
    frame, _ = read_dataframe(source_path)
    keys = list(dict.fromkeys(key_columns or []))
    if any(column not in frame.columns for column in keys):
        raise ValueError("Une ou plusieurs colonnes clés sont absentes du fichier.")
    rows_before = len(frame)
    cleaned = frame.copy()
    formula_count = sum(
        int(series.astype("string").str.match(r"^\s*[=+\-@]", na=False).sum())
        for _, series in cleaned.select_dtypes(include=["object", "string"]).items()
    )
    if formula_count and "neutralize_formulas" not in actions:
        raise ValueError("Confirmez la neutralisation des valeurs pouvant être interprétées comme formules.")

    if "trim_whitespace" in actions:
        for column in cleaned.select_dtypes(include=["object", "string"]).columns:
            cleaned[column] = cleaned[column].map(
                lambda value: value.strip() if isinstance(value, str) else value
            )
    if "normalize_missing" in actions:
        markers = {marker.casefold() for marker in MISSING_MARKERS}
        for column in cleaned.select_dtypes(include=["object", "string"]).columns:
            cleaned[column] = cleaned[column].map(
                lambda value: pd.NA
                if isinstance(value, str) and value.strip().casefold() in markers
                else value
            )
    if "drop_duplicate_rows" in actions:
        cleaned = cleaned.drop_duplicates(keep="first")
    if "deduplicate_keys" in actions:
        if not keys:
            raise ValueError("Choisissez au moins une colonne clé avant de supprimer ses doublons.")
        complete_keys = cleaned[keys].notna().all(axis=1)
        duplicate_keys = complete_keys & cleaned.duplicated(subset=keys, keep="first")
        cleaned = cleaned.loc[~duplicate_keys]
    if "fill_numeric_missing" in actions:
        for column in cleaned.select_dtypes(include=["number"]).columns:
            median = cleaned[column].median()
            if pd.notna(median):
                cleaned[column] = cleaned[column].fillna(median)
    if "fill_categorical_missing" in actions:
        for column in cleaned.select_dtypes(include=["object", "string", "category"]).columns:
            modes = cleaned[column].mode(dropna=True)
            if not modes.empty:
                cleaned[column] = cleaned[column].fillna(modes.iloc[0])
    if "cap_iqr_outliers" in actions:
        for column in cleaned.select_dtypes(include=["number"]).columns:
            values = cleaned[column].dropna()
            if len(values) < 4:
                continue
            q1 = values.quantile(0.25)
            q3 = values.quantile(0.75)
            spread = q3 - q1
            cleaned[column] = cleaned[column].clip(q1 - 1.5 * spread, q3 + 1.5 * spread)
    if "neutralize_formulas" in actions:
        for column in cleaned.select_dtypes(include=["object", "string"]).columns:
            cleaned[column] = cleaned[column].map(
                lambda value: f"'{value}"
                if isinstance(value, str) and re.match(r"^\s*[=+\-@]", value)
                else value
            )

    output_path.parent.mkdir(parents=True, exist_ok=True)
    if output_path.suffix.lower() == ".csv":
        cleaned.to_csv(output_path, index=False, encoding="utf-8-sig")
    elif output_path.suffix.lower() == ".xlsx":
        cleaned.to_excel(output_path, index=False, engine="openpyxl")
    else:
        raise ValueError("Format d’export non pris en charge.")
    return {"rowsBefore": rows_before, "rowsAfter": len(cleaned)}


def main() -> int:
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    if hasattr(sys.stderr, "reconfigure"):
        sys.stderr.reconfigure(encoding="utf-8")
    parser = argparse.ArgumentParser()
    parser.add_argument("action", choices=["analyze", "clean"])
    parser.add_argument("--file", required=True, type=Path)
    parser.add_argument("--keys", default="[]")
    parser.add_argument("--method", default="both")
    parser.add_argument("--actions", default="[]")
    parser.add_argument("--output", type=Path)
    arguments = parser.parse_args()

    try:
        keys = json.loads(arguments.keys)
        if not isinstance(keys, list) or not all(isinstance(item, str) for item in keys):
            raise ValueError("Liste de colonnes clés invalide.")
        if arguments.action == "analyze":
            result = analyze_file(arguments.file, keys, arguments.method)
        else:
            actions = json.loads(arguments.actions)
            if not isinstance(actions, list) or not all(isinstance(item, str) for item in actions):
                raise ValueError("Liste d’actions de nettoyage invalide.")
            if arguments.output is None:
                raise ValueError("Chemin d’export manquant.")
            result = clean_file(arguments.file, arguments.output, actions, keys)
        print(json.dumps(result, ensure_ascii=False, allow_nan=False))
        return 0
    except (OSError, ValueError, pd.errors.ParserError, ImportError) as error:
        print(json.dumps({"error": str(error)}, ensure_ascii=False))
        return 2
    except Exception as error:
        print(json.dumps({"error": f"Analyse impossible ({type(error).__name__})."}, ensure_ascii=False))
        return 3


if __name__ == "__main__":
    sys.exit(main())
