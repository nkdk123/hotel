import { Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "./auth";
import Layout from "./components/Layout";
import RequireRole from "./components/RequireRole";
import GuestLayout from "./guest/GuestLayout";
import HomePage from "./guest/HomePage";
import SearchPage from "./guest/SearchPage";
import BookingsPage from "./pages/BookingsPage";
import LoginPage from "./pages/LoginPage";
import RoomsPage from "./pages/RoomsPage";
import SetupPage from "./pages/SetupPage";
import UsersPage from "./pages/UsersPage";
import RoomPage from "./guest/RoomPage";
const STAFF = ["admin", "receptionist", "housekeeping"];

function StaffHome() {
  const { user } = useAuth();
  const target = user.role === "housekeeping" ? "/staff/rooms" : "/staff/bookings";
  return <Navigate to={target} replace />;
}

export default function App() {
  return (
    <Routes>
      {/* სტუმრების საიტი */}
      <Route element={<GuestLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/search" element={<SearchPage />} />
        <Route path="/rooms/:id" element={<RoomPage />} />
      </Route>

      {/* თანამშრომლების პანელი */}
      <Route path="/staff/setup" element={<SetupPage />} />
      <Route path="/staff/login" element={<LoginPage />} />
      <Route path="/staff" element={<RequireRole roles={STAFF} />}>
        <Route element={<Layout />}>
          <Route index element={<StaffHome />} />

          <Route element={<RequireRole roles={["admin", "receptionist"]} />}>
            <Route path="bookings" element={<BookingsPage />} />
          </Route>

          <Route path="rooms" element={<RoomsPage />} />

          <Route element={<RequireRole roles={["admin"]} />}>
            <Route path="users" element={<UsersPage />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
