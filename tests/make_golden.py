"""웹 엔진(web/lib/engine.ts) 일치 시험용 정답표를 파이썬 엔진으로 만든다.
실행: python tests/make_golden.py  → web/tests/golden.json"""
import json, os, random, sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))
from pensionplan import core

random.seed(68)
S = json.load(open(os.path.join(os.path.dirname(__file__), "..", "sample", "profile.json"), encoding="utf-8"))
cases = [S,
         dict(S, return_rate=0, post_return_rate=0, inflation=0, balance=0, life_age=80, target_monthly_today=1_000_000),
         dict(S, return_rate=0, post_return_rate=0, inflation=0, balance=10 ** 9),
         dict(S, retire_age=50, return_rate=0.12), dict(S, target_monthly_today=9_000_000), dict(S, salary=40_000_000),
         dict(S, salary=55_000_000), dict(S, post_return_rate=0.07), dict(S, return_rate=-0.03), dict(S, age=25.5, retire_age=65.25)]
while len(cases) < 220:
    age = random.randint(20, 60); ret = random.randint(age + 1, 70); life = random.randint(ret + 1, 100)
    cases.append({"age": age, "retire_age": ret, "life_age": life, "salary": random.randrange(0, 200_000_000, 1_000_000),
                  "balance": random.randrange(0, 500_000_000, 100_000), "monthly_now": random.randrange(0, 3_000_000, 10_000),
                  "return_rate": round(random.uniform(-0.03, 0.14), 4), "post_return_rate": round(random.uniform(0, 0.08), 4),
                  "inflation": round(random.uniform(0, 0.05), 4), "target_monthly_today": random.randrange(100_000, 10_000_000, 10_000)})
out = [{"input": p, "plan": core.plan(p), "scenarios": core.scenarios(p)} for p in cases]
bad = [({k: v for k, v in S.items() if k != "age"}, "age"), (dict(S, retire_age=30), "순이어야"), (dict(S, salary=-1), "0 이상"), (dict(S, target_monthly_today=0), "0입니다")]
errors = []
for p, m in bad:
    try: core.plan(p)
    except ValueError as e: errors.append({"input": p, "message": str(e), "expect": m})
dst = os.path.join(os.path.dirname(__file__), "..", "web", "tests", "golden.json")
json.dump({"cases": out, "errors": errors}, open(dst, "w", encoding="utf-8"), ensure_ascii=False)
print(len(out), "cases,", len(errors), "error cases ->", dst)
