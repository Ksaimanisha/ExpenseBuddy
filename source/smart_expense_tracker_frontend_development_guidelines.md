# Smart Expense Tracker – Frontend Development Guidelines

## 1. Purpose of This Document
This document defines **frontend development guidelines** for the Smart Expense Tracker web application. It is designed to ensure:
- Consistent UI/UX across the application
- Alignment with the approved PRD and App Flow
- Easy handoff to AI agents or developers
- Clean, maintainable, and scalable frontend code

This file acts as a **single source of truth** for frontend implementation.

---

## 2. Frontend Architecture Overview

### 2.1 Architecture Style
- Single Page Application (SPA)
- Component-based architecture
- Mobile-first responsive design

### 2.2 Technology Stack
- Framework: React.js (TypeScript)
- Styling: Tailwind CSS
- State Management: Redux Toolkit / Zustand
- API Communication: Axios
- Charts: Recharts / Chart.js

---

## 3. Design Principles (Must Follow)

### 3.1 Simplicity
- Avoid cluttered screens
- Show only necessary information
- Progressive disclosure for advanced features

### 3.2 Consistency
- Same button styles across app
- Same color usage for alerts and categories
- Consistent typography

### 3.3 Accessibility
- Proper contrast ratios
- Keyboard navigable forms
- Clear error and helper messages

---

## 4. Global UI Guidelines

### 4.1 Layout
- Top navigation bar
- Left-side navigation (desktop)
- Bottom navigation (mobile)
- Content area with cards

### 4.2 Color System

| Purpose | Color Type |
|-------|------------|
| Primary | Neutral / Blue / Green |
| Success | Green |
| Warning | Yellow |
| Error | Red |
| Info | Blue |

Budget alerts:
- 80% usage → Yellow
- 100% exceeded → Red

---

### 4.3 Typography
- Headings: Bold, clear hierarchy
- Body text: Simple, readable font
- Numbers: Emphasized for amounts

---

## 5. Component Guidelines

### 5.1 Button Components
- Primary action: solid button
- Secondary action: outline button
- Disabled state required
- Loading state required

---

### 5.2 Form Components
- Label above input
- Inline validation messages
- Required fields clearly marked

Used for:
- Manual expense entry
- Budget setup
- Category management

---

### 5.3 Card Components
Used for:
- Expense summary
- Analytics blocks
- Budget overview

Rules:
- Rounded corners
- Subtle shadow
- Clear separation of data

---

## 6. Screen-wise UI Guidelines

### 6.1 Authentication Screens
- Minimal design
- Email/password + Google login
- Clear error messages

---

### 6.2 Dashboard Screen
Must include:
- Total spent (current month)
- Remaining budget
- Category summary
- Recent expenses list

Data priority:
1. Financial overview
2. Alerts
3. Navigation shortcuts

---

### 6.3 Manual Expense Entry Screen

Fields:
- Amount (mandatory)
- Date (default: today)
- Merchant name
- Category (auto-filled if predicted)
- Notes (optional)

Behavior:
- Auto-focus on amount
- Category editable

---

### 6.4 Receipt Scanner Screen

UI Elements:
- Upload / drag-and-drop area
- Image preview
- Scanning progress indicator

Post-scan behavior:
- Pre-filled expense form
- Highlight extracted fields
- Category confirmation popup if missing

---

### 6.5 AI Expense Assistant Screen

Chat UI:
- Chat bubbles
- Timestamp optional
- Typing indicator

Rules:
- No sensitive data shown in chat history
- Clear fallback responses

---

### 6.6 Analytics & Reports Screen

Charts:
- Pie chart (category-wise)
- Line graph (monthly trend)
- Bar chart (daily spending)

Controls:
- Date range selector
- Category filter

---

### 6.7 Budget & Alerts Screen

Must show:
- Current budget
- Used amount
- Remaining amount

Visual cues:
- Progress bar
- Color-based alerts

---

## 7. State Management Guidelines

### 7.1 Global State
Store:
- Auth state
- Expenses list
- Budget info
- Categories

### 7.2 Local State
Use for:
- Form inputs
- Modals
- Temporary UI states

---

## 8. API Integration Guidelines

- Centralized API service layer
- Handle loading and error states
- Retry logic for network failure

---

## 9. Error Handling & Empty States

### 9.1 Error Handling
- User-friendly error messages
- No technical jargon

### 9.2 Empty States
Examples:
- No expenses added yet
- No data for selected period

Include:
- Illustration or icon
- Call-to-action

---

## 10. Performance Guidelines

- Lazy load routes
- Optimize images (receipts)
- Avoid unnecessary re-renders

---

## 11. Security & Privacy (Frontend)

- Never store tokens in localStorage (use secure storage)
- Do not log sensitive data
- Clear session data on logout

---

## 12. Testing Guidelines

- Unit tests for components
- Manual testing for flows
- Cross-browser testing

---

## 13. Final Notes

These frontend guidelines ensure:
- Consistency across screens
- Alignment with backend and ML flows
- High-quality user experience
- Smooth AI agent or developer execution

---

**End of Frontend Guidelines Document**

