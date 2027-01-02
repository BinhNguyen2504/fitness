"""Bàn giao một cổng trên main. Chỉ chuẩn bị tệp, không commit hoặc push."""
import argparse
import json
import re
import subprocess
from datetime import datetime, timedelta, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
STATE = "docs/WORKFLOW.json"
LOG = "docs/APPROVALS.md"
GATES = ["G4", "G5", "G6", *(f"G7-{n}" for n in range(1, 8)), "G8"]
DECISIONS = ["APPROVED", "CHANGES_REQUESTED", "NEED_OWNER", "NEED_EXPERT"]
LIMIT = 3
TRIAL_END = datetime.fromisoformat("2026-12-29T17:00:00+07:00")


def check_trial(now):
    require(now < TRIAL_END, "Đã hết thời gian chạy thử. Dừng tác vụ tự động.")


def git(*args):
    return subprocess.check_output(["git", *args], cwd=ROOT, text=True).strip()


def require(condition, message):
    if not condition:
        raise SystemExit(message)


def read_state():
    state = json.loads((ROOT / STATE).read_text(encoding="utf-8"))
    require(state["gate"] in GATES and state["status"] in DECISIONS + ["READY_FOR_REVIEW"],
            "Cổng hoặc trạng thái không hợp lệ")
    require(type(state["round"]) is int and 0 <= state["round"] <= LIMIT
            and re.fullmatch(r"v[0-9]+(?:\.[0-9]+)+", state["version"]),
            "Sai vòng hoặc phiên bản")
    require(re.fullmatch("[0-9a-f]{40}", state["target_commit"]), "Sai SHA")
    require((state["status"] == "READY_FOR_REVIEW") == (state["report"] is None),
            "Trạng thái không khớp báo cáo")
    if state["report"]:
        require(re.fullmatch(r"docs/reviews/[A-Za-z0-9._-]+\.md", state["report"])
                and (ROOT / state["report"]).is_file(), "Thiếu báo cáo")
    # Chỉ dùng 0 trước lần submit đầu của chu kỳ đã được chủ dự án cho mở lại.
    if state["round"] == 0:
        require(state["status"] == "CHANGES_REQUESTED"
                and state["report"] == report_name(dict(state, round=LIMIT)),
                "Vòng 0 chỉ dùng để mở lại sau khi hết số vòng")
        prior = (ROOT / state["report"]).read_text(encoding="utf-8")
        require(prior.startswith(f"# {state['gate']} {state['version']} · NEED_OWNER\n")
                and state["target_commit"] in prior, "Thiếu căn cứ dừng ở vòng cuối")
    return state


def next_gate(s):
    # CR-06: các phần của G7 không có vòng review riêng. Việc còn lại đi thẳng tới review tổng.
    if s["gate"].startswith("G7") and s["status"] in ("CHANGES_REQUESTED", "APPROVED"):
        return "G8"
    if s["status"] == "CHANGES_REQUESTED" and s["round"] < LIMIT:
        return s["gate"]
    if s["status"] == "APPROVED" and s["gate"] != GATES[-1]:
        return GATES[GATES.index(s["gate"]) + 1]
    return None


def report_name(s):
    return f"docs/reviews/{s['gate']}-{s['version']}-r{s['round']}-{s['target_commit'][:12]}.md"


def save(state):
    (ROOT / STATE).write_text(json.dumps(state, indent=2) + "\n", encoding="utf-8")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    sub = parser.add_subparsers(dest="command", required=True)
    sub.add_parser("status")
    sub.add_parser("check-trial", help="Kiểm tra hạn của phiên chạy theo lịch")
    submit = sub.add_parser("submit")
    submit.add_argument("gate", choices=GATES)
    submit.add_argument("version")
    decide = sub.add_parser("decide")
    decide.add_argument("decision", choices=DECISIONS)
    decide.add_argument("target_commit")
    args = parser.parse_args()
    if args.command == "check-trial":
        check_trial(datetime.now(timezone.utc))
        print("Còn trong thời gian chạy thử tới", TRIAL_END.isoformat())
        return
    s = read_state()
    head = git("rev-parse", "HEAD")
    marker = git("log", "-1", "--format=%H", "--", STATE)
    require(marker and json.loads(git("show", f"HEAD:{STATE}")) == s,
            "Trạng thái đang được sửa, không nhận thêm việc")
    ready = s["status"] == "READY_FOR_REVIEW"
    if args.command == "status":
        role = "REVIEWER" if ready else "CLAUDE" if next_gate(s) else "STOP"
        print(json.dumps(dict(s, actor=role, next_gate=next_gate(s), head=head,
                              state_commit=marker, new_report=report_name(s) if ready else None), indent=2))
        return
    require(not git("diff", "HEAD", "--", LOG), "Nhật ký duyệt phải còn nguyên trước khi chạy")
    if args.command == "submit":
        require(next_gate(s) == args.gate, "Không đến lượt Claude hoặc sai cổng")
        require(re.fullmatch(r"v[0-9]+(?:\.[0-9]+)+", args.version), "Ví dụ phiên bản hợp lệ: v1.3")
        require(head != marker and git("diff", "--name-only", marker, head, "--", ".", ":(exclude)docs/HANDOFF.md"),
                "Commit nội dung hoặc bằng chứng kiểm thử trước khi bàn giao")
        require(not git("diff", "--name-only", "HEAD", "--", ".", ":(exclude)docs/HANDOFF.md"),
                "Còn thay đổi chưa commit ngoài HANDOFF")
        require(not git("diff", "--name-only", marker, head, "--", LOG, "docs/reviews"),
                "Claude không được sửa báo cáo hoặc nhật ký duyệt")
        save(dict(gate=args.gate, version=args.version,
                  round=s["round"] + 1 if args.gate == s["gate"] else 1,
                  status="READY_FOR_REVIEW", target_commit=head, report=None))
        return
    target = s["target_commit"]
    require(ready and target == args.target_commit, "Không có bàn giao khớp SHA")
    require(head == marker and git("rev-parse", "HEAD^") == target,
            "HEAD đã đổi hoặc sai commit bàn giao. Không công bố kết luận cũ")
    require(set(git("diff", "--name-only", target, head).splitlines()) <= {STATE, "docs/HANDOFF.md"},
            "Commit bàn giao chứa thay đổi ngoài WORKFLOW và HANDOFF")
    decision = args.decision
    if decision == "CHANGES_REQUESTED" and s["round"] >= LIMIT:
        decision = "NEED_OWNER"
    name = report_name(s)
    path = ROOT / name
    require(path.is_file() and not git("ls-tree", "HEAD", "--", name), f"Cần báo cáo mới tại {name}")
    report = path.read_text(encoding="utf-8")
    require(report.startswith(f"# {s['gate']} {s['version']} · {decision}\n") and target in report,
            f"Báo cáo phải có SHA đầy đủ và tiêu đề đúng quyết định {decision}")
    allowed = {name, "docs/HANDOFF.md", "docs/README.md"}
    require(set(git("diff", "--name-only", "HEAD").splitlines()) <= allowed,
            "Có thay đổi ngoài phạm vi kết luận của người review")
    if decision == "APPROVED":
        date = datetime.now(timezone(timedelta(hours=7))).date()
        with (ROOT / LOG).open("a", encoding="utf-8") as f:
            f.write(f"\n- {date} · Agent review **DUYỆT THAY** {s['gate']} {s['version']} · "
                    f"[Phạm vi và bằng chứng]({name[5:]}) · "
                    f"[{target[:12]}](https://github.com/BinhNguyen2504/fitness/tree/{target})\n")
    save(dict(s, status=decision, report=name))


if __name__ == "__main__":
    main()
