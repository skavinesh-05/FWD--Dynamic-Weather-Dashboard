const API_KEY = "cd4f97ba2c606388421d846ddd47393a";
let unit = "metric"; 

const searchInput = document.getElementById("search-input");
const searchBtn = document.getElementById("search-btn");
const locateBtn = document.getElementById("locate-btn");
const unitC = document.getElementById("unit-c");
const unitF = document.getElementById("unit-f");
const statusEl = document.getElementById("status");

const locationName = document.getElementById("location-name");
const tempValue = document.getElementById("temp-value");
const tempDesc = document.getElementById("temp-desc");
const forecastCards = document.getElementById("forecast-cards");

function setStatus(msg, isError = false) {
  statusEl.textContent = msg;
  statusEl.style.color = isError ? "red" : "white";
}

function toUnit(u) {
  return u === "metric" ? "°C" : "°F";
}
async function fetchWeatherByCoords(lat, lon) {
  setStatus("Loading...");
  try {
    const currentRes = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=${unit}&appid=${API_KEY}`
    );
    const forecastRes = await fetch(
      `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&units=${unit}&appid=${API_KEY}`
    );

    if (!currentRes.ok || !forecastRes.ok) throw new Error("Fetch failed");

    const current = await currentRes.json();
    const forecast = await forecastRes.json();

    renderCurrent(current);
    renderForecast(forecast.list);
    setStatus("");
  } catch (err) {
    console.error(err);
    setStatus("Failed to fetch weather.", true);
  }
}

async function fetchWeatherByCity(city) {
  setStatus("Searching...");
  try {
    const res = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(
        city
      )}&units=${unit}&appid=${API_KEY}`
    );
    if (!res.ok) throw new Error("City not found");
    const data = await res.json();
    fetchWeatherByCoords(data.coord.lat, data.coord.lon);
  } catch (err) {
    console.error(err);
    setStatus("City not found.", true);
  }
}

function renderCurrent(data) {
  locationName.textContent = `${data.name}, ${data.sys.country}`;
  tempValue.textContent = `${Math.round(data.main.temp)}${toUnit(unit)}`;
  tempDesc.textContent = data.weather[0].description;
}

function renderForecast(list) {
  forecastCards.innerHTML = "";
  const daily = list.filter((f) => f.dt_txt.includes("12:00:00")).slice(0, 5);
  daily.forEach((day) => {
    const card = document.createElement("div");
    card.className = "forecast-card";
    card.innerHTML = `
      <div><strong>${new Date(day.dt * 1000).toLocaleDateString()}</strong></div>
      <div><img src="https://openweathermap.org/img/wn/${
        day.weather[0].icon
      }@2x.png" alt="${day.weather[0].description}" /></div>
      <div>${Math.round(day.main.temp)}${toUnit(unit)}</div>
      <div>${day.weather[0].description}</div>
    `;
    forecastCards.appendChild(card);
  });
}

searchBtn.addEventListener("click", () => {
  const city = searchInput.value.trim();
  if (city) fetchWeatherByCity(city);
});

locateBtn.addEventListener("click", () => {
  if (!navigator.geolocation) {
    setStatus("Geolocation not supported", true);
    return;
  }
  navigator.geolocation.getCurrentPosition(
    (pos) => fetchWeatherByCoords(pos.coords.latitude, pos.coords.longitude),
    () => setStatus("Location access denied.", true)
  );
});

unitC.addEventListener("click", () => {
  unit = "metric";
  if (locationName.textContent) searchBtn.click();
});
unitF.addEventListener("click", () => {
  unit = "imperial";
  if (locationName.textContent) searchBtn.click();
});
function setWeatherBackground(condition) {
  document.body.className = ""; // reset

  if (condition.includes("cloud")) {
    document.body.classList.add("cloudy");
  } else if (condition.includes("rain")) {
    document.body.classList.add("rainy");
  } else if (condition.includes("clear")) {
    document.body.classList.add("sunny");
  } else if (condition.includes("tornado") || condition.includes("storm")) {
    document.body.classList.add("tornado");
  } else if (condition.includes("night")) {
    document.body.classList.add("night");
  } else {
    document.body.classList.add("sunny");
  }
}

// Example: call after fetching weather
setWeatherBackground(weatherDescription.toLowerCase());
