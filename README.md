# 📈 Personal Finance & Alpha Tracker

A modern, high-performance web application designed for retail investors who want complete control over their personal finances and a deep dive into computing their portfolio's *Alpha*.

## 💡 The Problem Statement

For retail investors, successfully managing personal finances and calculating genuine **Alpha** (market outperformance relative to a benchmark index) is incredibly difficult. Traditional brokerage platforms provide raw stock balances safely, but don't account for external banking deposits/expenses or personal accounting layers. Most tools either focus purely on passive budgeting *or* abstract trading, leaving individuals without a single, consolidated dashboard to answer: *"How much am I actually outperforming the market considering all of my cash inflows and outflows?"*

This application bridges that gap, empowering investors with clear, actionable insights.

## 🛠 Tech Stack

This project was built focusing on modern engineering practices, scalable component design, and seamless performance.

- **Frontend Framework:** React (scaffolded with Vite)
- **Styling:** Tailwind CSS (Modern premium aesthetics, dark mode, glassmorphism UI)
- **Backend & Database:** Firebase v10+ (Firestore NoSQL Database)
- **Authentication:** Firebase Authentication
- **State Management:** React Context API (via custom hooks)
- **Routing:** React Router v6

## ✨ Features

- **Real-Time CRUD Operations:** Built atop Firestore, transactions and dynamic asset values update near instantly and scale effortlessly.
- **Secure Authentication:** Complete implementation of `ProtectedRoutes` via React Router to guarantee user session isolation and privacy.
- **Performance Optimized:** 
  - Code-splitting with **React Lazy Loading & Suspense** separates hefty analytics pages out of the initial Javascript bundle payload. 
  - Strategic usage of **React's `useMemo`** to permanently cache mathematically heavy portfolio calculations—preventing aggressive re-renders during standard UI interactions.
- **Modern Premium Design:** A highly immersive Tailwind interface boasting responsive grid layouts, ambient CSS blur-gradients, and animated icons.

## 🚀 Setup Instructions

Follow these steps to run the application locally on your machine.

### Prerequisites
- Node.js (v18+)
- A [Google Firebase Account](https://firebase.google.com/)

### 1. Clone the repository
```bash
# Clone the repository to your local machine
git clone https://github.com/your-username/personal-finance-alpha-tracker.git
cd personal-finance-alpha-tracker
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Firebase Configuration
1. Go to your Firebase Console.
2. Create a new Web App, enable **Firestore Database** and **Authentication** (Email/Password).
3. Find your Firebase SDK Config Object.
4. Navigate to `src/services/firebase.js` in your text editor and replace the placeholder configuration constants with your actual API credentials.

### 4. Run the Development Server
```bash
npm run dev
```

The application should now be running locally at `http://localhost:5173`. Open it in your browser and start tracking!
