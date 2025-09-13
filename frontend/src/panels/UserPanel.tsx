/// <reference lib="dom" />
import React, { useState, useEffect } from 'react';
import {
  Card, CardContent, Typography, Button, Stack, Box, Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, List, ListItem, ListItemText, Alert, MenuItem, Select, InputLabel, FormControl, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, Divider, Grid, Tooltip, Avatar, InputAdornment, TablePagination, Skeleton, Snackbar, IconButton
} from '@mui/material';
import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutline';
import HistoryEduIcon from '@mui/icons-material/HistoryEdu';
import EventAvailableIcon from '@mui/icons-material/EventAvailable';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import EmailIcon from '@mui/icons-material/Email';
import PhoneIcon from '@mui/icons-material/Phone';
import FacebookIcon from '@mui/icons-material/Facebook';
import TwitterIcon from '@mui/icons-material/Twitter';
import InstagramIcon from '@mui/icons-material/Instagram';
import InfoIcon from '@mui/icons-material/Info';
import CloseIcon from '@mui/icons-material/Close';
import FavoriteIcon from '@mui/icons-material/Favorite';
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward';
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward';
import SelfImprovementIcon from '@mui/icons-material/SelfImprovement';
import AccessibilityNewIcon from '@mui/icons-material/AccessibilityNew';
import { useAuth } from '../context/AuthContext';
import { useThemeMode } from '../context/ThemeContext';

function stringAvatar(name: string | undefined) {
  if (!name) return '';
  const parts = name.split(' ');
  return parts.length === 1
    ? parts[0]?.[0]?.toUpperCase() || ''
    : (parts[0]?.[0]?.toUpperCase() || '') + (parts[1]?.[0]?.toUpperCase() || '');
}

const UserPanel: React.FC = () => {
  const { user, token } = useAuth();
  const { mode } = useThemeMode();
  const [bookingOpen, setBookingOpen] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [therapistId, setTherapistId] = useState('');
  const [therapists, setTherapists] = useState<any[]>([]);
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [bookingMsg, setBookingMsg] = useState('');
  const [appointments, setAppointments] = useState<any[]>([]);
  const [chatMsg, setChatMsg] = useState('');
  const [chatHistory, setChatHistory] = useState<any[]>([]);
  const [aiResponse, setAiResponse] = useState('');
  const [searchAppt, setSearchAppt] = useState('');
  const [apptPage, setApptPage] = useState(0);
  const [apptRowsPerPage, setApptRowsPerPage] = useState(5);
  const [loadingAppts, setLoadingAppts] = useState(false);
  const [snackbar, setSnackbar] = useState<{ open: boolean, message: string, severity: 'success' | 'error' }>({ open: false, message: '', severity: 'success' });
  const [summary, setSummary] = useState<{ total: number, upcoming: number, past: number }>({ total: 0, upcoming: 0, past: 0 });
  const [contactOpen, setContactOpen] = useState(false);
  const [contactForm, setContactForm] = useState({ name: '', email: '', message: '' });
  const [contactSent, setContactSent] = useState(false);
  const [reason, setReason] = useState('');
  const [notes, setNotes] = useState('');
  const [handover, setHandover] = useState<{ active: boolean, question: string, answer?: string }>({ active: false, question: '', answer: undefined });
  const [therapistSlots, setTherapistSlots] = useState<string[]>([]);
  const [therapistBookedSlots, setTherapistBookedSlots] = useState<string[]>([]);
  const [mood, setMood] = useState<string | null>(null);
  const [breathingOpen, setBreathingOpen] = useState(false);
  const [breathPhase, setBreathPhase] = useState<'inhale' | 'exhale'>('inhale');
  const [breathCount, setBreathCount] = useState(0);
  const [breathingDone, setBreathingDone] = useState(false);
  const [kindnessMessages, setKindnessMessages] = useState<string[]>([
    "You are enough 💙",
    "Every day is a fresh start 🌱",
    "You make the world brighter!",
  ]);
  const [kindnessInput, setKindnessInput] = useState("");
  const [gratitudeNotes, setGratitudeNotes] = useState<string[]>([]);
  const [gratitudeInput, setGratitudeInput] = useState("");
  const moodOptions = [
    { emoji: '😀', label: 'Happy' },
    { emoji: '😐', label: 'Neutral' },
    { emoji: '😢', label: 'Sad' },
    { emoji: '😡', label: 'Angry' },
    { emoji: '😌', label: 'Calm' },
  ];
  const wellnessTips = [
    "Take a deep breath and stretch your body.",
    "Drink a glass of water to refresh yourself.",
    "Step outside for a few minutes of fresh air.",
    "Write down one thing you're grateful for.",
    "Take a mindful walk, even if it's short.",
    "Listen to your favorite calming song.",
    "Smile at yourself in the mirror.",
    "Unplug from screens for 10 minutes.",
    "Compliment someone today.",
    "Try a 1-minute meditation."
  ];
  const [tipIndex, setTipIndex] = useState(() => Math.floor(Math.random() * wellnessTips.length));
  const getRandomTip = () => {
    let newIndex;
    do {
      newIndex = Math.floor(Math.random() * wellnessTips.length);
    } while (newIndex === tipIndex);
    setTipIndex(newIndex);
  };
  const [showScrollBtn, setShowScrollBtn] = useState(false);
  const [atBottom, setAtBottom] = useState(false);
  const [bodyScanOpen, setBodyScanOpen] = useState(false);
  const bodyScanSteps = [
    'Close your eyes and take a deep breath.',
    'Focus on your head and face. Relax your forehead, eyes, and jaw.',
    'Move your attention to your neck and shoulders. Let them drop and release tension.',
    'Notice your arms and hands. Let them rest comfortably.',
    'Bring awareness to your chest and back. Breathe slowly and deeply.',
    'Focus on your stomach and hips. Let them soften.',
    'Notice your legs and feet. Feel them supported by the ground.',
    'Take one more deep breath and notice your whole body feeling calm and relaxed.'
  ];
  const [bodyScanStep, setBodyScanStep] = useState(0);

  // Fetch therapists for dropdown
  useEffect(() => {
    if (token) {
      fetch('/api/admin/slots', { headers: { Authorization: `Bearer ${token}` } })
        .then(res => res.json())
        .then(data => {
          if (Array.isArray(data)) setTherapists(data);
          else setTherapists([]);
        });
    }
  }, [token]);

  // Fetch user's appointments
  useEffect(() => {
    if (user && token) {
      setLoadingAppts(true);
      fetch(`/api/appointments/user/${user.id}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
        .then(res => res.json())
        .then(data => {
          if (typeof data === 'object' && data !== null && Array.isArray(data)) {
            setAppointments(data);
            setSummary({
              total: data.length,
              upcoming: data.filter((a: any) => new Date(a.date) >= new Date()).length,
              past: data.filter((a: any) => new Date(a.date) < new Date()).length,
            });
          } else {
            setAppointments([]);
            setSummary({ total: 0, upcoming: 0, past: 0 });
          }
        })
        .finally(() => setLoadingAppts(false));
    }
  }, [user, token, bookingMsg]);

  // Fetch chat history
  useEffect(() => {
    if (user && token) {
      fetch(`/api/chatbot`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ user: user.id, message: '' }),
      })
        .then(res => res.json())
        .then(data => {
          if (typeof data === 'object' && data !== null) {
            const chatData = (data as any).chat;
            if (chatData && Array.isArray((chatData as any).messages)) {
              setChatHistory((chatData as any).messages);
            } else {
              setChatHistory([]);
            }
          } else {
            setChatHistory([]);
          }
        });
    }
  }, [user, token, chatOpen]);

  // When therapistId changes, fetch their slots and booked appointments
  useEffect(() => {
    if (therapistId && token) {
      const therapist = therapists.find((t: any) => t._id === therapistId);
      setTherapistSlots(therapist?.availability || []);
      fetch(`/api/appointments/therapist/${therapistId}`, { headers: { Authorization: `Bearer ${token}` } })
        .then(res => res.json())
        .then(data => {
          if (Array.isArray(data)) {
            setTherapistBookedSlots(data.filter((a: any) => a.status !== 'rejected').map((a: any) => `${a.date} ${a.time}`));
          } else {
            setTherapistBookedSlots([]);
          }
        });
    } else {
      setTherapistSlots([]);
      setTherapistBookedSlots([]);
    }
  }, [therapistId, token, therapists]);

  // Add polling for real-time slot updates while booking dialog is open
  useEffect(() => {
    let interval: NodeJS.Timeout | undefined;
    if (bookingOpen && therapistId && token) {
      const fetchSlots = () => {
        const therapist = therapists.find((t: any) => t._id === therapistId);
        setTherapistSlots(therapist?.availability || []);
        fetch(`/api/appointments/therapist/${therapistId}`, { headers: { Authorization: `Bearer ${token}` } })
          .then(res => res.json())
          .then(data => {
            if (Array.isArray(data)) {
              setTherapistBookedSlots(data.filter((a: any) => a.status !== 'rejected').map((a: any) => `${a.date} ${a.time}`));
            } else {
              setTherapistBookedSlots([]);
            }
          });
      };
      fetchSlots();
      interval = setInterval(fetchSlots, 5000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [bookingOpen, therapistId, token, therapists]);

  // Poll therapists list while booking dialog is open
  useEffect(() => {
    let interval: NodeJS.Timeout | undefined;
    if (bookingOpen && token) {
      const fetchTherapists = () => {
        fetch('/api/admin/slots', { headers: { Authorization: `Bearer ${token}` } })
          .then(res => res.json())
          .then(data => {
            if (Array.isArray(data)) setTherapists(data);
            else setTherapists([]);
          });
      };
      fetchTherapists();
      interval = setInterval(fetchTherapists, 5000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [bookingOpen, token]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (breathingOpen && !breathingDone) {
      setBreathPhase('inhale');
      setBreathCount(0);
      setBreathingDone(false);
      let localPhase: 'inhale' | 'exhale' = 'inhale';
      let localCount = 0;
      interval = setInterval(() => {
        localPhase = localPhase === 'inhale' ? 'exhale' : 'inhale';
        setBreathPhase(localPhase);
        if (localPhase === 'exhale') {
          localCount += 1;
          setBreathCount(localCount);
          if (localCount === 4) {
            setBreathingDone(true);
            clearInterval(interval);
          }
        }
      }, 4000);
    }
    return () => clearInterval(interval);
    // eslint-disable-next-line
  }, [breathingOpen, breathingDone]);

  const handleBreathingClose = () => {
    setBreathingOpen(false);
    setBreathPhase('inhale');
    setBreathCount(0);
    setBreathingDone(false);
  };

  const handleBook = async () => {
    setBookingMsg('');
    const res = await fetch('/api/appointments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ user: user?.id, therapist: therapistId, date, time, reason, notes }),
    });
    if (res.ok) {
      setBookingMsg('Appointment booked!');
      setBookingOpen(false);
      setSnackbar({ open: true, message: 'Appointment booked!', severity: 'success' });
      setReason('');
      setNotes('');
    } else {
      setBookingMsg('Booking failed.');
      setSnackbar({ open: true, message: 'Booking failed.', severity: 'error' });
    }
  };

  const handleSendChat = async () => {
    setAiResponse('');
    const res = await fetch('/api/chatbot', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ user: user?.id, message: chatMsg }),
    });
    const data = await res.json();
    setAiResponse(data.response);
    setChatHistory(data.chat?.messages || []);
    setChatMsg('');
  };

  // Filtering and pagination
  const filteredAppts = appointments.filter(a =>
    (a.therapist?.name || '').toLowerCase().includes(searchAppt.toLowerCase()) ||
    (a.therapist?.specialization || '').toLowerCase().includes(searchAppt.toLowerCase()) ||
    (a.reason || '').toLowerCase().includes(searchAppt.toLowerCase())
  );
  const pagedAppts = filteredAppts.slice(apptPage * apptRowsPerPage, apptPage * apptRowsPerPage + apptRowsPerPage);

  // Export helpers
  const exportAppts = () => {
    const csv = [
      ['Therapist', 'Specialization', 'Date', 'Time', 'Status', 'Reason', 'Notes', 'Contact'].join(','),
      ...filteredAppts.map(a => [
        a.therapist?.name || a.therapist, a.therapist?.specialization || '-', a.date, a.time, a.status, a.reason || '-', a.notes || '-', a.contact || '-'
      ].join(','))
    ].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    if (typeof document !== 'undefined') {
      const a = document.createElement('a');
      a.href = url;
      a.download = 'booking_history.csv';
      a.click();
      URL.revokeObjectURL(url);
    }
  };

  // Skeletons
  const skeletonRows = Array.from({ length: 5 });

  useEffect(() => {
    const handleScroll = () => {
      const scrollY = window.scrollY || window.pageYOffset;
      const windowHeight = window.innerHeight;
      const docHeight = document.documentElement.scrollHeight;
      setShowScrollBtn(scrollY > 100);
      setAtBottom(windowHeight + scrollY >= docHeight - 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const scrollToBottom = () => {
    window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'smooth' });
  };

  const startBodyScan = () => {
    setBodyScanStep(0);
    setBodyScanOpen(true);
  };
  const nextBodyScanStep = () => {
    if (bodyScanStep < bodyScanSteps.length - 1) {
      setBodyScanStep(bodyScanStep + 1);
    } else {
      setBodyScanOpen(false);
    }
  };

  return (
    <Box sx={{ mt: 2, background: mode === 'light' ? 'linear-gradient(135deg, #F5F7FA 0%, #C9E7F2 100%)' : 'linear-gradient(135deg, #23272A 0%, #1A222B 100%)', minHeight: '100vh', pb: 8, color: mode === 'light' ? '#333' : '#F5F5F5' }}>
      {/* Mood Emoji Picker */}
      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', mb: 2 }}>
        <Box sx={{ fontWeight: 700, mb: 1 }}>How are you feeling today?</Box>
        <Box sx={{ display: 'flex', gap: 2 }}>
          {moodOptions.map(option => (
            <Button
              key={option.emoji}
              onClick={() => setMood(option.emoji)}
              sx={{ fontSize: 28, minWidth: 0, px: 1, background: mood === option.emoji ? (mode === 'light' ? '#B8E0D2' : '#23272A') : 'transparent', borderRadius: '50%', border: mood === option.emoji ? '2px solid #2196F3' : 'none', transition: 'all 0.2s' }}
              aria-label={option.label}
            >
              {option.emoji}
            </Button>
          ))}
        </Box>
        {mood && <Box sx={{ mt: 1, fontWeight: 500, color: '#2196F3' }}>You're feeling {mood} today.</Box>}
        {/* Guided Breathing Button */}
        <Button
          variant="contained"
          startIcon={<SelfImprovementIcon sx={{ fontSize: 28 }} />}
          sx={{
            mt: 2,
            borderRadius: 8,
            fontWeight: 700,
            px: 4,
            py: 2,
            fontSize: 18,
            background: 'linear-gradient(90deg, #81C784 0%, #2196F3 100%)',
            color: '#fff',
            boxShadow: 3,
            animation: 'pulseGlow 2s infinite',
            transition: 'background 0.3s',
            '&:hover': { background: 'linear-gradient(90deg, #2196F3 0%, #81C784 100%)' },
          }}
          onClick={() => setBreathingOpen(true)}
        >
          Start Breathing Exercise
        </Button>
        {/* Guided Body Scan Button */}
        <Button
          variant="contained"
          startIcon={<AccessibilityNewIcon sx={{ fontSize: 28 }} />}
          sx={{
            mt: 2,
            borderRadius: 8,
            fontWeight: 700,
            px: 4,
            py: 2,
            fontSize: 18,
            background: 'linear-gradient(90deg, #B8E0D2 0%, #2196F3 100%)',
            color: '#2196F3',
            boxShadow: 2,
            transition: 'background 0.3s',
            '&:hover': { background: 'linear-gradient(90deg, #2196F3 0%, #B8E0D2 100%)' },
          }}
          onClick={startBodyScan}
        >
          Start Guided Body Scan
        </Button>
      </Box>
      <style>{`
        @keyframes breathIn {
          0% { transform: scale(1); }
          100% { transform: scale(1.3); }
        }
        @keyframes breathOut {
          0% { transform: scale(1.3); }
          100% { transform: scale(1); }
        }
        @keyframes pulseGlow {
          0% { box-shadow: 0 0 0 0 #81C78444; }
          70% { box-shadow: 0 0 16px 8px #2196F344; }
          100% { box-shadow: 0 0 0 0 #81C78444; }
        }
      `}</style>
      {/* Breathing Exercise Modal */}
      <Dialog open={breathingOpen} onClose={handleBreathingClose} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ textAlign: 'center', fontWeight: 700, color: '#2196F3' }}>
          Guided Breathing
          <IconButton aria-label="close" onClick={handleBreathingClose} sx={{ position: 'absolute', right: 8, top: 8 }}>
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', py: 4 }}>
          <Box
            sx={{
              width: 120,
              height: 120,
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #B8E0D2 0%, #BFD7ED 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              mb: 2,
              animation: `${breathPhase === 'inhale' ? 'breathIn' : 'breathOut'} 4s ease-in-out forwards`,
            }}
          >
            <Box sx={{ fontSize: 24, color: '#2196F3', fontWeight: 700, transition: 'color 0.5s' }}>
              {breathPhase === 'inhale' ? 'Inhale' : 'Exhale'}
            </Box>
          </Box>
          <Box sx={{ textAlign: 'center', color: '#2196F3', fontWeight: 500, fontSize: 18, minHeight: 32 }}>
            {breathingDone
              ? <>Great job! You've completed 4 breaths.<br />Feel free to repeat as needed.</>
              : <>Breath {breathCount + 1} of 4</>}
          </Box>
        </DialogContent>
      </Dialog>
      {/* Guided Body Scan Modal */}
      <Dialog open={bodyScanOpen} onClose={() => setBodyScanOpen(false)} maxWidth="xs" fullWidth PaperProps={{
        sx: {
          background: 'linear-gradient(135deg, #B8E0D2 0%, #81C784 100%)',
          borderRadius: 4,
          boxShadow: '0 12px 32px 0 rgba(33,150,243,0.22)',
          border: '2px solid #81C784',
          backdropFilter: 'blur(8px)',
        }
      }}>
        <DialogTitle sx={{ textAlign: 'center', fontWeight: 700, color: 'linear-gradient(90deg, #2196F3 0%, #388E3C 100%)', background: 'rgba(255,255,255,0.92)', borderRadius: 2, mb: 1, boxShadow: '0 2px 8px #B8E0D244', backgroundClip: 'text', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
          Guided Body Scan
        </DialogTitle>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', py: 4, background: 'rgba(255,255,255,0.92)', borderRadius: 3, boxShadow: '0 2px 12px #B8E0D244', border: '1.5px solid #BFD7ED' }}>
          <AccessibilityNewIcon sx={{ fontSize: 54, color: 'linear-gradient(135deg, #2196F3 0%, #81C784 100%)', mb: 2, filter: 'drop-shadow(0 2px 8px #B8E0D244)', background: 'linear-gradient(135deg, #2196F3 0%, #81C784 100%)', borderRadius: '50%', p: 1, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }} />
          <Box sx={{ fontSize: 19, color: '#2196F3', fontWeight: 600, textAlign: 'center', mb: 3, minHeight: 60, letterSpacing: 0.2 }}>
            {bodyScanSteps[bodyScanStep]}
          </Box>
          <Box sx={{ display: 'flex', gap: 1.5, mb: 2 }}>
            {bodyScanSteps.map((_, i) => (
              <Box key={i} sx={{ width: 16, height: 16, borderRadius: '50%', background: i < bodyScanStep ? 'linear-gradient(135deg, #81C784 0%, #2196F3 100%)' : (i === bodyScanStep ? 'linear-gradient(135deg, #2196F3 0%, #81C784 100%)' : '#E6F3EC'), border: i === bodyScanStep ? '2.5px solid #388E3C' : '2px solid #B8E0D2', transition: 'background 0.3s, border 0.3s', boxShadow: i === bodyScanStep ? '0 0 8px #81C78488' : undefined }} />
            ))}
          </Box>
          <Button
            variant="contained"
            sx={{ borderRadius: 8, fontWeight: 700, background: 'linear-gradient(90deg, #81C784 0%, #2196F3 100%)', color: '#fff', px: 4, py: 1, fontSize: 16, boxShadow: 2, letterSpacing: 0.5 }}
            onClick={nextBodyScanStep}
          >
            {bodyScanStep < bodyScanSteps.length - 1 ? 'Next' : 'Finish'}
          </Button>
        </DialogContent>
      </Dialog>
      {/* Kindness Wall */}
      <Box sx={{
        mt: 4, mb: 2, p: 3, borderRadius: 3, background: mode === 'light'
          ? 'linear-gradient(90deg, #B8E0D2 0%, #BFD7ED 100%)'
          : 'linear-gradient(90deg, #23272A 0%, #4A90E2 100%)',
        boxShadow: 2,
        maxWidth: 500,
        mx: 'auto',
      }}>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2, gap: 1 }}>
          <FavoriteIcon sx={{ color: '#81C784', fontSize: 28 }} />
          <Box sx={{ fontWeight: 700, fontSize: 20, color: '#2196F3' }}>Kindness Wall</Box>
        </Box>
        <Box component="form" onSubmit={e => {
          e.preventDefault();
          if (kindnessInput.trim()) {
            setKindnessMessages([kindnessInput.trim(), ...kindnessMessages]);
            setKindnessInput('');
          }
        }} sx={{ display: 'flex', gap: 1, mb: 2 }}>
          <input
            value={kindnessInput}
            onChange={e => setKindnessInput(e.target.value)}
            placeholder="Share a kind message..."
            maxLength={80}
            style={{
              flex: 1,
              borderRadius: 8,
              border: '1px solid #B8E0D2',
              padding: '8px 12px',
              fontSize: 16,
              outline: 'none',
              background: mode === 'light' ? '#fff' : '#23272A',
              color: mode === 'light' ? '#333' : '#F5F5F5'
            }}
          />
          <Button type="submit" variant="contained" sx={{ borderRadius: 8, fontWeight: 700, background: '#81C784' }}>
            Post
          </Button>
        </Box>
        <Box sx={{ maxHeight: 120, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 1 }}>
          {kindnessMessages.map((msg, i) => (
            <Box key={i} sx={{
              background: mode === 'light' ? '#E6F3EC' : '#23272A',
              color: mode === 'light' ? '#333' : '#F5F5F5',
              borderRadius: 2,
              px: 2, py: 1,
              fontSize: 15,
              boxShadow: 1,
              wordBreak: 'break-word'
            }}>
              {msg}
            </Box>
          ))}
        </Box>
      </Box>
      {/* Contact Us Button */}
      <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 2 }}>
        <Button
          variant="contained"
          color="secondary"
          sx={{ borderRadius: 8, fontWeight: 700, boxShadow: 2, background: mode === 'light' ? 'linear-gradient(90deg, #81C784, #AEDFF7)' : 'linear-gradient(90deg, #23272A, #4A90E2)', color: mode === 'light' ? '#333' : '#F5F5F5' }}
          startIcon={<EmailIcon />}
          onClick={() => setContactOpen(true)}
        >
          Contact Us
        </Button>
      </Box>
      {/* Summary Card */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12} md={4}>
          <Card sx={{ bgcolor: mode === 'light' ? '#E6F3EC' : '#23272A', textAlign: 'center', color: mode === 'light' ? '#333' : '#F5F5F5' }}>
            <CardContent>
              <Typography variant="h6"><HistoryEduIcon sx={{ mr: 1, color: '#4A90E2' }} />Total Bookings</Typography>
              <Typography variant="h4">{summary.total}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={4}>
          <Card sx={{ bgcolor: mode === 'light' ? '#E6F3EC' : '#23272A', textAlign: 'center', color: mode === 'light' ? '#333' : '#F5F5F5' }}>
            <CardContent>
              <Typography variant="h6"><EventAvailableIcon sx={{ mr: 1, color: '#4A90E2' }} />Upcoming</Typography>
              <Typography variant="h4">{summary.upcoming}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={4}>
          <Card sx={{ bgcolor: mode === 'light' ? '#E6F3EC' : '#23272A', textAlign: 'center', color: mode === 'light' ? '#333' : '#F5F5F5' }}>
            <CardContent>
              <Typography variant="h6"><HistoryEduIcon sx={{ mr: 1, color: '#4A90E2' }} />Past</Typography>
              <Typography variant="h4">{summary.past}</Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
      <Typography variant="h4" color="primary" gutterBottom sx={{ mb: 3, textAlign: 'center' }}>
        <EventAvailableIcon sx={{ fontSize: 40, color: '#4A90E2', mb: -1, mr: 1 }} />
        Welcome, {user?.name}!
      </Typography>
      <Typography variant="body1" sx={{ mb: 4, textAlign: 'center', color: mode === 'light' ? '#333' : '#F5F5F5' }}>
        Manage your wellness journey: book sessions, chat with our AI, and view your appointment history.
      </Typography>
      <Grid container spacing={4} justifyContent="center">
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" sx={{ color: '#4A90E2', mb: 1 }}><EventAvailableIcon sx={{ mr: 1 }} />Book a Session</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>Find a therapist and book your next session.</Typography>
              <Button variant="contained" color="primary" fullWidth sx={{ mb: 1 }} onClick={() => setBookingOpen(true)}>Book Now</Button>
              {bookingMsg && <Alert severity="info" sx={{ mt: 2 }}>{bookingMsg}</Alert>}
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" sx={{ color: '#4A90E2', mb: 1 }}><ChatBubbleOutlineIcon sx={{ mr: 1 }} />AI Wellness Chat</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>Chat with our AI for support and tips.</Typography>
              <Button variant="outlined" color="primary" fullWidth sx={{ mb: 1 }} onClick={() => setChatOpen(true)}>Open Chat</Button>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" sx={{ color: '#4A90E2', mb: 1 }}><HistoryEduIcon sx={{ mr: 1 }} />Booking History</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>View your past and upcoming appointments.</Typography>
              <Button variant="outlined" color="primary" fullWidth sx={{ mb: 1 }} onClick={() => setHistoryOpen(true)}>View History</Button>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Booking Dialog */}
      <Dialog open={bookingOpen} onClose={() => setBookingOpen(false)}>
        <DialogTitle>Book a Therapy Session</DialogTitle>
        <DialogContent>
          <Typography variant="body2" sx={{ mb: 2 }}>Select a therapist, date, and time for your session. Please provide a reason and any notes to help your therapist prepare.</Typography>
          <FormControl fullWidth sx={{ mt: 2 }}>
            <InputLabel>Therapist</InputLabel>
            <Select
              value={therapistId}
              label="Therapist"
              onChange={e => setTherapistId((e.target as HTMLInputElement).value)}
            >
              {therapists.map((t: any) => (
                <MenuItem key={t._id} value={t._id}>
                  {t.name} ({t.specialization || 'General'})
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          <FormControl fullWidth sx={{ mt: 2 }}>
            <InputLabel>Available Slot</InputLabel>
            <Select
              value={date && time ? `${date} ${time}` : ''}
              label="Available Slot"
              onChange={e => {
                const [d, t] = (e.target.value as string).split(' ');
                setDate(d || '');
                setTime(t || '');
              }}
              disabled={!therapistId}
            >
              {therapistSlots.filter(slot => /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/.test(slot)).map((slot, i) => {
                const [d, t] = slot.split(' ');
                let formatted = '';
                let disabled = false;
                let statusLabel = '';
                let isValid = false;
                if (d && t) {
                  const [yearStr, monthStr, dayStr] = d.split('-');
                  const [hourStr, minuteStr] = t.split(':');
                  const year = Number(yearStr), month = Number(monthStr), day = Number(dayStr), hour = Number(hourStr), minute = Number(minuteStr);
                  if (!isNaN(year) && !isNaN(month) && !isNaN(day) && !isNaN(hour) && !isNaN(minute)) {
                    const dateObj = new Date(year, month - 1, day, hour, minute);
                    if (!isNaN(dateObj.getTime())) {
                      isValid = true;
                      formatted = dateObj.toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' }) +
                        ' at ' + dateObj.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
                      if (therapistBookedSlots.includes(slot)) {
                        disabled = true;
                        statusLabel = ' (Booked)';
                      } else if (dateObj <= new Date()) {
                        disabled = true;
                        statusLabel = ' (Past)';
                      }
                    }
                  }
                }
                if (!isValid) {
                  formatted = `Invalid Slot: "${slot}"`;
                  disabled = true;
                }
                return (
                  <MenuItem key={slot + '-' + i} value={slot} disabled={disabled}>
                    {formatted}{statusLabel}
                  </MenuItem>
                );
              })}
            </Select>
          </FormControl>
          <TextField label="Reason for Visit" fullWidth margin="normal" value={reason} onChange={e => setReason(e.target.value)} helperText="E.g. stress, anxiety, relationship, etc." />
          <TextField label="Additional Notes" fullWidth margin="normal" value={notes} onChange={e => setNotes(e.target.value)} helperText="Anything else you'd like your therapist to know?" />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setBookingOpen(false)}>Cancel</Button>
          <Button onClick={handleBook} variant="contained" disabled={!therapistId || !date || !time || !reason}>Book</Button>
        </DialogActions>
      </Dialog>

      {/* Chat Dialog */}
      <Dialog open={chatOpen} onClose={() => setChatOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <ChatBubbleOutlineIcon sx={{ color: '#4A90E2' }} />
          AI Wellness Chat
          <Tooltip title="This AI chatbot provides mental health support and explanations. If you need urgent help, please contact a professional.">
            <InfoIcon color="info" fontSize="small" sx={{ ml: 1 }} />
          </Tooltip>
        </DialogTitle>
        <DialogContent sx={{ background: 'linear-gradient(135deg,rgb(223, 124, 234) 0%,hsl(45, 100.00%, 77.80%) 100%)', borderRadius: 2, minHeight: 300 }}>
          <Box sx={{ mb: 2, textAlign: 'center' }}>
            <Typography variant="body2" sx={{ color: '#4A90E2' }}>
              Ask me anything about mental wellness, self-care, or emotional support!
            </Typography>
          </Box>
          <List>
            {chatHistory.map((msg, i) => (
              <ListItem key={i} sx={{ alignItems: msg.sender === 'ai' ? 'flex-start' : 'flex-end' }}>
                {msg.sender === 'ai' && <Avatar sx={{ bgcolor: '#81C784', mr: 1 }}>AI</Avatar>}
                <ListItemText
                  primary={msg.sender === 'user' ? 'You' : 'AI'}
                  secondary={msg.text}
                  sx={{ textAlign: msg.sender === 'user' ? 'right' : 'left' }}
                />
              </ListItem>
            ))}
          </List>
          {handover.active && (
            <Box sx={{ mt: 2, p: 2, bgcolor: '#FFF3E0', borderRadius: 2, border: '1px solid #FFD180' }}>
              <Typography variant="subtitle1" sx={{ color: '#E65100', fontWeight: 700 }}>Therapist Handover</Typography>
              <Typography variant="body2" sx={{ mb: 1 }}>Your question has been escalated to a therapist. Please wait for their response.</Typography>
              {handover.answer && <Alert severity="info">Therapist: {handover.answer}</Alert>}
            </Box>
          )}
          <TextField label="Type your message" fullWidth margin="normal" value={chatMsg} onChange={e => setChatMsg(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleSendChat()} />
          {aiResponse && <Alert severity="info">{aiResponse}</Alert>}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setChatOpen(false)}>Close</Button>
          <Button onClick={handleSendChat} variant="contained">Send</Button>
        </DialogActions>
      </Dialog>

      {/* Booking History Dialog */}
      <Dialog open={historyOpen} onClose={() => setHistoryOpen(false)} fullWidth maxWidth="md">
        <DialogTitle>Booking History</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
            <TextField
              label="Search appointments"
              value={searchAppt}
              onChange={e => setSearchAppt(e.target.value)}
              size="small"
              sx={{ mr: 2 }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <HistoryEduIcon />
                  </InputAdornment>
                ),
              }}
            />
            <Tooltip title="Export as CSV"><IconButton onClick={exportAppts}><FileDownloadIcon /></IconButton></Tooltip>
          </Box>
          <Divider sx={{ mb: 2 }} />
          {loadingAppts ? (
            <TableContainer component={Paper} sx={{ background: mode === 'light' ? '#E6F3EC' : '#2C2F36' }}>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell><Skeleton width={120} /></TableCell>
                    <TableCell><Skeleton width={120} /></TableCell>
                    <TableCell><Skeleton width={80} /></TableCell>
                    <TableCell><Skeleton width={80} /></TableCell>
                    <TableCell><Skeleton width={80} /></TableCell>
                    <TableCell><Skeleton width={120} /></TableCell>
                    <TableCell><Skeleton width={120} /></TableCell>
                    <TableCell><Skeleton width={120} /></TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {skeletonRows.map((_, i) => (
                    <TableRow key={i}>
                      <TableCell><Skeleton width={120} /></TableCell>
                      <TableCell><Skeleton width={120} /></TableCell>
                      <TableCell><Skeleton width={80} /></TableCell>
                      <TableCell><Skeleton width={80} /></TableCell>
                      <TableCell><Skeleton width={80} /></TableCell>
                      <TableCell><Skeleton width={120} /></TableCell>
                      <TableCell><Skeleton width={120} /></TableCell>
                      <TableCell><Skeleton width={120} /></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          ) : (
            <TableContainer component={Paper} sx={{ background: mode === 'light' ? '#E6F3EC' : '#2C2F36' }}>
              <Table>
                <TableHead>
                  <TableRow>
                    <Tooltip title="Therapist name"><TableCell>Therapist</TableCell></Tooltip>
                    <Tooltip title="Specialization"><TableCell>Specialization</TableCell></Tooltip>
                    <Tooltip title="Date of appointment"><TableCell>Date</TableCell></Tooltip>
                    <Tooltip title="Time of appointment"><TableCell>Time</TableCell></Tooltip>
                    <Tooltip title="Status (Pending, Accepted, Rejected)"><TableCell>Status</TableCell></Tooltip>
                    <Tooltip title="Reason for appointment"><TableCell>Reason</TableCell></Tooltip>
                    <Tooltip title="Additional notes"><TableCell>Notes</TableCell></Tooltip>
                    <Tooltip title="Contact info"><TableCell>Contact</TableCell></Tooltip>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {pagedAppts.map((appt, i) => (
                    <TableRow key={i}>
                      <TableCell><Avatar>{stringAvatar(appt.therapist && appt.therapist.name ? appt.therapist.name : undefined)}</Avatar> {appt.therapist?.name || appt.therapist}</TableCell>
                      <TableCell>{appt.therapist?.specialization || '-'}</TableCell>
                      <TableCell>{appt.date}</TableCell>
                      <TableCell>{appt.time}</TableCell>
                      <TableCell>{appt.status.charAt(0).toUpperCase() + appt.status.slice(1)}</TableCell>
                      <TableCell>{appt.reason || '-'}</TableCell>
                      <TableCell>{appt.notes || '-'}</TableCell>
                      <TableCell>{appt.contact || '-'}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              <TablePagination
                component="div"
                count={filteredAppts.length}
                page={apptPage}
                onPageChange={(_, newPage) => setApptPage(newPage)}
                rowsPerPage={apptRowsPerPage}
                onRowsPerPageChange={e => { setApptRowsPerPage(parseInt(e.target.value, 10)); setApptPage(0); }}
                rowsPerPageOptions={[5, 10, 25]}
              />
            </TableContainer>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setHistoryOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>
      {/* Contact Us Dialog */}
      <Dialog open={contactOpen} onClose={() => setContactOpen(false)}>
        <DialogTitle sx={{ fontWeight: 700, color: '#4A90E2' }}>Contact Us</DialogTitle>
        <DialogContent>
          {contactSent ? (
            <Alert severity="success" sx={{ mb: 2 }}>Thank you for reaching out! We'll get back to you soon.</Alert>
          ) : (
            <>
              <TextField
                label="Name"
                fullWidth
                margin="normal"
                value={contactForm.name}
                onChange={e => setContactForm({ ...contactForm, name: e.target.value })}
              />
              <TextField
                label="Email"
                fullWidth
                margin="normal"
                value={contactForm.email}
                onChange={e => setContactForm({ ...contactForm, email: e.target.value })}
              />
              <TextField
                label="Message"
                fullWidth
                margin="normal"
                multiline
                minRows={3}
                value={contactForm.message}
                onChange={e => setContactForm({ ...contactForm, message: e.target.value })}
              />
            </>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setContactOpen(false)}>Close</Button>
          {!contactSent && <Button variant="contained" onClick={() => { setContactSent(true); setTimeout(() => { setContactOpen(false); setContactSent(false); setContactForm({ name: '', email: '', message: '' }); }, 2000); }}>Send</Button>}
        </DialogActions>
      </Dialog>
      {/* Random Wellness Tip Card */}
      <Box sx={{
        mt: 4, mb: 2, p: 3, borderRadius: 3, background: mode === 'light'
          ? 'linear-gradient(90deg, #B8E0D2 0%, #BFD7ED 100%)'
          : 'linear-gradient(90deg, #23272A 0%, #4A90E2 100%)',
        boxShadow: 2,
        maxWidth: 500,
        mx: 'auto',
      }}>
        <Box sx={{ fontWeight: 700, fontSize: 20, color: '#2196F3', mb: 1 }}>Wellness Tip</Box>
        <Box sx={{ fontSize: 17, color: mode === 'light' ? '#333' : '#F5F5F5', mb: 2 }}>
          {wellnessTips[tipIndex]}
        </Box>
        <Button variant="outlined" sx={{ borderRadius: 8, borderColor: '#2196F3', color: '#2196F3', fontWeight: 700 }} onClick={getRandomTip}>
          Show Another Tip
        </Button>
      </Box>
      {/* Gratitude Journal */}
      <Box sx={{
        mt: 4, mb: 2, p: 3, borderRadius: 3, background: mode === 'light'
          ? 'linear-gradient(90deg, #B8E0D2 0%, #BFD7ED 100%)'
          : 'linear-gradient(90deg, #23272A 0%, #4A90E2 100%)',
        boxShadow: 2,
        maxWidth: 500,
        mx: 'auto',
      }}>
        <Box sx={{ fontWeight: 700, fontSize: 20, color: '#2196F3', mb: 1 }}>Gratitude Journal</Box>
        <Box component="form" onSubmit={e => {
          e.preventDefault();
          if (gratitudeInput.trim()) {
            setGratitudeNotes([gratitudeInput.trim(), ...gratitudeNotes]);
            setGratitudeInput('');
          }
        }} sx={{ display: 'flex', gap: 1, mb: 2 }}>
          <input
            value={gratitudeInput}
            onChange={e => setGratitudeInput(e.target.value)}
            placeholder="I'm grateful for..."
            maxLength={80}
            style={{
              flex: 1,
              borderRadius: 8,
              border: '1px solid #B8E0D2',
              padding: '8px 12px',
              fontSize: 16,
              outline: 'none',
              background: mode === 'light' ? '#fff' : '#23272A',
              color: mode === 'light' ? '#333' : '#F5F5F5'
            }}
          />
          <Button type="submit" variant="contained" sx={{ borderRadius: 8, fontWeight: 700, background: '#81C784' }}>
            Add
          </Button>
        </Box>
        <Box sx={{ maxHeight: 120, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 1 }}>
          {gratitudeNotes.length === 0 && (
            <Box sx={{ color: '#888', fontStyle: 'italic', fontSize: 15 }}>No entries yet. Start your gratitude journey!</Box>
          )}
          {gratitudeNotes.map((note, i) => (
            <Box key={i} sx={{
              background: mode === 'light' ? '#E6F3EC' : '#23272A',
              color: mode === 'light' ? '#333' : '#F5F5F5',
              borderRadius: 2,
              px: 2, py: 1,
              fontSize: 15,
              boxShadow: 1,
              wordBreak: 'break-word'
            }}>
              {note}
            </Box>
          ))}
        </Box>
      </Box>
      {/* Smooth Scroll Button */}
      {showScrollBtn && (
        <Box sx={{
          position: 'fixed',
          bottom: 32,
          right: 32,
          zIndex: 2000,
        }}>
          <Button
            variant="contained"
            color="primary"
            onClick={atBottom ? scrollToTop : scrollToBottom}
            sx={{
              borderRadius: '50%',
              minWidth: 0,
              width: 48,
              height: 48,
              boxShadow: 4,
              background: 'linear-gradient(135deg, #81C784 0%, #2196F3 100%)',
              color: '#fff',
              fontSize: 28,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'background 0.3s',
              '&:hover': { background: 'linear-gradient(135deg, #2196F3 0%, #81C784 100%)' },
            }}
            aria-label={atBottom ? 'Scroll to top' : 'Scroll to bottom'}
          >
            {atBottom ? <ArrowUpwardIcon fontSize="inherit" /> : <ArrowDownwardIcon fontSize="inherit" />}
          </Button>
        </Box>
      )}
      {/* Footer */}
      <Box sx={{ position: 'fixed', left: 0, bottom: 0, width: '100%', bgcolor: '#E6F3EC', py: 2, px: 2, boxShadow: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center', zIndex: 1200 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <EmailIcon sx={{ color: '#4A90E2' }} />
          <Typography variant="body2" sx={{ color: '#333' }}>support@mindwell.com</Typography>
          <PhoneIcon sx={{ color: '#4A90E2', ml: 2 }} />
          <Typography variant="body2" sx={{ color: '#333' }}>+1 (800) 123-4567</Typography>
        </Box>
        <Box>
          <IconButton href="https://facebook.com" target="_blank"><FacebookIcon sx={{ color: '#4A90E2' }} /></IconButton>
          <IconButton href="https://twitter.com" target="_blank"><TwitterIcon sx={{ color: '#4A90E2' }} /></IconButton>
          <IconButton href="https://instagram.com" target="_blank"><InstagramIcon sx={{ color: '#4A90E2' }} /></IconButton>
        </Box>
      </Box>
      {/* Snackbar for feedback */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        message={snackbar.message}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      />
    </Box>
  );
};

export default UserPanel; 