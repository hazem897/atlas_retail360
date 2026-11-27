import csv
import json
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

import pandas as pd

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from data_quality_worker import analyze_file, clean_file


class DataQualityWorkerTests(unittest.TestCase):
    def create_csv(self, directory: str) -> Path:
        path = Path(directory) / "uploaded-retail-data.csv"
        rows = [
            ["sku", "email", "quantity"],
            ["A", "shop@example.com", "10"],
            ["B", "invalid-email", "11"],
            ["B", "other@example.com", "12"],
            ["D", "fourth@example.com", "1000"],
            ["", "", "13"],
            ["A", "shop@example.com", "10"],
        ]
        with path.open("w", encoding="utf-8", newline="") as stream:
            csv.writer(stream).writerows(rows)
        return path

    def test_analysis_uses_uploaded_csv_and_finds_actual_issues(self) -> None:
        with tempfile.TemporaryDirectory() as directory:
            uploaded_file = self.create_csv(directory)
            result = analyze_file(uploaded_file, ["sku"], "both")

            self.assertEqual(result["profile"]["rows"], 6)
            self.assertEqual(result["profile"]["columns"], 3)
            self.assertEqual(result["profile"]["duplicateRows"], 1)
            self.assertEqual(result["profile"]["duplicateKeys"], 2)
            self.assertGreater(result["profile"]["nullValues"], 0)
            self.assertIn("Format invalide", result["issueCounts"])
            self.assertIn("Valeur atypique", result["issueCounts"])
            self.assertTrue(result["suggestions"])
            self.assertEqual(len(uploaded_file.read_text(encoding="utf-8").splitlines()), 7)

    def test_cleaning_writes_a_separate_output_and_keeps_source_unchanged(self) -> None:
        with tempfile.TemporaryDirectory() as directory:
            source = self.create_csv(directory)
            original = source.read_bytes()
            output = Path(directory) / "cleaned.csv"

            result = clean_file(source, output, ["drop_duplicate_rows"], ["sku"])

            self.assertEqual(result, {"rowsBefore": 6, "rowsAfter": 5})
            self.assertEqual(source.read_bytes(), original)
            self.assertTrue(output.exists())

    def test_analysis_reads_the_first_worksheet_of_an_uploaded_xlsx(self) -> None:
        with tempfile.TemporaryDirectory() as directory:
            uploaded_file = Path(directory) / "uploaded-retail-data.xlsx"
            with pd.ExcelWriter(uploaded_file, engine="openpyxl") as writer:
                pd.DataFrame({"store_id": [101, 102], "sales": [250.0, 315.5]}).to_excel(
                    writer, sheet_name="Retail data", index=False
                )
                pd.DataFrame({"ignored": [True]}).to_excel(writer, sheet_name="Other", index=False)

            result = analyze_file(uploaded_file, ["store_id"])

            self.assertEqual(result["sheetName"], "Retail data")
            self.assertEqual(result["profile"]["rows"], 2)
            self.assertEqual(result["profile"]["columns"], 2)
            self.assertEqual(result["columns"][0]["dataType"], "Numérique")
            output = Path(directory) / "cleaned.xlsx"
            original = uploaded_file.read_bytes()

            clean_file(uploaded_file, output, ["export_unchanged"], ["store_id"])

            self.assertEqual(pd.read_excel(output).shape, (2, 2))
            self.assertEqual(uploaded_file.read_bytes(), original)

    def test_worker_cli_returns_json_for_a_real_upload(self) -> None:
        worker_path = Path(__file__).resolve().parents[1] / "data_quality_worker.py"
        with tempfile.TemporaryDirectory() as directory:
            uploaded_file = self.create_csv(directory)
            completed = subprocess.run(
                [
                    sys.executable,
                    str(worker_path),
                    "analyze",
                    "--file",
                    str(uploaded_file),
                    "--keys",
                    '["sku"]',
                    "--method",
                    "both",
                ],
                check=False,
                capture_output=True,
                text=True,
                encoding="utf-8",
                timeout=30,
            )

            self.assertEqual(completed.returncode, 0, completed.stderr)
            self.assertEqual(json.loads(completed.stdout)["profile"]["rows"], 6)

    def test_formula_export_requires_explicit_approval(self) -> None:
        with tempfile.TemporaryDirectory() as directory:
            source = Path(directory) / "uploaded.csv"
            source.write_text("comment\n=1+1\n", encoding="utf-8")
            output = Path(directory) / "cleaned.csv"
            original = source.read_bytes()

            with self.assertRaisesRegex(ValueError, "Confirmez la neutralisation"):
                clean_file(source, output, ["trim_whitespace"])

            clean_file(source, output, ["neutralize_formulas"])

            self.assertIn("'=1+1", output.read_text(encoding="utf-8-sig"))
            self.assertEqual(source.read_bytes(), original)

    def test_analysis_flags_mixed_numeric_and_text_values(self) -> None:
        with tempfile.TemporaryDirectory() as directory:
            uploaded_file = Path(directory) / "mixed-values.csv"
            uploaded_file.write_text("field\n100\ninvalid\n300\n", encoding="utf-8")

            result = analyze_file(uploaded_file)

            self.assertEqual(result["issueCounts"]["Valeur numérique invalide"], 1)


if __name__ == "__main__":
    unittest.main()
