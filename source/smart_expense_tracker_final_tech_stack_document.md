# Smart Expense Tracker – Final Tech Stack

## 1. Overview
This document defines the **final technology stack** for the Smart Expense Tracker web application, derived strictly from the approved **PRD** and **App Flow** documents. The stack is selected to ensure:
- Zero or minimal cost
- Feasibility for a college final-year project
- Strong AI/ML impression in evaluation
- Clear separation of concerns
- Easy handoff to AI agents or developers

---

## 2. Architecture Style
**Web-based, Modular, Service-Oriented Architecture**

- Frontend: Single Page Application (SPA)
- Backend: RESTful API
- ML: Separate microservice
- Database: Cloud-hosted NoSQL
- Auth & Storage: Managed services

---

## 3. Frontend Technology Stack

### 3.1 Framework
**React.js (with TypeScript)**

**Responsibilities:**
- Authentication UI
- Dashboard & analytics views
- Expense entry forms
- Receipt upload & preview
- AI chatbot interface
- Budget alerts & notifications

**Justification:**
- Component-based architecture
- Scalable and industry-standard
- Excellent support for charts and state management

---

### 3.2 Styling & UI
**Tailwind CSS**

- Utility-first CSS
- Fast UI development
- Clean, modern design
- No additional cost

---

### 3.3 State Management
**Redux Toolkit / Zustand**

Used for:
- User authentication state
- Expense and budget data
- Session-level chat state

---

### 3.4 Data Visualization
**Recharts / Chart.js**

Used for:
- Pie charts (category-wise expenses)
- Bar charts (daily spending)
- Line graphs (monthly trends)

---

### 3.5 Supporting Libraries
- Axios (API communication)
- React Hook Form (form handling)
- Day.js (date/time processing)
- React Dropzone (file upload)

---

## 4. Backend Technology Stack

### 4.1 Runtime & Framework
**Node.js + Express.js**

**Responsibilities:**
- REST API endpoints
- Business logic execution
- Expense CRUD operations
- Budget calculations
- Analytics aggregation
- AI assistant intent routing
- OCR data processing

**Justification:**
- Simple, lightweight, and exam-friendly
- Strong ecosystem
- Easy integration with ML services

---

### 4.2 API Style
**RESTful APIs**

- Clear endpoints
- Easy debugging
- Compatible with AI agents

---

## 5. Database Layer

### 5.1 Database
**MongoDB Atlas (Free Tier)**

**Collections:**
- users
- expenses
- budgets
- categories
- ocr_logs
- chat_sessions

**Justification:**
- Flexible schema for OCR data
- JSON-like document structure
- Scalable and cloud-ready

---

### 5.2 ODM
**Mongoose**

Used for:
- Schema definition
- Data validation
- Query abstraction

---

## 6. Authentication & Security

### 6.1 Authentication
**Firebase Authentication**

Features:
- Email & password login
- Google OAuth
- Secure token-based authentication

---

### 6.2 Authorization
- JWT tokens
- User-level data isolation

---

## 7. Receipt Scanner (OCR)

### 7.1 OCR Engine
**Tesseract OCR (Open Source)**

**Flow:**
1. User uploads receipt image
2. Image pre-processing
3. OCR text extraction
4. Regex & rule-based parsing
5. Extracted fields: amount, merchant, date

---

### 7.2 Optional (Future Scope)
**Google Vision API** (mentioned but not mandatory)

---

## 8. AI Expense Assistant (Chatbot)

### 8.1 Architecture
**Hybrid Model**
- Rule-based logic for calculations
- Optional LLM for natural language responses

---

### 8.2 Intent Analysis
**Rule-based NLP**

Examples:
- "How much did I spend" → EXPENSE_SUM
- "Can I afford" → BUDGET_CHECK
- "Compare last month" → COMPARISON

---

### 8.3 LLM (Optional)
**OpenAI / Gemini API (Free Tier)**

Used only for:
- Response phrasing
- Suggestions
- Explanations

Not used for calculations.

---

## 9. Smart Category Prediction (ML Module)

### 9.1 Language & Framework
- Python
- scikit-learn

---

### 9.2 Model
**Naive Bayes Classifier**

Input:
- Merchant name / description

Output:
- Predicted category
- Confidence score

---

### 9.3 ML API
**FastAPI**

Endpoints:
- /predict-category
- /train-model

Backend consumes this service.

---

## 10. Budget & Alerts System

### 10.1 Logic Location
Backend (Node.js)

### 10.2 Rules
- 80% budget usage alert
- 100% exceeded alert
- Category-wise monitoring

### 10.3 Notification Type
- In-app alerts
- Chatbot messages

---

## 11. Analytics & Insights Engine

### 11.1 Analytics
- Monthly & weekly summaries
- Category-wise breakdown
- Time-based spending analysis

### 11.2 Insights
Rule-based insight generation:
- Spending increase/decrease
- Category overuse detection

---

## 12. Hosting & Deployment (Zero Cost)

| Layer | Platform |
|------|--------|
| Frontend | Vercel |
| Backend | Render / Railway |
| ML API | Render |
| Database | MongoDB Atlas |
| Auth | Firebase |
| Storage | Firebase Storage |

---

## 13. Development & Tools

- GitHub (version control)
- VS Code (development)
- Postman (API testing)
- Docker (optional / future scope)

---

## 14. Final Note
This tech stack is:
- Fully aligned with the PRD and App Flow
- Zero-cost and student-friendly
- AI/ML-powered
- Scalable and real-world applicable
- Suitable for implementation by AI agents or developers

---

**End of Document**

