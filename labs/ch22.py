# Chapter 22 demo: explain one decision, then protect one person
import math

import numpy as np

# 1. A simple credit score. Every part of it can be shown to the customer.
points = {"income": 1.2, "debt": -1.5, "years as a customer": 2.0}
start, needed = 10, 50
person = {"income": 30, "debt": 12, "years as a customer": 4}

print(f"{'starting points':<21}{start:>6.1f}")
for name, value in person.items():
    print(f"{name:<21}{points[name] * value:>+6.1f}")
score = start + sum(points[name] * person[name] for name in person)
print(f"{'score':<21}{score:>6.1f}  needed {needed}: {'yes' if score >= needed else 'no'}")

# What would change the answer?
missing = needed - score
limit = person["debt"] - missing / -points["debt"]
print(f"With debt of {math.floor(limit * 10) / 10} or less, the answer would be yes.")

# 2. Differential privacy: publish a count without revealing one person
rng = np.random.default_rng(5)
with_sam, without_sam = 101, 100       # is Sam one of the people counted?
print("\nExact counts give Sam away:", with_sam, "against", without_sam)
epsilon = 0.5                          # smaller means more noise and more privacy
def noisy(count, size=None):
    return count + rng.laplace(scale=1 / epsilon, size=size)
print("With noise, with Sam:   ", np.round(noisy(with_sam, 4), 1))
print("With noise, without Sam:", np.round(noisy(without_sam, 4), 1))
average = noisy(with_sam, 20000).mean()
print(f"Average of 20,000 answers: {average:.1f}, so the number of questions must be limited")
