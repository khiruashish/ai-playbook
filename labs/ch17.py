# Chapter 17 demo: choose what goes into a small context window
WINDOW = 1000          # tokens the model may read
RESERVED = 200         # tokens kept free for the answer

# name, tokens, turn it appeared in, usefulness for this question (0 to 10)
items = [
    ("House rules",                    120,  0, 10),
    ("Customer: I have a nut allergy",  15,  2, 10),
    ("Chat about a late parcel",       420,  5,  1),
    ("Full product catalogue",        5000,  6,  2),
    ("Chat about parking",             310, 11,  0),
    ("Chat about gift wrap",           260, 14,  4),
    ("Three matching gift boxes",      240, 16,  9),
    ("Question: suggest a gift box",    20, 17, 10),
]

def show(title, chosen):
    names = [name for name, *_ in chosen]
    used = sum(tokens for _, tokens, *_ in chosen)
    knows = "yes" if "Customer: I have a nut allergy" in names else "NO"
    print(f"{title}: {used} tokens, knows about the allergy: {knows}")
    for name in names:
        print("   -", name)

def fill(order, stop_when_full=False):
    chosen, room = [], WINDOW - RESERVED
    for item in order:
        if item[1] <= room:
            chosen.append(item)
            room -= item[1]
        elif stop_when_full:      # what a simple chat history does
            break
    return sorted(chosen, key=lambda item: item[2])

print("Send everything:", sum(item[1] for item in items), "tokens, window is", WINDOW)
show("Newest first", fill(sorted(items, key=lambda item: -item[2]), stop_when_full=True))
useful = [item for item in items if item[3] >= 4]
show("Most useful first", fill(sorted(useful, key=lambda item: -item[3])))
