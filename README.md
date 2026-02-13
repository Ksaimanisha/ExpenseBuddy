# 💰 ExpenseBuddy

**ExpenseBuddy** is an AI-powered personal finance management system designed to make expense tracking effortless and insightful. It combines a modern web interface with advanced OCR receipt scanning, behavioral AI, and secure authentication to help you master your finances.

## 🚀 Key Features

- **Advanced OCR Receipt Scanning**: Instantly extract merchant name, total amount, and date from receipt images with high precision using Tesseract OCR and intelligent parsing.
- **Secure JWT Authentication**: Full registration and login system with encrypted password storage and stateless JWT session management.
- **AI Behavioral Insights**: Detects spending patterns (like late-night shopping) and frequent merchants to provide smart budget suggestions.
- **Professional Data Export**: Generate and download professional **PDF** and **CSV** reports of your expenses directly from the Analytics dashboard.
- **Interactive AI Assistant**: Chat with your data using an integrated Gemini-powered assistant to ask questions like *"How much did I spend on coffee this week?"*
- **Visual Analytics**: Beautiful, interactive charts (Bar, Pie, Area) to visualize your income vs. expenses and category breakdowns.
- **Real-time Budget Alerts**: Set monthly limits and receive instant toast notifications the moment you cross your budget threshold.
- **Smart Categorization**: Automatically categorizes your expenses using machine learning based on merchant names and descriptions.

## 🛠️ Tech Stack

### **Frontend**
- **React (Vite)** with **TypeScript**
- **Tailwind CSS** for a premium, glassmorphic UI
- **Zustand** for lightweight state management
- **Recharts** for data visualization
- **Lucide React** for modern iconography
- **jsPDF & json2csv** for data reporting

### **Backend (API)**
- **Node.js** with **Express**
- **MongoDB Atlas** for secure cloud storage
- **Mongoose** (ODM) with robust connection handling
- **JWT (JsonWebToken)** for secure API access
- **Bcryptjs** for password hashing
- **Google Gemini Pro** for intelligent financial chat

### **ML Service (AI & OCR)**
- **Python (FastAPI)**
- **Tesseract OCR** for image-to-text processing
- **Scikit-learn** for automated expense categorization

## 📁 Project Structure

```text
├── client/          # React frontend application (Vite + TS)
├── server/          # Node.js backend API (JWT + Mongoose + Gemini)
├── ml-service/      # Python AI & OCR microservice (FastAPI + ML)
├── source/          # Design & Requirement documentation
└── .gitignore       # Git exclusion rules
```

## ⚙️ Quick Start

### 1. Prerequisites
- Node.js (v18+)
- Python (v3.9+)
- Tesseract OCR engine (installed on your system)
- MongoDB Atlas account (for cloud database)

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
Create `.env` files with the following keys:

**Backend (`server/.env`):**
```env
PORT=5000
MONGO_URI=your_mongodb_atlas_uri
JWT_SECRET=your_random_secret_key
GEMINI_API_KEY=your_google_ai_key
ML_SERVICE_URL=http://localhost:8000
```

**ML Service (`ml-service/.env`):**
```env
TESSERACT_CMD_PATH=path/to/tesseract.exe
```

### 4. Running the App
Start all three services to enable full functionality:
- **Client**: `npm run dev` (http://localhost:5173)
- **Server**: `npm run dev` (http://localhost:5000)
- **ML Service**: `python -m uvicorn main:app --port 8000 --reload`

---
*Developed with ❤️ by Ksaimanisha*
