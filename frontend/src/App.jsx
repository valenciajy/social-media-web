import { Routes, Route } from "react-router-dom";
import HomePage from "./pages/home/HomePage";
import LoginPage from "./pages/auth/login/LoginPage";
import SignUpPage from "./pages/auth/signup/SignUpPage";
import Sidebar from "./components/common/Sidebar";
import RightPanel from "./components/common/RightPanel";
import Notifications from "./pages/notification/NotificationPage";
import ProfilePage from "./pages/profile/ProfilePage";
import { Toaster } from "react-hot-toast";
import {  useQuery } from "@tanstack/react-query";
import LoadingSpinner from "./components/common/LoadingSpinner";
import { Navigate } from "react-router-dom";

function App() {
  const {data:authUser, isLoading} = useQuery({
    queryKey: ['authUser'],
    queryFn: async () => {
      try {
        const res = await fetch('/api/auth/me')
        const data = await res.json()
        if(data.error) {
          return null
        }
        if (!res.ok) {
          throw new Error(data.error)
        }
        console.log(data)

        return data
      } catch (error) {
        throw new Error(error.message)
      }
    }, retry: false
  })

  if (isLoading) {
    return <div className="h-screen flex justify-center items-center">
      <LoadingSpinner size="lg"/>
    </div>
  }

  return (
    <>
    <Toaster position="top-right" reverseOrder={false} />
    <Routes>
      {/* Pages WITH sidebar */}
      <Route
        path="/"
        element={
          authUser? (
          <div className="flex mx-auto">
            <Sidebar />
            <HomePage />
            <RightPanel />
          </div>
            )
            :( <Navigate to = "/login" />
            )
        }
      />
      <Route
        path="/notifications"
        element={
          authUser? (
          <div className="flex mx-auto">
            <Sidebar />
            <Notifications />
            <RightPanel />
          </div>
            )
            :( <Navigate to = "/login" />
            )
        }
      />
      <Route
        path="/profile/:username"
        element={
          authUser? (
          <div className="flex mx-auto">
            <Sidebar />
            <ProfilePage />
            <RightPanel />
          </div>
            )
            :( <Navigate to = "/login" />
            )
        }
      />

      {/* Auth pages (NO sidebar) */}
      <Route path="/login" element={!authUser ? <LoginPage /> : <Navigate to="/" />} />
      <Route path="/signup" element={!authUser ?<SignUpPage /> : <Navigate to="/" />} />
    </Routes>
    </>

  );
}

export default App;
