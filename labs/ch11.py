# Chapter 11 demo: next-word prediction and temperature
import math
import random
from collections import Counter, defaultdict

# Part 1: a tiny language model that counts which word comes next
text = "the cat sat on the mat . the cat ate . the dog sat on the sofa ."
tokens = text.split()
following = defaultdict(Counter)
for current, nxt in zip(tokens, tokens[1:]):
    following[current][nxt] += 1

total = sum(following["the"].values())
for word, count in following["the"].most_common():
    print(f"after 'the': {word} {count / total:.0%}")

# Part 2: write new text, one word at a time
random.seed(1)
word, output = "the", ["the"]
for _ in range(7):
    options = following[word]
    word = random.choices(list(options), list(options.values()))[0]
    output.append(word)
print("Generated:", " ".join(output))

# Part 3: temperature changes how adventurous the choice is
scores = {"mat": 3, "sofa": 2, "moon": 0}
for temperature in (0.5, 1, 2):
    e = {w: math.exp(s / temperature) for w, s in scores.items()}
    shares = {w: f"{v / sum(e.values()):.0%}" for w, v in e.items()}
    print("Temperature", temperature, shares)
