import tempfile
import unittest
from pathlib import Path
from agilcrypt import generate_sarif_report, scan_project


class TestAgilcryptPythonSdk(unittest.TestCase):
    def test_scan_sample_app_and_sarif(self) -> None:
        sample_dir = Path(__file__).resolve().parents[3] / "examples" / "sample-app"
        result = scan_project(str(sample_dir))

        self.assertGreaterEqual(result.scanned_files, 4)
        self.assertGreaterEqual(len(result.findings), 6)
        self.assertEqual(result.cbom["bomFormat"], "CycloneDX")
        self.assertEqual(result.cbom["specVersion"], "1.6")
        self.assertGreater(len(result.cbom["components"]), 0)
        self.assertGreaterEqual(result.agility_report.score, 0)
        self.assertLessEqual(result.agility_report.score, 100)
        self.assertGreater(result.agility_report.quantum_breakdown["quantum-vulnerable"], 0)

        sarif = generate_sarif_report(result.findings)
        self.assertEqual(sarif["version"], "2.1.0")
        self.assertEqual(len(sarif["runs"][0]["results"]), len(result.findings))

    def test_ignores_comment_only_lines(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            py_file = Path(tmp) / "sample.py"
            py_file.write_text(
                "# hashlib.md5(b'ignored')\nimport hashlib\nhashlib.sha256(b'ok')\n",
                encoding="utf-8",
            )
            result = scan_project(tmp)
            self.assertEqual(len(result.findings), 0)


if __name__ == "__main__":
    unittest.main()
