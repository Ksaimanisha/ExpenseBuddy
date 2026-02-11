# Smart Expense Tracker – Backend Schema & Data Model

## 1. Purpose of This Document
This document defines the **backend data schema and data models** for the Smart Expense Tracker web application. It serves as a **single source of truth** for:
- Database design
- Backend development
- ML & OCR integration
- API implementation

The schema is **fully aligned with the PRD, App Flow, and Tech Stack**.

---

## 2. Database Overview

### 2.1 Database Type
**NoSQL Database – MongoDB (Atlas Free Tier)**

### 2.2 Design Principles
- User-centric data isolation
- Flexible schema for OCR & AI data
- Scalable and analytics-friendly
- Easy integration with ML services

---

## 3. Core Collections Overview

| Collection Name | Purpose |
|---------------|--------|
| users | User profile & preferences |
| expenses | All expense transactions |
| categories | Expense categories |
| budgets | Budget definitions & usage |
| receipts | OCR receipt metadata |
| chat_sessions | AI assistant interactions |
| alerts | Budget & system alerts |

---

## 4. Collection Schemas (Detailed)

---

## 4.1 Users Collection

**Collection:** `users`

```json
{
  "_id": "ObjectId",
  "firebase_uid": "string",
  "name": "string",
  "email": "string",
  "created_at": "date",
  "preferences": {
    "currency": "INR",
    "monthly_budget": 0,
    "default_categories": ["Food", "Travel"]
  }
}
```

**Notes:**
- `firebase_uid` links Firebase Auth with backend
- No password stored (security best practice)

---

## 4.2 Categories Collection

**Collection:** `categories`

```json
{
  "_id": "ObjectId",
  "user_id": "ObjectId",
  "name": "string",
  "type": "Expense | Income",
  "created_at": "date",
  "is_system": true
}
```

**Notes:**
- System categories are preloaded
- Users can add custom categories

---

## 4.3 Expenses Collection (Core Collection)

**Collection:** `expenses`

```json
{
  "_id": "ObjectId",
  "user_id": "ObjectId",
  "amount": 250,
  "category": "Food",
  "merchant": "Zomato",
  "payment_mode": "UPI | Cash | Card",
  "date": "date",
  "notes": "string",
  "source": "manual | ocr",
  "receipt_id": "ObjectId",
  "ml_confidence": 0.92,
  "created_at": "date"
}
```

**Notes:**
- `source` indicates OCR/manual entry
- `ml_confidence` stores category prediction confidence

---

## 4.4 Receipts Collection (OCR Module)

**Collection:** `receipts`

```json
{
  "_id": "ObjectId",
  "user_id": "ObjectId",
  "image_url": "string",
  "raw_text": "string",
  "extracted_data": {
    "amount": 0,
    "merchant": "string",
    "date": "date"
  },
  "status": "processed | failed",
  "created_at": "date"
}
```

**Notes:**
- Raw OCR text stored for debugging & evaluation
- Linked to expenses via `receipt_id`

---

## 4.5 Budgets Collection

**Collection:** `budgets`

```json
{
  "_id": "ObjectId",
  "user_id": "ObjectId",
  "category": "Food",
  "monthly_limit": 3000,
  "used_amount": 2100,
  "month": "2026-02",
  "alert_80_sent": true,
  "alert_100_sent": false
}
```

**Notes:**
- Supports category-wise budgets
- Enables alert tracking

---

## 4.6 Alerts Collection

**Collection:** `alerts`

```json
{
  "_id": "ObjectId",
  "user_id": "ObjectId",
  "type": "BUDGET_WARNING | BUDGET_EXCEEDED",
  "message": "string",
  "created_at": "date",
  "is_read": false
}
```

---

## 4.7 Chat Sessions Collection (AI Assistant)

**Collection:** `chat_sessions`

```json
{
  "_id": "ObjectId",
  "user_id": "ObjectId",
  "intent": "EXPENSE_SUM | BUDGET_CHECK",
  "question": "string",
  "response": "string",
  "created_at": "date"
}
```

**Notes:**
- Used for analytics, not long-term storage
- No sensitive data stored

---

## 5. Relationships (Logical)

- User → Expenses (1-to-many)
- User → Budgets (1-to-many)
- Expense → Receipt (1-to-1 optional)
- User → Chat Sessions (1-to-many)

---

## 6. Indexing Strategy

Recommended Indexes:
- expenses.user_id + date
- budgets.user_id + month
- receipts.user_id

Improves performance for analytics queries.

---

## 7. Data Validation Rules

- Amount must be > 0
- Category must exist
- Date cannot be future date
- User ownership verified on every query

---

## 8. Security Considerations

- No passwords stored
- Firebase UID mapping
- User-level access enforcement
- Receipt URLs protected

---

## 9. ML & AI Integration Points

- Merchant field → Category prediction model
- Expense history → AI assistant analytics
- Receipts → OCR extraction pipeline

---

## 10. Future Extensions (Out of Scope)

- Bank transaction imports
- Multi-currency support
- Shared budgets

---

## 11. Final Note

This backend schema:
- Fully supports OCR, AI, ML, and analytics features
- Is scalable and flexible
- Is optimized for student-level implementation
- Can be directly implemented using MongoDB + Mongoose

---

**End of Backend Schema Document**

