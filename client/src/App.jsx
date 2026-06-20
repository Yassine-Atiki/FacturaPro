import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider, CssBaseline } from '@mui/material';
import theme from './theme/theme';
import { AuthProvider } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';
import { PrivateRoute, PublicRoute } from './components/auth/PrivateRoute';
import AppLayout from './components/layout/AppLayout';
import LoginPage from './pages/auth/LoginPage';
import UserDashboard from './pages/user/UserDashboard';
import AdminDashboard from './pages/admin/AdminDashboard';
import ClientsPage from './pages/user/ClientsPage';
import FacturesPage from './pages/user/FacturesPage';
import FactureFormPage from './pages/user/FactureFormPage';
import ArchivesPage from './pages/user/ArchivesPage';
import ArticlesPage from './pages/admin/ArticlesPage';
import ParametresPage from './pages/admin/ParametresPage';
import ProfilePage from './pages/user/ProfilePage';
import VerifyPage from './pages/VerifyPage';

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <BrowserRouter>
        <AuthProvider>
          <NotificationProvider>
            <Routes>
              <Route path="/login" element={<PublicRoute><LoginPage /></PublicRoute>} />
              <Route path="/verify/:numero" element={<VerifyPage />} />

              <Route element={<PrivateRoute><AppLayout /></PrivateRoute>}>
                <Route path="/dashboard" element={<UserDashboard />} />
                <Route path="/clients" element={<ClientsPage />} />
                <Route path="/factures" element={<FacturesPage />} />
                <Route path="/factures/nouvelle" element={<FactureFormPage />} />
                <Route path="/archives" element={<ArchivesPage />} />
                <Route path="/profil" element={<ProfilePage />} />
              </Route>

              <Route element={<PrivateRoute adminOnly><AppLayout /></PrivateRoute>}>
                <Route path="/admin/dashboard" element={<AdminDashboard />} />
                <Route path="/admin/articles" element={<ArticlesPage />} />
                <Route path="/admin/parametres" element={<ParametresPage />} />
                <Route path="/profil" element={<ProfilePage />} />
              </Route>

              <Route path="/" element={<Navigate to="/login" replace />} />
              <Route path="*" element={<Navigate to="/login" replace />} />
            </Routes>
          </NotificationProvider>
        </AuthProvider>
      </BrowserRouter>
    </ThemeProvider>
  );
}

export default App;
