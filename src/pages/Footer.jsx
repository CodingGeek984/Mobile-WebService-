import React from "react";
import { NavLink } from "react-router-dom";

const links = [
    { to: "/CarParks", label: "CarParks" },
    { to: "/Events", label: "Events" },
    { to: "/Weather", label: "Weather" },
    { to: "/Settings", label: "Settings" },
];

const Footer = () => {
    return (
        <main>
            <footer>
                <div className="footer-nav">
                    {links.map((link) => (
                        <NavLink
                            key={link.to}
                            to={link.to}
                            className={({ isActive }) => `footer-link ${isActive ? "active" : ""}`}
                        >
                            <span className="footer-text">{link.label}</span>
                        </NavLink>
                    ))}
                </div>
            </footer>
        </main>
    );
};

export default Footer;
