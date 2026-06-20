from flask import Flask, request, jsonify
from flask_cors import CORS
import google.generativeai as genai
import requests
import re
import os
from pathlib import Path
from dotenv import load_dotenv

# Load environment variables from backend folder
env_path = Path(__file__).resolve().parent / ".env"
load_dotenv(env_path)

app = Flask(__name__)
CORS(app)

# Configure Gemini API
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
if not GEMINI_API_KEY:
    print("WARNING: GEMINI_API_KEY not found. Gemini itinerary generation will fail.")
genai.configure(api_key=GEMINI_API_KEY)
GEMINI_MODEL = os.getenv("GEMINI_MODEL", "gemini-2.5-flash")
model = genai.GenerativeModel(GEMINI_MODEL)

# OpenWeather API Key
WEATHER_API_KEY = os.getenv("WEATHER_API_KEY")
if not WEATHER_API_KEY:
    print("WARNING: WEATHER_API_KEY not found. Weather lookup may fail.")

# Default itineraries based on interest
DEFAULT_ITINERARIES = {
    "Adventure": """Day 1:
• Trekking through mountain trails
• Rock climbing or rappelling
• Bonfire and camping under stars

Day 2:
• Paragliding or adventure sports
• Water rafting activities
• Local adventure guide experience

Day 3:
• Cave exploration
• Mountain biking
• Visit local adventure markets""",
    
    "Nature": """Day 1:
• Visit tea gardens and plantations
• Nature walks through forests
• Photography of sunrise

Day 2:
• Waterfall trekking
• Bird watching tours
• Scenic viewpoint visits

Day 3:
• Lake or river activities
• Botanical garden tour
• Sunset photography""",
    
    "Food": """Day 1:
• Local food market tour
• Street food sampling
• Learn traditional cooking methods

Day 2:
• Cooking class with local chef
• Visit spice markets
• Restaurant hopping

Day 3:
• Food festival visit (if available)
• Dessert and coffee tasting
• Local cafe experiences""",
    
    "Historical": """Day 1:
• Museum exploration
• Ancient monument visits
• Historical site tours

Day 2:
• Archaeological site exploration
• Heritage walk through old city
• Local history museum

Day 3:
• Cultural center visits
• Heritage architecture photography
• Local historical guide experience"""
}


def build_fallback_itinerary(destination, days, interest, budget):
    """Generate a diverse fallback itinerary with real place names when available."""
    
    # Known destination attractions database
    destination_attractions = {
        "kozhikode": {
            "Adventure": ["Trekking at Silent Valley National Park", "Water sports at Kappad Beach", "Rock climbing at Banasura Dam", "Paragliding from Ponmudi Hills", "Zip-lining at Wayanad"],
            "Nature": ["Sunrise at Tusharagiri Waterfalls", "Nature walk in Vazhachal Gardens", "Bird watching at Irupu Falls", "Photography at Begur Falls", "Lake visit to Neelakanta Lake"],
            "Food": ["Street food at SM Street Market", "Seafood at Fisherman's Wharf", "Biryani at Calicut Hotel", "Snacks at Mustache Bros Cafe", "Coffee at Chai Tea Cafe"],
            "Historical": ["Sri Padmanabhaswamy Temple", "Fort Kochi backwaters walk", "Mattancherry Palace", "Chinese fishing nets tour", "Willingdon Island exploration"]
        },
        "munnar": {
            "Adventure": ["Tea plantation trekking at Eravikulam", "Rock climbing at Anamudi", "Camping at High Range Club", "Mountain biking on forest trails", "Adventure sports at Rajamala"],
            "Nature": ["Sunrise at Mattupetty Lake", "Nature walk through tea gardens", "Photography at Attukal waterfall", "Boating at Kundala Lake", "Butterfly watching at Eravikulam"],
            "Food": ["Tea tasting at tea estates", "Local cuisine at Munnar Market", "Fresh vegetables at farm market", "Coffee at The Tall Tree Cafe", "Snacks at Zion Bakery"],
            "Historical": ["Anamudi Peak exploration", "Tea plantation museum tour", "Colonial-era house visits", "Local heritage trail walk", "Old train tracks exploration"]
        },
        "delhi": {
            "Adventure": ["Rock climbing at Aravalli Hills", "River rafting on Yamuna", "Trekking at Asola Bhatti Wildlife Sanctuary", "Rock climbing lessons at Rock Valley", "Mountain biking at Delhi Ridge"],
            "Nature": ["Early morning at Delhi Ridge", "Bird watching at Okhla Bird Sanctuary", "Nature walk at Jor Bagh", "Gardens visit at Lodi Gardens", "Boating at Hauz Khas Lake"],
            "Food": ["Street food at Chandni Chowk", "Authentic biryani at Karim's", "Butter chicken at Moti Mahal", "Parathas at Paranthe Wali Gali", "Samosas at Bengali Market"],
            "Historical": ["Red Fort tour", "Jama Masjid visit", "Raj Ghat memorial", "India Gate exploration", "Parliament House surroundings"]
        }
    }
    
    normalized_dest = destination.lower().strip()
    attractions = destination_attractions.get(normalized_dest, {})
    
    if not attractions:
        interest_activities = {
            "Adventure": [f"Trek trails near {destination}", f"Adventure sports in {destination}", f"Camping near {destination}", f"Water sports in {destination}", f"Rock climbing at {destination}"],
            "Nature": [f"Nature walks in {destination}", f"Waterfall visit near {destination}", f"Scenic viewpoint at {destination}", f"Lake visit in {destination}", f"Bird watching at {destination}"],
            "Food": [f"Local market food tour in {destination}", f"Restaurant dining in {destination}", f"Street food sampling in {destination}", f"Cafe visit in {destination}", f"Food festival in {destination}"],
            "Historical": [f"Historical monument visit in {destination}", f"Museum tour in {destination}", f"Heritage walk in {destination}", f"Temple visit in {destination}", f"Fort exploration in {destination}"]
        }
        attractions = interest_activities
    
    activities = attractions.get(interest, attractions.get("Adventure", []))
    
    lines = []
    for day in range(1, days + 1):
        lines.append(f"Day {day}:")
        activity_count = min(3, len(activities))
        start_idx = (day - 1) % len(activities)
        for i in range(activity_count):
            act_idx = (start_idx + i) % len(activities)
            lines.append(f"• {activities[act_idx]}")
        lines.append("")
    
    return "\n".join(lines).strip()


def parse_itinerary_text(itinerary_text):
    itinerary_days = []
    additional_bullets = []
    additional_text = ""
    try:
        pattern = re.compile(r"Day\s*(\d+):\s*(.*?)(?=(?:\nDay\s*\d+:)|\Z)", re.S | re.I)
        matches = list(pattern.finditer(itinerary_text or ""))
        for m in matches:
            day_num = int(m.group(1))
            content = m.group(2).strip()
            items = []
            for line in content.splitlines():
                line = line.strip()
                if not line:
                    continue
                line = re.sub(r"^[\-\u2022\*\•\s]+", "", line)
                activity = line
                place = None

                separator_match = re.search(r"\s+[-–—]\s+", line)
                if separator_match:
                    split_index = separator_match.start()
                    activity = line[:split_index].strip()
                    place = line[separator_match.end():].strip()
                else:
                    place_match = re.search(r"\b(?:at|in|near|around)\b\s+(.+)$", line, re.I)
                    if place_match:
                        place = place_match.group(1).strip()
                        activity = re.sub(r"\b(?:at|in|near|around)\b\s+(.+)$", "", line, flags=re.I).strip()

                item = {"text": line, "activity": activity}
                if place:
                    item["place"] = place
                items.append(item)
            itinerary_days.append({"day": day_num, "items": items})

        if matches:
            tail_start = matches[-1].end()
            additional_text = (itinerary_text or "")[tail_start:].strip()
        else:
            additional_text = (itinerary_text or "").strip()

        additional_bullets = [re.sub(r"^[\-\u2022\*\•\s]+", "", l).strip()
                              for l in (additional_text.splitlines() if additional_text else [])
                              if l.strip().startswith(("-", "•", "*"))]
    except Exception:
        itinerary_days = []
        additional_bullets = []
        additional_text = itinerary_text or ""

    return itinerary_days, additional_bullets, additional_text

@app.route("/")
def home():
    return jsonify({
        "message": "AI Travel Planner Backend Running!",
        "endpoints": {
            "/weather": "GET - Get weather for a destination",
            "/generate-itinerary": "POST - Generate AI itinerary"
        }
    })

@app.route("/weather", methods=["GET"])
def get_weather():
    """Fetch weather information for a destination"""
    try:
        destination = request.args.get("destination", "").strip()
        
        if not destination:
            return jsonify({"error": "Destination parameter required"}), 400
        
        # Fetch from OpenWeatherMap API
        weather_url = f"https://api.openweathermap.org/data/2.5/weather"
        params = {
            "q": destination,
            "appid": WEATHER_API_KEY,
            "units": "metric"
        }
        
        response = requests.get(weather_url, params=params, timeout=5)
        
        if response.status_code == 200:
            data = response.json()
            weather_data = {
                "destination": destination,
                "temp": data["main"]["temp"],
                "condition": data["weather"][0]["main"],
                "description": data["weather"][0]["description"],
                "humidity": data["main"]["humidity"],
                "wind_speed": data["wind"]["speed"],
                "feels_like": data["main"]["feels_like"],
                "temp_min": data["main"]["temp_min"],
                "temp_max": data["main"]["temp_max"],
                "pressure": data["main"]["pressure"],
                "clouds": data["clouds"]["all"]
            }
            return jsonify(weather_data)
        else:
            # Return mock weather data if API fails
            return jsonify({
                "destination": destination,
                "temp": 25,
                "condition": "Partly Cloudy",
                "description": "Weather data not available",
                "humidity": 65,
                "wind_speed": 3.5,
                "feels_like": 24,
                "temp_min": 20,
                "temp_max": 30,
                "pressure": 1013,
                "clouds": 50
            })
            
    except Exception as e:
        print(f"Weather API Error: {str(e)}")
        return jsonify({
            "error": str(e),
            "destination": "Unknown"
        }), 500

@app.route("/geocode", methods=["GET"])
def geocode_destination():
    destination = request.args.get("destination", "").strip()
    if not destination:
        return jsonify({"error": "Destination parameter required"}), 400

    # Known fallback coordinates for destinations that may be blocked by Nominatim
    fallback_coords = {
        "kozhikode": [11.2588, 75.7804],
        "kozhikode, kerala": [11.2588, 75.7804],
        "kozhikode, india": [11.2588, 75.7804],
        "calicut": [11.2588, 75.7804],
        "calicut, kerala": [11.2588, 75.7804],
    }

    normalized = destination.strip().lower()
    if normalized in fallback_coords:
        lat, lon = fallback_coords[normalized]
        return jsonify({"lat": lat, "lon": lon, "display_name": destination})

    try:
        nominatim_url = "https://nominatim.openstreetmap.org/search"
        params = {
            "format": "json",
            "limit": 1,
            "q": destination,
        }
        headers = {
            "User-Agent": "AI Travel Planner/1.0 (contact@example.com)"
        }
        response = requests.get(nominatim_url, params=params, headers=headers, timeout=5)
        if response.status_code == 200:
            results = response.json()
            if results and len(results) > 0:
                return jsonify({
                    "lat": results[0]["lat"],
                    "lon": results[0]["lon"],
                    "display_name": results[0].get("display_name", destination)
                })
        return jsonify({"error": "Location not found"}), 404
    except Exception as e:
        print(f"Geocode API Error: {str(e)}")
        return jsonify({"error": str(e)}), 500

@app.route("/generate-itinerary", methods=["POST"])
def generate_itinerary():
    """Generate AI-powered travel itinerary"""
    try:
        data = request.json
        destination = data.get("destination", "").strip()
        budget = data.get("budget", 0)
        days = data.get("days", 1)
        interest = data.get("interest", "Adventure")

        if not destination:
            return jsonify({"error": "Destination is required"}), 400

        try:
            budget = int(budget)
            days = int(days)
        except (ValueError, TypeError):
            return jsonify({"error": "Budget and days must be numbers"}), 400

        prompt = f"""You are an expert AI Travel Planner for Students.

Create a personalized travel itinerary based on the following details:

Destination: {destination}
Budget: ₹{budget}
Duration: {days} days
Interest: {interest}

Instructions:
1. Generate a complete itinerary for exactly {days} days.
2. Mention REAL tourist attractions, restaurants, markets, viewpoints, beaches, parks, museums, or landmarks located in or near {destination}.
3. Do not give generic suggestions like "go sightseeing" or "visit local attractions".
4. Every activity must include a specific place name.
5. Ensure the itinerary is student-friendly and budget-friendly.
6. Recommend public transport and low-cost options whenever possible.
7. Include local food recommendations specific to the destination.
8. Suggest free or low-cost attractions.
9. Avoid repeating the same place multiple times.
10. Keep the response concise and easy to read.

Output Format:

Day 1:
• Activity - Place Name
• Activity - Place Name
• Activity - Place Name

Day 2:
• Activity - Place Name
• Activity - Place Name
• Activity - Place Name

(Continue until all {days} days are covered)

Budget Tips:
• Tip 1
• Tip 2
• Tip 3

Local Foods to Try:
• Food 1
• Food 2
• Food 3

Free Attractions:
• Attraction 1
• Attraction 2

Student Accommodation Suggestions:
• Hostel/Guest House 1
• Hostel/Guest House 2

Travel Tips:
• Tip 1
• Tip 2

Generate recommendations specifically for {destination} and do not provide information about other locations.

CRITICAL REQUIREMENTS:
- Use ONLY REAL place names specific to {destination}
- NO generic placeholders like "Visit a place" or "Go sightseeing"
- NEVER repeat the same place across different days
- Include specific names: temples, markets, cafes, parks, beaches, museums, restaurants
- Each activity must have a REAL destination
- Format EXACTLY as shown above"""

        # Tune generation length based on requested days to avoid truncated itineraries
        try:
            # Ensure days is an int (validated earlier)
            days_int = int(days)
        except Exception:
            days_int = 3

        # Heuristic: base + per-day tokens, capped to a safe maximum
        # Increased to allow complete itineraries with Budget Tips, Local Foods, etc.
        max_tokens = min(4096, 800 + days_int * 400)
        generation_config = {"max_output_tokens": max_tokens, "candidate_count": 1}

        print(f"Generating itinerary with max_output_tokens={max_tokens}")
        print(f"Destination: {destination}, Days: {days}, Interest: {interest}")

        response = model.generate_content(prompt, generation_config=generation_config)
        print(f"Gemini API response received: {type(response)}")

        # Extract text robustly: prefer response.text but fall back to candidates/parts
        try:
            itinerary_text = response.text
        except Exception:
            itinerary_text = None
            try:
                # response.candidates is a list of Candidate objects
                parts = []
                for cand in getattr(response, "candidates", []) or []:
                    content = getattr(cand, "content", None)
                    if not content:
                        continue
                    for part in getattr(content, "parts", []) or []:
                        text_part = getattr(part, "text", None)
                        if text_part:
                            parts.append(text_part)
                if parts:
                    itinerary_text = "\n".join(parts)
            except Exception:
                itinerary_text = None

        if not itinerary_text:
            # As a last resort stringify the response object
            try:
                itinerary_text = str(response)
            except Exception:
                itinerary_text = ""
        # Parse the generated itinerary into structured per-day items so
        # the frontend can render the exact requested day count and detail.
        itinerary_days = []
        additional_bullets = []
        additional_text = ""
        try:
            itinerary_days, additional_bullets, additional_text = parse_itinerary_text(itinerary_text)

            # If Gemini returned fewer days than requested, add fallback days.
            existing_days = {day["day"] for day in itinerary_days}
            if len(existing_days) < days:
                for day_num in range(1, days + 1):
                    if day_num not in existing_days:
                        itinerary_days.append({
                            "day": day_num,
                            "items": [
                                {
                                    "text": f"Explore local highlights in {destination}",
                                    "activity": "Explore local highlights",
                                    "place": destination,
                                },
                                {
                                    "text": f"Try local food at a popular spot in {destination}",
                                    "activity": "Try local food",
                                    "place": destination,
                                },
                                {
                                    "text": f"Visit a recommended place near {destination}",
                                    "activity": "Visit a recommended place",
                                    "place": destination,
                                },
                            ],
                        })
                itinerary_days.sort(key=lambda d: d["day"])

            # Ensure the frontend has at least one item per day.
            for day_obj in itinerary_days:
                if not day_obj.get("items"):
                    day_obj["items"] = [
                        {
                            "text": f"Spend time exploring {destination}",
                            "activity": "Explore",
                            "place": destination,
                        }
                    ]
        except Exception:
            itinerary_days = []
            additional_bullets = []
            additional_text = itinerary_text or ""

        print(f"✓ Itinerary generated for {destination}")

        return jsonify({
            "destination": destination,
            "budget": budget,
            "days": days,
            "interest": interest,
            "itinerary": itinerary_text,
            "itinerary_days": itinerary_days,
            "additional_bullets": additional_bullets,
            "additional_text": additional_text,
            "status": "success"
        })

    except Exception as e:
        print(f"Itinerary Generation Error: {type(e).__name__}: {str(e)}")
        import traceback
        traceback.print_exc()

        fallback_text = build_fallback_itinerary(destination, days, interest, budget)
        fallback_days, fallback_bullets, fallback_additional = parse_itinerary_text(fallback_text)

        return jsonify({
            "destination": destination,
            "budget": budget,
            "days": days,
            "interest": interest,
            "itinerary": fallback_text,
            "itinerary_days": fallback_days,
            "additional_bullets": fallback_bullets,
            "additional_text": fallback_additional,
            "status": "using_default",
            "message": "Using fallback itinerary because AI generation is unavailable"
        })

@app.route("/student-recommendations", methods=["POST"])
def get_student_recommendations():
    """Get student-specific recommendations"""
    try:
        data = request.json
        destination = data.get("destination", "")
        budget = data.get("budget", 0)
        interest = data.get("interest", "Adventure")
        
        recommendations = {
            "transport": [
                "Use local buses and trains for transportation",
                "Book travel tickets in advance for discounts",
                "Consider group travel for cheaper rates",
                "Use ride-sharing apps for cost-effective travel"
            ],
            "accommodation": [
                "Stay in hostels for social experiences",
                "Book shared accommodations on platforms like Airbnb",
                "Look for homestays which are cheaper and authentic",
                "Consider student travel hostels with discounts"
            ],
            "food": [
                "Eat at local markets and street food stalls",
                "Try local cuisine instead of international food",
                "Visit local restaurants away from tourist areas",
                "Buy groceries from local markets"
            ],
            "activities": [
                "Look for free walking tours",
                "Visit free museums on specific days",
                "Explore nature parks which are usually free",
                "Participate in local festivals and events"
            ]
        }
        
        return jsonify({
            "destination": destination,
            "recommendations": recommendations,
            "status": "success"
        })
        
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route("/budget-breakdown", methods=["POST"])
def budget_breakdown():
    """Calculate budget breakdown"""
    try:
        data = request.json
        total_budget = int(data.get("budget", 0))
        
        breakdown = {
            "total": total_budget,
            "transport": round(total_budget * 0.3),
            "accommodation": round(total_budget * 0.4),
            "food": round(total_budget * 0.2),
            "activities": round(total_budget * 0.1)
        }
        
        return jsonify(breakdown)
        
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.errorhandler(404)
def not_found(error):
    return jsonify({"error": "Endpoint not found"}), 404

@app.errorhandler(500)
def internal_error(error):
    return jsonify({"error": "Internal server error"}), 500

if __name__ == "__main__":
    print("🌍 AI Travel Planner Backend Starting...")
    print("📍 Open http://127.0.0.1:5000/ in your browser")
    app.run(debug=True, host="127.0.0.1", port=5000)