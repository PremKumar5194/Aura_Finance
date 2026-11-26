# AuraFinance - Personal Money Tracker

> A clean, private, offline-first personal finance and expense tracker built with React, TypeScript, Tailwind CSS, and Vite. Designed with Indian Rupee (₹) support, automatic leftover budget calculations, bill reminders, savings targets, and zero complex jargon.

---

## 🌐 Live Demo & Deployed URL

> **Paste your deployed URL below after pushing to GitHub and deploying:**
> 
> 🔗 **Live App URL:** `https://YOUR_DEPLOYED_URL_HERE`
> 
> *(Examples: `https://your-username.github.io/aurafinance/` or `https://aurafinance.vercel.app`)*

---

## ✨ Features

- **🏠 Home Screen:** Quick view of your safe spending money for the month, daily budget, and urgent bill alerts.
- **🧮 Budget & Leftover Calculator:** Follows a transparent 5-step equation (`Money In` − `Monthly Bills` − `Savings Plan` − `Basic Needs` = `Left to Spend`) so you always know what is safe to spend each day.
- **💳 Expenses (Money In & Out):** Log paychecks and purchases with category tags, payment methods, and notes. Filter by month and export directly to CSV.
- **📊 Visual Charts:** Interactive donut chart of spending by category, income vs. expense comparison, needs vs. extras, and payment method breakdown with a single unified time filter.
- **📅 Bills & Smart Reminders:** Supports weekly, bi-weekly, monthly, yearly, and custom day/week repeating bills. Automatically alerts when bills are late, due today, or due soon, and lets you mark them paid in one click.
- **🎯 Savings Goals:** Track targets (e.g., Emergency Fund, Travel), view progress percentages, and see how much to save each month to stay on track.
- **📜 Monthly History & Activity Log:** Compare months side by side to see your savings rate, along with a full audit log of your changes.
- **🔒 100% Private & Offline (No Server Needed):** All numbers stay strictly on your device inside your browser's local storage (`localStorage`). No external databases, no third-party tracking.
- **💾 One-Click Backup & Restore:** Download your complete financial data as a `.json` backup file anytime and restore it in seconds on any phone or computer.
- **💱 Two-Way INR (₹) ⇄ USD ($) Currency Converter:** Seamlessly switch and convert all your income, expenses, repeating bills, and budgets between Indian Rupee (₹) and US Dollar ($) with real-time exchange rates (defaults to 1 USD = ₹85.00), or toggle symbols with zero data loss.

---

## 🛠️ Tech Stack

- **Framework:** React 19 + TypeScript
- **Bundler:** Vite
- **Styling:** Tailwind CSS
- **Icons:** Lucide React
- **Storage:** Browser `localStorage` (Offline-first, zero cloud dependencies)

---

## 🚀 How to Run Locally

### 1. Prerequisites
Make sure you have [Node.js](https://nodejs.org/) installed (version 18 or newer recommended).

### 2. Clone the Repository
```bash
git clone https://github.com/YOUR_USERNAME/aurafinance.git
cd aurafinance
```

### 3. Install Dependencies
```bash
npm install
```

### 4. Start Development Server
```bash
npm run dev
```
Open your browser and navigate to `http://localhost:3000` (or the address shown in your terminal).

### 5. Build for Production
```bash
npm run build
```
This produces a static, production-ready bundle in the `dist/` directory.

---

## 🚢 Free Deployment Guide (Push to GitHub & Host for ₹0)

Because AuraFinance runs entirely in the browser without requiring a backend server, you can host it for free forever with **no credit card required**.

### Step 1: Push Code to Your GitHub
```bash
git init
git add .
git commit -m "Initial commit of AuraFinance"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPOSITORY.git
git push -u origin main
```

---

### Step 2: Choose a Free Hosting Platform

#### Option A: Vercel (Easiest - 1 Minute)
1. Go to [vercel.com](https://vercel.com/) and sign up / log in with your GitHub account.
2. Click **Add New Project** and select your `aurafinance` repository.
3. Vercel automatically detects Vite:
   - **Framework Preset:** Vite
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
4. Click **Deploy**.
5. Once finished, copy your live link and paste it into the **Live Demo & Deployed URL** section at the top of this README!

#### Option B: Netlify (Free & Fast)
1. Go to [netlify.com](https://netlify.com/) and log in with GitHub.
2. Click **Add new site** → **Import an existing project**.
3. Choose your repository:
   - **Build command:** `npm run build`
   - **Publish directory:** `dist`
4. Click **Deploy site**, copy the URL, and paste it into this README.

#### Option C: Cloudflare Pages
1. Go to the [Cloudflare Dashboard](https://dash.cloudflare.com/) → **Workers & Pages**.
2. Click **Create Application** → **Pages** → **Connect to Git**.
3. Select your repository:
   - **Framework preset:** `Vite`
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
4. Click **Save and Deploy**.

#### Option D: GitHub Pages
1. In your repository on GitHub, go to **Settings** → **Pages**.
2. Under **Build and deployment** → **Source**, select **GitHub Actions**.
3. Use the standard static HTML/Vite GitHub Actions workflow to publish the `dist` folder.

---

## 🛡️ Data Privacy & Backup Instructions

1. **Where your data lives:**
   Your records are stored securely in your web browser (`localStorage`). No server receives or stores your transactions or bank details.
2. **Backing up your data:**
   Go to the **About** tab in the app and click **Download Backup (JSON)**. Keep this file in your Google Drive, computer, or email.
3. **Restoring your data:**
   If you change phones, clear browser cache, or open the app on a new device, go to **About** → **Restore from Backup** and select your `.json` file to restore all your bills, goals, budgets, and transactions instantly.

---

## 📄 License

This project is licensed under the [MIT License](LICENSE). You are free to use, modify, and distribute it.
