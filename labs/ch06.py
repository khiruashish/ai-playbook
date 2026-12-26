# Chapter 6 demo: find customer groups without any labels
import numpy as np
from sklearn.cluster import KMeans
from sklearn.decomposition import PCA

# Part 1: k-means by hand. Visits per month for six customers.
visits = np.array([1, 2, 3, 10, 11, 12], dtype=float)
centres = np.array([1.0, 3.0])          # a poor first guess
for round_number in range(1, 5):
    distance = np.abs(visits[:, None] - centres)
    group = distance.argmin(axis=1)     # nearest centre
    centres = np.array([visits[group == g].mean() for g in (0, 1)])
    print("Round", round_number, "groups", group, "centres", centres.round(2))

# Part 2: scikit-learn. Each customer is [visits, coins per visit]
customers = np.array([[1, 50], [2, 55], [3, 52], [10, 8], [11, 12], [12, 10]])
model = KMeans(n_clusters=2, n_init=10, random_state=0).fit(customers)
print("Same group as customer 1:", model.labels_ == model.labels_[0])

# How tight are the groups for different numbers of clusters?
for k in range(1, 5):
    spread = KMeans(n_clusters=k, n_init=10, random_state=0).fit(customers).inertia_
    print("Clusters:", k, "total spread:", round(spread, 1))

# Part 3: PCA squeezes two related columns into one
pca = PCA(n_components=1).fit(customers)
print("Variation kept with 1 column:", round(pca.explained_variance_ratio_[0] * 100, 1), "%")
