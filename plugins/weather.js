const { fetchJson } = require('../lib/functions');
const config = require('../config');

/**
 * Get weather data (realtime)
 */
async function getWeather(city) {
  try {
    const apiKey = config.apiKeys.weather;

    if (!apiKey || apiKey === '59dbaaefb5947e269423b3f3abc5d21a') {
      throw new Error('API key OpenWeather belum diset. Dapatkan gratis di https://openweathermap.org/api');
    }

    const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${apiKey}&units=metric&lang=id`;

    const data = await fetchJson(url);

    if (data.cod !== 200) {
      throw new Error('Kota tidak ditemukan');
    }

    return {
      city: data.name,
      country: data.sys.country,
      temp: Math.round(data.main.temp),
      feels_like: Math.round(data.main.feels_like),
      temp_min: Math.round(data.main.temp_min),
      temp_max: Math.round(data.main.temp_max),
      humidity: data.main.humidity,
      pressure: data.main.pressure,
      weather: data.weather[0].description,
      weatherMain: data.weather[0].main,
      icon: data.weather[0].icon,
      wind: data.wind.speed,
      clouds: data.clouds.all,
      sunrise: new Date(data.sys.sunrise * 1000).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
      sunset: new Date(data.sys.sunset * 1000).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
      timestamp: new Date().toLocaleString('id-ID', { timeZone: config.timezone })
    };
  } catch (error) {
    throw new Error(`Weather error: ${error.message}`);
  }
}

/**
 * Get weather icon emoji
 */
function getWeatherEmoji(weatherMain) {
  const emojis = {
    'Clear': '☀️',
    'Clouds': '☁️',
    'Rain': '🌧️',
    'Drizzle': '🌦️',
    'Thunderstorm': '⛈️',
    'Snow': '❄️',
    'Mist': '🌫️',
    'Fog': '🌫️',
    'Haze': '🌫️'
  };

  return emojis[weatherMain] || '🌤️';
}

/**
 * Handler untuk weather command
 */
async function handler(sock, msg) {
  const { command, text, reply, react } = msg;

  if (command === 'weather' || command === 'cuaca') {
    if (!text) {
      return reply(`Gunakan: ${config.prefix}weather <nama_kota>\n\nContoh:\n${config.prefix}weather Jakarta\n${config.prefix}weather London\n${config.prefix}weather Tokyo`);
    }

    try {
      await react('🌤️');
      await reply('🔍 Mencari data cuaca...');

      const weather = await getWeather(text);
      const emoji = getWeatherEmoji(weather.weatherMain);

      const weatherText = `
${emoji} *CUACA ${weather.city.toUpperCase()}*

📍 Lokasi: ${weather.city}, ${weather.country}
🌡️ Suhu: ${weather.temp}°C
🌡️ Terasa: ${weather.feels_like}°C
📊 Min/Max: ${weather.temp_min}°C / ${weather.temp_max}°C

☁️ Kondisi: ${weather.weather}
💧 Kelembaban: ${weather.humidity}%
🌪️ Tekanan: ${weather.pressure} hPa
💨 Angin: ${weather.wind} m/s
☁️ Awan: ${weather.clouds}%

🌅 Sunrise: ${weather.sunrise}
🌇 Sunset: ${weather.sunset}

⏰ Update: ${weather.timestamp}

_Data dari OpenWeatherMap_
      `.trim();

      await reply(weatherText);
      await react('✅');
    } catch (error) {
      await react('❌');
      await reply(`❌ ${error.message}`);
    }
  }
}

module.exports = {
  handler,
  getWeather,
  commands: ['weather', 'cuaca']
};