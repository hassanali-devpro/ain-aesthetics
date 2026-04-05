# Ain Aesthetics Clinic Management System

A high-performance, specialized clinical operations portal designed for **Ain Aesthetics**. This system streamlines patient management, treatment workflows, and financial oversight for modern aesthetic clinics.

## 🚀 Overview

The Ain Aesthetics Portal is a secure, role-based management hub that bridges the gap between patient needs and clinical precision. It empowers medical practitioners with real-time data and AI-driven insights.

## ✨ Key Features

### 📅 Advanced Appointment Engine
- **Full Lifecycle Management**: Streamlined booking, editing, and completion workflows.
- **Smart Scheduling**: 30-minute interval slot management.
- **Notification Center**: Instant confirmation via WhatsApp and Direct SMS.
- **Financial Accuracy**: Integrated discount management and professional receipt generation.

### 🧠 Clinical AI Assistant
- **Gemini Integration**: Powered by Google Gemini 2.5 Flash via Genkit.
- **History Analysis**: Analyzes patient medical history to suggest relevant clinical follow-up questions.
- **Condition Indicators**: Identifies potential medical conditions for thorough pre-treatment assessment.

### 📊 Super Admin Finance Hub
- **Revenue Analytics**: Real-time tracking of completed treatment revenue.
- **Performance Metrics**: Automatic calculation of average revenue per patient.
- **Data Visualization**: Interactive charts for daily revenue trends using Recharts.

### 🔐 Enterprise Security
- **Role-Based Access Control (RBAC)**: Distinct permissions for `Admin` and `Super Admin` roles.
- **Authorized Personnel Only**: Strictly controlled staff directory with invitation-only registration.
- **Session Persistence**: Automatic logout on tab/window closure to ensure clinical data privacy.

## 🛠 Technology Stack

- **Framework**: [Next.js 15](https://nextjs.org/) (App Router)
- **Frontend**: [React 19](https://react.dev/), [TypeScript](https://www.typescriptlang.org/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/), [Shadcn UI](https://ui.shadcn.com/)
- **Database**: [Firebase Firestore](https://firebase.google.com/docs/firestore) (Real-time NoSQL)
- **Authentication**: [Firebase Authentication](https://firebase.google.com/docs/auth)
- **Generative AI**: [Firebase Genkit](https://firebase.google.com/docs/genkit) with **Google Gemini 2.5 Flash**
- **Icons**: [Lucide React](https://lucide.dev/)

## 📡 API Usage

- **Firebase SDK**: Handles all client-side data mutations, real-time subscriptions, and secure authentication.
- **Genkit Google AI Plugin**: Interface for calling the `gemini-2.5-flash` model for medical history analysis.
- **Browser Web APIs**: Utilizes `window.print()` for receipts and `wa.me`/`sms:` protocols for patient notifications.

## ⚙️ Setup & Installation

1. **Environment Variables**:
   - Copy `.env.example` to `.env`.
   - Populate your Firebase configuration and Gemini API Key.

2. **Install Dependencies**:
   ```bash
   npm install
   ```

3. **Development Mode**:
   ```bash
   npm run dev
   ```

---
*Powered by AxN*
