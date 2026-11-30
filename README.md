# KisanConnect AI - Farmer Marketplace 🌾🛒

A full-stack, farm-to-consumer agricultural marketplace connecting local farmers, bulk institutional buyers, and retail consumers directly across Coastal Karnataka and beyond.

---

## 🌟 Key Features

- **Direct Farmer-to-Consumer Marketplace**: Farmers can list harvested crops with transparent pricing, quantity availability, quality grading, and harvest dates.
- **Bulk Order Pooling & Bidding**: Enables bulk buyers (hotels, restaurants, institutions) to place procurement orders and receive bids directly from verified farmers and FPOs.
- **Google SSO & Vernacular Authentication**: Streamlined sign-in with 1-click Google authentication and mobile phone login for farmers.
- **Live Logistics & Cold-Chain Telemetry**: Real-time vehicle telemetry, GPS waypoints, cold-chain temperature monitoring, and ETA tracking along major transit corridors (e.g. NH-66).
- **Automated Tax & GST Invoices**: Instant PDF invoice generation for both retail consumers and FPO batch shipments.
- **Multilingual Support**: Real-time vernacular toggling (English & Kannada).
- **AI-Powered Agricultural Advisor**: Market price intelligence, demand forecasting, and yield advisory for farming communities.

---

## 🛠️ Architecture & Tech Stack

### Frontend
- **Framework**: React 19, CRACO, React Router v7
- **Styling**: Tailwind CSS, Radix UI components, Lucide Icons
- **State & Data**: React Context API, Axios, SWR, Sonner Toasts

### Backend
- **Framework**: FastAPI (Python 3)
- **Database**: MongoDB with Motor (AsyncIO driver)
- **Authentication**: JWT (JSON Web Tokens), OAuth 2.0 / Google SSO
- **Document Generation**: ReportLab PDF Engine
- **Telemetry**: Real-time waypoint GPS simulation service

---

## 🚀 Getting Started

### Prerequisites
- **Node.js**: v18+ and `npm`
- **Python**: v3.10+
- **MongoDB**: Community Edition v7.0+ (running on `localhost:27017`)

---

### 1. Database Setup
Ensure MongoDB is running locally:
```bash
brew services start mongodb-community
```

---

### 2. Backend Setup
```bash
cd backend
python3 -m pip install -r requirements.txt
cp .env.example .env

# Run FastAPI server
python3 -m uvicorn server:app --host 0.0.0.0 --port 8000 --reload
```
API docs available at: `http://localhost:8000/docs`

---

### 3. Frontend Setup
```bash
cd frontend
npm install --legacy-peer-deps
cp .env.example .env

# Start React app
npm start
```
Web app will be accessible at: `http://localhost:3000` (or `http://localhost:3001` if port 3000 is occupied).

---

## 📁 Project Structure

```
├── backend/
│   ├── server.py              # FastAPI application & API routes
│   ├── auth_utils.py          # JWT & password hashing utilities
│   ├── ai_engine.py           # Agricultural analytics & price models
│   ├── gps_service.py         # Live GPS logistics tracking
│   ├── receipt_service.py     # PDF invoice generator
│   ├── seed_data.py           # Initial crops, farmers & market data
│   ├── requirements.txt       # Python dependencies
│   └── .env.example           # Backend environment template
│
├── frontend/
│   ├── public/                # Public assets & HTML template
│   ├── src/
│   │   ├── components/        # UI components & modals
│   │   ├── context/           # AuthContext & LanguageProvider
│   │   ├── pages/             # App pages (Marketplace, FarmerDashboard, etc.)
│   │   └── App.js             # Route declarations
│   ├── package.json           # Frontend dependencies
│   └── .env.example           # Frontend environment template
│
└── README.md
```

---

## 🔒 License
This project is open source and available under the [MIT License](LICENSE).
