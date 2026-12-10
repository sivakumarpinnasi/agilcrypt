import unittest
from pathlib import Path
from agilcrypt import scan_project


class TestAgilcryptPythonSdk(unittest.TestCase):
    def test_scan_sample_app(self) -> None:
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


if __name__ == "__main__":
    unittest.main()
