import React, { useEffect, useMemo, useState } from "react";
import api from "../shared/axios";
import { getDistanceFromLatLonInKm } from "../../geolocation_distance";

const SORT_KEY = "carparksSort";
const PIN_KEY = "pinnedCarpark";

const getSavedValue = (key, fallback = "") => localStorage.getItem(key) || fallback;

const getUrlCoordinates = () => {
    const params = new URLSearchParams(window.location.search);
    const latitude = Number(params.get("latitude"));
    const longitude = Number(params.get("longitude"));

    if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
        return null;
    }

    return { latitude, longitude, source: "url" };
};

const formatDistance = (distance) =>
    distance == null ? "Distance unavailable" : `${distance.toFixed(2)} km away`;

const normalizePark = ([name, details]) => ({
    name,
    availableSpaces: details.availableSpaces ?? details.available_spaces ?? "N/A",
    latitude: Number(details.latitude),
    longitude: Number(details.longitude),
    location: details.location ?? details.address ?? "N/A",
});

const addDistance = (park, userCoordinates) => {
    const hasCoordinates =
        userCoordinates && Number.isFinite(park.latitude) && Number.isFinite(park.longitude);

    return {
        ...park,
        distance: hasCoordinates
            ? getDistanceFromLatLonInKm(
                  userCoordinates.latitude,
                  userCoordinates.longitude,
                  park.latitude,
                  park.longitude,
              )
            : null,
    };
};

const sortParks = (parks, sortMethod, pinnedPark) => {
    const list = [...parks].sort((firstPark, secondPark) => {
        if (sortMethod === "distance") {
            if (firstPark.distance == null && secondPark.distance == null) {
                return firstPark.name.localeCompare(secondPark.name);
            }
            if (firstPark.distance == null) {
                return 1;
            }
            if (secondPark.distance == null) {
                return -1;
            }

            return firstPark.distance - secondPark.distance;
        }

        return firstPark.name.localeCompare(secondPark.name);
    });

    if (!pinnedPark) {
        return list;
    }

    const pinned = list.find((park) => park.name === pinnedPark);
    const otherParks = list.filter((park) => park.name !== pinnedPark);

    return pinned ? [pinned, ...otherParks] : list;
};

const CarParks = () => {
    const [parks, setParks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [selectedPark, setSelectedPark] = useState("");
    const [userCoordinates, setUserCoordinates] = useState(getUrlCoordinates());
    const [sortMethod, setSortMethod] = useState(getSavedValue(SORT_KEY, "alphabet"));
    const [pinnedPark, setPinnedPark] = useState(getSavedValue(PIN_KEY));

    useEffect(() => {
        const loadParks = async () => {
            try {
                const { data } = await api.get("/module_b_api.php/carparks.json", { timeout: 8000 });
                const items = Object.entries(data?.carparks || data || {}).map(normalizePark);
                setParks(items);
            } catch {
                setError("Failed to load car parks. Check that module_b_api.php is available.");
            } finally {
                setLoading(false);
            }
        };

        loadParks();
    }, []);

    useEffect(() => {
        const urlCoordinates = getUrlCoordinates();
        if (urlCoordinates) {
            setUserCoordinates(urlCoordinates);
            return;
        }

        if (!navigator.geolocation) {
            return;
        }

        navigator.geolocation.getCurrentPosition(
            ({ coords }) =>
                setUserCoordinates({
                    latitude: coords.latitude,
                    longitude: coords.longitude,
                    source: "browser",
                }),
            () => {},
            { enableHighAccuracy: true, timeout: 8000, maximumAge: 60000 },
        );
    }, []);

    useEffect(() => {
        const syncSettings = () => {
            setSortMethod(getSavedValue(SORT_KEY, "alphabet"));
            setPinnedPark(getSavedValue(PIN_KEY));
        };

        window.addEventListener("storage", syncSettings);
        return () => window.removeEventListener("storage", syncSettings);
    }, []);

    const sortedParks = useMemo(() => {
        const parksWithDistance = parks.map((park) => addDistance(park, userCoordinates));
        return sortParks(parksWithDistance, sortMethod, pinnedPark);
    }, [parks, sortMethod, pinnedPark, userCoordinates]);

    const focusedPark = sortedParks.find((park) => park.name === selectedPark);

    const changeSort = (nextSort) => {
        setSortMethod(nextSort);
        localStorage.setItem(SORT_KEY, nextSort);
    };

    const togglePinned = (name) => {
        const nextPinnedPark = pinnedPark === name ? "" : name;
        setPinnedPark(nextPinnedPark);

        if (nextPinnedPark) {
            localStorage.setItem(PIN_KEY, nextPinnedPark);
            return;
        }

        localStorage.removeItem(PIN_KEY);
    };

    if (loading || error) {
        return (
            <main className="page">
                <section className="parks">
                    <h2>CarParks</h2>
                    <div className="settings-card">
                        <p>{loading ? "Loading car parks..." : error}</p>
                    </div>
                </section>
            </main>
        );
    }

    if (focusedPark) {
        return (
            <main className="page">
                <section className="parks">
                    <h2>CarParks</h2>
                    <article className="park-card">
                        <h3>{focusedPark.name}</h3>
                        <p>{formatDistance(focusedPark.distance)}</p>
                        <p>Available spaces: {focusedPark.availableSpaces}</p>
                        <button type="button" className="apply-btn" onClick={() => setSelectedPark(null)}>
                            Back to list
                        </button>
                    </article>
                </section>
            </main>
        );
    }
    
    return (
        <main className="page">
            <section className="parks">
                <h2>CarParks</h2>

                <div className="settings-card">
                    <p>Sorting: {sortMethod === "distance" ? "Distance" : "Alphabetical"}</p>
                    <p>Geolocation: {userCoordinates ? `Available (${userCoordinates.source})` : "Unavailable"}</p>
                    <button type="button" className="apply-btn" onClick={() => changeSort("alphabet")}>
                        Sort alphabetically
                    </button>
                    <button type="button" className="apply-btn" onClick={() => changeSort("distance")}>
                        Sort by geolocation
                    </button>
                    {sortMethod === "distance" && !userCoordinates && (
                        <p>Distance sorting needs coordinates from URL or browser geolocation.</p>
                    )}
                </div>

                <div className="cards-container">
                    {sortedParks.map((park) => (
                        <article
                            className="park-card"
                            key={park.name}
                            onClick={() => setSelectedPark(park.name)}
                            role="button"
                            tabIndex={0}
                            onKeyDown={(event) => {
                                if (event.key === "Enter" || event.key === " ") {
                                    event.preventDefault();
                                    setSelectedPark(park.name);
                                }
                            }}
                        >
                            <h3>{park.name}</h3>
                            <p>{park.location}</p>
                            <p>Available spaces: {park.availableSpaces}</p>
                            <p>{formatDistance(park.distance)}</p>
                            <button
                                type="button"
                                className="apply-btn"
                                onClick={(event) => {
                                    event.stopPropagation();
                                    togglePinned(park.name);
                                }}
                            >
                                {pinnedPark === park.name ? "Unpin" : "Pin to top"}
                            </button>
                        </article>
                    ))}
                </div>
            </section>
        </main>
    );
};

export default CarParks;
