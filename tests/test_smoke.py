"""Dependency-free regression smoke tests for the static Senzogram app."""
from pathlib import Path
import re
import shutil
import subprocess
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[1]
HTML_PATH = ROOT / "index.html"


class AppSmokeTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.html = HTML_PATH.read_text(encoding="utf-8")
        script_paths = [ROOT / src for src in re.findall(r'<script src="([^"]+)"', cls.html)]
        cls.app = cls.html + "\n".join(path.read_text(encoding="utf-8") for path in script_paths if path.is_file())

    def test_manifest_link_resolves(self):
        match = re.search(r'<link\s+rel="manifest"\s+href="([^"]+)"', self.html)
        self.assertIsNotNone(match)
        self.assertTrue((ROOT / match.group(1)).is_file())

    def test_core_mount_and_navigation_are_present(self):
        for selector in ('id="phone"', 'id="view"', 'id="nav"', 'id="ov"', 'id="sh"'):
            with self.subTest(selector=selector):
                self.assertIn(selector, self.html)

    def test_responsive_layout_keeps_phone_and_wide_breakpoints(self):
        self.assertIn("width:min(100vw,390px)", self.html)
        self.assertRegex(self.html, r"@media\(min-width:760px\)")
        self.assertIn('#view>.scr[data-n="feed"]>.post', self.html)

    def test_theme_text_tokens_meet_wcag_aa_for_large_surfaces(self):
        def luminance(color):
            channels = [int(color[index:index + 2], 16) / 255 for index in (1, 3, 5)]
            channels = [value / 12.92 if value <= .04045 else ((value + .055) / 1.055) ** 2.4 for value in channels]
            return .2126 * channels[0] + .7152 * channels[1] + .0722 * channels[2]

        def contrast(first, second):
            lighter, darker = sorted((luminance(first), luminance(second)), reverse=True)
            return (lighter + .05) / (darker + .05)

        theme_tokens = {
            "dark": ("#F5F3EE", "#A8A39B", "#0E0E10", "#17171A"),
            "light": ("#18181B", "#68645E", "#EEEBE4", "#FFFFFF"),
        }
        for name, (text, muted, background, card) in theme_tokens.items():
            with self.subTest(theme=name):
                self.assertGreaterEqual(contrast(text, background), 7)
                self.assertGreaterEqual(contrast(muted, background), 4.5)
                self.assertGreaterEqual(contrast(muted, card), 4.5)

    def test_interaction_regressions_are_guarded(self):
        for marker in ("viewScrollPositions", "decorateChatMessages", "is-typing", "prefers-reduced-motion"):
            with self.subTest(marker=marker):
                self.assertIn(marker, self.app)
        self.assertIn('role="log" aria-live="polite"', self.app)

    @unittest.skipUnless(shutil.which("node"), "Node.js is required for JavaScript syntax checks")
    def test_all_application_scripts_parse(self):
        scripts = re.findall(r'<script\b([^>]*)>(.*?)</script>', self.html, re.S)
        self.assertGreaterEqual(len(scripts), 1)
        self.assertGreaterEqual(sum('src=' in attrs for attrs, _ in scripts), 9)
        with tempfile.TemporaryDirectory() as temp_dir:
            temp_path = Path(temp_dir) / "check.js"
            for index, (attrs, inline) in enumerate(scripts):
                source = re.search(r'src="([^"]+)"', attrs)
                if source:
                    script_path = ROOT / source.group(1)
                    self.assertTrue(script_path.is_file(), f"missing script {script_path}")
                    script_text = script_path.read_text(encoding="utf-8")
                else:
                    script_text = inline
                temp_path.write_text(script_text, encoding="utf-8")
                result = subprocess.run(["node", "--check", str(temp_path)], text=True, capture_output=True)
                self.assertEqual(result.returncode, 0, f"script {index}: {result.stderr}")


if __name__ == "__main__":
    unittest.main()
