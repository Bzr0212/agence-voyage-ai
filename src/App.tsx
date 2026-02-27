import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import Trip from "./pages/Trip";
import TripOld from "./pages/TripOld";
import SavedTrips from "./pages/SavedTrips";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/trip" element={<Trip />} />
        <Route path="/trip-old" element={<TripOld />} />
        <Route path="/saved" element={<SavedTrips />} />
      </Routes>
    </BrowserRouter>
  );
}