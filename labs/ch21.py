# Chapter 21 demo: a tiny recommender and an honest forecast
import numpy as np

# 1. Who bought what (1 = bought)
products = ["tent", "sleeping bag", "torch", "teapot", "mug"]
people = ["Ana", "Ben", "Chi", "Dev", "Maya"]
bought = np.array([
    [1, 1, 1, 0, 0],
    [1, 1, 0, 0, 0],
    [0, 0, 0, 1, 1],
    [0, 0, 1, 1, 1],
    [1, 0, 0, 0, 0],      # Maya has only a tent
])
length = np.linalg.norm(bought, axis=0)
similar = bought.T @ bought / np.outer(length, length)     # cosine between products
maya = bought[people.index("Maya")]
scores = similar @ maya
print("Because Maya bought a tent:")
for i in np.argsort(-scores):
    if not maya[i] and scores[i] > 0:
        print(f"   {products[i]:<13}{scores[i]:.2f}")

# 2. Forecast next week's sales, then compare with what happened
history = np.array([20, 22, 21, 25, 40, 60, 35,      # week 1, Monday to Sunday
                    22, 23, 22, 27, 43, 63, 36])     # week 2
actual = np.array([23, 25, 24, 28, 45, 66, 39])      # week 3, hidden from the forecasts
last_week = history[-7:]
growth = history[-7:].sum() / history[:7].sum()
forecasts = {
    "Same as yesterday": np.full(7, history[-1]),
    "Average of all days": np.full(7, history.mean()),
    "Same day last week": last_week,
    "Last week plus growth": last_week * growth,
}
print("\nAverage error per day, in items:")
for name, forecast in forecasts.items():
    print(f"   {name:<23}{np.abs(forecast - actual).mean():.1f}")
