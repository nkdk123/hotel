import { Navigate, Route, Routes } from "react-router-dom";
import Layout from "./components/Layout";
import RequireRole from "./components/RequireRole";
import LoginPage from "./pages/LoginPage";
import RoomsPage from "./pages/RoomsPage";
import SetupPage from "./pages/SetupPage";
import UsersPage from "./pages/UsersPage";
import BookingsPage from "./pages/BookingsPage";

const STAFF = ["admin", "receptionist", "housekeeping"];

export default function App() {
  return (
    <Routes>
      <Route path="*" element={<Navigate to="/bookings" replace />} />
      <Route path="/setup" element={<SetupPage />} />
      <Route path="/login" element={<LoginPage />} />

      <Route element={<RequireRole roles={STAFF} />}>
        <Route element={<Layout />}>
          <Route element={<RequireRole roles={["admin", "receptionist"]} />}>
            <Route path="/bookings" element={<BookingsPage />} />
          </Route>
          <Route path="/rooms" element={<RoomsPage />} />

          <Route element={<RequireRole roles={["admin"]} />}>
            <Route path="/users" element={<UsersPage />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/rooms" replace />} />
    </Routes>
  );
}
