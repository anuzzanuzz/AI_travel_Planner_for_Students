# 🚀 AI Travel Planner - Setup Guide

Complete step-by-step guide to set up and run the AI Travel Planner application.

## Prerequisites

Before you begin, ensure you have the following installed:

- **Python 3.8 or higher**: [Download Python](https://www.python.org/downloads/)
- **Node.js 16 or higher**: [Download Node.js](https://nodejs.org/)
- **Git**: [Download Git](https://git-scm.com/)
- **Text Editor/IDE**: VS Code, PyCharm, or your preferred editor

### Verify Installation

```bash
# Check Python version
python --version

# Check Node.js version
node --version

# Check npm version
npm --version
```

## API Keys Required

You'll need to get these API keys before running the application:

### 1. Google Gemini API Key
1. Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Click "Create API Key"
3. Copy the API key

### 2. OpenWeatherMap API Key
1. Go to [OpenWeatherMap](https://openweathermap.org/api)
2. Sign up for a free account
3. Go to API Keys section
4. Copy your API key

## Installation Steps

### Step 1: Clone or Download the Project

```bash
# If using git
git clone <repository-url>
cd AI_travel_planner

# Or extract the ZIP file and navigate to the directory
cd AI_travel_planner
```

### Step 2: Setup Backend (Flask)

#### 2.1 Navigate to backend folder
```bash
cd ai-travel-planner/backend
```

#### 2.2 Create virtual environment
```bash
# On Windows
python -m venv venv
venv\Scripts\activate

# On macOS/Linux
python3 -m venv venv
source venv/bin/activate
```

You should see `(venv)` in your terminal indicating the virtual environment is active.

#### 2.3 Install Python dependencies
```bash
pip install -r requirements.txt
```

This will install:
- Flask
- Flask-CORS
- Google Generative AI
- Requests
- Python-dotenv

#### 2.4 Setup environment variables
```bash
# Copy the example file
cp .env.example .env

# On Windows
copy .env.example .env
```

#### 2.5 Edit .env file
Open the `.env` file in your text editor and add your API keys:

```env
GEMINI_API_KEY=your_gemini_api_key_here
WEATHER_API_KEY=your_openweather_api_key_here
FLASK_ENV=development
FLASK_DEBUG=True
```

#### 2.6 Run Flask backend
```bash
python app.py
```

You should see:
```
🌍 AI Travel Planner Backend Starting...
📍 Open http://127.0.0.1:5000/ in your browser
 * Running on http://127.0.0.1:5000
```

**Keep this terminal running!** The backend must be running for the frontend to communicate with it.

### Step 3: Setup Frontend (React)

#### 3.1 Open a new terminal and navigate to frontend
```bash
# From the project root (AI_travel_planner)
cd ai-travel-planner/frontend
```

#### 3.2 Install dependencies
```bash
npm install
```

This will install:
- React 19
- Vite (build tool)
- Leaflet (maps)
- React-Leaflet
- Bootstrap

The installation may take a few minutes. Wait for it to complete.

#### 3.3 Run development server
```bash
npm run dev
```

You should see:
```
  ➜  Local:   http://localhost:5173/
  ➜  press h to show help
```

#### 3.4 Open in browser
Click the link or open `http://localhost:5173` in your web browser.

## Running the Application

### Automated Start (from project root)

```bash
# Terminal 1: Start backend
npm run backend

# Terminal 2: Start frontend
npm run dev
```

### Manual Start

**Terminal 1 - Backend:**
```bash
cd ai-travel-planner/backend
source venv/bin/activate  # or venv\Scripts\activate on Windows
python app.py
```

**Terminal 2 - Frontend:**
```bash
cd ai-travel-planner/frontend
npm run dev
```

## Testing the Application

1. **Open the frontend** at `http://localhost:5173`
2. **Fill in the form:**
   - Destination: Munnar
   - Budget: 5000
   - Days: 2
   - Interest: Adventure
   - Check Student Mode
3. **Click "Generate Trip"**
4. **View the results:**
   - Trip Summary
   - Budget Breakdown
   - Weather Information
   - Itinerary
   - Recommendations
   - Travel Checklist
   - Map

## Troubleshooting

### Port Already in Use

If you get "Address already in use" error:

**For Flask (Port 5000):**
```bash
# Windows
netstat -ano | findstr :5000

# macOS/Linux
lsof -i :5000
```

Then kill the process or use a different port:
```bash
python app.py --port 5001
```

**For Vite (Port 5173):**
```bash
npm run dev -- --port 5174
```

### Dependencies Not Installing

```bash
# Clear npm cache
npm cache clean --force

# Reinstall
rm -rf node_modules package-lock.json
npm install
```

### Virtual Environment Issues

```bash
# Deactivate current venv
deactivate

# Remove and recreate
rm -rf venv
python -m venv venv
source venv/bin/activate  # or venv\Scripts\activate
pip install -r requirements.txt
```

### API Keys Not Working

1. **Verify key format**: API keys shouldn't have extra spaces
2. **Check .env file**: Make sure it's in the correct folder (`backend/`)
3. **Reload backend**: Restart `python app.py` after updating `.env`
4. **Test API**: Open `http://127.0.0.1:5000/` to verify backend is running

### Map Not Displaying

```bash
# Check leaflet is installed
cd ai-travel-planner/frontend
npm list leaflet react-leaflet

# If missing, reinstall
npm install leaflet react-leaflet
```

### CORS Errors

Make sure:
1. Backend is running on `http://127.0.0.1:5000`
2. Frontend is configured to call the correct backend URL
3. Flask-CORS is installed (`pip list | grep cors`)

## Development Tips

### Hot Reload
- **Frontend**: Changes to React files automatically reload
- **Backend**: Need to restart Flask manually (or enable auto-reload in config)

### Debug Mode
```bash
# Backend debugging
# Already enabled in .env: FLASK_DEBUG=True

# Frontend debugging
# Open browser DevTools: F12 or Ctrl+Shift+I
```

### Check API Endpoints
Open these in your browser to test:
- `http://127.0.0.1:5000/` - Status check
- `http://127.0.0.1:5000/weather?destination=Munnar` - Weather test

## Production Deployment

### Build Frontend
```bash
cd ai-travel-planner/frontend
npm run build
```

This creates a `dist/` folder ready for deployment.

### Deploy Backend
```bash
# Set production environment
export FLASK_ENV=production

# Use production WSGI server
pip install gunicorn
gunicorn -w 4 -b 0.0.0.0:5000 app:app
```

## Project Structure Verification

Make sure your project looks like this:

```
AI_travel_planner/
├── ai-travel-planner/
│   ├── backend/
│   │   ├── app.py
│   │   ├── requirements.txt
│   │   ├── .env
│   │   └── .env.example
│   ├── frontend/
│   │   ├── src/
│   │   │   ├── App.jsx
│   │   │   ├── App.css
│   │   │   ├── MapComponent.jsx
│   │   │   ├── main.jsx
│   │   │   └── index.css
│   │   ├── package.json
│   │   ├── vite.config.js
│   │   └── index.html
│   └── README.md
├── package.json
├── .gitignore
└── SETUP.md
```

## Next Steps

1. ✅ Install all dependencies
2. ✅ Setup API keys
3. ✅ Run backend and frontend
4. ✅ Test with a sample trip
5. 📝 Customize the application
6. 🚀 Deploy to production

## Additional Resources

- [React Documentation](https://react.dev)
- [Flask Documentation](https://flask.palletsprojects.com/)
- [Vite Documentation](https://vitejs.dev/)
- [Leaflet Documentation](https://leafletjs.com/)
- [Google Gemini API](https://ai.google.dev/)
- [OpenWeather API](https://openweathermap.org/api)

## Support & Issues

If you encounter any issues:

1. Check this guide's Troubleshooting section
2. Review the README.md for more info
3. Check API provider status
4. Verify firewall/network settings
5. Search for error messages online

## Success Indicators

You'll know everything is working when:

✅ Backend terminal shows: `Running on http://127.0.0.1:5000`
✅ Frontend terminal shows: `Local: http://localhost:5173`
✅ Browser loads the application UI
✅ Form submission generates results
✅ Weather data appears
✅ Map displays the destination
✅ Itinerary is generated

---

**Congratulations! 🎉 Your AI Travel Planner is ready to use!**
