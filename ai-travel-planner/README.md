# 🌍 AI Travel Planner for Students

A comprehensive AI-powered travel planning application designed specifically for students. Plan your perfect trip within budget using intelligent recommendations, real-time weather data, and interactive maps.

## ✨ Features

### Core Functionality
- **🎯 Personalized Itineraries**: AI-generated travel plans based on destination, budget, interest, and duration
- **💰 Budget Breakdown**: Automatic budget allocation for transport, accommodation, food, and activities
- **🌤️ Weather Information**: Real-time weather data from OpenWeather API
- **🗺️ Interactive Maps**: Destination mapping with OpenStreetMap integration
- **🎓 Student Mode**: Special optimization for budget-conscious travelers
- **✅ Travel Checklist**: Customized packing list based on travel type

### Advanced Features
- **Interest-Based Planning**: Adventure, Nature, Food, and Historical interest categories
- **Smart Recommendations**: Student-specific travel tips and budget optimization strategies
- **Multiple Destinations**: Support for popular Indian travel destinations
- **Responsive Design**: Mobile-friendly interface with beautiful UI/UX

## 🏗️ Architecture

```
AI Travel Planner
│
├── Frontend (React + Vite)
│   ├── Components
│   │   ├── App.jsx (Main component)
│   │   └── MapComponent.jsx (Leaflet map)
│   ├── Styling
│   │   └── App.css (Professional styling)
│   └── Dependencies
│       ├── React 19
│       ├── Leaflet (Maps)
│       └── React-Leaflet
│
├── Backend (Flask)
│   ├── API Endpoints
│   │   ├── /weather (Weather data)
│   │   ├── /generate-itinerary (AI itinerary)
│   │   ├── /student-recommendations (Tips)
│   │   └── /budget-breakdown (Budget calc)
│   └── External APIs
│       ├── Gemini AI (Itinerary generation)
│       └── OpenWeather (Weather data)
│
└── APIs Integration
    ├── Google Gemini AI
    ├── OpenWeatherMap
    └── OpenStreetMap
```

## 🚀 Getting Started

### Prerequisites
- Python 3.8+
- Node.js 16+
- npm or yarn
- Git

### Backend Setup

1. **Navigate to backend directory**
   ```bash
   cd ai-travel-planner/backend
   ```

2. **Create virtual environment**
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

3. **Install dependencies**
   ```bash
   pip install -r requirements.txt
   ```

4. **Setup environment variables**
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` and add your API keys:
   ```
   GEMINI_API_KEY=your_gemini_api_key
   WEATHER_API_KEY=your_openweather_api_key
   ```

5. **Run Flask server**
   ```bash
   python app.py
   ```
   
   Server will run on `http://127.0.0.1:5000`

### Frontend Setup

1. **Navigate to frontend directory**
   ```bash
   cd ai-travel-planner/frontend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Run development server**
   ```bash
   npm run dev
   ```
   
   App will open on `http://localhost:5173`

## 📋 Usage

1. **Enter Trip Details**
   - Destination (e.g., Munnar, Kerala)
   - Budget (in ₹)
   - Number of days
   - Interest category (Adventure, Nature, Food, Historical)
   - Toggle Student Mode for budget optimization

2. **Generate Trip Plan**
   - Click "Generate Trip" button
   - System fetches weather data and generates AI itinerary

3. **View Results**
   - Trip Summary with all details
   - Budget breakdown with percentages
   - Current weather conditions
   - AI-generated itinerary
   - Student recommendations
   - Travel checklist (interactive)
   - Destination map with markers

## 🎯 Interest Categories

### Adventure 🧗
- Trekking and hiking
- Rock climbing and rappelling
- Water sports and rafting
- Adventure activities

### Nature 🌲
- Tea gardens and plantations
- Waterfall trekking
- Bird watching tours
- Scenic viewpoints

### Food 🍽️
- Local food markets
- Cooking classes
- Street food sampling
- Restaurant hopping

### Historical 🏛️
- Museum visits
- Ancient monuments
- Archaeological sites
- Heritage walks

## 🌐 API Keys Required

### 1. Google Gemini AI
- Get API key from: https://makersuite.google.com/app/apikey
- Used for: Personalized itinerary generation

### 2. OpenWeatherMap
- Get API key from: https://openweathermap.org/api
- Used for: Real-time weather data
- Free tier: 5-day forecast available

### 3. OpenStreetMap
- No API key required
- Used for: Interactive destination maps

## 📁 Project Structure

```
ai-travel-planner/
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── MapComponent.jsx
│   │   ├── main.jsx
│   │   ├── index.css
│   │   └── assets/
│   ├── package.json
│   └── vite.config.js
│
├── backend/
│   ├── app.py
│   ├── requirements.txt
│   ├── .env
│   └── .env.example
│
└── README.md
```

## 🛠️ Technologies Used

### Frontend
- **React 19**: UI framework
- **Vite**: Build tool
- **Leaflet**: Map library
- **CSS3**: Modern styling with gradients and animations

### Backend
- **Flask**: Web framework
- **Flask-CORS**: Cross-origin support
- **Google Generative AI**: Gemini API
- **Requests**: HTTP library for external APIs

## 🎨 UI/UX Features

- **Modern Design**: Purple gradient theme with smooth animations
- **Responsive Layout**: Mobile-first approach
- **Interactive Cards**: Hover effects and transitions
- **Interactive Map**: Zoomable and draggable map
- **Progress Indicators**: Loading states for async operations
- **Accessibility**: Proper labels, keyboard navigation, contrast ratios

## 📊 Budget Allocation

Default budget distribution (customizable):
- **Transport**: 30%
- **Accommodation**: 40%
- **Food**: 20%
- **Activities**: 10%

Students can customize these percentages based on their priorities.

## 🔐 Security Considerations

- API keys stored in `.env` file (not committed)
- CORS enabled for frontend-backend communication
- Input validation on backend
- Error handling for API failures

## 🐛 Troubleshooting

### Map not showing
- Ensure leaflet and react-leaflet are installed
- Check internet connection for map tiles loading
- Verify destination coordinates are valid

### Weather data not loading
- Check OpenWeather API key is valid
- Ensure destination name is correct
- Check API rate limits

### Itinerary not generating
- Verify Gemini API key is valid
- Check internet connection
- Ensure backend is running

### CORS errors
- Confirm backend Flask CORS is enabled
- Check backend is running on correct port
- Verify frontend API endpoint URL

## 📚 API Documentation

### GET /
```
Returns: Backend status and available endpoints
```

### GET /weather?destination={name}
```
Parameters: destination (string)
Returns: Weather data (temp, humidity, condition, etc.)
```

### POST /generate-itinerary
```
Body: {
  "destination": string,
  "budget": number,
  "days": number,
  "interest": string
}
Returns: AI-generated itinerary
```

### POST /student-recommendations
```
Body: {
  "destination": string,
  "budget": number,
  "interest": string
}
Returns: Student-specific recommendations
```

### POST /budget-breakdown
```
Body: {
  "budget": number
}
Returns: Budget allocation for each category
```

## 📈 Future Enhancements

- User authentication and saved trips
- Integration with booking platforms (hotels, flights)
- Multi-city trip planning
- Social sharing of itineraries
- Review and rating system
- Offline map support
- Multiple language support
- Integration with travel insurance providers
- Real-time price tracking

## 📝 License

This project is open source and available for educational purposes.

## 👥 Contributing

Contributions are welcome! Please follow these steps:
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## 📞 Support

For issues or questions:
1. Check the Troubleshooting section
2. Open an issue on GitHub
3. Contact the development team

## 🎓 Educational Value

This project demonstrates:
- **Full-stack development**: React frontend + Flask backend
- **API integration**: External APIs (Gemini, OpenWeather, OpenStreetMap)
- **Modern UI/UX**: Responsive design with animations
- **AI integration**: Using Generative AI for personalization
- **Database-free design**: Quick deployment without complex setup

Perfect for internship projects and portfolio building!

---

**Last Updated**: June 2024
**Version**: 1.0.0
**Status**: Active Development ✨
