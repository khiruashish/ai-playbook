# Chapter 20 demo: a small team of agents with rules around it
# 1. Why long chains need checking
step = 0.95                     # chance that one step is right
caught = 0.90                   # chance that a checker notices a wrong step
checked = step + (1 - step) * caught * step      # wrong, noticed, then right on one retry
print(f"10 steps, no checks:       {step ** 10:.0%} finish correctly")
print(f"10 steps, check and retry: {checked ** 10:.0%} finish correctly")

# 2. Pretend specialists. A real system would call a model in each one.
def researcher(task, attempt):
    if attempt == 1:
        return {"answer": "Nordpack is the cheapest", "source": None}     # forgot the evidence
    return {"answer": "Nordpack is the cheapest", "source": "quote-118"}

def buyer(task, attempt):
    return {"answer": "order placed", "tool": "place_order", "key": "PO-77", "cost": 400}

AGENTS = {"researcher": researcher, "buyer": buyer}
ALLOWED = {"researcher": set(), "buyer": {"place_order"}}
LIMIT = 1000
done, trace = {}, []

def check(name, result):
    if name == "researcher" and not result["source"]:
        return "no source given"
    tool = result.get("tool")
    if tool and tool not in ALLOWED[name]:
        return f"{tool} is not allowed"
    if result.get("cost", 0) > LIMIT:
        return "over the spending limit"

def hand_over(name, task, retries=1):
    for attempt in range(1, retries + 2):
        result = AGENTS[name](task, attempt)
        problem = check(name, result)
        trace.append((name, attempt, problem or "ok"))
        if problem is None:
            break
    else:
        return "Ask a person"
    key = result.get("key")
    if key in done:                               # the same order must never happen twice
        return f"{key} was already done, nothing repeated"
    if key:
        done[key] = result["cost"]
    return result["answer"]

print()
print("Research:", hand_over("researcher", "find the cheapest box supplier"))
print("Buy:     ", hand_over("buyer", "order 200 boxes"))
print("Buy again after a crash:", hand_over("buyer", "order 200 boxes"))
print("\nTrace:")
for name, attempt, outcome in trace:
    print(f"   {name}, attempt {attempt}: {outcome}")
print("Total spent:", sum(done.values()))
