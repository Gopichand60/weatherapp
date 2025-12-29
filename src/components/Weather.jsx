import React, { useState, useRef } from "react";
import "./Weather.css";
import { WiThermometer, WiHumidity, WiDaySunny, WiCloud, WiRain, WiSnow, WiFog } from "react-icons/wi";

function getWeatherIcon(main) {
  switch (main) {
    case "Clear":
      return <WiDaySunny className="weather-detail-icon" />;
    case "Clouds":
      return <WiCloud className="weather-detail-icon" />;
    case "Rain":
      return <WiRain className="weather-detail-icon" />;
    case "Snow":
      return <WiSnow className="weather-detail-icon" />;
    case "Fog":
    case "Mist":
    case "Haze":
      return <WiFog className="weather-detail-icon" />;
    default:
      return <WiDaySunny className="weather-detail-icon" />;
  }
}

function Weather() {
  const [city, setCity] = useState("");
  const [weather, setWeather] = useState(null);
  const [error, setError] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const debounceRef = useRef();

  // Fetch city suggestions from GeoDB Cities API
  const fetchCitySuggestions = async (query) => {
    if (!query) {
      setSuggestions([]);
      setShowDropdown(false);
      return;
    }
    try {
      const res = await fetch(
        `https://wft-geo-db.p.rapidapi.com/v1/geo/cities?namePrefix=${encodeURIComponent(query)}&limit=5`,
        {
          method: "GET",
          headers: {
            "X-RapidAPI-Key": "72b8a076e7mshb9fe4ec32a9c6d0p1d06a2jsna23ebe02963f", // Replace with your RapidAPI key
            "X-RapidAPI-Host": "wft-geo-db.p.rapidapi.com",
          },
        }
      );
      if (!res.ok) throw new Error("City API error");
      const data = await res.json();
      setSuggestions(data.data.map((city) => city.city));
      setShowDropdown(true);
    } catch {
      setSuggestions([]);
      setShowDropdown(false);
    }
  };

  const fetchWeather = async (selectedCity) => {
    setError("");
    setWeather(null);
    const queryCity = selectedCity || city;
    if (!queryCity) {
      setError("Please enter a city name");
      return;
    }
    try {
      const res = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(queryCity)}&appid=81c12e2e141690d1074464716ed48f41`
      );
      if (!res.ok) throw new Error("City not found");
      const data = await res.json();
      setWeather(data);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleInputChange = (e) => {
    const value = e.target.value;
    setCity(value);
    setWeather(null);
    setError("");
    clearTimeout(debounceRef.current);
    if (value) {
      debounceRef.current = setTimeout(() => {
        fetchCitySuggestions(value);
      }, 500); // 500ms debounce
    } else {
      setSuggestions([]);
      setShowDropdown(false);
    }
  };

  const handleCitySelect = (cityName) => {
    setCity(cityName);
    setShowDropdown(false);
    setSuggestions([]);
    fetchWeather(cityName);
  };

  return (
    <div className="weather-container">
      <h2>Weather App</h2>
      <div className="input-group">
        <input
          type="text"
          placeholder="Enter city"
          value={city}
          onChange={handleInputChange}
          onFocus={() => city && setShowDropdown(true)}
          autoComplete="off"
        />
        <button onClick={() => fetchWeather()}>Get Weather</button>
        {showDropdown && suggestions.length > 0 && (
          <ul className="dropdown">
            {suggestions.map((c) => (
              <li key={c} onClick={() => handleCitySelect(c)}>
                {c}
              </li>
            ))}
          </ul>
        )}
      </div>
      {error && <p className="error">{error}</p>}
      {weather && (
        <div className="weather-info">
          <h3>{weather.name}</h3>
          <div className="icon-temp m-auto">
            <img
              src={`https://openweathermap.org/img/wn/${weather.weather[0].icon}@2x.png`}
              alt="weather icon"
              className="weather-icon"
            />
          </div>
          <div className="weather-details">
            <div className="weather-detail">
              <WiThermometer className="weather-detail-icon" />
              <span>Temperature </span>
              <span>{(weather.main.temp - 273.15).toFixed(2)}°C</span>
            </div>
            <div className="weather-detail">
              <WiHumidity className="weather-detail-icon" />
              <span>Humidity  </span>
              <span>{weather.main.humidity}%</span>
            </div>
            <div className="weather-detail">
              {getWeatherIcon(weather.weather[0].main)}
              <span>Condition  </span>
              <span>{weather.weather[0].description}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Weather;