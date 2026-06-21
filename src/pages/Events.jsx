import React, { useEffect, useRef, useState } from "react";
import api from "../shared/axios";

const EVENTS_URL = "/module_b_api.php/events.json";

const createImage = (title) => {
    const svg = `
        <svg xmlns="http://www.w3.org/2000/svg" width="800" height="520" viewBox="0 0 800 520">
            <defs>
                <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stop-color="#d9c4a3" />
                    <stop offset="100%" stop-color="#8fb0b8" />
                </linearGradient>
            </defs>
            <rect width="800" height="520" rx="28" fill="url(#bg)" />
            <rect x="26" y="26" width="748" height="468" rx="22" fill="none" stroke="rgba(255,255,255,0.45)" />
            <foreignObject x="70" y="120" width="660" height="280">
                <div xmlns="http://www.w3.org/1999/xhtml" style="height:100%;display:flex;align-items:center;justify-content:center;text-align:center;color:#102033;font-family:Arial,sans-serif;font-size:42px;font-weight:700;line-height:1.2;">
                    ${(title || "Event").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")}
                </div>
            </foreignObject>
        </svg>
    `;

    return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
};

const getFallbackImage = (event) => {
    const path = (event.image || "").replace("/module_d_api.php/", "/module_b_api.php/");

    if (!path) {
        return "";
    }

    try {
        const url = new URL(path, api.defaults.baseURL);
        url.searchParams.set("title", url.searchParams.get("title") || event.title || "Event");
        return url.toString();
    } catch {
        return "";
    }
};

const getRequestUrl = (startDate, endDate, pageUrl) => {
    if (pageUrl) {
        const [path, ...queryParts] = pageUrl.split("?");
        const params = new URLSearchParams(queryParts.join("&"));
        return `${path}?${params.toString()}`;
    }

    const params = new URLSearchParams();
    if (startDate) params.set("beginning_date", startDate);
    if (endDate) params.set("ending_date", endDate);
    const query = params.toString();
    return query ? `${EVENTS_URL}?${query}` : EVENTS_URL;
};

const getEventId = (event) => `${event.title || "Untitled event"}-${event.date || "N/A"}`;

const Events = () => {
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [loadingMore, setLoadingMore] = useState(false);
    const [error, setError] = useState("");
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");
    const [nextPage, setNextPage] = useState(null);

    const seenIds = useRef(new Set());
    const objectUrls = useRef([]);
    const loadMoreRef = useRef(null);

    const clearImages = () => {
        objectUrls.current.forEach((url) => URL.revokeObjectURL(url));
        objectUrls.current = [];
    };

    const mapEvent = async (event) => {
        const title = event.title || "Untitled event";
        const item = {
            id: getEventId(event),
            title,
            date: event.date || "N/A",
            image: createImage(title),
        };

        const imageUrl = getFallbackImage(event);

        if (!imageUrl) {
            return item;
        }

        try {
            const { data } = await api.get(imageUrl, { responseType: "blob", timeout: 8000 });
            const blobUrl = URL.createObjectURL(data);
            objectUrls.current.push(blobUrl);
            return { ...item, image: blobUrl };
        } catch {
            return item;
        }
    };

    const resetEvents = () => {
        clearImages();
        seenIds.current = new Set();
        setEvents([]);
        setNextPage(null);
        setError("");
    };

    const loadEvents = async (pageUrl = null, reset = false) => {
        if (reset) {
            resetEvents();
            setLoading(true);
        } else {
            setLoadingMore(true);
        }

        try {
            const { data } = await api.get(getRequestUrl(startDate, endDate, pageUrl), { timeout: 8000 });
            const items = await Promise.all((data?.events || []).map(mapEvent));
            const freshItems = items.filter((item) => {
                if (seenIds.current.has(item.id)) {
                    return false;
                }

                seenIds.current.add(item.id);
                return true;
            });

            setEvents((current) => (reset ? freshItems : [...current, ...freshItems]));
            setNextPage(data?.pages?.next || null);
            setError("");
        } catch {
            setError("Failed to load events. Check that module_b_api.php is available.");
        } finally {
            setLoading(false);
            setLoadingMore(false);
        }
    };

    useEffect(() => {
        if (startDate && endDate && startDate > endDate) {
            resetEvents();
            setLoading(false);
            setError("Beginning date cannot be later than ending date.");
            return;
        }

        loadEvents(null, true);

        return () => clearImages();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [startDate, endDate]);

    useEffect(() => {
        if (!nextPage || !loadMoreRef.current || loading || loadingMore) {
            return;
        }

        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    loadEvents(nextPage);
                }
            },
            { rootMargin: "200px 0px", threshold: 0.1 },
        );

        observer.observe(loadMoreRef.current);
        return () => observer.disconnect();
    }, [loading, loadingMore, nextPage]);

    if (loading) {
        return (
            <main className="page">
                <section className="events">
                    <h2>Events</h2>
                    <div className="settings-card">
                        <p>Loading events...</p>
                    </div>
                </section>
            </main>
        );
    }

    return (
        <main className="page">
            <section className="events">
                <h2>Events</h2>

                <div className="settings-card">
                    <label>
                        Beginning date
                        <input type="date" value={startDate} onChange={({ target }) => setStartDate(target.value)} />
                    </label>
                    <label>
                        Ending date
                        <input type="date" value={endDate} onChange={({ target }) => setEndDate(target.value)} />
                    </label>
                    {(startDate || endDate) && (
                        <button
                            type="button"
                            className="apply-btn"
                            onClick={() => {
                                setStartDate("");
                                setEndDate("");
                            }}
                        >
                            Clear dates
                        </button>
                    )}
                </div>

                {error && (
                    <div className="settings-card">
                        <p>{error}</p>
                    </div>
                )}

                <section className="events-container">
                    {events.map((event) => (
                        <article className="park-card" key={event.id}>
                            <img src={event.image} alt={event.title} />
                            <h3>{event.title}</h3>
                            <p>{event.date}</p>
                        </article>
                    ))}
                </section>

                {!loadingMore && events.length === 0 && (
                    <div className="settings-card">
                        <p>No events found for the selected dates.</p>
                    </div>
                )}

                {loadingMore && (
                    <div className="settings-card">
                        <p>Loading more events...</p>
                    </div>
                )}

                {nextPage && <div ref={loadMoreRef} />}
            </section>
        </main>
    );
};

export default Events;
