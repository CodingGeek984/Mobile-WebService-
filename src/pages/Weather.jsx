import React, { useEffect, useState } from "react";
import api from "../shared/axios";

const WEATHER_PATHS = {
    Sunny: [
        "M62.142,35.858c0.512,0,1.024-0.195,1.414-0.586l2.829-2.829c0.781-0.781,0.781-2.047,0-2.828c-0.781-0.781-2.048-0.781-2.828,0l-2.829,2.829c-0.781,0.781-0.781,2.047,0,2.828C61.118,35.663,61.63,35.858,62.142,35.858z M30,48c0-1.104-0.896-2-2-2h-4c-1.104,0-2,0.896-2,2s0.896,2,2,2h4C29.104,50,30,49.104,30,48z M32.444,60.728l-2.829,2.829c-0.781,0.781-0.781,2.047,0,2.828c0.39,0.391,0.902,0.586,1.414,0.586c0.512,0,1.024-0.195,1.414-0.586l2.829-2.829c0.781-0.781,0.781-2.047,0-2.828C34.492,59.947,33.224,59.947,32.444,60.728z M32.444,35.272c0.39,0.391,0.902,0.586,1.414,0.586s1.024-0.195,1.414-0.586c0.781-0.781,0.781-2.047,0-2.828l-2.829-2.829c-0.78-0.781-2.048-0.781-2.828,0c-0.781,0.781-0.781,2.047,0,2.828L32.444,35.272z M48,30c1.104,0,2-0.896,2-2v-4c0-1.104-0.896-2-2-2s-2,0.896-2,2v4C46,29.104,46.896,30,48,30z M72,46h-4c-1.104,0-2,0.896-2,2s0.896,2,2,2h4c1.104,0,2-0.896,2-2S73.104,46,72,46z M63.556,60.728c-0.78-0.781-2.048-0.781-2.828,0c-0.781,0.781-0.781,2.047,0,2.828l2.829,2.829c0.39,0.391,0.902,0.586,1.414,0.586c0.512,0,1.023-0.195,1.414-0.586c0.781-0.781,0.781-2.047,0-2.828L63.556,60.728z M48,66c-1.104,0-2,0.896-2,2v4c0,1.104,0.896,2,2,2s2-0.896,2-2v-4C50,66.896,49.104,66,48,66z M48,34c-7.72,0-14,6.28-14,14s6.28,14,14,14s14-6.28,14-14S55.72,34,48,34z M48,58c-5.514,0-10-4.486-10-10s4.486-10,10-10s10,4.486,10,10S53.514,58,48,58z",
    ],
    Cloudy: [
        "M66,40c-0.507,0-1.112,0.079-1.688,0.184C62.218,33.012,55.663,28,48,28c-7.664,0-14.218,5.012-16.312,12.184C31.112,40.079,30.507,40,30,40c-6.065,0-11,4.935-11,11s4.935,11,11,11h36c6.065,0,11-4.935,11-11S72.065,40,66,40z M66,58H30c-3.86,0-7-3.141-7-7s3.14-7,7-7c0.277,0,0.723,0.068,1.194,0.162V46c0,1.104,0.896,2,2,2s2-0.896,2-2v-3.226C36.27,36.524,41.632,32,48,32c6.371,0,11.735,4.529,12.808,10.784V46c0,1.104,0.896,2,2,2c1.105,0,2-0.896,2-2v-1.837C65.278,44.069,65.726,44,66,44c3.859,0,7,3.141,7,7S69.859,58,66,58z",
    ],
    Rainy: [
        "M66,40c-0.507,0-1.112,0.079-1.688,0.184C62.217,33.012,55.663,28,48,28s-14.218,5.012-16.311,12.184C31.112,40.079,30.507,40,30,40c-6.065,0-11,4.935-11,11s4.935,11,11,11c1.104,0,2-0.896,2-2s-0.896-2-2-2c-3.86,0-7-3.141-7-7s3.14-7,7-7c0.277,0,0.723,0.068,1.193,0.162V46c0,1.104,0.896,2,2,2s2-0.896,2-2v-3.221C36.267,36.527,41.63,32,48,32s11.732,4.527,12.807,10.779V46c0,1.104,0.896,2,2,2s2-0.896,2-2v-1.838C65.277,44.068,65.722,44,66,44c3.859,0,7,3.141,7,7s-3.141,7-7,7c-1.104,0-2,0.896-2,2s0.896,2,2,2c6.065,0,11-4.935,11-11S72.065,40,66,40z",
        "M49.485,52.06c-1.073-0.27-2.158,0.384-2.426,1.455l-6,24c-0.268,1.072,0.384,2.157,1.455,2.426C42.677,79.981,42.84,80,43.001,80c0.896,0,1.711-0.606,1.939-1.515l6-24C51.208,53.413,50.557,52.328,49.485,52.06z",
        "M57.484,58.06c-1.072-0.271-2.157,0.384-2.425,1.455l-3,12c-0.268,1.072,0.384,2.158,1.456,2.426c0.163,0.041,0.326,0.06,0.486,0.06c0.896,0,1.712-0.606,1.939-1.515l2.999-12C59.208,59.413,58.556,58.327,57.484,58.06z",
        "M38.484,58.06c-1.069-0.271-2.157,0.384-2.425,1.455l-3,12c-0.268,1.072,0.384,2.158,1.456,2.426c0.163,0.041,0.326,0.06,0.486,0.06c0.896,0,1.712-0.606,1.939-1.515l3-12C40.208,59.413,39.556,58.327,38.484,58.06z",
    ],
};


const getDayLabel = (date, index) =>
    date ? new Intl.DateTimeFormat("en-US", { weekday: "long" }).format(new Date(date)) : `Day ${index + 1}`;

const normalizeWeather = (item, index) => ({
    id: `${item.date || index}-${item.status || "Unknown"}`,
    location: item.location || "Unknown location",
    date: item.date || "",
    status: item.status || "Cloudy",
    min: item.lower_temperature ?? "N/A",
    max: item.upper_temperature ?? "N/A",
    day: getDayLabel(item.date, index),
});

const WeatherIcon = ({ status }) => (
    <svg className="weather-icon-svg" viewBox="0 0 96 96" aria-hidden="true">
        {(WEATHER_PATHS[status] || WEATHER_PATHS.Cloudy).map((path) => (
            <path key={path.slice(0, 24)} d={path} />
        ))}
    </svg>
);

const Weather = () => {
    const [weathers, setWeathers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const loadWeather = async () => {
            try {
                const { data } = await api.get("/module_b_api.php/weather.json", { timeout: 8000 });
                const items = (Array.isArray(data) ? data : data?.weather || []).map(normalizeWeather);
                setWeathers(items);
            } catch {
                setError("Failed to load weather. Check that module_b_api.php is available.");
            } finally {
                setLoading(false);
            }
        };

        loadWeather();
    }, []);

    if (loading || error) {
        return (
            <main className="page">
                <section className="settings">
                    <h2>Weather</h2>
                    <div className="settings-card">
                        <p>{loading ? "Loading weather..." : error}</p>
                    </div>
                </section>
            </main>
        );
    }

    return (
        <main className="page">
            <section className="settings weather">
                <h2>Weather</h2>
                <div className="settings-card">
                    <p>{weathers[0]?.location || "Lyon"}</p>
                    <p>7-day forecast</p>
                </div>

                <section className="weather-container" aria-label="Weekly weather forecast">
                    {weathers.map((weather) => (
                        <article className="weather-box" key={weather.id}>
                            <p>{weather.day}</p>
                            <p>{weather.date}</p>
                            <div className="weather-icon-frame" aria-label={`${weather.status} icon`}>
                                <WeatherIcon status={weather.status} />
                            </div>
                            <h3>{weather.status}</h3>
                            <p>
                                {weather.min}°C - {weather.max}°C
                            </p>
                        </article>
                    ))}
                </section>
            </section>
        </main>
    );
};

export default Weather;
