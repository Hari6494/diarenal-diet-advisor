# 🥗 DiaRenal Diet Advisor

**A dietary guidance platform for dialysis and diabetes patients**  
*by Dr. Ilangovan, Senior Neurologist*

## 🎯 About

DiaRenal Diet Advisor helps dialysis + diabetes patients understand the nutritional content of their everyday South Indian meals. Patients can search groceries, build cuisine profiles, follow doctor-prescribed diet plans, and track daily intake against prescribed limits.

### Key Features

- **Grocery Database** — 40+ South Indian ingredients with full nutritional data per 100g and dialysis safety ratings
- **Cuisine Profiles** — Build custom dish profiles (sambar, kootu, rasam) with exact gram measurements and live nutrition calculations
- **Diet Plan** — Doctor-prescribed daily meal schedules with timing, portions, and safety tips
- **Intake Summary** — Visual progress bars tracking potassium, phosphorus, sodium, protein, and more against daily limits
- **Admin Panel** — Dr. Ilangovan can add/edit/delete grocery items, set safety tags, and write clinical notes

### Critical Nutrients Tracked

| Nutrient | Why It Matters for Dialysis |
|----------|---------------------------|
| Potassium (K) | Excess causes dangerous heart arrhythmias |
| Phosphorus (P) | Damages bones and blood vessels |
| Sodium (Na) | Causes fluid retention and high BP |
| Protein | Must be adequate but not excessive |
| Carbs/Sugar | Must be controlled for diabetes |

## 🛠️ Tech Stack

- **React 19** + **TypeScript** — Type-safe UI components
- **Vite** — Fast build tool
- **Pure CSS** — No external CSS frameworks
- **Zero backend** — Fully client-side prototype

## 🚀 Quick Start

### Prerequisites
- [Node.js](https://nodejs.org/) v18 or higher
- [Git](https://git-scm.com/)

### Local Development

```bash
# Clone the repository
git clone https://github.com/YOUR_USERNAME/diarenal-diet-advisor.git
cd diarenal-diet-advisor

# Install dependencies
npm install

# Start development server
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

### Build for Production

```bash
npm run build
```

Output will be in the `dist/` folder.

### Type Checking

```bash
npm run type-check
```

## 📦 Deploy to Netlify (via Git)

### Step 1: Push to GitHub

```bash
cd diarenal-diet-advisor
git init
git add .
git commit -m "Initial commit: DiaRenal Diet Advisor prototype"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/diarenal-diet-advisor.git
git push -u origin main
```

### Step 2: Connect to Netlify

1. Go to [https://app.netlify.com](https://app.netlify.com) and sign up / log in
2. Click **"Add new site"** → **"Import an existing project"**
3. Choose **GitHub** and authorize Netlify
4. Select your **diarenal-diet-advisor** repository
5. Netlify will auto-detect settings from `netlify.toml`:
   - **Build command:** `npm run build`
   - **Publish directory:** `dist`
6. Click **"Deploy site"**

### Step 3: Done!

Your site will be live at `https://random-name.netlify.app`.  
Go to **Site settings → Domain management** to customize it to something like `https://diarenal-diet.netlify.app`.

### Auto-Deploy on Every Push

Once connected, every `git push` to `main` will automatically trigger a new build and deploy on Netlify. No manual steps needed!

## 📁 Project Structure

```
diarenal-diet-advisor/
├── index.html            # HTML entry point
├── netlify.toml          # Netlify deployment config
├── package.json          # Dependencies and scripts
├── tsconfig.json         # TypeScript configuration
├── vite.config.ts        # Vite build configuration
├── .gitignore            # Git ignore rules
├── README.md             # This file
└── src/
    ├── main.tsx          # React entry point
    └── App.tsx           # Main application (all pages)
```

## 🔮 Future Roadmap

- [ ] Backend API with PostgreSQL database
- [ ] Patient authentication and login
- [ ] Patient-Doctor messaging portal
- [ ] Mobile app (React Native)
- [ ] Barcode scanner for packaged foods
- [ ] Auto-generated weekly meal plans
- [ ] Lab report integration
- [ ] Multi-language support (Tamil, Telugu, Kannada, Malayalam)
- [ ] AI-powered diet assistant chatbot

## 📄 License

This project is a prototype built for Dr. Ilangovan.  
For educational and demonstration purposes.

---

*"Every meal is an opportunity to take control of your health."*  
*— Dr. Ilangovan*
