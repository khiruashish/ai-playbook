"""Run every lab and save its output, which the site displays. Fails if any lab fails."""
import os
import pathlib
import subprocess
import sys
import tempfile

here = pathlib.Path(__file__).parent.resolve()
(here / "output").mkdir(exist_ok=True)
failed = []
for lab in sorted(here.glob("*.py")):
    if lab.name == "run_all.py":
        continue
    with tempfile.TemporaryDirectory() as work:      # charts are written here, then removed
        run = subprocess.run([sys.executable, lab], cwd=work, capture_output=True, text=True,
                             timeout=300, env={**os.environ, "MPLBACKEND": "Agg"})
    if run.returncode:
        failed.append(lab.name)
        print(f"FAIL {lab.name}\n{run.stderr}")
    else:
        (here / "output" / f"{lab.stem}.txt").write_text(run.stdout)
        print(f"ok   {lab.name}")
sys.exit(1 if failed else 0)
