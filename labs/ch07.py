# Chapter 7 demo: why accuracy can lie, and how to spot overfitting
from sklearn.datasets import make_moons
from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.tree import DecisionTreeClassifier

# Part 1: 1000 payments, and only 10 are fraud
def report(name, tp, fp, fn, tn):
    accuracy = (tp + tn) / (tp + fp + fn + tn)
    precision = tp / (tp + fp) if tp + fp else 0
    recall = tp / (tp + fn)
    print(f"{name}: accuracy {accuracy:.1%}, precision {precision:.0%}, recall {recall:.0%}")

report("Always says safe", tp=0, fp=0, fn=10, tn=990)
report("Real detector   ", tp=8, fp=12, fn=2, tn=978)

# Part 2: trees of different depth on noisy data
X, y = make_moons(n_samples=400, noise=0.35, random_state=1)
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.5, random_state=1)
for depth in (1, 4, None):
    tree = DecisionTreeClassifier(max_depth=depth, random_state=0).fit(X_train, y_train)
    print(f"Depth {depth}: train {tree.score(X_train, y_train):.0%}, test {tree.score(X_test, y_test):.0%}")

# Part 3: five different validation splits instead of one
scores = cross_val_score(DecisionTreeClassifier(max_depth=4, random_state=0), X_train, y_train, cv=5)
print("Five scores:", scores.round(2), "average:", scores.mean().round(2))
