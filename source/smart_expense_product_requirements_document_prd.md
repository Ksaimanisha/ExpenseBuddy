# Product Requirements Document (PRD)

## Product Name
**SmartExpense – AI‑Powered Expense Tracking Web Application**

## Document Version
- Version: 1.0
- Date: 10 Feb 2026
- Prepared For: Development Team / AI Agent (Google Antigravity or equivalent)

---

## 1. Purpose of This Document
This PRD defines the complete functional, technical, and non‑functional requirements for **SmartExpense**, a fully web‑based expense tracking application.  

The goal of this document is to provide **clear, unambiguous, and implementation‑ready requirements** so that a development team or AI agent can build the system end‑to‑end **without missing any feature, logic, or constraint**.

This project is designed as a **college final‑year project**, but with **real‑world architecture, AI features, and industry‑level thinking**.

---

## 2. Product Vision
SmartExpense aims to simplify personal expense management by combining:
- Automated receipt scanning (OCR)
- Machine‑learning‑based category prediction
- A hybrid AI chatbot for natural‑language expense analysis

Instead of manually entering and analyzing expenses, users can:
- Upload receipts
- Let the system extract data automatically
- Ask questions in plain English
- Receive intelligent insights and suggestions

---

## 3. Target Users
Primary users:
- College students
- Hostel students
- First‑time expense tracking users

Secondary users:
- Young professionals
- Budget‑conscious individuals

---

## 4. Scope

### In Scope
- Fully web‑based application (NO Android/iOS native apps)
- Cloud‑hosted backend and database
- AI and ML features as described

### Out of Scope
- Bank account auto‑syncing
- Credit score calculation
- Enterprise or multi‑tenant accounting

---

## 5. High‑Level System Architecture

### Architecture Style
**Modular Microservice‑Inspired Architecture**

### Components
1. Web Frontend (SPA)
2. Core Backend API
3. OCR & ML Microservice
4. Database & Authentication
5. AI Chat Assistant Layer

---

## 6. Technology Stack (Mandatory Recommendation)

### Frontend
- Framework: React.js + TypeScript
- App Framework: Next.js (preferred) or Vite
- Styling: Tailwind CSS
- UI Components: shadcn/ui or Material UI
- Charts: Recharts / Chart.js
- State Management: Zustand or Redux Toolkit
- Data Fetching: TanStack Query
- File Uploads: react‑dropzone

### Backend (Core API)
- Runtime: Node.js (TypeScript)
- Framework: Fastify or Express
- API Style: REST
- Authentication: Supabase Auth (JWT‑based)
- File Handling: Presigned URLs to storage

### ML & OCR Microservice
- Language: Python 3.10+
- Framework: FastAPI
- OCR: Tesseract (pytesseract) OR Google ML Kit / Cloud Vision
- ML: scikit‑learn
- Model Persistence: joblib

### Database & Storage
- Primary Database: PostgreSQL (Supabase)
- Authentication: Supabase Auth
- File Storage: Supabase Storage (private bucket)
- Cache / Jobs (Optional): Redis

### AI / NLP
- Rule‑based intent & calculation engine (mandatory)
- LLM API (optional, hybrid usage only)

---

## 7. Feature Requirements

---

## FEATURE 1: Receipt Scanner (OCR) – HIGH PRIORITY

### Description
Users can upload or drag‑and‑drop receipt images. The system scans the receipt and extracts key expense details automatically.

### Supported Inputs
- JPG, PNG, JPEG
- Camera‑captured receipts

### Extracted Fields (Mandatory)
- Total amount paid
- Merchant / Store name
- Transaction date
- Currency
- Raw receipt text (stored internally)

### OCR Processing Flow
1. User uploads receipt
2. Image stored in secure cloud storage
3. OCR service processes image
4. Text extracted and post‑processed
5. Key fields identified using regex + heuristics
6. Structured data returned to frontend

### Pre‑Processing Steps (Must Implement)
- Image resizing (300 DPI)
- Grayscale conversion
- Noise removal
- Deskewing
- Thresholding

### Post‑Processing Logic
- Amount detection via largest numeric + currency match
- Date detection via multi‑pattern parsing
- Merchant detection via top‑line heuristic + fuzzy match

### UX Requirements
- Show preview of extracted data
- Allow user to edit extracted values
- Confirm before saving

### Category Missing Rule (Critical Requirement)
If no category is detected:
- Show a mandatory popup
- User must select or create a category
- Expense cannot be saved without category confirmation

---

## FEATURE 2: AI Expense Assistant (Chatbot)

### Description
A natural‑language assistant that allows users to query their expense data conversationally.

### Example Queries
- "How much did I spend on food last week?"
- "Can I afford a ₹500 movie today?"
- "Why is my spending high this month?"
- "Which category should I reduce?"

### Hybrid AI Model (MANDATORY)
- Rule‑based logic for all calculations
- LLM used only for natural‑language response generation

### Intent Categories
- EXPENSE_SUM
- BUDGET_CHECK
- COMPARISON
- SUGGESTION
- ANALYSIS

### Processing Flow
1. User submits text
2. Intent analyzer classifies query
3. Entities extracted (dates, category, amount)
4. Rule engine queries database
5. Result computed deterministically
6. Optional LLM formats final response

### Privacy Constraint (Mandatory)
- No raw receipts or PII sent to LLM
- Only aggregated numeric data allowed
- Chat history not stored permanently

---

## FEATURE 3: Smart Category Prediction (ML‑Based)

### Description
Automatically predicts expense category based on merchant and description.

### ML Model
- Model: Multinomial Naive Bayes
- Input: Merchant name + description
- Output: Category + confidence score

### Training Data
- 200–500 pre‑labeled merchant records minimum
- Includes common campus & online merchants

### Prediction Flow
1. Expense created or OCR completed
2. Merchant name extracted
3. Model predicts category
4. Category auto‑filled
5. Confidence displayed
6. User can override

### Learning Loop
- User overrides logged
- Corrections used in future retraining

---

## FEATURE 4: Core Expense Management

### Manual Expense Entry
- Amount
- Category
- Date
- Payment mode
- Notes

### Category Management
- Create / edit / delete categories
- Color‑coded categories

### Summaries
- Daily
- Weekly
- Monthly

---

## FEATURE 5: Analytics & Visualization

### Charts (Mandatory)
- Pie chart: Category‑wise spend
- Bar chart: Daily spending
- Line graph: Monthly trends

### Behavioral Insights
- Weekend vs weekday spending
- Time‑based spending
- Campus vs outside expenses

### Comparative Analysis
- This month vs last month
- Category growth/reduction

---

## FEATURE 6: Budgeting & Alerts

### Budget Setup
- Monthly budget per category

### Alerts
- 80% budget usage warning
- Budget exceeded alert

### Smart Suggestions
- Overspending alerts
- Saving recommendations

### Dynamic Budget Adjustment
- Suggest next month’s budget based on past data

---

## 8. Functional Requirements Summary
- User authentication
- Receipt OCR
- Expense CRUD
- ML‑based categorization
- AI chatbot queries
- Budget alerts
- Analytics dashboards

---

## 9. Non‑Functional Requirements

### Performance
- OCR response < 5 seconds (average)
- Chat responses < 1 second (rule‑based)

### Security
- HTTPS only
- JWT authentication
- Access control per user

### Privacy
- No LLM data leakage
- User‑controlled data

### Scalability
- Independent scaling of OCR & ML services

### Maintainability
- Modular services
- Dockerized deployment

---

## 10. Testing Requirements
- Unit tests (backend + ML)
- Integration tests (OCR → Expense flow)
- E2E tests (critical user journeys)

---

## 11. Deployment Requirements
- Frontend: Vercel
- Backend: Render / Railway
- ML Service: Separate container
- Database: Supabase

---

## 12. Success Metrics
- OCR accuracy ≥ 85%
- Category prediction accuracy ≥ 80%
- User task completion without manual entry

---

## 13. Assumptions & Constraints
- Internet connectivity required
- OCR accuracy depends on receipt quality
- LLM usage is optional and rate‑limited

---

## 14. Final Note
This PRD represents the **complete and final scope** of SmartExpense. All features, flows, privacy rules, and technical constraints described above **must be implemented as‑is** unless explicitly revised.

This document is suitable for:
- Human developers
- AI coding agents
- Academic project evaluation

---

END OF DOCUMENT

