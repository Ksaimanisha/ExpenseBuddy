"""
Train Naive Bayes category prediction model for SmartExpense.
Uses TF-IDF vectorization + Multinomial Naive Bayes.

Run: python train_model.py
Output: models/category_model.joblib, models/vectorizer.joblib
"""

import os
import json
import joblib
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.naive_bayes import MultinomialNB
from sklearn.model_selection import cross_val_score
from sklearn.metrics import classification_report

# ===== Training Data =====
# Format: (text_description, category)
TRAINING_DATA = [
    # Food (restaurants, cafes, street food, delivery)
    ("zomato order food delivery", "Food"),
    ("swiggy restaurant biryani", "Food"),
    ("dominos pizza order", "Food"),
    ("mcdonalds burger meal", "Food"),
    ("kfc chicken bucket", "Food"),
    ("starbucks coffee latte", "Food"),
    ("cafe mocha cappuccino", "Food"),
    ("restaurant dinner", "Food"),
    ("lunch canteen mess food", "Food"),
    ("breakfast idli dosa", "Food"),
    ("tea stall snacks", "Food"),
    ("bakery cake pastry", "Food"),
    ("ice cream parlor", "Food"),
    ("biryani house chicken", "Food"),
    ("dhaba paneer roti", "Food"),
    ("pizza hut delivery", "Food"),
    ("subway sandwich meal", "Food"),
    ("street food chaat", "Food"),
    ("chinese restaurant noodles", "Food"),
    ("south indian dosa thali", "Food"),
    ("north indian butter chicken", "Food"),
    ("maggi noodles snack", "Food"),
    ("juice bar fresh fruit", "Food"),
    ("dunkin donuts coffee", "Food"),
    ("haldirams sweets namkeen", "Food"),
    ("barbeque nation dinner", "Food"),
    ("food court mall", "Food"),
    ("burger king whopper", "Food"),

    # Travel (flights, hotels, bookings)
    ("makemytrip flight booking", "Travel"),
    ("goibibo hotel reservation", "Travel"),
    ("airbnb stay accommodation", "Travel"),
    ("oyo rooms hotel", "Travel"),
    ("flight ticket airline", "Travel"),
    ("train ticket booking", "Travel"),
    ("irctc railway reservation", "Travel"),
    ("bus ticket booking", "Travel"),
    ("redbus bus travel", "Travel"),
    ("airport lounge access", "Travel"),
    ("hotel booking trip", "Travel"),
    ("cleartrip holiday package", "Travel"),
    ("yatra flight international", "Travel"),
    ("trivago hotel compare", "Travel"),
    ("hostel booking backpack", "Travel"),

    # Transport (local commute)
    ("uber cab ride", "Transport"),
    ("ola auto rickshaw", "Transport"),
    ("rapido bike taxi", "Transport"),
    ("metro card recharge", "Transport"),
    ("petrol fuel station", "Transport"),
    ("diesel filling pump", "Transport"),
    ("parking charges mall", "Transport"),
    ("toll booth highway", "Transport"),
    ("auto rickshaw fare", "Transport"),
    ("cab taxi airport", "Transport"),
    ("bus pass monthly", "Transport"),
    ("local train ticket", "Transport"),
    ("bike servicing repair", "Transport"),
    ("car wash cleaning", "Transport"),

    # Shopping
    ("amazon order electronics", "Shopping"),
    ("flipkart mobile phone", "Shopping"),
    ("myntra dress clothing", "Shopping"),
    ("ajio fashion shoes", "Shopping"),
    ("mall shopping clothes", "Shopping"),
    ("store purchase shirt", "Shopping"),
    ("online shopping gadgets", "Shopping"),
    ("meesho fashion order", "Shopping"),
    ("nykaa cosmetics beauty", "Shopping"),
    ("decathlon sports equipment", "Shopping"),
    ("furniture ikea home", "Shopping"),
    ("gifts birthday presents", "Shopping"),
    ("jewellery gold silver", "Shopping"),
    ("laptop accessories charger", "Shopping"),
    ("headphones earbuds bluetooth", "Shopping"),
    ("watch smartwatch band", "Shopping"),

    # Entertainment
    ("netflix subscription monthly", "Entertainment"),
    ("spotify premium music", "Entertainment"),
    ("hotstar disney plus", "Entertainment"),
    ("amazon prime video", "Entertainment"),
    ("pvr cinema movie ticket", "Entertainment"),
    ("inox movie popcorn", "Entertainment"),
    ("game purchase steam", "Entertainment"),
    ("concert ticket live show", "Entertainment"),
    ("amusement park rides", "Entertainment"),
    ("youtube premium subscription", "Entertainment"),
    ("bowling alley fun", "Entertainment"),
    ("escape room adventure", "Entertainment"),
    ("theatre play drama", "Entertainment"),
    ("cricket match stadium", "Entertainment"),

    # Bills (utilities, rent)
    ("electricity bill payment", "Bills"),
    ("water bill municipal", "Bills"),
    ("gas cylinder booking", "Bills"),
    ("internet broadband plan", "Bills"),
    ("wifi router recharge", "Bills"),
    ("phone recharge prepaid", "Bills"),
    ("jio airtel vodafone recharge", "Bills"),
    ("rent monthly apartment", "Bills"),
    ("maintenance society charges", "Bills"),
    ("dth tata sky recharge", "Bills"),
    ("postpaid bill payment", "Bills"),
    ("insurance premium lic", "Bills"),
    ("emi loan payment", "Bills"),
    ("credit card bill", "Bills"),

    # Education
    ("udemy course online", "Education"),
    ("coursera certification", "Education"),
    ("college fees semester", "Education"),
    ("school tuition fees", "Education"),
    ("book purchase textbook", "Education"),
    ("stationery pen notebook", "Education"),
    ("library membership fee", "Education"),
    ("coaching class tuition", "Education"),
    ("skillshare subscription", "Education"),
    ("unacademy plus subscription", "Education"),
    ("exam fees registration", "Education"),
    ("study material notes", "Education"),
    ("laptop student purchase", "Education"),
    ("workshop training certificate", "Education"),

    # Health
    ("hospital bill checkup", "Health"),
    ("doctor consultation fee", "Health"),
    ("medicine pharmacy tablets", "Health"),
    ("apollo pharmacy order", "Health"),
    ("1mg medicine delivery", "Health"),
    ("netmeds prescription order", "Health"),
    ("gym membership monthly", "Health"),
    ("yoga class fitness", "Health"),
    ("dental cleaning teeth", "Health"),
    ("eye checkup glasses", "Health"),
    ("pathology lab test", "Health"),
    ("physiotherapy session", "Health"),
    ("health insurance premium", "Health"),
    ("vitamin supplements protein", "Health"),

    # Groceries
    ("bigbasket grocery order", "Groceries"),
    ("blinkit vegetables delivery", "Groceries"),
    ("zepto instant grocery", "Groceries"),
    ("dmart supermarket shopping", "Groceries"),
    ("reliance fresh store", "Groceries"),
    ("vegetables fruits market", "Groceries"),
    ("milk bread eggs daily", "Groceries"),
    ("rice dal pulses", "Groceries"),
    ("cooking oil masala spices", "Groceries"),
    ("detergent soap cleaning", "Groceries"),
    ("jiomart grocery online", "Groceries"),
    ("more supermarket monthly", "Groceries"),
    ("nature basket organic", "Groceries"),
    ("snacks biscuits chips", "Groceries"),

    # Other
    ("miscellaneous expense", "Other"),
    ("random purchase", "Other"),
    ("atm withdrawal cash", "Other"),
    ("donation charity", "Other"),
    ("pet food supplies", "Other"),
    ("laundry dry cleaning", "Other"),
    ("salon haircut grooming", "Other"),
    ("gift card voucher", "Other"),
]


def train_model():
    print("🧠 Training SmartExpense Category Prediction Model...")
    print(f"   Training samples: {len(TRAINING_DATA)}")

    texts = [t[0] for t in TRAINING_DATA]
    labels = [t[1] for t in TRAINING_DATA]

    # Count per category
    from collections import Counter
    cat_counts = Counter(labels)
    print(f"   Categories: {len(cat_counts)}")
    for cat, count in sorted(cat_counts.items()):
        print(f"     {cat}: {count} samples")

    # TF-IDF Vectorization
    vectorizer = TfidfVectorizer(
        lowercase=True,
        ngram_range=(1, 2),  # Unigrams + bigrams
        max_features=500,
        stop_words="english",
    )
    X = vectorizer.fit_transform(texts)

    # Train Multinomial Naive Bayes
    model = MultinomialNB(alpha=0.5)  # Laplace smoothing
    model.fit(X, labels)

    # Cross-validation
    scores = cross_val_score(model, X, labels, cv=5, scoring="accuracy")
    print(f"\n📊 Cross-validation accuracy: {scores.mean():.1%} (±{scores.std():.1%})")

    # Full training report
    y_pred = model.predict(X)
    print(f"\n📋 Classification Report:")
    print(classification_report(labels, y_pred))

    # Save model
    os.makedirs(os.path.join(os.path.dirname(__file__), "models"), exist_ok=True)
    model_path = os.path.join(os.path.dirname(__file__), "models", "category_model.joblib")
    vectorizer_path = os.path.join(os.path.dirname(__file__), "models", "vectorizer.joblib")

    joblib.dump(model, model_path)
    joblib.dump(vectorizer, vectorizer_path)

    print(f"\n✅ Model saved to {model_path}")
    print(f"✅ Vectorizer saved to {vectorizer_path}")

    # Test predictions
    print("\n🔍 Test Predictions:")
    test_cases = [
        "swiggy pizza delivery",
        "uber cab ride airport",
        "amazon laptop purchase",
        "netflix subscription",
        "electricity bill payment",
        "apollo pharmacy medicine",
        "bigbasket vegetables order",
        "udemy python course",
        "pvr movie ticket",
        "oyo hotel booking",
    ]

    X_test = vectorizer.transform(test_cases)
    predictions = model.predict(X_test)
    probabilities = model.predict_proba(X_test)

    for text, pred, probs in zip(test_cases, predictions, probabilities):
        confidence = max(probs) * 100
        print(f"   '{text}' → {pred} ({confidence:.0f}%)")


if __name__ == "__main__":
    train_model()
