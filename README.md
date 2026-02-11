# 💰 ExpenseBuddy

**ExpenseBuddy** is an AI-powered personal finance management system designed to make expense tracking effortless and insightful. It combines a modern web interface with advanced OCR receipt scanning and behavioral AI to help you understand your spending habits.

## 🚀 Key Features

- **Advanced OCR Receipt Scanning**: Instantly extract merchant name, total amount, and date from receipt images with high precision (even with noisy data!).
- **AI Behavioral Insights**: Detects late-night spending patterns, frequent merchants, and provides smart budget suggestions.
- **Interactive AI Assistant**: Chat with your data using the integrated Gemini-powered assistant to ask questions like *"How much did I spend on coffee this week?"*
- **Visual Analytics**: Beautiful charts and cards to visualize your income vs. expenses across different categories.
- **Smart Budgeting**: Set limits for categories and receive alerts when you're nearing your budget.

## 🛠️ Tech Stack

### **Frontend**
- **React (Vite)** with **TypeScript**
- **Tailwind CSS** for premium styling
- **Zustand** for state management
- **Lucide React** for iconography

### **Backend (API)**
- **Node.js** with **Express**
- **MongoDB Atlas** for data storage
- **Mongoose** (ODM)

### **ML Service (AI & OCR)**
- **Python (FastAPI)**
- **Tesseract OCR** for receipt scanning
- **Scikit-learn** for category prediction
- **Google Gemini API** for chatbot intelligence

## 📁 Project Structure

```text
├── client/          # React frontend application
├── server/          # Node.js backend API
├── ml-service/      # Python AI & OCR microservice
├── source/          # Design & Requirement documentation
└── .gitignore       # Git exclusion rules
```

## ⚙️ Quick Start

### 1. Prerequisites
- Node.js (v18+)
- Python (v3.9+)
- Tesseract OCR (installed on your OS)
- MongoDB Atlas account

### 2. Installation
Clone the repository and install dependencies in each folder:

```bash
# Frontend
cd client && npm install

# Backend
cd server && npm install

# ML Service
cd ml-service && pip install -r requirements.txt
```

### 3. Environment Setup
Create a `.env` file in the `server` and `ml-service` folders with your specific API keys and connection strings.

### 4. Running the App
Start all three services:
- **Client**: `npm run dev` (Port 5173)
- **Server**: `npm run dev` (Port 5000)
- **ML Service**: `python -m uvicorn main:app --reload` (Port 8000)

---
*Created with ❤️ by Ksaimanisha*
