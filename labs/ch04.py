# Chapter 4 demo: clean a messy table and prepare it for learning
import pandas as pd

raw = pd.DataFrame({
    "customer": ["Ana", "Ben", "Ben", "Cara", "Dev", "Eli"],
    "city":     ["Paris", "paris ", "paris ", "Rome", "ROME", "Paris"],
    "age":      [20, 30, 30, None, 40, 300],
    "bought":   [0, 1, 1, 0, 1, 1],
})
print("Raw rows:", len(raw))

# 1. Remove exact copies
data = raw.drop_duplicates().copy()
print("After removing copies:", len(data))

# 2. Make the same thing look the same
data["city"] = data["city"].str.strip().str.title()
print("Cities:", sorted(data["city"].unique()))

# 3. An age of 300 is impossible, so treat it as missing
data.loc[data["age"] > 120, "age"] = None

# 4. Split first: the last two customers are kept for testing
train = data.iloc[:3].copy()
test = data.iloc[3:].copy()

# 5. Learn the fill value and the scale from training data only
fill = train["age"].median()
low = train["age"].min()
high = train["age"].max()
print("Fill missing ages with:", fill)
for part in (train, test):
    part["age_missing"] = part["age"].isna().astype(int)
    part["age"] = part["age"].fillna(fill)
    part["age_scaled"] = (part["age"] - low) / (high - low)
    part["is_paris"] = (part["city"] == "Paris").astype(int)

columns = ["customer", "age", "age_missing", "age_scaled", "is_paris", "bought"]
print("Training data:")
print(train[columns].to_string(index=False))
print("Test data:")
print(test[columns].to_string(index=False))
