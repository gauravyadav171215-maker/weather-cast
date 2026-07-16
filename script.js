const API_KEY = "abffdab9316ea28802da51a261440879";
const BASE_URL = "https://api.openweathermap.org/data/2.5/weather";
const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const locationBtn = document.getElementById("locationBtn");
const cityName = document.getElementById("cityName");
const temperature = document.getElementById("temperature");
const condition = document.getElementById("condition");
const humidity = document.getElementById("humidity");
const wind = document.getElementById("wind");
const feelsLike = document.getElementById("feelsLike");
const pressure = document.getElementById("pressure");
const weatherIcon = document.getElementById("weatherIcon");
const errorMessage = document.getElementById("errorMessage");
async function getWeather(city){
    errorMessage.textContent = "";
    const cacheKey= "weather_" + city.toLowerCase();
    const cachedData= JSON.parse(localStorage.getItem(cacheKey));
    if (cachedData && (Date.now()-cachedData.time)< 600000){
        displayWeather(cachedData.data);
        return;
    }
    try {
        const url= `${BASE_URL}?q=${city}&appid=${API_KEY}&units=metric`;
        const response= await fetch(url);
        if (!response.ok) {
            throw new Error("City not found");
        }
        const data = await response.json();
        localStorage.setItem(
            cacheKey,
            JSON.stringify({
                data: data,
                time: Date.now()
            })
        );
        displayWeather(data);
    } catch (error) {
        errorMessage.textContent = "City not found. Please try again.";
    }
}
async function getWeatherByLocation(lat, lon) {
    try {
        const url = `${BASE_URL}?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`;
        const response = await fetch(url);
        if (!response.ok){
            throw new Error();
        }
        const data = await response.json();
        displayWeather(data);
    } catch (error){
        errorMessage.textContent = "Unable to fetch location weather.";
    }
}
function displayWeather(data){
    cityName.textContent =`${data.name}, ${data.sys.country}`;
    temperature.textContent =`${Math.round(data.main.temp)}°C`;
    condition.textContent =data.weather[0].main;
    humidity.textContent =`${data.main.humidity}%`;
    wind.textContent =`${data.wind.speed} km/h`;
    feelsLike.textContent =`${Math.round(data.main.feels_like)}°C`;
    pressure.textContent =`${data.main.pressure} hPa`;
    weatherIcon.src =`https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;
    changeBackground(data.weather[0].main);
}
function changeBackground(weather){
    document.body.className = "";
    switch (weather.toLowerCase()) {
        case "clear":
            document.body.classList.add("clear");
            break;
        case "clouds":
            document.body.classList.add("clouds");
            break;
        case "rain":
        case "drizzle":
            document.body.classList.add("rain");
            break;
        case "snow":
            document.body.classList.add("snow");
            break;
        case "thunderstorm":
            document.body.classList.add("thunderstorm");
            break;
        default:
            document.body.classList.add("clear");
    }
}
searchBtn.addEventListener("click", () => {
    const city = cityInput.value.trim();
    if (city !== ""){
        getWeather(city);
    }
});
cityInput.addEventListener("keypress", (e) =>{
    if (e.key === "Enter"){
        searchBtn.click();
    }
});
locationBtn.addEventListener("click", () =>{
    if (navigator.geolocation){
        navigator.geolocation.getCurrentPosition(
            (position) =>{
                getWeatherByLocation(
                    position.coords.latitude,
                    position.coords.longitude
                );
            },
            () =>{
                errorMessage.textContent =
                    "Location permission denied.";
            }
        );
    } else {
        errorMessage.textContent =
            "Geolocation is not supported.";
    }
});
getWeather("London");