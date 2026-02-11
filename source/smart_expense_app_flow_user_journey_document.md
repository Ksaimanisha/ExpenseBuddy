# SmartExpense – App Flow & User Journey Document

(Aligned 100% with the approved PRD)

---

## 1. Purpose of This Document
This document describes the **complete application flow** of SmartExpense from the user’s point of view. It explains **how a user moves through the app**, what happens at each step, and how all major features defined in the PRD are connected.

This file can be directly used for:
- Development reference
- AI agent execution (Google Antigravity, etc.)
- Viva explanation
- UX / UI design planning

---

## 2. High-Level App Flow (Overview)

1. Landing Page
2. Authentication (Login / Signup)
3. Dashboard (Home)
4. Add Expense (Manual / Receipt OCR)
5. Category Prediction & Confirmation
6. Expense Saved
7. Analytics & Reports
8. Budget & Alerts
9. AI Expense Assistant (Chatbot)
10. Settings & Profile

---

## 3. Detailed App Flow (Step-by-Step)

---

## FLOW 1: Landing Page → Authentication

### 3.1 Landing Page
**Purpose:** Introduce the product

**Elements:**
- App name & tagline
- Short feature highlights
  - Scan receipts
  - AI expense assistant
  - Smart categorization
- Login button
- Sign up button

➡️ User clicks **Login** or **Sign Up**

---

### 3.2 Authentication Flow
**Purpose:** Secure user access

**Steps:**
1. User enters email & password
2. Supabase Auth validates credentials
3. JWT token generated
4. User session created

**Outcomes:**
- Success → Redirect to Dashboard
- Failure → Error message

---

## FLOW 2: Dashboard (Home Screen)

### 3.3 Dashboard Overview
**Purpose:** Central control panel

**Components:**
- Total expenses (current month)
- Category-wise summary
- Remaining budget
- Recent expenses list
- Quick action buttons
  - Add Expense
  - Scan Receipt
  - Open Chat Assistant

---

## FLOW 3: Add Expense (Manual Entry)

### 3.4 Manual Expense Entry

**Steps:**
1. User clicks "Add Expense"
2. Form displayed with fields:
   - Amount
   - Date
   - Category
   - Payment mode
   - Notes
3. User submits form

**System Actions:**
- Validate inputs
- Save expense to database
- Update dashboard metrics

➡️ Redirect to Dashboard

---

## FLOW 4: Add Expense (Receipt OCR – Core Feature)

### 3.5 Receipt Upload

**Steps:**
1. User clicks "Scan Receipt"
2. Drag & drop or upload image
3. Image preview shown
4. Upload to secure storage

---

### 3.6 OCR Processing

**System Actions (Backend):**
1. Preprocess image
2. Run OCR (Tesseract)
3. Extract raw text
4. Identify:
   - Amount
   - Merchant name
   - Date
5. Return structured data

---

### 3.7 OCR Review Screen

**UI Elements:**
- Extracted amount (editable)
- Extracted merchant name (editable)
- Extracted date (editable)
- Predicted category (if available)

---

### 3.8 Category Confirmation (CRITICAL FLOW)

**Logic:**
- If category is predicted with confidence:
  - Show confidence score
- If category is missing or low confidence:
  - Mandatory popup
  - User must select or create category

⚠️ Expense cannot be saved without category confirmation

---

### 3.9 Expense Save

**Steps:**
1. User confirms details
2. Expense saved
3. Receipt linked to expense
4. Dashboard updated

➡️ Redirect to Dashboard

---

## FLOW 5: Smart Category Prediction (ML)

### 3.10 Category Prediction Flow

**Trigger Points:**
- OCR completed
- Manual expense created

**System Actions:**
1. Merchant name sent to ML service
2. Naive Bayes model predicts category
3. Confidence score returned
4. Category auto-filled

**User Control:**
- User can override
- Override logged for retraining

---

## FLOW 6: Analytics & Visualization

### 3.11 Reports Screen

**Available Views:**
- Pie chart (category-wise)
- Bar chart (daily spending)
- Line graph (monthly trend)

**Filters:**
- Date range
- Category

---

### 3.12 Behavioral Insights

**Shown Automatically:**
- Weekend vs weekday spending
- Time-based spending patterns
- High-spend categories

---

## FLOW 7: Budget & Alerts

### 3.13 Budget Setup

**Steps:**
1. User sets monthly budget per category
2. Budget saved

---

### 3.14 Budget Monitoring

**System Logic:**
- Track spending in real time
- Trigger alerts at:
  - 80% usage
  - 100% exceeded

**Alert Types:**
- In-app notification
- Dashboard warning

---

## FLOW 8: AI Expense Assistant (Chatbot)

### 3.15 Chat Interface

**UI Elements:**
- Chat input box
- Chat bubbles
- Suggested questions

---

### 3.16 Chat Processing Flow

1. User enters natural language query
2. Intent detected
3. Entities extracted
4. Rule engine runs calculations
5. Optional LLM formats response
6. Response shown to user

⚠️ Calculations are NEVER done by LLM

---

## FLOW 9: Settings & Profile

### 3.17 User Settings

**Options:**
- Manage categories
- Budget preferences
- Data export (CSV)
- Demo mode toggle

---

## FLOW 10: Offline Demo Mode (Academic Safety)

### 3.18 Demo Mode Flow

**Purpose:** Safe viva demonstration

**Behavior:**
- Uses preloaded sample data
- OCR uses mock results
- Chatbot uses static responses
- No internet required

---

## 4. Error & Edge Case Flows

### Common Scenarios
- OCR fails → fallback to manual entry
- Missing fields → mandatory user input
- ML confidence low → manual confirmation
- Network error → retry or demo mode

---

## 5. End-to-End User Journey Summary

1. User signs up
2. Uploads receipt
3. OCR extracts data
4. Category auto-predicted
5. User confirms expense
6. Views analytics
7. Sets budget
8. Uses AI assistant for insights

---

## 6. Key Design Principles
- User always in control
- AI assists, never forces
- Accuracy over automation
- Privacy-first architecture

---

END OF DOCUMENT

