# Chapter 8 demo: a neuron, a tiny network, and one step of backpropagation
def relu(x):
    return max(0, x)

# Part 1: one neuron
def neuron(inputs, weights, bias):
    total = sum(i * w for i, w in zip(inputs, weights)) + bias
    return relu(total)

print("One neuron:", neuron([2, 1], [3, -1], -2))

# Part 2: a two-layer network solves the two-switch light
def network(a, b):
    h1 = neuron([a, b], [1, 1], 0)       # is any switch up?
    h2 = neuron([a, b], [1, 1], -1)      # are both switches up?
    return h1 - 2 * h2

for a in (0, 1):
    for b in (0, 1):
        print("Switches", a, b, "-> light", network(a, b))

# Part 3: learn two weights with backpropagation
x, target = 2, 6
w1, w2, rate = 1.0, 2.0, 0.01
for step in range(1, 6):
    hidden = w1 * x                      # forward
    output = w2 * hidden
    error = output - target
    slope_out = 2 * error                # backward
    slope_w2 = slope_out * hidden
    slope_w1 = slope_out * w2 * x
    w1 -= rate * slope_w1                # update
    w2 -= rate * slope_w2
    print(f"Step {step}: output was {output:.2f}, loss was {error ** 2:.2f}")
