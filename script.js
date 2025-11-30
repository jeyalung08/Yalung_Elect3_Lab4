const weatherAPIKey = "d4a747d49224357d4fab7cc012649c8b";

document.getElementById("fetchWeatherBtn").addEventListener("click", function () {
    let cityInput = document.getElementById("cityNameInput").value.trim();

    if (cityInput === "") {
        showError("Please enter a city name.");
        return;
    }

    fetchCityCoordinates(cityInput);
});

function fetchCityCoordinates(city, retry = false) {
    const geoURL = `https://api.openweathermap.org/geo/1.0/direct?q=${city},PH&limit=1&appid=${weatherAPIKey}`;

    fetch(geoURL)
        .then(res => res.json())
        .then(data => {
            if (data.length === 0) {
                if (!retry && /\bcity\b/i.test(city)) {
                    let cleaned = city.replace(/\bcity\b/i, "").trim();
                    fetchCityCoordinates(cleaned, true);
                    return;
                }
                showError("Location not found in the Philippines.");
                return;
            }

            const apiCity = data[0].name.toLowerCase();
            const userCityClean = city.toLowerCase().replace(/\bcity\b/i, "").trim();

            if (apiCity !== userCityClean) {
                showError("Invalid city name. Please enter a valid Philippine city.");
                return;
            }

            const { lat, lon } = data[0];
            fetchWeatherData(lat, lon);
        })
        .catch(() => showError("Failed to fetch location."));
}

function fetchWeatherData(lat, lon) {
    const weatherURL =
        `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${weatherAPIKey}`;

    fetch(weatherURL)
        .then(res => res.json())
        .then(data => displayWeather(data))
        .catch(() => showError("Failed to fetch weather data."));
}

function displayWeather(data) {
    document.getElementById("errorDisplay").classList.add("hidden");

    const cityName = data.name;
    const temperature = data.main.temp;
    const condition = data.weather[0].description;
    const iconCode = data.weather[0].icon;

    document.getElementById("cityDisplay").textContent = cityName;
    document.getElementById("weatherDescription").textContent =
        condition.charAt(0).toUpperCase() + condition.slice(1);
    document.getElementById("temperatureDisplay").textContent = `${temperature}°C`;
    document.getElementById("weatherIcon").src =
        `https://openweathermap.org/img/wn/${iconCode}@2x.png`;

    document.getElementById("weatherCard").classList.remove("hidden");
}

function showError(message) {
    const errorBox = document.getElementById("errorDisplay");
    errorBox.textContent = message;
    errorBox.classList.remove("hidden");

    document.getElementById("weatherCard").classList.add("hidden");
}
