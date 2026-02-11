# Smart Expense Tracker – Design Document

## 1. Introduction

### 1.1 Purpose
This Design Document describes the **overall system design** of the Smart Expense Tracker web application. It explains **how the system is structured, how components interact, and how design decisions support the PRD and App Flow**.

This document is intended for:
- Developers and AI agents
- Project guides and evaluators
- Final-year project documentation

---

### 1.2 Scope
The design covers:
- High-level system design
- Component-level design
- Data flow design
- AI/ML and OCR integration design
- Security and scalability considerations

---

## 2. Design Goals

- Modular and scalable architecture
- Clear separation of concerns
- Zero-cost deployment feasibility
- AI-powered but controllable logic
- Easy maintainability and extensibility

---

## 3. System Overview

### 3.1 System Type
- Web-based application
- Client–Server architecture
- Microservice-style ML integration

---

### 3.2 High-Level Components

1. Web Frontend (React)
2. Backend API Server (Node.js)
3. Database (MongoDB)
4. OCR Engine (Tesseract)
5. ML Prediction Service (FastAPI)
6. AI Expense Assistant Engine
7. Authentication Service (Firebase)

---

## 4. High-Level Architecture Design

### 4.1 Architectural Pattern
**Layered Architecture with Service Separation**

- Presentation Layer (Frontend)
- Application Layer (Backend APIs)
- Data Layer (Database)
- Intelligence Layer (ML + AI)

---

### 4.2 Component Interaction Flow

User → Frontend → Backend API → Database

For AI/ML features:
Frontend → Backend → ML/OCR Services → Backend → Frontend

---

## 5. Component-Level Design

---

### 5.1 Frontend Design

**Responsibilities:**
- User interaction
- Data visualization
- File upload (receipts)
- Chat interface

**Key Modules:**
- Authentication module
- Dashboard module
- Expense module
- Analytics module
- Budget module
- AI Assistant module

---

### 5.2 Backend Design

**Responsibilities:**
- Business logic
- Data validation
- Budget calculations
- Analytics aggregation
- Orchestration of OCR and ML services

**Core Modules:**
- Auth middleware
- Expense controller
- Budget controller
- Analytics engine
- AI intent analyzer

---

### 5.3 Database Design

- NoSQL document-based design
- User-centric data isolation
- Indexed for analytics queries

Refer to Backend Schema document for detailed schemas.

---

### 5.4 OCR Design

**Design Approach:**
- Receipt image processed asynchronously
- Text extraction using Tesseract OCR
- Rule-based parsing for structured fields

**Fallback:**
- Manual correction UI if OCR confidence is low

---

### 5.5 Smart Category Prediction (ML Design)

**Design Approach:**
- Pre-trained Naive Bayes text classification model
- Input: merchant name / description
- Output: category + confidence score

**Integration:**
- Backend calls ML API
- Prediction auto-filled in expense form
- User can override

---

### 5.6 AI Expense Assistant Design

**Design Type:** Hybrid AI Model

- Rule-based logic for intent handling and calculations
- Optional LLM for natural language responses

**Flow:**
User Query → Intent Analyzer → Expense Engine → Response Generator

---

## 6. Data Flow Design

### 6.1 Expense Creation Flow

1. User enters expense / uploads receipt
2. OCR (if applicable) extracts data
3. ML predicts category
4. Backend validates and stores data
5. Analytics and budgets updated

---

### 6.2 AI Query Flow

1. User asks a question
2. Intent classified
3. Database queried
4. Result converted to natural language
5. Response returned to UI

---

## 7. Security Design

- Firebase-based authentication
- JWT-based authorization
- User-level data access enforcement
- No sensitive data stored on frontend

---

## 8. Performance & Scalability Design

- Lazy loading frontend routes
- Indexed database queries
- Separate ML service for scalability

---

## 9. Error Handling & Reliability

- Graceful fallback for OCR failures
- Manual override for ML predictions
- Friendly error messages

---

## 10. Design Constraints

- Free-tier services only
- Limited user load (college demo)
- No real bank integration

---

## 11. Future Enhancements (Design-Ready)

- Bank statement imports
- Advanced AI insights
- Multi-user shared budgets
- Mobile app extension

---

## 12. Conclusion

This design ensures:
- Alignment with PRD and App Flow
- Clear implementation path
- High evaluation impact
- Industry-standard design practices

---

**End of Design Document**

