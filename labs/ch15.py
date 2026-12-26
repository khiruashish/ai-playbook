# Chapter 15 demo: a robot learns to walk down a corridor to its charger
import random
random.seed(0)

CELLS = 5                    # cells 0 to 4, charger in cell 4
ACTIONS = {"left": -1, "right": 1}
rate, discount, explore = 0.5, 0.9, 0.2
Q = [{a: 0.0 for a in ACTIONS} for _ in range(CELLS)]

def choose(cell):
    if random.random() < explore:                 # explore
        return random.choice(list(ACTIONS))
    best = max(Q[cell].values())                  # exploit
    return random.choice([a for a in ACTIONS if Q[cell][a] == best])

for episode in range(1, 201):
    cell = 0
    while cell != CELLS - 1:
        action = choose(cell)
        new = min(max(cell + ACTIONS[action], 0), CELLS - 1)
        reward = 10 if new == CELLS - 1 else 0
        future = 0 if new == CELLS - 1 else max(Q[new].values())
        Q[cell][action] += rate * (reward + discount * future - Q[cell][action])
        cell = new
    if episode in (1, 2, 3, 200):
        print("Episode", episode, "value of going right:", [round(q["right"], 2) for q in Q[:-1]])

for cell in range(CELLS - 1):
    values = {a: round(v, 2) for a, v in Q[cell].items()}
    print("Cell", cell, values, "-> go", max(Q[cell], key=Q[cell].get))
