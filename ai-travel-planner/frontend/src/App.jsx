import { useState } from "react";
import MapComponent from "./MapComponent";
import "./App.css";

function App() {
  const [destination, setDestination] = useState("");
  const [budget, setBudget] = useState("");
  const [days, setDays] = useState("");
  const [interest, setInterest] = useState("Adventure");
  const [studentMode, setStudentMode] = useState(true);
  const [tripData, setTripData] = useState(null);
  const [weather, setWeather] = useState(null);
  const [aiItinerary, setAiItinerary] = useState("");
  const [aiItineraryDays, setAiItineraryDays] = useState([]);
  const [aiAdditionalBullets, setAiAdditionalBullets] = useState([]);
  const [aiAdditionalText, setAiAdditionalText] = useState("");
  const [loading, setLoading] = useState(false);
  const [budgetBreakdown, setBudgetBreakdown] = useState(null);

  // Calculate budget breakdown
  const calculateBudgetBreakdown = (totalBudget) => {
    const budgetNum = parseInt(totalBudget) || 0;
    return {
      transport: Math.round(budgetNum * 0.3),
      stay: Math.round(budgetNum * 0.4),
      food: Math.round(budgetNum * 0.2),
      activities: Math.round(budgetNum * 0.1),
    };
  };

  // Fetch weather data from backend
  const fetchWeather = async (dest) => {
    try {
      const response = await fetch(
        `http://127.0.0.1:5000/weather?destination=${dest}`
      );
      if (response.ok) {
        const data = await response.json();
        setWeather(data);
      }
    } catch (error) {
      console.error("Error fetching weather:", error);
    }
  };

  // Generate AI itinerary
  const generateAIItinerary = async (dest, budg, dy, intst) => {
    try {
      const response = await fetch(
        "http://127.0.0.1:5000/generate-itinerary",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            destination: dest,
            budget: budg,
            days: dy,
            interest: intst,
          }),
        }
      );

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || data.message || "Itinerary API error");
      }
      const itineraryText = data.itinerary || getDefaultItinerary();
      setAiItinerary(itineraryText);
      setAiItineraryDays(Array.isArray(data.itinerary_days) ? data.itinerary_days : []);
      setAiAdditionalBullets(Array.isArray(data.additional_bullets) ? data.additional_bullets : []);
      setAiAdditionalText(data.additional_text || "");
      return itineraryText;
    } catch (error) {
      console.error("Error generating itinerary:", error);
      const fallback = getDefaultItinerary();
      setAiItinerary(fallback);
      return fallback;
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!destination || !budget || !days) {
      alert("Please fill all required fields");
      return;
    }

    setLoading(true);

    const breakdown = calculateBudgetBreakdown(budget);
    setBudgetBreakdown(breakdown);

    setTripData({
      destination,
      budget,
      days,
      interest,
      studentMode,
    });

    // Fetch data
    await fetchWeather(destination);
    const generated = await generateAIItinerary(destination, budget, days, interest);
    if (!generated) {
      setAiItinerary(getDefaultItinerary());
      setAiItineraryDays([]);
      setAiAdditionalBullets([]);
      setAiAdditionalText("");
    }

    setLoading(false);
  };

  // Student recommendations based on interest and student mode
  const getStudentRecommendations = () => {
    const recommendations = [
      "✓ Use public transport (buses, trains)",
      "✓ Stay in budget hostels or guest houses",
      "✓ Visit free attractions and museums",
      "✓ Eat at local restaurants and street food stalls",
    ];

    if (interest === "Adventure") {
      recommendations.push("✓ Join group treks (cheaper with friends)");
    }
    if (interest === "Nature") {
      recommendations.push("✓ Camp instead of hotels");
    }
    if (interest === "Food") {
      recommendations.push("✓ Take cooking classes at hostels");
    }

    return recommendations;
  };

  // Travel checklist
  const getTravelChecklist = () => {
    const checklist = [
      "Water Bottle",
      "Power Bank",
      "ID Card",
      "Mobile Charger",
      "First Aid Kit",
      "Hand Sanitizer",
      "Sunscreen",
      "Medications",
    ];

    if (interest === "Nature" || interest === "Adventure") {
      checklist.push("Trekking Shoes", "Light jacket", "Rain gear");
    }
    if (interest === "Historical") {
      checklist.push("Camera", "Notebook");
    }

    return checklist;
  };

  // Default itinerary based on interest
  const getDefaultItinerary = () => {
    const itineraries = {
      Adventure: `Day 1:\n- Trekking and exploring hills\n- Local hill station sightseeing\n- Group campfire experience\n\nDay 2:\n- Camping and local sightseeing\n- Village walk and market visit\n- Evening relaxation by the riverside\n\nDay 3:\n- Adventure activities like rafting or ziplining\n- Hiking to scenic viewpoints\n- Local food and souvenir shopping`,
      Nature: `Day 1:\n- Visit tea gardens and scenic viewpoints\n- Go for a nature walk in the hills\n- Enjoy sunset photography\n\nDay 2:\n- Waterfall visit and easy trekking\n- Bird watching or local wildlife trail\n- Relax by a lake or river\n\nDay 3:\n- Botanical garden or nature park visit\n- Local village exploration\n- Sunset stroll and local culture`,
      Food: `Day 1:\n- Explore local food markets\n- Try street food specialties\n- Visit a popular local eatery\n\nDay 2:\n- Join a cooking class or food tour\n- Taste traditional dishes and desserts\n- Visit a spice market or café\n\nDay 3:\n- Visit a food street or market\n- Try local snacks and tea\n- Enjoy a relaxed dinner at a popular restaurant`,
      Historical: `Day 1:\n- Visit the main museum and heritage sites\n- Explore old forts or palaces\n- Walk through historic streets\n\nDay 2:\n- Visit archaeological sites or ruins\n- Attend a cultural show or heritage walk\n- Explore temples and monuments\n\nDay 3:\n- Visit a local cultural center\n- Learn about local history and traditions\n- Enjoy heritage food and markets`,
    };

    return itineraries[interest] || itineraries["Adventure"];
  };

  const renderItineraryText = (text) => {
    if (!text) return null;

    const splitBulletItems = (line) => {
      const normalizedLine = line.trim();
      const bulletMatch = normalizedLine.match(/^(?:\u2022|[-*]|\d+\.)\s*(.*)$/);
      if (bulletMatch) {
        return [bulletMatch[1].trim()];
      }

      const separators = /[\u2022\u2023\u25E6]|[-*–—]|;/;
      const bulletParts = normalizedLine.split(separators).map((item) => item.trim()).filter(Boolean);
      if (bulletParts.length > 1) {
        return bulletParts;
      }

      const commaParts = normalizedLine.split(/[,]+/).map((item) => item.trim()).filter(Boolean);
      if (commaParts.length > 1) {
        return commaParts;
      }

      return [normalizedLine];
    };

    const lines = text.split(/\r?\n/);
    const elements = [];
    let listItems = [];
    let paragraph = "";

    const flushList = () => {
      if (listItems.length > 0) {
        elements.push(
          <ul className="itinerary-list" key={elements.length}>
            {listItems.map((item, idx) => (
              <li key={idx}>{item}</li>
            ))}
          </ul>
        );
        listItems = [];
      }
    };

    const flushParagraph = () => {
      if (paragraph) {
        elements.push(
          <p className="itinerary-paragraph" key={elements.length}>
            {paragraph}
          </p>
        );
        paragraph = "";
      }
    };

    lines.forEach((rawLine) => {
      const line = rawLine
        .trim()
        .replace(/^[\s\u2022\u2023\u25E6\-\*\.·]+/, "")
        .trim();
      if (!line) {
        flushList();
        flushParagraph();
        return;
      }

      const dayMatch = line.match(/^(day\s*\d+\s*[:\-\.]?)(.*)$/i);
      const bulletMatch = line.match(/^(?:\u2022|[-*]|\d+\.)\s*(.*)$/);

      if (dayMatch) {
        flushList();
        flushParagraph();
        const headingText = dayMatch[1].trim().replace(/[\.:-]+$/, "").toUpperCase();
        const headingDetail = dayMatch[2].trim();

        elements.push(
          <h3 className="itinerary-heading" key={elements.length}>
            {headingText}
          </h3>
        );

        if (headingDetail) {
          const detailBullets = splitBulletItems(headingDetail);
          if (detailBullets.length > 1) {
            listItems.push(...detailBullets);
          } else {
            listItems.push(detailBullets[0]);
          }
        }
      } else if (bulletMatch) {
        flushParagraph();
        listItems.push(bulletMatch[1].trim());
      } else {
        const possibleBullets = splitBulletItems(line);
        if (possibleBullets.length > 1) {
          flushParagraph();
          listItems.push(...possibleBullets);
        } else {
          if (listItems.length > 0) {
            flushList();
          }
          paragraph = paragraph ? `${paragraph} ${line}` : line;
        }
      }
    });

    flushList();
    flushParagraph();

    return elements;
  };

  const formatItineraryDays = (daysArr = [], additionalBullets = [], additionalText = "") => {
    if (!Array.isArray(daysArr) || daysArr.length === 0) return "";
    const sorted = daysArr.slice().sort((a, b) => a.day - b.day);
    let out = "";
    sorted.forEach((d) => {
      out += `Day ${d.day}\n`;
      (d.items || []).forEach((it) => {
        if (typeof it === "string") {
          out += `• ${it}\n`;
          return;
        }

        const activity = it.activity || it.text || "";
        const place = it.place ? ` - ${it.place}` : "";
        out += `• ${activity}${place}\n`;
      });
      out += "\n";
    });

    if (Array.isArray(additionalBullets) && additionalBullets.length > 0) {
      additionalBullets.forEach((b) => {
        out += `• ${b}\n`;
      });
    } else if (additionalText) {
      out += additionalText + "\n";
    }

    return out.trim();
  };

  return (
    <div className="app-container">
      {/* Header */}
      <div className="header">
        <div className="container">
          <h1 className="app-title">✈️ AI Travel Planner for Students</h1>
          <p className="app-subtitle">Plan your perfect trip within budget</p>
        </div>
      </div>

      <div className="container">
        {/* Form Section */}
        <div className="form-section">
          <div className="card">
            <div className="card-header">
              <h2>📋 Trip Details</h2>
            </div>
            <div className="card-body">
              <form onSubmit={handleSubmit} className="form">
                <div className="form-group">
                  <label htmlFor="destination">🏖️ Destination</label>
                  <input
                    type="text"
                    id="destination"
                    className="form-control"
                    placeholder="e.g., Munnar, Kerala"
                    value={destination}
                    onChange={(e) => setDestination(e.target.value)}
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="budget">💰 Budget (₹)</label>
                    <input
                      type="number"
                      id="budget"
                      className="form-control"
                      placeholder="5000"
                      value={budget}
                      onChange={(e) => setBudget(e.target.value)}
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="days">📅 Days</label>
                    <input
                      type="number"
                      id="days"
                      className="form-control"
                      placeholder="2"
                      value={days}
                      onChange={(e) => setDays(e.target.value)}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="interest">🎯 Interest</label>
                  <select
                    id="interest"
                    className="form-control"
                    value={interest}
                    onChange={(e) => setInterest(e.target.value)}
                  >
                    <option>Adventure</option>
                    <option>Nature</option>
                    <option>Food</option>
                    <option>Historical</option>
                  </select>
                </div>

                <div className="form-group checkbox">
                  <input
                    type="checkbox"
                    id="studentMode"
                    checked={studentMode}
                    onChange={() => setStudentMode(!studentMode)}
                  />
                  <label htmlFor="studentMode">🎓 Student Mode (Budget Optimization)</label>
                </div>

                <button type="submit" className="btn btn-primary" disabled={loading}>
                  {loading ? "Generating..." : "🚀 Generate Trip"}
                </button>
              </form>
            </div>
          </div>
        </div>

        {/* Results Section */}
        {tripData && !loading && (
          <div className="results-section">
            {/* Trip Summary */}
            <div className="card">
              <div className="card-header">
                <h2>📍 Trip Summary</h2>
              </div>
              <div className="card-body">
                <div className="summary-grid">
                  <div className="summary-item">
                    <span className="label">Destination:</span>
                    <span className="value">{tripData.destination}</span>
                  </div>
                  <div className="summary-item">
                    <span className="label">Total Budget:</span>
                    <span className="value">₹{tripData.budget}</span>
                  </div>
                  <div className="summary-item">
                    <span className="label">Duration:</span>
                    <span className="value">{tripData.days} Days</span>
                  </div>
                  <div className="summary-item">
                    <span className="label">Interest:</span>
                    <span className="value">{tripData.interest}</span>
                  </div>
                  <div className="summary-item">
                    <span className="label">Student Mode:</span>
                    <span className="value">{tripData.studentMode ? "✓ Yes" : "✗ No"}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Budget Breakdown */}
            {budgetBreakdown && (
              <div className="card">
                <div className="card-header">
                  <h2>💵 Budget Breakdown</h2>
                </div>
                <div className="card-body">
                  <div className="budget-grid">
                    <div className="budget-item">
                      <div className="budget-icon">🚌</div>
                      <div className="budget-details">
                        <span className="budget-label">Transport</span>
                        <span className="budget-amount">₹{budgetBreakdown.transport}</span>
                        <span className="budget-percent">{Math.round((budgetBreakdown.transport / tripData.budget) * 100)}%</span>
                      </div>
                    </div>
                    <div className="budget-item">
                      <div className="budget-icon">🏨</div>
                      <div className="budget-details">
                        <span className="budget-label">Stay</span>
                        <span className="budget-amount">₹{budgetBreakdown.stay}</span>
                        <span className="budget-percent">{Math.round((budgetBreakdown.stay / tripData.budget) * 100)}%</span>
                      </div>
                    </div>
                    <div className="budget-item">
                      <div className="budget-icon">🍽️</div>
                      <div className="budget-details">
                        <span className="budget-label">Food</span>
                        <span className="budget-amount">₹{budgetBreakdown.food}</span>
                        <span className="budget-percent">{Math.round((budgetBreakdown.food / tripData.budget) * 100)}%</span>
                      </div>
                    </div>
                    <div className="budget-item">
                      <div className="budget-icon">🎭</div>
                      <div className="budget-details">
                        <span className="budget-label">Activities</span>
                        <span className="budget-amount">₹{budgetBreakdown.activities}</span>
                        <span className="budget-percent">{Math.round((budgetBreakdown.activities / tripData.budget) * 100)}%</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Weather Information */}
            {weather && (
              <div className="card">
                <div className="card-header">
                  <h2>🌤️ Weather Information</h2>
                </div>
                <div className="card-body">
                  <div className="weather-grid">
                    <div className="weather-item">
                      <span className="weather-label">Temperature</span>
                      <span className="weather-value">{weather.main?.temp || weather.temp}°C</span>
                    </div>
                    <div className="weather-item">
                      <span className="weather-label">Condition</span>
                      <span className="weather-value">{weather.weather?.[0]?.main || weather.condition}</span>
                    </div>
                    <div className="weather-item">
                      <span className="weather-label">Humidity</span>
                      <span className="weather-value">{weather.main?.humidity || weather.humidity}%</span>
                    </div>
                    <div className="weather-item">
                      <span className="weather-label">Wind Speed</span>
                      <span className="weather-value">{weather.wind?.speed || weather.wind_speed} m/s</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Suggested Itinerary */}
            <div className="card">
              <div className="card-header">
                <h2>🗓️ Suggested Itinerary</h2>
              </div>
              <div className="card-body">
                  <div className="itinerary-content">
                    {aiItineraryDays && aiItineraryDays.length > 0 ? (
                      <pre className="itinerary-pre">{formatItineraryDays(aiItineraryDays, aiAdditionalBullets, aiAdditionalText)}</pre>
                    ) : (
                      renderItineraryText(aiItinerary || getDefaultItinerary())
                    )}
                  </div>
              </div>
            </div>

            {/* Student Recommendations */}
            {tripData.studentMode && (
              <div className="card">
                <div className="card-header">
                  <h2>🎓 Student Recommendations</h2>
                </div>
                <div className="card-body">
                  <div className="recommendations-list">
                    {getStudentRecommendations().map((rec, index) => (
                      <div key={index} className="recommendation-item">
                        {rec}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Travel Checklist */}
            <div className="card">
              <div className="card-header">
                <h2>✅ Travel Checklist</h2>
              </div>
              <div className="card-body">
                <div className="checklist">
                  {getTravelChecklist().map((item, index) => (
                    <div key={index} className="checklist-item">
                      <input type="checkbox" id={`item-${index}`} />
                      <label htmlFor={`item-${index}`}>{item}</label>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Map */}
            <div className="card">
              <div className="card-header">
                <h2>🗺️ Destination Map</h2>
              </div>
              <div className="card-body map-container">
                <MapComponent destination={tripData.destination} />
              </div>
            </div>
          </div>
        )}

        {/* Empty State */}
        {!tripData && !loading && (
          <div className="empty-state">
            <div className="empty-state-icon">🌍</div>
            <p>Fill in your trip details and click "Generate Trip" to start planning!</p>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="footer">
        <p>&copy; 2026 AI Travel Planner. Plan smart, travel better! ✨</p>
      </div>
    </div>
  );
}

export default App;
