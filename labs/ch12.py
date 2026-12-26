# Chapter 12 demo: a tiny RAG system (search first, then build the prompt)
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

documents = [
    "Refunds are accepted within 30 days with a receipt.",
    "The shop opens at 9 and closes at 18 from Monday to Saturday.",
    "Delivery inside the city takes 2 days and costs 4 coins.",
]
vectorizer = TfidfVectorizer(stop_words="english")
document_vectors = vectorizer.fit_transform(documents)

def build_prompt(question, minimum=0.2):
    scores = cosine_similarity(vectorizer.transform([question]), document_vectors)[0]
    best = scores.argmax()
    print(f"Best match: document {best + 1}, score {scores[best]:.2f}")
    if scores[best] < minimum:
        return "No good source found. Say: I do not know."
    return (f"Answer using only this source.\n"
            f"Source {best + 1}: {documents[best]}\n"
            f"Question: {question}")

for question in ("How many days does delivery take?",
                 "Can I pay with cryptocurrency?",
                 "Can I get my money back?"):
    print("Q:", question)
    print(build_prompt(question))
    print()
