# Chapter 5 demo: predict a number, then predict a category
from sklearn.linear_model import LinearRegression
from sklearn.neighbors import KNeighborsClassifier
from sklearn.tree import DecisionTreeClassifier, export_text

# Part 1: regression. Taxi fares have a fixed start fee.
km = [[1], [2], [3], [4]]
fare = [5, 8, 11, 14]
model = LinearRegression().fit(km, fare)
print("Price per km:", round(float(model.coef_[0]), 2))
print("Start fee:", round(float(model.intercept_), 2))
print("Fare for 6 km:", round(float(model.predict([[6]])[0]), 2))

# Part 2: classification. Each fruit is [weight in grams, smoothness 0-10]
fruit = [[150, 9], [160, 8], [170, 9], [140, 3], [155, 2], [165, 3]]
names = ["apple", "apple", "apple", "orange", "orange", "orange"]
new_fruit = [[158, 7]]

knn = KNeighborsClassifier(n_neighbors=3).fit(fruit, names)
print("3 nearest neighbours say:", knn.predict(new_fruit)[0])

tree = DecisionTreeClassifier(max_depth=1, random_state=0).fit(fruit, names)
print("Decision tree says:", tree.predict(new_fruit)[0])
print(export_text(tree, feature_names=["weight", "smoothness"]))
