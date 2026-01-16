const API_KEY = "1ff912b4df1cf4b1a084ec580f4baae4";
const DEFAULT_CITY = "Lagos";

const searchInput = document.querySelector(".search-input-wrapper input");
const searchBtn = document.getElementById("btn");

const tempEl = document.getElementById("main-temp");
const cityEl = document.getElementById("city-name");
const dateEl = document.getElementById("date");
const iconEl = document.getElementById("icon");
const iconTextEl = document.getElementById("icon-text");
const pressureEl = document.getElementById("pressure");
const visibilityEl = document.getElementById("visibility");
const cloudsEl = document.getElementById("clouds");
const rainEl = document.getElementById("rain");


dateEl.textContent = new Date().toDateString();

async function getWeather(city) {
  try {
    const res = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&appid=${API_KEY}`
    );

    if (!res.ok) {
      alert("City not found");
      return;
    }

    const data = await res.json();
    updateUI(data);

  } catch (err) {
    alert("Network error");
  }
}

async function getWeatherByCoords(lat, lon) {
  try {
    const res = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${API_KEY}`
    );

    if (!res.ok) throw new Error();

    const data = await res.json();
    updateUI(data);

  } catch (err) {
    getWeather(DEFAULT_CITY);
  }
}

function updateUI(data) {
  const temp = Math.round(data.main.temp);
  tempEl.innerHTML = `${temp}<span>°C</span>`;
  cityEl.textContent = data.name;

  const condition = data.weather[0].main;
  const description = data.weather[0].description.toLowerCase();

  const weatherInfo = getWeatherInfo(condition, description, temp);

  iconTextEl.textContent = weatherInfo.text;   
  iconEl.textContent = weatherInfo.icon;

  pressureEl.textContent = data.main.pressure + " hPa";
  visibilityEl.textContent = (data.visibility / 1000).toFixed(1) + " km";
  cloudsEl.textContent = data.clouds.all + "%";
  rainEl.textContent = data.rain ? data.rain["1h"] + " mm" : "0 mm";

  document.querySelector(".weather-img").src = weatherInfo.image;
  document.querySelector(".bg-blur").style.backgroundImage =`url('${weatherInfo.image}')`;
}

function getWeatherInfo(type, description, temp) {
  let icon = "🌥";
  let text = type;
  let image = "partly-cloudy.jpg";

  if (type === "Clear") {
    if (temp >= 35) {
      icon = "☀️🔥";
      text = "Sunny";
      image = "clear-hot.png";
    } else if (temp >= 25) {
      icon = "🌞";
      text = "Sunny";
      image = "clear-sunny.jpg";
    } else {
      icon = "☀️";
      text = "Sunny";
      image = "clear-sunny.jpg";
    }
  }

  else if (type === "Clouds") {
    if (description.includes("overcast")) {
      icon = "☁️";
      text = "Overcast";
      image = "overcast.jpg";
    } else if (description.includes("cloudy")) {
      icon = "☁️";
      text = "Cloudy";
      image = "cloudy.jpg";
    } else if (temp >= 30) {
      icon = "🌤";
      text = "Mostly Sunny";
      image = "clear-sunny.jpg";
    } else {
      icon = "🌥";
      text = "Partly Cloudy";
      image = "partly-cloudy.jpg";
    }
  }

  else if (type === "Rain") {
    icon = temp >= 25 ? "🌦" : "🌧";
    text = "Rainy";
    image = description.includes("heavy") ? "heavy-rain.jpg" : "light-rain.jpg";
  }

  else if (type === "Thunderstorm") {
    icon = "⛈";
    text = "Thunderstorm";
    image = "thunderstorm.png";
  }


  else if (type === "Snow") {
    icon = "❄️";
    text = "Snowy";
    image = "snow.png";
  }

  else if (type === "Mist" || type === "Fog" || type === "Haze") {
    icon = "🌫";
    text = "Foggy";
    image = "foggy.jpg";
  }

  return { icon, text, image };

}


function loadWeather() {
  if (!navigator.geolocation) {
    getWeather(DEFAULT_CITY);
    return;
  }

  navigator.geolocation.getCurrentPosition(
    (position) => {
      const lat = position.coords.latitude;
      const lon = position.coords.longitude;

      getWeatherByCoords(lat, lon);
    },
    () => {

      getWeather(DEFAULT_CITY);
    }
  );
}


searchBtn.addEventListener("click", () => {
  const city = searchInput.value.trim();
  if (city) getWeather(city);
});

searchInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") searchBtn.click();
});

loadWeather();