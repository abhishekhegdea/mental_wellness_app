import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link, Navigate, useNavigate } from 'react-router-dom';
import { AppBar, Toolbar, Typography, Button, ThemeProvider, createTheme, CssBaseline, Box, IconButton, Tooltip } from '@mui/material';
import UserPanel from './panels/UserPanel';
import TherapistPanel from './panels/TherapistPanel';
import AdminPanel from './panels/AdminPanel';
import Login from './pages/Login';
import Register from './pages/Register';
import HomePage from './pages/HomePage';
import { useAuth } from './context/AuthContext';
import { ThemeProviderCustom, useThemeMode } from './context/ThemeContext';
import Brightness4Icon from '@mui/icons-material/Brightness4';
import Brightness7Icon from '@mui/icons-material/Brightness7';
import Footer from './components/Footer';

const getTheme = (mode: 'light' | 'dark') => createTheme({
  palette: {
    mode,
    primary: { main: '#81C784' },
    secondary: { main: '#FFB6A3' },
    background: {
      default: mode === 'light' ? '#F5F5F5' : '#23272A',
      paper: mode === 'light' ? '#E6F3EC' : '#2C2F36',
    },
    text: {
      primary: mode === 'light' ? '#333333' : '#F5F5F5',
    },
    info: { main: '#AEDFF7' },
    success: { main: '#66BB6A' },
  },
  typography: {
    fontFamily: 'Montserrat, Arial',
    h4: { fontWeight: 700, color: mode === 'light' ? '#333333' : '#F5F5F5' },
    h6: { fontWeight: 700, color: '#4A90E2' },
    body1: { color: mode === 'light' ? '#333333' : '#F5F5F5' },
  },
  components: {
    MuiAppBar: {
      styleOverrides: {
        root: {
          background: mode === 'light' ? '#AEDFF7' : '#23272A',
          color: '#fff',
          boxShadow: 'none',
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          textTransform: 'none',
          fontWeight: 600,
          fontSize: '1rem',
          boxShadow: 'none',
        },
        containedPrimary: {
          backgroundColor: '#81C784',
          '&:hover': { backgroundColor: '#66BB6A' },
        },
        containedSecondary: {
          backgroundColor: '#FFB6A3',
          color: '#333',
          '&:hover': { backgroundColor: '#FFB6A3', opacity: 0.9 },
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          background: mode === 'light' ? '#E6F3EC' : '#2C2F36',
          borderRadius: 16,
          boxShadow: '0 2px 12px rgba(129,199,132,0.08)',
        },
      },
    },
  },
});

function ProtectedRoute({ children, role }: { children: React.ReactNode; role?: string }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (role && user.role !== role) return <Navigate to={`/${user.role}`} replace />;
  return <>{children}</>;
}

function Navbar() {
  const { user, logout } = useAuth();
  const { mode, toggleTheme } = useThemeMode();
  const navigate = useNavigate();
  const handleLogout = () => {
    logout();
    navigate('/login');
  };
  return (
    <AppBar position="static" color="info">
      <Toolbar>
        <Typography variant="h6" sx={{ flexGrow: 1, color: '#4A90E2', fontWeight: 700 }}>
          AI Mental Wellness
        </Typography>
        <Tooltip title={mode === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}>
          <IconButton color="inherit" onClick={toggleTheme} sx={{ mr: 2 }}>
            {mode === 'light' ? <Brightness4Icon /> : <Brightness7Icon />}
          </IconButton>
        </Tooltip>
        {!user && <Button color="primary" component={Link} to="/">Home</Button>}
        {user && user.role === 'user' && (
          <Typography sx={{ mr: 2, color: mode === 'light' ? '#333' : '#F5F5F5' }}>
            {user.name} (User)
          </Typography>
        )}
        {user && user.role === 'user' && <Button color="primary" component={Link} to="/user">Dashboard</Button>}
        {user && user.role === 'therapist' && <Button color="primary" component={Link} to="/therapist">Therapist</Button>}
        {user && user.role === 'admin' && <Button color="primary" component={Link} to="/admin">Admin</Button>}
        {!user && <Button color="primary" component={Link} to="/login">Sign In</Button>}
        {!user && <Button color="secondary" component={Link} to="/register">Get Started</Button>}
        {user && <Button color="secondary" onClick={handleLogout}>Logout</Button>}
      </Toolbar>
    </AppBar>
  );
}

const App: React.FC = () => {
  const { mode } = useThemeMode();
  const { user } = useAuth();
  return (
    <ThemeProvider theme={getTheme(mode)}>
      <CssBaseline />
      <Box sx={{ minHeight: '100vh', background: mode === 'light' ? '#F5F5F5' : '#23272A' }}>
        <Router>
          <Navbar />
          <Box sx={{ p: { xs: 1, md: 4 }, maxWidth: 1200, mx: 'auto' }}>
            <Routes>
              {!user && <Route path="/" element={<HomePage />} />}
              {user && user.role === 'user' && <Route path="/user" element={<ProtectedRoute role="user"><UserPanel /></ProtectedRoute>} />}
              {user && user.role === 'therapist' && <Route path="/therapist" element={<ProtectedRoute role="therapist"><TherapistPanel /></ProtectedRoute>} />}
              {user && user.role === 'admin' && <Route path="/admin" element={<ProtectedRoute role="admin"><AdminPanel /></ProtectedRoute>} />}
              {!user && <Route path="/login" element={<Login />} />}
              {!user && <Route path="/register" element={<Register />} />}
              <Route path="*" element={<Navigate to={user ? `/${user.role}` : '/'} />} />
            </Routes>
          </Box>
          <Footer />
        </Router>
      </Box>
    </ThemeProvider>
  );
};

const AppWithTheme: React.FC = () => (
  <ThemeProviderCustom>
    <App />
  </ThemeProviderCustom>
);

export default AppWithTheme; 