"""Kiểm tra trong Git tạm, không ghi vào repository làm việc hoặc gọi mạng."""
import json
import shutil
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]


class WorkflowTest(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.repo = Path(tmp.name)
        for name in ["docs/tools/workflow.py", "docs/reviews/initial.md", "docs/APPROVALS.md"]:
            p = self.repo / name
            p.parent.mkdir(parents=True, exist_ok=True)
            p.write_text("demo")
        shutil.copy(ROOT / "docs/tools/workflow.py", self.repo / "docs/tools")
        self.git("init", "-q", "-b", "main")
        self.git("config", "user.name", "Test")
        self.git("config", "user.email", "test@example.invalid")
        self.commit()
        state = dict(gate="G4", version="v1.2", round=1, status="CHANGES_REQUESTED",
                     target_commit=self.git("rev-parse", "HEAD"), report="docs/reviews/initial.md")
        (self.repo / "docs/WORKFLOW.json").write_text(json.dumps(state))
        self.commit()

    def git(self, *args):
        return subprocess.check_output(["git", *args], cwd=self.repo, text=True).strip()

    def commit(self):
        self.git("add", ".")
        self.git("commit", "-qm", "test")

    def tool(self, *args, ok=True):
        run = subprocess.run([sys.executable, "docs/tools/workflow.py", *args],
                             cwd=self.repo, capture_output=True, text=True)
        self.assertEqual(run.returncode == 0, ok, run.stderr)
        return run.stdout

    def status(self):
        return json.loads(self.tool("status"))

    def submit(self, gate="G4", version="v1.3"):
        (self.repo / "work").write_text(gate + version)
        self.commit()
        sha = self.git("rev-parse", "HEAD")
        self.tool("submit", gate, version)
        self.commit()
        state = self.status()
        self.assertEqual((state["actor"], state["target_commit"]), ("REVIEWER", sha))
        return state

    def decide(self, state, decision):
        path = self.repo / state["new_report"]
        path.write_text(f"# {state['gate']} {state['version']} · {decision}\n{state['target_commit']}")
        self.tool("decide", decision, state["target_commit"])
        self.commit()

    def test_review_rework_approval_and_next_gate(self):
        self.assertEqual(self.status()["actor"], "CLAUDE")
        self.decide(self.submit(), "CHANGES_REQUESTED")
        s = self.submit(version="v1.4")
        self.assertEqual(s["round"], 3)
        self.decide(s, "APPROVED")
        self.assertIn(s["target_commit"], (self.repo / "docs/APPROVALS.md").read_text())
        self.tool("decide", "APPROVED", s["target_commit"], ok=False)
        self.assertEqual(self.status()["next_gate"], "G5")
        self.assertEqual(self.submit("G5", "v1.1")["round"], 1)

    def test_stop_at_limit(self):
        self.decide(self.submit(), "CHANGES_REQUESTED")
        s = self.submit(version="v1.4")
        self.tool("decide", "CHANGES_REQUESTED", s["target_commit"], ok=False)
        self.decide(s, "NEED_OWNER")
        self.assertEqual(self.status()["actor"], "STOP")
        self.tool("submit", "G4", "v1.5", ok=False)

    def test_owner_reopens_after_limit(self):
        self.decide(self.submit(), "CHANGES_REQUESTED")
        self.decide(self.submit(version="v1.4"), "NEED_OWNER")
        path = self.repo / "docs/WORKFLOW.json"
        stopped = json.loads(path.read_text())
        path.write_text(json.dumps(dict(stopped, round=0, status="CHANGES_REQUESTED")))
        self.commit()
        s = self.status()
        self.assertEqual((s["actor"], s["next_gate"], s["report"]),
                         ("CLAUDE", stopped["gate"], stopped["report"]))
        self.tool("submit", "G4", "v1.5", ok=False)
        for n in range(1, 4):
            s = self.submit(version=f"v1.{4+n}")
            self.assertEqual(s["round"], n)
            self.decide(s, "CHANGES_REQUESTED" if n < 3 else "NEED_OWNER")
        self.assertEqual(self.status()["actor"], "STOP")

    def test_zero_is_not_a_review_round(self):
        path = self.repo / "docs/WORKFLOW.json"
        state = json.loads(path.read_text())
        for status in ["CHANGES_REQUESTED", "READY_FOR_REVIEW", "APPROVED", "NEED_OWNER"]:
            report = None if status == "READY_FOR_REVIEW" else state["report"]
            path.write_text(json.dumps(dict(state, round=0, status=status, report=report)))
            self.commit()
            self.tool("status", ok=False)

    def test_invalid_handover(self):
        self.tool("submit", "G4", "v1.3", ok=False)
        (self.repo / "work").write_text("change")
        self.commit()
        self.tool("submit", "G5", "v1.1", ok=False)
        self.tool("submit", "G4", "v1.3")
        (self.repo / "work").write_text("extra")
        self.commit()
        s = self.status()
        (self.repo / s["new_report"]).write_text("# G4 v1.3 · APPROVED\n" + s["target_commit"])
        self.tool("decide", "APPROVED", s["target_commit"], ok=False)

    def test_stale_and_missing_evidence(self):
        s = self.submit()
        self.tool("decide", "APPROVED", s["target_commit"], ok=False)
        (self.repo / s["new_report"]).write_text("# G4 v1.3 · APPROVED\n" + s["target_commit"])
        self.tool("decide", "APPROVED", "0"*40, ok=False)
        self.git("commit", "--allow-empty", "-qm", "concurrent update")
        self.tool("decide", "APPROVED", s["target_commit"], ok=False)
        self.assertEqual((self.repo / "docs/APPROVALS.md").read_text(), "demo")

    def test_trial_cutoff(self):
        from datetime import datetime
        from runpy import run_path
        check_trial = run_path(str(ROOT / "docs/tools/workflow.py"))["check_trial"]
        check_trial(datetime.fromisoformat("2026-12-29T09:59:59+00:00"))
        for timestamp in ["2026-12-29T10:00:00+00:00", "2026-12-29T17:00:01+07:00"]:
            with self.assertRaises(SystemExit):
                check_trial(datetime.fromisoformat(timestamp))

    def test_stop_after_g8(self):
        for gate in ["G4", "G5", "G6", "G7-1", "G8"]:
            self.decide(self.submit(gate), "APPROVED")
        self.assertEqual(self.status()["actor"], "STOP")

    def put(self, **change):
        path = self.repo / "docs/WORKFLOW.json"
        path.write_text(json.dumps(dict(json.loads(path.read_text()), **change)))
        self.commit()

    def test_parts_go_to_the_final_review(self):
        """CR-06: các phần của G7 không còn vòng review riêng, chỉ còn review tổng ở G8."""
        for status in ["CHANGES_REQUESTED", "APPROVED"]:
            self.put(gate="G7-5", version="v1.1", round=2, status=status)
            s = self.status()
            self.assertEqual((s["actor"], s["next_gate"]), ("CLAUDE", "G8"))
        (self.repo / "work").write_text("fixed")
        self.commit()
        for gate in ["G7-5", "G7-6", "G7-7"]:
            self.tool("submit", gate, "v1.2", ok=False)
        s = self.submit("G8", "v1.0")
        self.assertEqual(s["round"], 1)
        self.decide(s, "CHANGES_REQUESTED")
        self.assertEqual(self.submit("G8", "v1.1")["round"], 2)

    def test_part_that_waits_for_the_owner_stays_stopped(self):
        self.put(gate="G7-5", version="v1.1", round=2, status="NEED_OWNER")
        self.assertEqual(self.status()["actor"], "STOP")
        self.tool("submit", "G8", "v1.0", ok=False)


if __name__ == "__main__":
    unittest.main()
