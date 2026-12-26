# Chapter 3 demo: the same taxi data in NumPy, pandas and a chart
import numpy as np
import pandas as pd
import matplotlib
matplotlib.use("Agg")            # save charts to a file
import matplotlib.pyplot as plt

# 1. NumPy: predict every fare at once, at 3 coins per km
km = np.array([2, 4, 3, 10, 12])
fare = np.array([6, 12, 9, 40, 48])
print("Predictions:", km * 3)
print("Errors:", km * 3 - fare)

# 2. pandas: put the data in a table and ask questions
trips = pd.DataFrame({
    "type": ["city", "city", "city", "airport", "airport"],
    "km": km,
    "fare": fare,
})
trips["per_km"] = trips["fare"] / trips["km"]
print(trips)
print("Average fare:", trips["fare"].mean())
print(trips.groupby("type")["per_km"].mean())

# 3. Matplotlib: draw a picture
for name, group in trips.groupby("type"):
    plt.scatter(group["km"], group["fare"], label=name)
plt.xlabel("Kilometres")
plt.ylabel("Fare (coins)")
plt.legend()
plt.savefig("trips.png")
