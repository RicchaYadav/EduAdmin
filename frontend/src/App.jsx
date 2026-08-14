import { BrowserRouter, Routes, Route } from "react-router-dom";
import { CssBaseline, ThemeProvider, createTheme } from "@mui/material";
import Layout from "./components/Layout";
import ProtectedRoute from "./components/ProtectedRoute";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import DashboardPage from "./pages/DashboardPage";
import TeachersPage from "./pages/TeachersPage";
import RoomsPage from "./pages/RoomsPage";
import SubjectsPage from "./pages/SubjectsPage";
import ClassSectionsPage from "./pages/ClassSectionsPage";
import StudentsPage from "./pages/StudentsPage";
import TimetablePage from "./pages/TimetablePage";
import DocumentsPage from "./pages/DocumentsPage";
import AttendancePage from "./pages/AttendancePage";

const theme = createTheme({
  palette: {
    primary: { main: "#1a237e" },
  },
});

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <BrowserRouter>
        <Routes>
          {/* Public routes - no login required, and NOT wrapped in the sidebar Layout */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* Every other route requires login (ProtectedRoute redirects to
              /login if there's no token) and gets the sidebar Layout */}
          <Route
            path="/*"
            element={
              <ProtectedRoute>
                <Layout>
                  <Routes>
                    <Route path="/" element={<DashboardPage />} />
                    <Route path="/teachers" element={<TeachersPage />} />
                    <Route path="/rooms" element={<RoomsPage />} />
                    <Route path="/subjects" element={<SubjectsPage />} />
                    <Route path="/class-sections" element={<ClassSectionsPage />} />
                    <Route path="/students" element={<StudentsPage />} />
                    <Route path="/timetable" element={<TimetablePage />} />
                    <Route path="/documents" element={<DocumentsPage />} />
                    <Route path="/attendance" element={<AttendancePage />} />
                  </Routes>
                </Layout>
              </ProtectedRoute>
            }
          />
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  );
}

export default App;
