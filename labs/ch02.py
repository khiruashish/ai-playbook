# Chapter 2 demo: a dot product, then learning by following the slope

# Part 1: score an email with a dot product
def dot(a, b):
    return sum(x * y for x, y in zip(a, b))

email = [3, 2]      # 3 links, 2 exclamation marks
weights = [2, 1]    # links matter twice as much
print("Email score:", dot(email, weights))

# Part 2: learn the price per kilometre of a taxi
distance = 2        # kilometres
real_fare = 6       # coins
price = 1.0         # our first guess
learning_rate = 0.1

for step in range(1, 6):
    error = price * distance - real_fare
    slope = 2 * error * distance
    price = price - learning_rate * slope
    loss = (price * distance - real_fare) ** 2
    print(f"Step {step}: price {price:.3f}, loss {loss:.3f}")
