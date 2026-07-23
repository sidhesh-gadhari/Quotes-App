import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import Login from './pages/Auth/Login';
import Signup from './pages/Auth/Signup';
import VerifyAccount from './pages/Auth/VerifyAccount';
import { AuthProvider } from './context/AuthContext'; // <--- IMPORT
import ProtectedRoute from './components/Guards/ProtectedRoute'; // <--- IMPORT
import PublicRoute from './components/Guards/PublicRoute'; // <--- IMPORT
import { ThemeProvider } from './context/ThemeContext';
import { QuotesProvider } from './context/QuotesContext';
import AdminLayout from './layouts/AdminLayout';
import Dashboard from './pages/Admin/Dashboard';
import AddQuote from './pages/Admin/AddQuote';
import ManageQuotes from './pages/Admin/ManageQuotes';
import EditQuote from './pages/Admin/EditQuote';
import Settings from './pages/Admin/Settings';
import UserQuotes from './pages/User/UserQuotes';

function App() {
  return (
    <ThemeProvider>
      <AuthProvider> {/* <--- WRAP GLOBAL MATRIX */}
        <QuotesProvider>
          <BrowserRouter>
            <Routes>
              {/* Public Protected Routes */}
              <Route path="/" element={<PublicRoute><Signup /></PublicRoute>} />
              <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
              <Route path="/verify-account" element={<VerifyAccount />} />
              
              {/* Admin Protected Layout Context */}
              <Route path="/admin" element={<ProtectedRoute />}>
                <Route element={<AdminLayout />}>
                  <Route index element={<Dashboard />} />
                  <Route path="add-quote" element={<AddQuote />} />
                  <Route path="manage-quotes" element={<ManageQuotes />} />
                  <Route path="edit-quote/:id" element={<EditQuote />} />
                  <Route path="settings" element={<Settings />} />
                </Route>
              </Route>

              {/* User Protected Feed Context */}
              <Route path="/quotes" element={<ProtectedRoute />}>
                <Route index element={<UserQuotes />} />
              </Route>

              {/* Catch-all fallback */}
              <Route path="*" element={<Navigate to="/login" replace />} />
            </Routes>
          </BrowserRouter>
        </QuotesProvider>
      </AuthProvider>
    </ThemeProvider>
  )
}

export default App;