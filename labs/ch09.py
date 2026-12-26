# Chapter 9 demo: find an edge, then read handwritten digits
import numpy as np
from sklearn.datasets import load_digits
from sklearn.model_selection import train_test_split
from sklearn.neural_network import MLPClassifier

# Part 1: slide a 3 by 3 filter over a tiny image
image = np.array([[0, 0, 9, 9, 9]] * 5)      # dark left, bright right
edge_filter = np.array([[-1, 0, 1]] * 3)
result = np.zeros((3, 3), dtype=int)
for row in range(3):
    for col in range(3):
        patch = image[row:row + 3, col:col + 3]
        result[row, col] = (patch * edge_filter).sum()
print("Image:\n", image)
print("Edge map:\n", result)

# Part 2: recognise 8 by 8 pictures of digits
digits = load_digits()
X = digits.data / 16
X_train, X_test, y_train, y_test = train_test_split(X, digits.target, test_size=0.3, random_state=0)
model = MLPClassifier(hidden_layer_sizes=(64,), max_iter=600, random_state=0).fit(X_train, y_train)
print(f"Normal test images: {model.score(X_test, y_test):.0%}")

# Part 3: move every test image one pixel to the right
shifted = np.roll(X_test.reshape(-1, 8, 8), 1, axis=2).reshape(-1, 64)
print(f"Shifted by one pixel: {model.score(shifted, y_test):.0%}")
