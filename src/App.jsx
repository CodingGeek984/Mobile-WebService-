import { useEffect } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import "./App.css";
import Header from "./pages/Header";
import Footer from "./pages/Footer";
import CarParks from "./pages/CarParks";
import Events from "./pages/Events";
import Weather from "./pages/Weather";
import Settings from "./pages/Settings";
import { applyPalette, applyTheme, getSavedPalette, getSavedTheme } from "./utils/theme";

const routes = [
    { path: "/CarParks", element: <CarParks /> },
    { path: "/Events", element: <Events /> },
    { path: "/Weather", element: <Weather /> },
    { path: "/Settings", element: <Settings /> },
];

function App() {
    useEffect(() => {
        applyTheme(getSavedTheme());
        applyPalette(getSavedPalette());
    }, []);

    return (
        <BrowserRouter>
            <Header />

            <Routes>
                <Route path="/" element={<Navigate to="/CarParks" replace />} />
                {routes.map((route) => (
                    <Route key={route.path} path={route.path} element={route.element} />
                ))}
            </Routes>

            <Footer />
        </BrowserRouter>
    );
}

export default App;
