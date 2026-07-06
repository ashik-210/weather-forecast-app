let input = document.querySelector("#input");
let btn = document.querySelector("#sbtn");
let cityName = document.querySelector("#city-name");;
let temp = document.querySelector("#temperature");
let desc = document.querySelector("#description");
let humidity = document.querySelector("#humidity");
let windSpeed = document.querySelector("#wind-speed");
let weatherIcon = document.querySelector("#weather-icon");
let locationBtn = document.querySelector("#location-btn");

let feelsLike = document.querySelector("#feels-like");
let country = document.querySelector("#country");
let pressure = document.querySelector("#pressure");
let visibility = document.querySelector("#visibility");
let sunrise = document.querySelector("#sunrise");
let sunset = document.querySelector("#sunset");

const forecastContainer = document.querySelector("#forecast-container");
const forecastCards = document.querySelector("#forecast-cards");

const aqi = document.querySelector("#aqi");
const pm25 = document.querySelector("#pm25");
const pm10 = document.querySelector("#pm10");

const hourlyCards = document.querySelector("#hourly-cards");

const suggestions = document.querySelector("#suggestions");

function successCallback(position) {
    let lon = position.coords.longitude;
    let lat = position.coords.latitude;

    getWeatherByLocation(lat, lon);
}
function errorCallback(error) {
    console.log(error);
}

locationBtn.addEventListener("click", () => {

    navigator.geolocation.getCurrentPosition(
    successCallback,
    errorCallback);

});


const apiKey = "ea13524affb33f175339e5107407f71d";



function changeBackground(weather) {

    if (weather === "Clear") {
        document.body.style.background =
            "linear-gradient(135deg, #56CCF2, #2F80ED)";
    }

    else if (weather === "Clouds") {
        document.body.style.background =
            "linear-gradient(135deg, #757F9A, #D7DDE8)";
    }

    else if (weather === "Rain") {
        document.body.style.background =
            "linear-gradient(135deg, #4B79A1, #283E51)";
    }

    else if (weather === "Thunderstorm") {
        document.body.style.background =
            "linear-gradient(135deg, #232526, #414345)";
    }

    else if (weather === "Snow") {
        document.body.style.background =
            "linear-gradient(135deg, #E6DADA, #274046)";
    }

    else {
        document.body.style.background =
            "linear-gradient(135deg, #E27396, #EA9AB2, #6D597A)";
    }

}

async function getAQI(lat, lon) {
    const url = `https://api.openweathermap.org/data/2.5/air_pollution?lat=${lat}&lon=${lon}&appid=${apiKey}`;

    const response = await fetch(url);
    const data = await response.json();

    const air = data.list[0];

    const level = air.main.aqi;

    const levels = [
        "",
        "Good 😊",
        "Fair 🙂",
        "Moderate 😐",
        "Poor 😷",
        "Very Poor ☠️"
    ];

    aqi.innerText = `AQI: ${levels[level]}`;
    pm25.innerText = `PM2.5: ${air.components.pm2_5} µg/m³`;
    pm10.innerText = `PM10: ${air.components.pm10} µg/m³`;

    // Remove old classes
    aqi.classList.remove(
        "good",
        "fair",
        "moderate",
        "poor",
        "very-poor"
    );

    // Add new class
    if (level === 1) {
        aqi.classList.add("good");
    } else if (level === 2) {
        aqi.classList.add("fair");
    } else if (level === 3) {
        aqi.classList.add("moderate");
    } else if (level === 4) {
        aqi.classList.add("poor");
    } else if (level === 5) {
        aqi.classList.add("very-poor");
    }
}

async function getForecast(city) {
    const url = `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${apiKey}&units=metric`;

    const response = await fetch(url);
    const data = await response.json();

    forecastCards.innerHTML = "";

    hourlyCards.innerHTML = "";

// First 8 entries = next 24 hours (3-hour intervals)
    data.list.slice(0, 8).forEach((item) => {

        const card = document.createElement("div");
        card.classList.add("hour-card");

        const time = new Date(item.dt * 1000).toLocaleTimeString([], {
            hour: "numeric",
            minute: "2-digit"
        });

        card.innerHTML = `
            <h4>${time}</h4>

            <img src="https://openweathermap.org/img/wn/${item.weather[0].icon}@2x.png">

            <p>${Math.round(item.main.temp)} °C</p>

            <p>${item.weather[0].main}</p>
        `;

        hourlyCards.appendChild(card);
    });

    data.list.forEach((item) => {

        if (item.dt_txt.includes("12:00:00")) {

            const card = document.createElement("div");
            card.classList.add("forecast-card");

            card.innerHTML = `
                <h4>${new Date(item.dt * 1000).toLocaleDateString("en-US", {
                    weekday: "short"
                })}</h4>

                <img src="https://openweathermap.org/img/wn/${item.weather[0].icon}@2x.png">

                <p>${Math.round(item.main.temp)} °C</p>

                <p>${item.weather[0].main}</p>
            `;

            forecastCards.appendChild(card);
        }

    });
}

async function fetchWeather(url) {
    btn.innerText = "Loading...";

    cityName.innerText = "Loading...";
    temp.innerText = "--";
    desc.innerText = "Fetching weather...";
    humidity.innerText = "--";
    windSpeed.innerText = "--";
    weatherIcon.src = "";
    weatherIcon.alt = "Loading weather";
    
    

    try {
        btn.disabled = true;
        const response = await fetch(url);

        if (!response.ok) {
            throw new Error("City not found");
        }

        const data = await response.json();
        let weatherMain = data.weather[0].main;
        changeBackground(weatherMain);
        getAQI(data.coord.lat, data.coord.lon);
        console.log(weatherMain);
        console.log(data);
        cityName.innerText = data.name;
        localStorage.setItem("city", data.name);
        temp.innerText = `${data.main.temp} °C`;
        desc.innerText = data.weather[0].description;

        humidity.innerText = `Humidity: ${data.main.humidity} %`;
        windSpeed.innerText = `Wind: ${data.wind.speed} m/s`;
        weatherIcon.src = `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;
        feelsLike.innerText = `Feels Like: ${data.main.feels_like} °C`;

        country.innerText = `Country: ${data.sys.country}`;

        pressure.innerText = `Pressure: ${data.main.pressure} hPa`;

        visibility.innerText = `Visibility: ${data.visibility / 1000} km`;

        sunrise.innerText = `Sunrise: ${new Date(data.sys.sunrise * 1000).toLocaleTimeString()}`;

        sunset.innerText = `Sunset: ${new Date(data.sys.sunset * 1000).toLocaleTimeString()}`;

        return data;
    } catch (error) {
        console.log(error.message);
        cityName.innerText = "City not found";
        temp.innerText = "--";
        desc.innerText = "Please enter a valid city name.";
        humidity.innerText = "Humidity: --";
        windSpeed.innerText = "Wind: --";
        weatherIcon.src = "";
        weatherIcon.alt = "";
        feelsLike.innerText = "Feels Like: --";
        country.innerText = "Country: --";
        pressure.innerText = "Pressure: --";
        visibility.innerText = "Visibility: --";
        sunrise.innerText = "Sunrise: --";
        sunset.innerText = "Sunset: --";
    }finally{
        btn.innerText = "Search";
        btn.disabled = false;
    }
}

async function getSuggestions(city){

    if(city.length<2){
        suggestions.innerHTML="";
        return;
    }

    const url=`https://api.openweathermap.org/geo/1.0/direct?q=${city}&limit=5&appid=${apiKey}`;

    const response=await fetch(url);

    const data=await response.json();

    suggestions.innerHTML="";

    data.forEach(place=>{

        const div=document.createElement("div");

        div.classList.add("suggestion");

        div.innerText=`${place.name}, ${place.state || ""} ${place.country}`;

        div.onclick = () => {

            input.value = place.name;

            suggestions.innerHTML = "";

            getWeather(place.name);

        }

        suggestions.appendChild(div);

    });

}

input.addEventListener("input",()=>{

    getSuggestions(input.value);

});

document.addEventListener("click",(e)=>{

    if(!e.target.closest(".search-box")){

        suggestions.innerHTML="";

    }

});

async function getWeatherByLocation(lat, lon) {
    const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`;

    const data = await fetchWeather(url);

    getForecast(data.name);
}

async function getWeather(city) {
    const url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`;

    const data = await fetchWeather(url);
    getForecast(data.name);
}

function searchWeather() {
    let val = input.value.trim();

    if (val === "") {
        alert("Input is empty");
    } else {

        suggestions.innerHTML = "";   // Hide suggestions

        getWeather(val);

        localStorage.setItem("city", val);

        input.value = "";
        input.focus();
    }
}

input.addEventListener("keydown", (event) => {
    if(event.key === "Enter"){
        searchWeather();
    }
});

btn.addEventListener("click", searchWeather);

const savedCity = localStorage.getItem("city");

if (savedCity) {
    getWeather(savedCity);
}
