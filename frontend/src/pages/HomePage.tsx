import React from 'react';
import { AppBar, Toolbar, Typography, Button, Box, Container, Grid, Paper, Stack } from '@mui/material';
import SpaIcon from '@mui/icons-material/Spa';
import WbSunnyIcon from '@mui/icons-material/WbSunny';
import SelfImprovementIcon from '@mui/icons-material/SelfImprovement';
import FavoriteIcon from '@mui/icons-material/Favorite';
import { useNavigate } from 'react-router-dom';
import { FaReddit } from 'react-icons/fa';

const stats = [ 
  { value: '10K+', label: 'People achieving their goals', color: '#43A047' },
  { value: '500+', label: 'Expert Resources reached', color: '#2196F3' },
  { value: '24/7', label: 'Community Support provided', color: '#8E24AA' },
];

const affirmations = [
  "You are stronger than you think.",
  "Every day is a new beginning.",
  "You deserve peace and happiness.",
  "Your feelings are valid.",
  "You are not alone on this journey.",
  "Small steps lead to big changes.",
  "You are enough, just as you are.",
  "Breathe in calm, breathe out stress."
];

const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const [affirmation] = React.useState(() => affirmations[Math.floor(Math.random() * affirmations.length)]);

  // Navbar button handlers
  const handleNav = (route: string) => () => navigate(route);

  return (
    <Box className="dynamic-bg" sx={{ minHeight: '100vh', position: 'relative', zIndex: 1 }}>
      {/* Daily Affirmation Banner */}
      <Box sx={{
        width: '100%',
        py: 2,
        background: 'linear-gradient(90deg, #B8E0D2 0%, #BFD7ED 100%)',
        color: '#2196F3',
        fontWeight: 700,
        fontSize: { xs: '1.1rem', md: '1.3rem' },
        textAlign: 'center',
        letterSpacing: 1,
        boxShadow: '0 2px 12px #aedff7',
        mb: 2,
        animation: 'fadeIn 1.5s',
      }}>
        <span role="img" aria-label="sparkle">✨</span> {affirmation} <span role="img" aria-label="sparkle">✨</span>
      </Box>

      {/* Navbar */}
      <AppBar position="static" elevation={0} sx={{ background: 'linear-gradient(90deg,rgb(224, 235, 250) 0%,rgb(245, 174, 247) 100%)', color: '#333', boxShadow: 'none', borderBottom: '1px solid #E0E0E0' }}>
        <Toolbar sx={{ justifyContent: 'space-between' }}>
          <Stack direction="row" alignItems="center" spacing={1}>
            <SpaIcon sx={{ color: '#43A047', fontSize: 32 }} />
            <Typography variant="h5" sx={{ fontWeight: 700, color: '#43A047', letterSpacing: 1 }}>
              MindWell
            </Typography>
          </Stack>
          <Stack direction="row" spacing={4} alignItems="center" sx={{ flexGrow: 1, ml: 6 }}>
           
          </Stack>
          <Stack direction="row" spacing={2}>
            <Button
              variant="contained"
              sx={{
                background: 'linear-gradient(90deg, #43A047 0%, #2196F3 100%)',
                color: '#fff',
                fontWeight: 700,
                px: 3,
                borderRadius: 8,
                boxShadow: 2,
                '&:hover': { background: 'linear-gradient(90deg, #388E3C 0%, #1976D2 100%)' },
              }}
              onClick={handleNav('/register')}
            >
              Join Now
            </Button>
          </Stack>
        </Toolbar>
      </AppBar>

      {/* Hero Section - Peaceful and Motivational */}
      <Container maxWidth="md" sx={{ textAlign: 'center', py: 10 }}>
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', mb: 4 }}>
          <SelfImprovementIcon sx={{ fontSize: 70, color: '#43A047', mb: 2, filter: 'drop-shadow(0 4px 16px #aedff7)' }} />
          <Typography variant="h2" sx={{ fontWeight: 800, mb: 2, fontSize: { xs: '2.2rem', md: '3.5rem' }, letterSpacing: -1, color: '#333', textShadow: '0 2px 8px #aedff7' }}>
            Find Your Inner Peace
          </Typography>
          <Typography variant="h5" sx={{ color: 'primary.main', fontWeight: 700, mb: 2, background: 'linear-gradient(90deg, #43A047, #2196F3)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            "Inhale calm, exhale stress."
          </Typography>
          <Typography variant="h6" sx={{ color: '#555', mb: 4, fontWeight: 400, maxWidth: 700, background: 'rgb(255, 255, 255)', borderRadius: 2, px: 2, py: 1, boxShadow: '0 2px 12px #aedff7' }}>
            Welcome to MindWell, your sanctuary for mental wellness. Here, every breath is a new beginning, every thought is met with compassion, and every journey is honored. <br/>
            <span style={{ color: '#43A047', fontWeight: 600 }}>Pause. Breathe. Heal.</span> <br/>
            Let gentle guidance, a caring community, and expert wisdom help you rediscover hope, strength, and joy. You are not alone—peace is just a moment away.
          </Typography>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={3} justifyContent="center" sx={{ mb: 6 }}>
            <Button
              variant="contained"
              size="large"
              sx={{
                background: 'linear-gradient(90deg,rgb(137, 160, 67) 0%, #2196F3 100%)',
                color: '#fff',
                fontWeight: 700,
                px: 4,
                borderRadius: 8,
                boxShadow: 2,
                '&:hover': { background: 'linear-gradient(90deg, #388E3C 0%, #1976D2 100%)' },
              }}
              endIcon={<WbSunnyIcon />}
              onClick={handleNav('/register')}
            >
              Begin Your Journey
            </Button>
            <Button
              variant="outlined"
              size="large"
              sx={{
                border: '2px solid #2196F3',
                color: '#2196F3',
                fontWeight: 700,
                px: 4,
                borderRadius: 8,
                background: 'rgba(255,255,255,0.8)',
                boxShadow: 2,
                '&:hover': { background: '#e3f2fd', borderColor: '#1976D2', color: '#1976D2' },
              }}
              endIcon={<FavoriteIcon />}
              onClick={handleNav('/resources')}
            >
              Explore Resources
            </Button>
          </Stack>
          {/* Reddit Community Link */}
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', mt: 2 }}>
            <a
              href="https://www.reddit.com/r/selfhelp/"
              target="_blank"
              rel="noopener noreferrer"
              style={{ textDecoration: 'none', color: 'inherit', textAlign: 'center' }}
              aria-label="Visit the r/selfhelp community on Reddit"
            >
              <FaReddit style={{ fontSize: 64, color: '#FF4500', marginBottom: 8 }} />
              <Typography variant="h6" sx={{ fontWeight: 700, color: '#FF4500', textShadow: '0 2px 8px #aedff7' }}>
                Join the <span style={{ color: '#FF4500' }}>r/selfhelp</span> Community
              </Typography>
            </a>
            <Typography variant="body2" sx={{ color: '#555', mt: 1, maxWidth: 400 }}>
              Find peer support, share your journey, and connect with others in a safe, welcoming space.
            </Typography>
          </Box>
        </Box>
      </Container>

      {/* Stats Section */}
      <Container maxWidth="md" sx={{ pb: 8 }}>
        <Grid container spacing={4} justifyContent="center">
          {stats.map((stat) => (
            <Grid item xs={12} sm={4} key={stat.label}>
              <Paper elevation={0} sx={{ background: 'linear-gradient(135deg, #e0f7fa 0%, #aedff7 100%)', textAlign: 'center', borderRadius: 4, boxShadow: '0 2px 12px #aedff7' }}>
                <Typography variant="h4" sx={{ color: stat.color, fontWeight: 700 }}>{stat.value}</Typography>
                <Typography variant="subtitle1" sx={{ color: '#888', fontWeight: 500 }}>{stat.label}</Typography>
              </Paper>
            </Grid>
          ))}
        </Grid>
      </Container>
    </Box>
  );
};

export default HomePage; 