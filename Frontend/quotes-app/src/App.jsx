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
import UserLayout from './layouts/UserLayout';
import UserQuotes from './pages/User/UserQuotes';
import UserSearch from './pages/User/UserSearch';
import UserMessages from './pages/User/UserMessages';
import UserAi from './pages/User/UserAi';
import UserProfile from './pages/User/UserProfile';
import UserProfileView from './pages/User/UserProfileView';
import SharedQuoteView from './pages/Public/SharedQuoteView';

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
              <Route path="/share/quote/:id" element={<SharedQuoteView />} />
              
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
                <Route element={<UserLayout />}>
                  <Route index element={<UserQuotes />} />
                  <Route path="search" element={<UserSearch />} />
                  <Route path="messages" element={<UserMessages />} />
                  <Route path="ai" element={<UserAi />} />
                  <Route path="profile" element={<UserProfile />} />
                  <Route path="user/:id" element={<UserProfileView />} />
                </Route>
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