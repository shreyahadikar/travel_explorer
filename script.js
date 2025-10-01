const unsplashApiKey = "R7wQ6Utak3WRbnjp9cdeWuQgYazK33k7JZmSWkLi-oc";
const weatherApiKey = "ac670e066573ff892372d697e96a06a8";

const searchInput = document.getElementById("searchInput");
const weatherDiv = document.getElementById("weather");
const galleryDiv = document.getElementById("gallery");
const messageDiv = document.getElementById("message");

let currentImages = [];
let currentIndex = 0;

searchInput.addEventListener("keypress", function(e) {
  if (e.key === "Enter") {
    searchDestination(searchInput.value.trim());
  }
});

async function searchDestination(query) {
  if (!query) return;

  weatherDiv.innerHTML = "";
  galleryDiv.innerHTML = "";
  messageDiv.textContent = "Loading...";

  try {
    // Fetch Unsplash photos
    const photoRes = await fetch(
      `https://api.unsplash.com/search/photos?query=${query}&per_page=9&orientation=landscape&client_id=${unsplashApiKey}`
    );
    const photoData = await photoRes.json();

    // Fetch weather
    const weatherRes = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?q=${query}&appid=${weatherApiKey}&units=metric`
    );
    const weatherData = await weatherRes.json();

    messageDiv.textContent = "";

    if (photoData.results.length === 0 || weatherData.cod !== 200) {
      messageDiv.textContent = "❌ Destination not found. Try another search.";
      return;
    }

    // Set background image
    document.getElementById("bgImage").style.backgroundImage =
      `url(${photoData.results[0].urls.full})`;

    // Weather tint overlay
    let condition = weatherData.weather[0].description.toLowerCase();
    let overlay = document.getElementById("bgOverlay");
    if (condition.includes("rain")) overlay.style.background = "rgba(0,0,50,0.4)";
    else if (condition.includes("cloud")) overlay.style.background = "rgba(100,100,100,0.4)";
    else if (condition.includes("snow")) overlay.style.background = "rgba(200,220,255,0.4)";
    else if (condition.includes("clear")) overlay.style.background = "rgba(255,200,100,0.3)";
    else overlay.style.background = "rgba(0,0,0,0.3)";

    // Weather card
    const cityName = weatherData.name;
    const temp = weatherData.main.temp;
    const conditionText = weatherData.weather[0].description;
    const icon = weatherData.weather[0].icon;

    weatherDiv.innerHTML = `
      <div class="weather-card">
        <div class="weather-icon">
          <img src="https://openweathermap.org/img/wn/${icon}@2x.png" alt="Weather icon">
        </div>
        <div class="weather-info">
          <h2>${cityName}</h2>
         <p>🌡 Temperature: ${temp.toFixed(1)}°C (Feels like ${weatherData.main.feels_like.toFixed(1)}°C)</p>
      <p>☁️ Condition: ${conditionText}</p>
      <p>💧 Humidity: ${weatherData.main.humidity}%</p>
      <p>💨 Wind Speed: ${weatherData.wind.speed} m/s</p>
      <p>🔆 Sunrise: ${new Date(weatherData.sys.sunrise * 1000).toLocaleTimeString()}</p>
      <p>🌇 Sunset: ${new Date(weatherData.sys.sunset * 1000).toLocaleTimeString()}</p>
        </div>
      </div>
        <div class="description">
         <p id="placeDescription">Loading description...</p>
        </div>
    `;

// Fetch description separately (non-blocking)
fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(query)}`)
  .then(res => res.json())
  .then(wikiData => {
    let descriptionText = "Description not available.";
    let wikiUrl = `https://en.wikipedia.org/wiki/${encodeURIComponent(query)}`;

    if (wikiData && wikiData.extract) {
      descriptionText = wikiData.extract;
    } else if (wikiData && wikiData.title) {
      // Try fallback search title
      wikiUrl = `https://en.wikipedia.org/wiki/${encodeURIComponent(wikiData.title)}`;
    }

    if (wikiData && wikiData.content_urls?.desktop?.page) {
      wikiUrl = wikiData.content_urls.desktop.page;
    }

    document.getElementById("placeDescription").innerHTML = `
      ${descriptionText} <a href="${wikiUrl}" target="_blank" style="color:#0077ff; text-decoration:none; font-weight:bold;"> Read more →</a>
    `;
  })
  .catch(() => {
    document.getElementById("placeDescription").innerHTML = `
      Description not available. <a href="https://en.wikipedia.org/wiki/${encodeURIComponent(query)}" target="_blank" style="color:#0077ff; text-decoration:none; font-weight:bold;"> Read more →</a>
    `;
  });


    // Gallery
    currentImages = photoData.results.map(photo => photo.urls.regular);
    currentImages.forEach((url, index) => {
      const img = document.createElement("img");
      img.src = url;
      img.alt = query;
      img.onclick = () => openModal(index);
      galleryDiv.appendChild(img);
    });

  } catch (error) {
    console.error(error);
    messageDiv.textContent = "⚠️ Error fetching data. Please try again.";
  }
  localStorage.setItem("lastSearch", query);

}

// Modal
const modal = document.getElementById("modal");
const modalImg = document.getElementById("modalImg");

function openModal(index) {
  currentIndex = index;
  modal.style.display = "flex";
  modalImg.src = currentImages[index];
}

function closeModal() {
  modal.style.display = "none";
}

function changeImage(step) {
  currentIndex = (currentIndex + step + currentImages.length) % currentImages.length;
  modalImg.src = currentImages[currentIndex];
}

window.onload = function() {
  const lastSearch = localStorage.getItem("lastSearch");
  if (lastSearch) {
    searchDestination(lastSearch);
  }
};

