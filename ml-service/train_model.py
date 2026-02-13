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
    ("cafe mocha house cappuccino", "Food"),
    ("restaurant dinner bill", "Food"),
    ("lunch canteen mess food", "Food"),
    ("breakfast idli dosa vada", "Food"),
    ("tea stall snacks chai", "Food"),
    ("bakery cake pastry cookies", "Food"),
    ("ice cream parlor dessert", "Food"),
    ("biryani house chicken mutton", "Food"),
    ("dhaba paneer roti", "Food"),
    ("pizza hut delivery", "Food"),
    ("subway sandwich meal", "Food"),
    ("street food chaat pani puri", "Food"),
    ("chinese restaurant noodles fried rice", "Food"),
    ("south indian dosa thali idli", "Food"),
    ("north indian butter chicken naan", "Food"),
    ("maggi noodles snack box", "Food"),
    ("juice bar fresh fruit shakes", "Food"),
    ("dunkin donuts coffee", "Food"),
    ("haldirams sweets namkeen snacks", "Food"),
    ("barbeque nation dinner buffet", "Food"),
    ("food court mall dining", "Food"),
    ("burger king whopper meal", "Food"),
    ("taco bell mexican food", "Food"),
    ("wow momo dumplings", "Food"),
    ("naturals ice cream", "Food"),
    ("blue tokai coffee", "Food"),
    ("the thick shake factory", "Food"),
    ("paradise biryani hyderabad", "Food"),
    ("bawarchi restaurant", "Food"),

    # Travel (flights, hotels, bookings)
    ("makemytrip flight booking", "Travel"),
    ("goibibo hotel reservation", "Travel"),
    ("airbnb stay accommodation", "Travel"),
    ("oyo rooms hotel luxury", "Travel"),
    ("flight ticket airline indigo air india", "Travel"),
    ("train ticket booking railway", "Travel"),
    ("irctc railway reservation account", "Travel"),
    ("bus ticket booking travels", "Travel"),
    ("redbus bus ticket booking", "Travel"),
    ("airport lounge access pass", "Travel"),
    ("hotel booking trip holiday", "Travel"),
    ("cleartrip holiday package tour", "Travel"),
    ("yatra flight international stay", "Travel"),
    ("trivago hotel compare prices", "Travel"),
    ("hostel booking backpack stays", "Travel"),
    ("booking.com hotel resort", "Travel"),
    ("expedia flight hotel", "Travel"),
    ("thomas cook foreign exchange", "Travel"),
    ("sotc tours and travels", "Travel"),

    # Transport (local commute)
    ("uber cab ride rickshaw", "Transport"),
    ("ola auto rickshaw cab", "Transport"),
    ("rapido bike taxi scooter", "Transport"),
    ("metro card recharge smart card", "Transport"),
    ("petrol fuel station bharat petroleum", "Transport"),
    ("diesel filling pump indian oil hp", "Transport"),
    ("parking charges mall complex", "Transport"),
    ("toll booth highway fastag", "Transport"),
    ("auto rickshaw fare local", "Transport"),
    ("cab taxi airport drop", "Transport"),
    ("bus pass monthly ticket", "Transport"),
    ("local train ticket pass", "Transport"),
    ("bike servicing repair oil change", "Transport"),
    ("car wash cleaning service", "Transport"),
    ("shell petrol pump fuel", "Transport"),
    ("nayara energy fuel", "Transport"),
    ("ev charging station charger", "Transport"),
    ("meru cabs taxi service", "Transport"),

    # Shopping
    ("amazon order electronics gadgets", "Shopping"),
    ("flipkart mobile phone purchase", "Shopping"),
    ("myntra dress clothing apparel", "Shopping"),
    ("ajio fashion shoes trends", "Shopping"),
    ("mall shopping clothes garments", "Shopping"),
    ("store purchase shirt jeans", "Shopping"),
    ("online shopping gadgets tech", "Shopping"),
    ("meesho fashion order home", "Shopping"),
    ("nykaa cosmetics beauty makeup", "Shopping"),
    ("decathlon sports equipment fitness", "Shopping"),
    ("furniture ikea home decor", "Shopping"),
    ("gifts birthday presents toys", "Shopping"),
    ("jewellery gold silver tanishq", "Shopping"),
    ("laptop accessories charger mouse", "Shopping"),
    ("headphones earbuds bluetooth audio", "Shopping"),
    ("watch smartwatch band titan", "Shopping"),
    ("zara clothing fashion", "Shopping"),
    ("h&m apparel accessories", "Shopping"),
    ("pantaloons lifestyle retail", "Shopping"),
    ("shoppers stop department store", "Shopping"),
    ("max fashion clothing", "Shopping"),
    ("westside retail store", "Shopping"),
    ("lifestyle international store", "Shopping"),
    ("puma sports shoes", "Shopping"),
    ("adidas footwear apparel", "Shopping"),
    ("nike sneakers sports", "Shopping"),

    # Entertainment
    ("netflix subscription monthly plan", "Entertainment"),
    ("spotify premium music streaming", "Entertainment"),
    ("hotstar disney plus vip", "Entertainment"),
    ("amazon prime video subscription", "Entertainment"),
    ("pvr cinema movie ticket snack", "Entertainment"),
    ("inox movie popcorn ticket", "Entertainment"),
    ("game purchase steam epic", "Entertainment"),
    ("concert ticket live show event", "Entertainment"),
    ("amusement park rides tickets", "Entertainment"),
    ("youtube premium subscription", "Entertainment"),
    ("bowling alley fun strike", "Entertainment"),
    ("escape room adventure mystery", "Entertainment"),
    ("theatre play drama ticket", "Entertainment"),
    ("cricket match stadium ticket", "Entertainment"),
    ("bookmyshow tickets movies", "Entertainment"),
    ("carnival cinemas ticket", "Entertainment"),
    ("gaana plus music", "Entertainment"),
    ("wynk music subscription", "Entertainment"),
    ("sony liv subscription", "Entertainment"),
    ("zee5 premium plan", "Entertainment"),

    # Bills (utilities, rent)
    ("electricity bill payment tneb updcl", "Bills"),
    ("water bill municipal corporation", "Bills"),
    ("gas cylinder booking indane hp", "Bills"),
    ("internet broadband plan fiber", "Bills"),
    ("wifi router recharge act jio", "Bills"),
    ("phone recharge prepaid plan", "Bills"),
    ("jio airtel vodafone vi recharge", "Bills"),
    ("rent monthly apartment house", "Bills"),
    ("maintenance society charges building", "Bills"),
    ("dth tata sky dish airtel tv", "Bills"),
    ("postpaid bill payment mobile", "Bills"),
    ("insurance premium lic hdfc icici", "Bills"),
    ("emi loan payment bank hdfc", "Bills"),
    ("credit card bill payment sbi", "Bills"),
    ("property tax payment house", "Bills"),
    ("piped gas bill mgl igl", "Bills"),
    ("tata play dth recharge", "Bills"),
    ("sun direct dth payment", "Bills"),

    # Education
    ("udemy course online learning", "Education"),
    ("coursera certification degree", "Education"),
    ("college fees semester year", "Education"),
    ("school tuition fees monthly", "Education"),
    ("book purchase textbook reference", "Education"),
    ("stationery pen notebook paper", "Education"),
    ("library membership fee books", "Education"),
    ("coaching class tuition fees", "Education"),
    ("skillshare subscription creative", "Education"),
    ("unacademy plus subscription prep", "Education"),
    ("exam fees registration gate cat", "Education"),
    ("study material notes guide", "Education"),
    ("laptop student purchase dell hp", "Education"),
    ("workshop training certificate", "Education"),
    ("byjus online classes", "Education"),
    ("physics wallah notes", "Education"),
    ("testbook series prep", "Education"),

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
    
    # Base training data
    all_training_data = list(TRAINING_DATA)
    
    # Load user feedback if exists
    feedback_file = os.path.join(os.path.dirname(__file__), "models", "user_feedback.json")
    if os.path.exists(feedback_file):
        try:
            with open(feedback_file, "r") as f:
                feedback_list = json.load(f)
                print(f"   Loading {len(feedback_list)} user feedback samples...")
                for item in feedback_list:
                    # Combine merchant and description for prediction text
                    text = f"{item['merchant']} {item['description']}".strip()
                    if text and item['category']:
                        all_training_data.append((text, item['category']))
        except Exception as e:
            print(f"   ⚠️ Failed to load feedback: {e}")

    print(f"   Total training samples: {len(all_training_data)}")

    texts = [t[0] for t in all_training_data]
    labels = [t[1] for t in all_training_data]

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
