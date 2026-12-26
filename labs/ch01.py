# Chapter 1 demo: a hand-written rule vs a rule learned from data
# Each email is (number_of_links, is_spam)
emails = [(0, False), (1, False), (2, False),
          (4, True), (5, True), (7, True)]

def count_mistakes(limit):
    """Call an email spam if it has at least `limit` links."""
    mistakes = 0
    for links, is_spam in emails:
        prediction = links >= limit
        if prediction != is_spam:
            mistakes += 1
    return mistakes

# 1. A person guesses the rule
human_limit = 6
print("Human rule:", human_limit, "links, mistakes:", count_mistakes(human_limit))

# 2. The computer tries every limit and keeps the best one
learned_limit = min(range(0, 9), key=count_mistakes)
print("Learned rule:", learned_limit, "links, mistakes:", count_mistakes(learned_limit))

# 3. Use the learned rule on a new email
new_email_links = 6
print("New email is spam:", new_email_links >= learned_limit)
