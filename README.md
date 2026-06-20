# 🎓 AI Travel Planner for Students

**An intelligent travel planning application powered by AI, designed specifically for budget-conscious students.**

[![Python](https://img.shields.io/badge/Python-3.8%2B-blue)](https://www.python.org/)
[![Node.js](https://img.shields.io/badge/Node.js-16%2B-green)](https://nodejs.org/)
[![React](https://img.shields.io/badge/React-19-blue)](https://react.dev/)
[![Flask](https://img.shields.io/badge/Flask-2.3-green)](https://flask.palletsprojects.com/)
[![License](https://img.shields.io/badge/License-MIT-yellow)](LICENSE)

## 🌟 Quick Start

### ⚡ 30-Second Setup

1. **Clone & Setup**
   ```bash
   cd AI_travel_planner
   ```

2. **Get API Keys** (2 minutes)
   - [Gemini API Key](https://makersuite.google.com/app/apikey)
   - [OpenWeather API Key](https://openweathermap.org/api)

3. **Start Backend** (Terminal 1)
   ```bash
   cd ai-travel-planner/backend
   python -m venv venv
   source venv/bin/activate  # or venv\Scripts\activate on Windows
   pip install -r requirements.txt
   cp .env.example .env  # Add your API keys here
   python app.py
   ```

4. **Start Frontend** (Terminal 2)
   ```bash
   cd ai-travel-planner/frontend
   npm install
   npm run dev
   ```

5. **Open Browser**
   ```
   http://localhost:5173
   ```

### ✅ Done! Start Planning Your Trip! 🎉

---

## 📋 Features

- ✈️ **AI-Generated Itineraries** - Powered by Google Gemini
- 💰 **Smart Budget Breakdown** - Automatic allocation for all expenses
- 🌤️ **Real-Time Weather** - Current conditions from OpenWeather API
- 🗺️ **Interactive Maps** - Explore destinations with OpenStreetMap
- 🎓 **Student Mode** - Special budget optimization tips
- 📱 **Responsive Design** - Works on all devices
- ✅ **Travel Checklist** - Customized packing lists
- 🎯 **Interest-Based** - Adventure, Nature, Food, Historical

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    FRONTEND (React)                      │
│  - Beautiful UI with gradients and animations          │
│  - Interactive forms and live results                  │
│  - Leaflet maps integration                            │
└────────────┬─────────────────────────────────────┬──────┘
             │                                       │
      HTTP/REST API                          External APIs
             │                                │
┌────────────▼─────────────────────────────────────▼──────┐
│                   BACKEND (Flask)                        │
│  - API endpoints for data processing                    │
│  - Gemini AI integration                                │
│  - Weather API integration                              │
│  - Budget calculation logic                             │
└──────────────────────────────────────────────────────────┘
```

---

## 🚀 Features in Detail

### 1️⃣ **Trip Planning**
- Enter destination, budget, duration
- Choose interest category
- Enable student mode for budget tips

### 2️⃣ **Intelligent Itinerary**
- AI generates personalized day-by-day plans
- Includes activities, food, travel tips
- Customized by interest and budget

### 3️⃣ **Budget Management**
- Automatic breakdown: Transport (30%), Stay (40%), Food (20%), Activities (10%)
- See percentage allocation
- Modify based on preferences

### 4️⃣ **Travel Intelligence**
- Current weather and forecasts
- Student-specific recommendations
- Safety tips and local insights

### 5️⃣ **Interactive Checklist**
- Customized by trip type
- Clickable items (mark as packed)
- Always have the essentials

### 6️⃣ **Destination Maps**
- See exact location on map
- Zoom and explore
- Find nearby attractions

---

## 🛠️ Technology Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **Frontend** | React 19 | UI Components |
| | Vite | Build Tool |
| | Leaflet | Maps |
| | CSS3 | Styling |
| **Backend** | Flask | Web Server |
| | Python 3.8+ | Language |
| **APIs** | Gemini AI | Itinerary Generation |
| | OpenWeatherMap | Weather Data |
| | OpenStreetMap | Maps |

---

## 📊 Sample Flow

```
User Input:
├─ Destination: Munnar, Kerala
├─ Budget: ₹5000
├─ Days: 2
├─ Interest: Adventure
└─ Student Mode: ✓

         ↓

AI Processing:
├─ Fetch weather data
├─ Generate itinerary
├─ Calculate budget
└─ Get recommendations

         ↓

Display Results:
├─ Trip Summary
├─ Budget Breakdown
├─ Weather Info
├─ Itinerary
├─ Checklist
├─ Recommendations
└─ Map
```

---

## 🎯 Supported Destinations

Currently supports popular Indian destinations:
- Munnar, Kerala
- Goa
- Bangalore, Karnataka
- Delhi
- Mumbai, Maharashtra
- Jaipur, Rajasthan
- Agra, Uttar Pradesh
- Hyderabad, Telangana
- Kochi, Kerala
- Udaipur, Rajasthan
- Shimla, Himachal Pradesh
- Manali, Himachal Pradesh

*More destinations can be added easily!*

---

## 📁 Project Structure

```
AI_travel_planner/
│
├── ai-travel-planner/          # Main project folder
│   ├── frontend/               # React application
│   │   ├── src/
│   │   │   ├── App.jsx         # Main component
│   │   │   ├── App.css         # Styling
│   │   │   ├── MapComponent.jsx# Map component
│   │   │   └── main.jsx        # Entry point
│   │   ├── package.json
│   │   ├── vite.config.js
│   │   └── index.html
│   │
│   ├── backend/                # Flask application
│   │   ├── app.py              # Main API server
│   │   ├── requirements.txt    # Python dependencies
│   │   ├── .env                # Environment variables
│   │   └── .env.example        # Example env file
│   │
│   └── README.md               # Detailed documentation
│
├── SETUP.md                    # Step-by-step setup guide
├── package.json                # Root package.json
└── .gitignore
```

---

## 🔑 API Keys Setup

### Step 1: Get Gemini API Key
1. Visit https://makersuite.google.com/app/apikey
2. Click "Create API Key"
3. Copy the key

### Step 2: Get OpenWeather API Key
1. Visit https://openweathermap.org/api
2. Sign up (free tier available)
3. Navigate to API Keys
4. Copy your key

### Step 3: Add Keys to .env
```bash
cd ai-travel-planner/backend
cp .env.example .env

# Edit .env and add:
GEMINI_API_KEY=your_key_here
WEATHER_API_KEY=your_key_here
```

---

## 🚀 Deployment

### Frontend
```bash
cd ai-travel-planner/frontend
npm run build
# Upload 'dist' folder to Vercel, Netlify, or any hosting
```

### Backend
```bash
# Using Gunicorn
pip install gunicorn
gunicorn -w 4 -b 0.0.0.0:5000 app:app
```

Suggested platforms:
- Frontend: Vercel, Netlify, GitHub Pages
- Backend: Heroku, Railway, Replit, AWS

---

## 🐛 Troubleshooting

**Backend not starting?**
- Check port 5000 is free: `lsof -i :5000`
- Verify Python 3.8+: `python --version`
- Check venv is activated

**Frontend not connecting?**
- Ensure backend is running: `http://127.0.0.1:5000`
- Check API endpoint URL in frontend code
- Clear browser cache: Ctrl+Shift+Delete

**Weather/Itinerary not working?**
- Verify API keys in `.env`
- Check API key quotas online
- Ensure internet connection

**Port in use?**
- Kill process: `lsof -i :5000` → `kill -9 <PID>`
- Or use different port

For more issues, see [SETUP.md](SETUP.md)

---

## 🎓 Learning Value

Perfect for learning:
- ✅ Full-stack web development
- ✅ React hooks and state management
- ✅ Flask REST API design
- ✅ Third-party API integration
- ✅ Environment variable management
- ✅ CORS and cross-origin requests
- ✅ Responsive design principles
- ✅ Modern UI/UX patterns
- ✅ AI/ML integration basics
- ✅ Git and version control

---

## 📚 Documentation

- **[SETUP.md](SETUP.md)** - Detailed setup instructions
- **[ai-travel-planner/README.md](ai-travel-planner/README.md)** - Complete documentation
- **[API Endpoints](#api-endpoints)** - API reference
- **[Troubleshooting](#troubleshooting)** - Common issues

---

## 🤝 Contributing

Contributions welcome! 

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

---

## 📝 License

This project is open source and available under the MIT License.

---

## 💡 Ideas for Enhancement

- [ ] User authentication (login/signup)
- [ ] Save favorite trips
- [ ] Share itineraries with friends
- [ ] Real booking integration (flights, hotels)
- [ ] Multiple language support
- [ ] Offline maps
- [ ] Social features (reviews, ratings)
- [ ] Travel insurance recommendations
- [ ] Price comparison tools
- [ ] Real-time currency conversion

---

## 📞 Support

- 📖 Read [SETUP.md](SETUP.md) for installation issues
- 🔍 Check [Troubleshooting section](#troubleshooting)
- 💬 Open an issue on GitHub
- ✉️ Contact the development team

---

## 🎉 Success Indicators

You know everything works when:
```
✅ Backend running on http://127.0.0.1:5000
✅ Frontend running on http://localhost:5173
✅ UI loads without errors
✅ Can fill out trip form
✅ Results display after clicking generate
✅ Weather data appears
✅ Map shows destination
✅ Itinerary is generated
```

---

## 🚀 Ready to Get Started?

→ **Follow [SETUP.md](SETUP.md) for step-by-step instructions**

---

**Made with ❤️ for student travelers everywhere**

*Version 1.0.0 | Last Updated: June 2024*
