import "./App.css";
import { Routes, Route } from "react-router-dom";
import logo from "./assets/js infra1.jpeg";
import Navbar from "./components/Navbar";
import Explore from "./pages/Explore";
import Gallery from "./components/Gallery";
import Contact from "./pages/Contact";
import AdminDashboard from "./pages/AdminDashboard";
import AdminLogin from "./pages/AdminLogin";
import EditProperty from "./pages/EditProperty";
import Register from "./components/Register";
import Login from "./components/Login";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./context/ProtectedRoute";
import RootRoute from "./context/RootRoute";

function App() {
  return (
    <AuthProvider>
      <Navbar logo={logo} />
      <Routes>
        <Route path="/" element={<RootRoute />} />

        <Route
          path="/explore"
          element={
            <ProtectedRoute>
              <Explore />
            </ProtectedRoute>
          }
        />
        <Route
          path="/gallery"
          element={
            <ProtectedRoute>
              <Gallery />
            </ProtectedRoute>
          }
        />
        <Route
          path="/contact"
          element={
            <ProtectedRoute>
              <Contact />
            </ProtectedRoute>
          }
        />

        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin/dashboard" element={<AdminDashboard />} />
        <Route path="/admin/properties/:id/edit" element={<EditProperty />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
      </Routes>
    </AuthProvider>
  );
}

export default App;