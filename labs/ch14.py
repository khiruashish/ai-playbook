# Chapter 14 demo: the idea behind diffusion, and matching text to pictures
import numpy as np

# Part 1: hide a tiny picture in noise, then remove the noise
picture = np.array([1.0, 0.0, 1.0, 0.0])
noise = np.array([0.5, -1.0, 0.2, 0.8])
keep, add = 0.8, 0.6                     # 0.8 squared + 0.6 squared = 1
noisy = keep * picture + add * noise
print("Noisy picture:   ", noisy.round(2))

def remove_noise(noisy, guessed_noise):
    return (noisy - add * guessed_noise) / keep

print("Perfect guess:   ", remove_noise(noisy, noise).round(2))
print("Imperfect guess: ", remove_noise(noisy, noise * 0.8).round(2))

# Part 2: more noise means less picture is left
for keep_level in (0.99, 0.8, 0.3, 0.05):
    print(f"Keep {keep_level}: picture share {keep_level ** 2:.0%}, noise share {1 - keep_level ** 2:.0%}")

# Part 3: captions and pictures share one space of vectors
pictures = {"beach photo": [0.9, 0.1], "city photo": [0.1, 0.9]}
captions = {"waves and sand": [0.8, 0.2], "tall buildings": [0.2, 0.8]}
for caption, c in captions.items():
    scores = {name: round(float(np.dot(c, p)), 2) for name, p in pictures.items()}
    print(caption, "->", max(scores, key=scores.get), scores)
