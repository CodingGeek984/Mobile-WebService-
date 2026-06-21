import React, { useEffect, useState } from "react";
import { applyPalette, applyTheme, getSavedPalette, getSavedTheme } from "../utils/theme";

const themeOptions = ["light", "dark", "system"];
const sortOptions = ["alphabet", "distance"];

const Settings = () => {
    const [selectedTheme, setSelectedTheme] = useState(getSavedTheme());
    const [selectedPalette, setSelectedPalette] = useState(getSavedPalette());
    const [selectedCarparksSort, setSelectedCarparksSort] = useState(localStorage.getItem("carparksSort") || "alphabet");

    useEffect(() => {
        applyTheme(selectedTheme);
    }, [selectedTheme]);

    useEffect(() => {
        applyPalette(selectedPalette);
    }, [selectedPalette]);

    const handleApply = () => {
        localStorage.setItem("theme", selectedTheme);
        localStorage.setItem("palette", selectedPalette);
        localStorage.setItem("carparksSort", selectedCarparksSort);
    };

    return (
        <main className="page">
            <section className="settings">
                <h2>Settings</h2>
                <div className="settings-card">
                    <p>Themes</p>
                    {themeOptions.map((theme) => (
                        <label className="radio" key={theme}>
                            <input
                                type="radio"
                                name="theme"
                                value={theme}
                                checked={selectedTheme === theme}
                                onChange={() => setSelectedTheme(theme)}
                            />
                            {theme}
                        </label>
                    ))}

                    <button className="apply-btn" onClick={handleApply}>
                        Apply
                    </button>
                </div>
                <div className="settings-card">
                    <p>Carparks sorting</p>
                    {sortOptions.map((sort) => (
                        <label className="radio" key={sort}>
                            <input
                                type="radio"
                                name="carparksSort"
                                value={sort}
                                checked={selectedCarparksSort === sort}
                                onChange={() => setSelectedCarparksSort(sort)}
                            />
                            {sort}
                        </label>
                    ))}
                </div>
            </section>
        </main>
    );
};

export default Settings;
