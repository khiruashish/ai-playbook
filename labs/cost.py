requests_per_day = 20_000
tokens_in, tokens_out = 3_000, 300
price_in, price_out = 1.00, 5.00     # invented prices, per million tokens


def monthly(t_in, t_out, requests, days=30):
    one = (t_in * price_in + t_out * price_out) / 1_000_000
    return one * requests * days


base = monthly(tokens_in, tokens_out, requests_per_day)
short = monthly(1_500, tokens_out, requests_per_day)
cached = monthly(1_500, tokens_out, requests_per_day * 0.7)
agent = monthly(tokens_in, tokens_out, requests_per_day * 6)

print(f"First design:                 {base:>9,.0f} per month")
print(f"Half the input text:          {short:>9,.0f}")
print(f"...and 30% served from cache: {cached:>9,.0f}")
print(f"As a 6-step agent:            {agent:>9,.0f}")
