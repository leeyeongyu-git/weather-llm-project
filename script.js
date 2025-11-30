// API 설정 (실제 사용 시 YOUR_API_KEY를 발급받은 키로 교체)
const API_KEY = '5073ca74fdc6b77aa0bd584e7931d147';
const BASE_URL = 'https://api.openweathermap.org/data/2.5';

// DOM 요소 선택
const cityInput = document.querySelector('#cityInput');
const searchBtn = document.querySelector('#searchBtn');
const weatherInfo = document.querySelector('#weatherInfo');
const errorMessage = document.querySelector('#errorMessage');
const forecastContainer = document.querySelector('#forecast');

// 날씨 아이콘 매핑
const weatherIcons = {
    Clear: '☀️',
    Clouds: '☁️',
    Rain: '🌧️',
    Drizzle: '🌦️',
    Thunderstorm: '⛈️',
    Snow: '❄️',
    Mist: '🌫️',
    Fog: '🌫️',
    Haze: '🌫️'
};

// 날씨 데이터 가져오기
async function getWeather(city) {
    try {
        // 현재 날씨 가져오기
        const weatherResponse = await fetch(
            `${BASE_URL}/weather?q=${city}&appid=${API_KEY}&units=metric&lang=kr`
        );

        if (!weatherResponse.ok) {
            throw new Error('도시를 찾을 수 없습니다');
        }

        const weatherData = await weatherResponse.json();
        
        // 5일 예보 가져오기
        const forecastResponse = await fetch(
            `${BASE_URL}/forecast?q=${city}&appid=${API_KEY}&units=metric&lang=kr`
        );

        const forecastData = await forecastResponse.json();

        // 화면에 표시
        displayWeather(weatherData);
        displayForecast(forecastData);
        
        // 에러 메시지 숨기기
        hideError();

    } catch (error) {
        handleError(error);
    }
}

// 날씨 정보 표시
function displayWeather(data) {
    // 날씨 정보 표시
    document.querySelector('#cityName').textContent = `${data.name}, ${data.sys.country}`;
    document.querySelector('#temp').textContent = Math.round(data.main.temp);
    document.querySelector('#description').textContent = data.weather[0].description;
    document.querySelector('#humidity').textContent = `${data.main.humidity}%`;
    document.querySelector('#windSpeed').textContent = `${data.wind.speed} m/s`;
    document.querySelector('#feelsLike').textContent = `${Math.round(data.main.feels_like)}°C`;
    
    // 날씨 아이콘 변경
    const weatherMain = data.weather[0].main;
    document.querySelector('#icon').textContent = weatherIcons[weatherMain] || '🌤️';
    
    // 날씨 정보 컨테이너 표시
    weatherInfo.classList.add('show');
}

// 예보 정보 표시
function displayForecast(data) {
    // 하루에 한 번씩 (12시 기준) 데이터 추출
    const dailyData = data.list.filter(item => 
        item.dt_txt.includes('12:00:00')
    ).slice(0, 5);

    forecastContainer.innerHTML = '';
    
    dailyData.forEach(day => {
        const date = new Date(day.dt * 1000);
        const dayName = date.toLocaleDateString('ko-KR', { weekday: 'short' });
        const weatherMain = day.weather[0].main;
        const temp = Math.round(day.main.temp);
        
        const forecastItem = document.createElement('div');
        forecastItem.className = 'forecast-item';
        forecastItem.innerHTML = `
            <div class="forecast-date">${dayName}</div>
            <div class="forecast-icon">${weatherIcons[weatherMain] || '🌤️'}</div>
            <div class="forecast-temp">${temp}°C</div>
        `;
        
        forecastContainer.appendChild(forecastItem);
    });
    
    forecastContainer.classList.add('show');
}

// 오류 처리
function handleError(error) {
    console.error('오류 발생:', error);
    
    // 에러 메시지 표시
    errorMessage.textContent = error.message || '오류가 발생했습니다. 다시 시도해주세요.';
    errorMessage.classList.add('show');
    
    // 날씨 정보 숨기기
    weatherInfo.classList.remove('show');
    forecastContainer.classList.remove('show');
}

// 에러 메시지 숨기기
function hideError() {
    errorMessage.classList.remove('show');
}

// 이벤트 리스너
searchBtn.addEventListener('click', () => {
    const city = cityInput.value.trim();
    if (city) {
        getWeather(city);
    } else {
        handleError(new Error('도시 이름을 입력해주세요'));
    }
});

// Enter 키 이벤트
cityInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        const city = cityInput.value.trim();
        if (city) {
            getWeather(city);
        } else {
            handleError(new Error('도시 이름을 입력해주세요'));
        }
    }
});

// 입력 시 에러 메시지 숨기기
cityInput.addEventListener('input', () => {
    hideError();
});
