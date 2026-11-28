"""Run a generated pandas snippet against sample DataFrames."""
import sys
import pandas as pd
namespace = {"pd": pd, "students": pd.DataFrame({"id":[1,2,3],"name":["A","A","B"],"marks":[80,90,70]}), "courses": pd.DataFrame({"student_id":[1,2],"course":["Math","CS"]})}
code = sys.stdin.read() or (open(sys.argv[1], encoding="utf-8").read() if len(sys.argv)>1 else "")
exec(code, namespace)
print("verified", sorted(k for k in namespace if not k.startswith("__")))
