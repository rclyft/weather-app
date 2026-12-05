const weatherApi = {
    key: "83ad9a96715fb354fd8c3f8cd282e3ca",
    baseUrl: "https://api.openweathermap.org/data/2.5/weather",
};

const searchForm = document.getElementById("search-form");
const searchInput = document.getElementById("search-bar");
const errorElement = document.getElementById("error");

searchForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const city = searchInput.value.trim();

    if (!city) {
        showError("Please enter a city name.");
        return;
    }

    getWeatherReport(city);
});

async function getWeatherReport(city) {
    showError("");
    searchForm.querySelector("button").disabled = true;

    try {
        const url = `${weatherApi.baseUrl}?q=${encodeURIComponent(city)}&appid=${weatherApi.key}&units=metric`;
        const response = await fetch(url);
        const weather = await response.json();

        if (!response.ok) {
            if (response.status === 404) {
                throw new Error("City not found. Check the spelling and try again.");
            }
            if (response.status === 401) {
                throw new Error("Weather service rejected the API key. The app owner needs to check the API key.");
            }
            throw new Error(weather.message || "Unable to fetch weather. Please try again.");
        }

        showWeatherReport(weather);
    } catch (error) {
        showError(error.message || "Something went wrong. Please try again.");
    } finally {
        searchForm.querySelector("button").disabled = false;
    }
}

function showWeatherReport(weather) {
    if (!weather.main || !weather.weather || !weather.weather.length) {
        showError("Weather data was incomplete. Please try another city.");
        return;
    }

    document.getElementById("city").textContent =
        `${weather.name}, ${weather.sys.country}`;
    document.getElementById("temp").textContent =
        `${Math.round(weather.main.temp)}°C`;
    document.getElementById("weather").textContent =
        weather.weather[0].description;
    document.querySelector(".humidity").textContent =
        `Humidity: ${weather.main.humidity}%`;

    // OpenWeatherMap returns wind speed in metres per second.
    const windSpeedKmh = weather.wind?.speed == null
        ? null
        : (weather.wind.speed * 3.6).toFixed(1);
    document.querySelector(".wind").textContent = windSpeedKmh === null
        ? "Wind speed: unavailable"
        : `Wind speed: ${windSpeedKmh} km/h`;

    document.getElementById("date").textContent = dateManage(new Date());
    updateWeatherBackground(weather.weather[0].main);
}

function showError(message) {
    errorElement.textContent = message;
}

function updateWeatherBackground(condition) {
    document.body.classList.remove(
        "weather-clear",
        "weather-clouds",
        "weather-rain",
        "weather-snow",
        "weather-storm",
        "weather-mist"
    );

    const normalized = condition.toLowerCase();
    let className = "weather-clouds";

    if (normalized.includes("clear")) className = "weather-clear";
    else if (normalized.includes("rain") || normalized.includes("drizzle")) className = "weather-rain";
    else if (normalized.includes("snow")) className = "weather-snow";
    else if (normalized.includes("thunder")) className = "weather-storm";
    else if (["mist", "smoke", "haze", "dust", "fog", "sand", "ash", "squall", "tornado"].includes(normalized)) {
        className = "weather-mist";
    }

    document.body.classList.add(className);
}

function dateManage(date) {
    return new Intl.DateTimeFormat("en-IN", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
    }).format(date);
}
