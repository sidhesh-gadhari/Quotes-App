import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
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
import AdminProfile from './pages/Admin/AdminProfile';
import AdminSearch from './pages/Admin/AdminSearch';
import UserLayout from './layouts/UserLayout';
import UserQuotes from './pages/User/UserQuotes';
import UserSearch from './pages/User/UserSearch';
import UserMessages from './pages/User/UserMessages';
import UserProfile from './pages/User/UserProfile';
import UserProfileView from './pages/User/UserProfileView';
import SharedQuoteView from './pages/Public/SharedQuoteView';
import Landing from './pages/Public/Landing';
import Privacy from './pages/Public/Privacy';
import Terms from './pages/Public/Terms';
import Cookies from './pages/Public/Cookies';

function App() {
  return (
    <ThemeProvider>
      <AuthProvider> {/* <--- WRAP GLOBAL MATRIX */}
        <QuotesProvider>
          <Toaster 
            position="top-right" 
            toastOptions={{ 
              duration: 4000, 
              style: { 
                background: '#1f2937', 
                color: '#fff', 
                border: '1px solid rgba(255,255,255,0.05)',
                fontSize: '0.85rem'
              } 
            }} 
          />
          <BrowserRouter>
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<PublicRoute><Landing /></PublicRoute>} />
              <Route path="/register" element={<PublicRoute><Signup /></PublicRoute>} />
              <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
              <Route path="/verify-account" element={<VerifyAccount />} />
              <Route path="/share/quote/:id" element={<SharedQuoteView />} />
              <Route path="/privacy" element={<Privacy />} />
              <Route path="/terms" element={<Terms />} />
              <Route path="/cookies" element={<Cookies />} />
              
              {/* Admin Protected Layout Context */}
              <Route path="/admin" element={<ProtectedRoute />}>
                <Route element={<AdminLayout />}>
                  <Route index element={<Dashboard />} />
                  <Route path="add-quote" element={<AddQuote />} />
                  <Route path="manage-quotes" element={<ManageQuotes />} />
                  <Route path="edit-quote/:id" element={<EditQuote />} />
                  <Route path="settings" element={<Settings />} />
                  <Route path="messages" element={<UserMessages />} />
                  <Route path="profile" element={<AdminProfile />} />
                  <Route path="search" element={<AdminSearch />} />
                  <Route path="user/:id" element={<UserProfileView />} />
                </Route>
              </Route>

              {/* User Protected Feed Context */}
              <Route path="/quotes" element={<ProtectedRoute />}>
                <Route element={<UserLayout />}>
                  <Route index element={<UserQuotes />} />
                  <Route path="search" element={<UserSearch />} />
                  <Route path="messages" element={<UserMessages />} />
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