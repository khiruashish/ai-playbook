# Chapter 16 demo: three checks before and after release

# Check 1: is the model equally good for each group?
groups = {"Group A": (76, 80), "Group B": (14, 20)}      # correct, total
correct = sum(c for c, t in groups.values())
total = sum(t for c, t in groups.values())
print(f"Overall accuracy: {correct / total:.0%}")
accuracy = {name: c / t for name, (c, t) in groups.items()}
for name, value in accuracy.items():
    print(f"{name}: {value:.0%}")
gap = max(accuracy.values()) - min(accuracy.values())

# Check 2: may we release it? Decide the limits before you look.
MIN_ACCURACY, MAX_GAP = 0.85, 0.10
ready = correct / total >= MIN_ACCURACY and gap <= MAX_GAP
print(f"Gap: {gap:.0%} -> release: {ready}")

# Check 3: after release, has the incoming data changed?
training_links = [0, 1, 2, 4, 5, 6]
weeks = {"Week 1": [0, 1, 2, 4, 5, 7], "Week 8": [1, 3, 4, 6, 7, 9]}
normal = sum(training_links) / len(training_links)
for week, links in weeks.items():
    average = sum(links) / len(links)
    change = (average - normal) / normal
    status = "ALERT: investigate" if abs(change) > 0.2 else "ok"
    print(f"{week}: average {average:.2f}, change {change:+.0%}, {status}")
