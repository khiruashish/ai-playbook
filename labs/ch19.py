# Chapter 19 demo: LoRA and quantization, small enough to see
import numpy as np

rng = np.random.default_rng(0)

# 1. How many numbers do we train?
size = 4096
for rank in (4, 8, 16):
    adapter = 2 * size * rank
    print(f"Rank {rank:>2}: {adapter:>7,} numbers instead of {size * size:,} ({adapter / size**2:.2%})")

# 2. A frozen layer W learns a new skill through two thin matrices, A and B
n = 32
W = rng.normal(size=(n, n))
skill = rng.normal(size=(n, 3)) @ rng.normal(size=(3, n)) / 3   # the change we want
inputs = rng.normal(size=(500, n))
targets = inputs @ (W + skill)
start = np.mean((inputs @ W - targets) ** 2)
print(f"\nError before training: {start:.3f}")
for rank in (1, 3, 8):
    A, B = rng.normal(size=(n, rank)) * 0.1, np.zeros((rank, n))
    for _ in range(3000):
        gradient = inputs.T @ (inputs @ (W + A @ B) - targets) / len(inputs)
        A, B = A - 0.03 * gradient @ B.T, B - 0.03 * A.T @ gradient
    error = np.mean((inputs @ (W + A @ B) - targets) ** 2)
    print(f"Rank {rank}: error {error:.3f}, trained {2 * n * rank} of {n * n} numbers")

# 3. Quantization: store each weight with fewer bits
print("\nA model with 8 billion weights:")
print(f"16 bits: {8 * 16 / 8:.0f} GB")
for bits in (8, 4, 2):
    step = np.abs(W).max() / (2 ** (bits - 1) - 1)
    rounded = np.round(W / step) * step
    error = np.abs(rounded - W).mean() / np.abs(W).mean()
    print(f"{bits:>2} bits: {8 * bits / 8:.0f} GB, average weight changes by {error:.1%}")
