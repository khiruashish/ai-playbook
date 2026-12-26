# Chapter 18 demo: one search, or following links between facts?
import re

facts = [
    ("Nordpack", "supplies", "gift boxes"),
    ("gift boxes", "are used in", "the winter hamper"),
    ("the winter hamper", "is sold in", "the Oslo shop"),
    ("the winter hamper", "is sold in", "the web shop"),
    ("Paperly", "supplies", "paper bags"),
    ("paper bags", "are used in", "the Bergen shop"),
]
passages = [" ".join(fact) for fact in facts]
SMALL = {"the", "is", "are", "in", "if", "which", "what", "of", "does", "by"}

def words(text):
    return set(re.findall(r"[a-z]+", text.lower())) - SMALL

def one_search(question, top=2):
    score = [len(words(question) & words(passage)) for passage in passages]
    best = sorted(range(len(passages)), key=lambda i: -score[i])
    return [i for i in best[:top] if score[i] > 0]

def follow_links(question, max_hops=3):
    reached = {name for a, _, b in facts for name in (a, b) if words(name) <= words(question)}
    found = []
    for _ in range(max_hops):
        new = [i for i, (a, _, b) in enumerate(facts) if a in reached and i not in found]
        found += new
        reached |= {facts[i][2] for i in new}
    return found

question = "Which shops are affected if Nordpack stops?"
print("Q:", question)
print("One search finds:")
for i in one_search(question):
    print("   ", passages[i])
print("Following links finds:")
for i in follow_links(question):
    print("   ", passages[i])

# Test the retrieval alone. Each question lists the passages it really needs.
tests = [
    ("Which shops are affected if Nordpack stops?", {0, 1, 2, 3}),
    ("Which shops are affected if Paperly stops?", {4, 5}),
    ("What Paperly supplies", {4}),
]
for name, search in (("One search", one_search), ("Following links", follow_links)):
    recall = [len(need & set(search(q))) / len(need) for q, need in tests]
    extra = sum(len(set(search(q)) - need) for q, need in tests)
    print(f"{name}: recall {sum(recall) / len(recall):.0%}, passages not needed: {extra}")
