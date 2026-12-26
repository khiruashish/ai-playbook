# Chapter 10 demo: word vectors and attention
import numpy as np

# Each word is [water meaning, money meaning]
words = {"river": [2, 0], "money": [0, 2], "bank": [1, 1]}
words = {w: np.array(v, dtype=float) for w, v in words.items()}

def similarity(a, b):
    return a @ b / (np.linalg.norm(a) * np.linalg.norm(b))

print("river and money:", round(similarity(words["river"], words["money"]), 2))
print("river and bank: ", round(similarity(words["river"], words["bank"]), 2))

def softmax(scores):
    e = np.exp(scores - scores.max())
    return e / e.sum()

def attend(sentence, word):
    """Give `word` a new vector, mixed from the words around it."""
    vectors = np.array([words[w] for w in sentence])
    scores = vectors @ words[word]           # 1. compare
    weights = softmax(scores)                # 2. turn into shares
    return weights, weights @ vectors        # 3. mix

for sentence in (["river", "bank"], ["money", "bank"]):
    weights, new = attend(sentence, "bank")
    print(sentence, "weights", weights, "new bank", new)
