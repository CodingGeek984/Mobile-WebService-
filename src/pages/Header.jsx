import React from "react";
import { useLocation, useNavigate } from "react-router-dom";

const PAGE_TITLES = {
    "/CarParks": "CarParks",
    "/Events": "Events",
    "/Weather": "Weather",
    "/Settings": "Settings",
};

const Header = () => {
    const navigate = useNavigate();
    const pathname = useLocation().pathname;
    const title = PAGE_TITLES[pathname] || "WorldSkills";
    const showBack = pathname !== "/CarParks";

    return (
        <main>
            <header>
                {showBack ? (
                    <button type="button" className="header-back" onClick={() => navigate(-1)}>
                        Back
                    </button>
                ) : (
                    <span className="header-placeholder" />
                )}

                <h2>{title}</h2>
                <span className="header-placeholder" />
            </header>
        </main>
    );
};

export default Header;
