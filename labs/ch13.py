# Chapter 13 demo: the agent loop, with a pretend model so it runs anywhere
PRICES = {"train ticket": 12, "taxi": 40}

# 1. Tools: ordinary functions that the agent may use
def get_price(item):
    return PRICES.get(item, "not found")

def multiply(a, b):
    return a * b

TOOLS = {"get_price": get_price, "multiply": multiply}

# 2. Pretend model: a real agent would send the notes to an LLM here
def choose_next_step(notes):
    if "train" not in notes:
        return {"tool": "get_price", "args": ["train ticket"], "save_as": "train"}
    if "train_total" not in notes:
        return {"tool": "multiply", "args": [notes["train"], 4], "save_as": "train_total"}
    if "taxi" not in notes:
        return {"tool": "get_price", "args": ["taxi"], "save_as": "taxi"}
    best = "taxi" if notes["taxi"] < notes["train_total"] else "train"
    return {"answer": f"Take the {best}. Train {notes['train_total']}, taxi {notes['taxi']}."}

# 3. The loop: decide, act, observe, repeat, with a step limit
def run_agent(goal, max_steps=6):
    print("Goal:", goal)
    notes = {}
    for step in range(1, max_steps + 1):
        action = choose_next_step(notes)
        if "answer" in action:
            return action["answer"]
        result = TOOLS[action["tool"]](*action["args"])
        notes[action["save_as"]] = result
        print(f"Step {step}: {action['tool']} {action['args']} -> {result}")
    return "Stopped: too many steps. Ask a person."

print(run_agent("Find the cheapest way for 4 people to travel"))
print(run_agent("Same goal, but only 2 steps allowed", max_steps=2))
