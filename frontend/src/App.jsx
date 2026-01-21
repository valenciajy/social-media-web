import { Routes, Route } from "react-router-dom";
import HomePage from "./pages/home/HomePage";
import LoginPage from "./pages/auth/login/LoginPage";
import SignUpPage from "./pages/auth/signup/SignUpPage";
import Sidebar from "./components/common/Sidebar";
import RightPanel from "./components/common/RightPanel";
import Notifications from "./pages/notification/NotificationPage";
import ProfilePage from "./pages/profile/ProfilePage";

function App() {
  return (
    <Routes>
      {/* Pages WITH sidebar */}
      <Route
        path="/"
        element={
          <div className="flex mx-auto">
            <Sidebar />
            <HomePage />
            <RightPanel />
          </div>
        }
      />
      <Route
        path="/notifications"
        element={
          <div className="flex mx-auto">
            <Sidebar />
            <Notifications />
            <RightPanel />
          </div>
        }
      />
      <Route
        path="/profile/:username"
        element={
          <div className="flex mx-auto">
            <Sidebar />
            <ProfilePage />
            <RightPanel />
          </div>
        }
      />

      {/* Auth pages (NO sidebar) */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignUpPage />} />
    </Routes>
  );
}

export default App;
