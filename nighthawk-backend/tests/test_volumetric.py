import unittest

from volumetric import MAX_CSV_BYTES, parse_volumetric_csv, safe_source_name, sanitize_csv_cell


class VolumetricCSVTests(unittest.TestCase):
    def test_parses_required_columns(self):
        points = parse_volumetric_csv("x,y,z,rssi_dbm\n0,0,1,-45\n1,2,3,-82\n")
        self.assertEqual(len(points), 2)
        self.assertEqual(points[1]["rssi_dbm"], -82.0)

    def test_accepts_rssi_alias(self):
        points = parse_volumetric_csv("x,y,z,rssi\n1,2,3,-60\n")
        self.assertEqual(points[0]["rssi_dbm"], -60.0)

    def test_rejects_missing_columns(self):
        with self.assertRaises(ValueError):
            parse_volumetric_csv("x,y,rssi_dbm\n1,2,-60\n")

    def test_rejects_bad_numeric_rows(self):
        with self.assertRaisesRegex(ValueError, "line 2"):
            parse_volumetric_csv("x,y,z,rssi_dbm\na,2,3,-60\n")

    def test_rejects_non_finite_or_out_of_range(self):
        with self.assertRaises(ValueError):
            parse_volumetric_csv("x,y,z,rssi_dbm\nNaN,0,0,-60\n")

    def test_sanitizes_filename(self):
        self.assertEqual(safe_source_name("../../capture.csv"), "capture.csv")

    def test_rejects_oversized_csv_payload(self):
        oversized = "x,y,z,rssi_dbm\n" + ("0,0,0,-50\n" * ((MAX_CSV_BYTES // 10) + 10))
        with self.assertRaisesRegex(ValueError, "10 MB"):
            parse_volumetric_csv(oversized)

    def test_escapes_spreadsheet_formula_prefixes(self):
        self.assertEqual(sanitize_csv_cell("=SUM(A1:A2)"), "'=SUM(A1:A2)")
        self.assertEqual(sanitize_csv_cell("+1234"), "'+1234")
        self.assertEqual(sanitize_csv_cell("-50"), "'-50")
        self.assertEqual(sanitize_csv_cell("@office"), "'@office")

    def test_preserves_safe_csv_cells(self):
        self.assertEqual(sanitize_csv_cell("Office_WiFi_5G"), "Office_WiFi_5G")
        self.assertEqual(sanitize_csv_cell(""), "")
        self.assertEqual(sanitize_csv_cell(-62.5), -62.5)


if __name__ == "__main__":
    unittest.main()
