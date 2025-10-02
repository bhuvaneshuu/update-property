// App.jsx
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { ThemeProvider, createTheme, CssBaseline, Box } from "@mui/material";
import Sidebar from "./components/Sidebar";
import LoginPage from "./pages/LoginPage";
import PropertyListPage from "./pages/PropertyListPage";
import MastersPage from "./pages/MastersPage";
import CreatePropertyPage from "./pages/CreatePropertyPage";
import { useState, useEffect } from "react";

// ✅ Theme setup
const theme = createTheme({
  palette: {
    primary: { main: "#1976d2", light: "#42a5f5", dark: "#1565c0" },
    secondary: { main: "#dc004e" },
    background: { default: "#f5f5f5", paper: "#ffffff" },
  },
  typography: { h4: { fontWeight: 600, color: "#1976d2" } },
  components: {
    MuiCard: {
      styleOverrides: {
        root: { borderRadius: "8px", boxShadow: "0 2px 4px rgba(0,0,0,0.1)" },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: { textTransform: "none", fontWeight: 500, padding: "8px 16px" },
        contained: {
          boxShadow: "none",
          "&:hover": { boxShadow: "0 2px 4px rgba(0,0,0,0.1)" },
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          "& .MuiOutlinedInput-root": { backgroundColor: "#ffffff" },
        },
      },
    },
    MuiSelect: {
      styleOverrides: { outlined: { backgroundColor: "#ffffff" } },
    },
  },
});

// ✅ ProtectedRoute
const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem("token");
  let user = {};
  try {
    user = JSON.parse(localStorage.getItem("user") || "{}");
  } catch {
    user = {};
  }

  const isAdmin = !!token && !!user.isAdmin;

  if (!isAdmin) return <Navigate to="/login" replace />;
  return <>{children}</>;
};

// ✅ Main App
const App = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("token");
    let user = {};
    try {
      user = JSON.parse(localStorage.getItem("user") || "{}");
    } catch {
      user = {};
    }
    setIsAuthenticated(!!token && user.isAdmin);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setIsAuthenticated(false);
  };

  const handleLogin = () => setIsAuthenticated(true);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Router>
        <Box sx={{ display: "flex" }}>
          {isAuthenticated && <Sidebar onLogout={handleLogout} />}
          <Box sx={{ flexGrow: 1 }}>
            <Routes>
              {/* Login */}
              <Route
                path="/login"
                element={
                  isAuthenticated ? (
                    <Navigate to="/properties" replace />
                  ) : (
                    <LoginPage onLogin={handleLogin} />
                  )
                }
              />

              {/* Property List */}
              <Route
                path="/properties"
                element={
                  <ProtectedRoute>
                    <PropertyListPage />
                  </ProtectedRoute>
                }
              />

              {/* Create Property */}
              <Route
                path="/properties/create"
                element={
                  <ProtectedRoute>
                    <CreatePropertyPage />
                  </ProtectedRoute>
                }
              />

              {/* Masters */}
              <Route
                path="/masters"
                element={
                  <ProtectedRoute>
                    <MastersPage />
                  </ProtectedRoute>
                }
              />

              {/* Default Redirect */}
              <Route
                path="/"
                element={
                  isAuthenticated ? (
                    <Navigate to="/properties" replace />
                  ) : (
                    <Navigate to="/login" replace />
                  )
                }
              />
            </Routes>
          </Box>
        </Box>
      </Router>
    </ThemeProvider>
  );
};

export default App;
