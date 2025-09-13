import React, { useEffect, useState } from 'react';
import {
  Card, CardContent, Typography, Button, Box, Dialog, DialogTitle, DialogContent, DialogActions, List, ListItem, ListItemText, Alert, TextField, IconButton, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, Divider, Grid, TablePagination, Skeleton, Tooltip, Avatar, Snackbar
} from '@mui/material';
import EventAvailableIcon from '@mui/icons-material/EventAvailable';
import ListAltIcon from '@mui/icons-material/ListAlt';
import ForumIcon from '@mui/icons-material/Forum';
import DeleteIcon from '@mui/icons-material/Delete';
import EmailIcon from '@mui/icons-material/Email';
import PhoneIcon from '@mui/icons-material/Phone';
import FacebookIcon from '@mui/icons-material/Facebook';
import TwitterIcon from '@mui/icons-material/Twitter';
import InstagramIcon from '@mui/icons-material/Instagram';
import InfoIcon from '@mui/icons-material/Info';
import { useAuth } from '../context/AuthContext';
import { useThemeMode } from '../context/ThemeContext';
import { DatePicker, TimePicker, LocalizationProvider } from '@mui/x-date-pickers';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';

const TherapistPanel: React.FC = () => {
  const { user, token, loading: authLoading } = useAuth();
  const { mode } = useThemeMode();
  const [appointments, setAppointments] = useState<any[]>([]);
  const [selected, setSelected] = useState<any | null>(null);
  const [msg, setMsg] = useState('');
  const [open, setOpen] = useState(false);
  const [slotsOpen, setSlotsOpen] = useState(false);
  const [slots, setSlots] = useState<string[]>([]);
  const [newSlot, setNewSlot] = useState('');
  const [slotMsg, setSlotMsg] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [loading, setLoading] = useState(true);
  const [snackbar, setSnackbar] = useState({ open: false, message: '' });
  const [contactOpen, setContactOpen] = useState(false);
  const [contactForm, setContactForm] = useState({ name: '', email: '', message: '' });
  const [contactSent, setContactSent] = useState(false);
  const [collabOpen, setCollabOpen] = useState(false);
  const [collabTab, setCollabTab] = useState<'therapists' | 'threads'>('therapists');
  const [selectedThread, setSelectedThread] = useState<any | null>(null);
  const [slotDate, setSlotDate] = useState<Date | null>(null);
  const [slotTime, setSlotTime] = useState<Date | null>(null);

  // Fetch therapist's appointments
  useEffect(() => {
    if (!authLoading && user && token) {
      fetch(`/api/appointments/therapist/${user.id}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
        .then(res => res.json())
        .then(setAppointments)
        .finally(() => setLoading(false));
    }
  }, [authLoading, user, token, msg]);

  // Fetch therapist's slots
  useEffect(() => {
    if (!authLoading && user && token) {
      console.log('Fetching slots with token:', token.substring(0, 20) + '...');
      console.log('User:', user);
      fetch(`/api/therapist/slots`, { headers: { Authorization: `Bearer ${token}` } })
        .then(res => {
          console.log('Response status:', res.status);
          console.log('Response headers:', res.headers);
          if (!res.ok) {
            console.error('Failed to fetch slots:', res.status, res.statusText);
            throw new Error(`HTTP ${res.status}: ${res.statusText}`);
          }
          return res.json();
        })
        .then(data => {
          console.log('Slots fetched successfully:', data);
          setSlots(data.availability || []);
        })
        .catch(err => {
          console.error('Error fetching slots:', err);
          setSlotMsg('Failed to load slots. Please try again.');
        });
    } else {
      if (!authLoading) {
        console.log('No user or token available:', { user: !!user, token: !!token });
      }
    }
  }, [authLoading, user, token]);

  const handleStatus = async (id: string, status: 'accepted' | 'rejected') => {
    setMsg('');
    const res = await fetch(`/api/appointments/${id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ status }),
    });
    if (res.ok) setMsg(`Appointment ${status}`);
    else setMsg('Failed to update status');
    setOpen(false);
  };

  const handleAddSlot = async () => {
    setSlotMsg('');
    if (!newSlot) return;
    try {
      const res = await fetch('/api/therapist/slots', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ add: newSlot }),
      });
      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        console.error('Failed to add slot:', res.status, errorData);
        setSlotMsg(`Failed to add slot: ${errorData.message || res.statusText}`);
        return;
      }
      const data = await res.json();
      console.log('Slot added successfully:', data);
      setSlotMsg('Slot added successfully');
      setSlots(data.availability || []);
    } catch (err) {
      console.error('Error adding slot:', err);
      setSlotMsg('Failed to add slot. Please try again.');
    }
    setNewSlot('');
  };

  const handleRemoveSlot = async (slot: string) => {
    setSlotMsg('');
    try {
      const res = await fetch('/api/therapist/slots', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ remove: slot }),
      });
      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        console.error('Failed to remove slot:', res.status, errorData);
        setSlotMsg(`Failed to remove slot: ${errorData.message || res.statusText}`);
        return;
      }
      const data = await res.json();
      console.log('Slot removed successfully:', data);
      setSlotMsg('Slot removed successfully');
      setSlots(data.availability || []);
    } catch (err) {
      console.error('Error removing slot:', err);
      setSlotMsg('Failed to remove slot. Please try again.');
    }
  };

  const handlePageChange = (event: React.MouseEvent<HTMLButtonElement> | null, newPage: number) => {
    setPage(newPage);
  };

  const handleRowsPerPageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleSnackbarClose = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  const pad = (n: number) => n.toString().padStart(2, '0');

  return (
    <Box sx={{ mt: 2, background: mode === 'light' ? 'linear-gradient(135deg, #F5F7FA 0%, #C9E7F2 100%)' : 'linear-gradient(135deg, #23272A 0%, #1A222B 100%)', minHeight: '100vh', pb: 8, color: mode === 'light' ? '#333' : '#F5F5F5' }}>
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
      <Typography variant="h4" color="primary" gutterBottom sx={{ mb: 3, textAlign: 'center' }}>
        <EventAvailableIcon sx={{ fontSize: 40, color: '#4A90E2', mb: -1, mr: 1 }} />
        Welcome, {user?.name}!
      </Typography>
      <Typography variant="body1" sx={{ mb: 4, textAlign: 'center', color: mode === 'light' ? '#333' : '#F5F5F5' }}>
        Manage your therapist profile, available slots, and appointment requests.
      </Typography>
      <Grid container spacing={4} justifyContent="center">
        <Grid item xs={12} md={4}>
          <Card sx={{ bgcolor: mode === 'light' ? '#E6F3EC' : '#23272A', borderRadius: 3, boxShadow: 2, color: mode === 'light' ? '#333' : '#F5F5F5' }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <EventAvailableIcon sx={{ mr: 1, color: '#4A90E2' }} />
                <Typography variant="h6" sx={{ color: '#4A90E2', fontWeight: 700 }}>Manage Slots</Typography>
                <Tooltip title="Set your available time slots for users to book."><InfoIcon color="info" fontSize="small" sx={{ ml: 1 }} /></Tooltip>
              </Box>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>Set your available time slots for sessions. Keeping your slots up to date helps users book with you easily.</Typography>
              <Button variant="contained" color="primary" fullWidth sx={{ mb: 1 }} onClick={() => setSlotsOpen(true)}>Manage Slots</Button>
              {slotMsg && <Alert severity="info" sx={{ mt: 2 }}>{slotMsg}</Alert>}
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={4}>
          <Card sx={{ bgcolor: mode === 'light' ? '#E6F3EC' : '#23272A', borderRadius: 3, boxShadow: 2, color: mode === 'light' ? '#333' : '#F5F5F5' }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <ListAltIcon sx={{ mr: 1, color: '#4A90E2' }} />
                <Typography variant="h6" sx={{ color: '#4A90E2', fontWeight: 700 }}>Appointments</Typography>
                <Tooltip title="View and manage your appointment requests."><InfoIcon color="info" fontSize="small" sx={{ ml: 1 }} /></Tooltip>
              </Box>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>View and manage your appointment requests. Click a row for details and actions.</Typography>
              <Button variant="outlined" color="primary" fullWidth sx={{ mb: 1 }} onClick={() => setOpen(true)}>View Appointments</Button>
              {msg && <Alert severity="info" sx={{ mt: 2 }}>{msg}</Alert>}
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={4}>
          <Card sx={{ bgcolor: mode === 'light' ? '#E6F3EC' : '#23272A', borderRadius: 3, boxShadow: 2, color: mode === 'light' ? '#333' : '#F5F5F5' }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <ForumIcon sx={{ mr: 1, color: '#4A90E2' }} />
                <Typography variant="h6" sx={{ color: '#4A90E2', fontWeight: 700 }}>Therapist Collaboration</Typography>
                <Tooltip title="Discuss cases and collaborate with other therapists."><InfoIcon color="info" fontSize="small" sx={{ ml: 1 }} /></Tooltip>
              </Box>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>Join discussions with other therapists about patient care and mental health topics.</Typography>
              <Button variant="outlined" color="primary" fullWidth sx={{ mb: 1 }} onClick={() => setCollabOpen(true)}>Open Collaboration Panel</Button>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Appointments Dialog */}
      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="md">
        <DialogTitle>Appointments</DialogTitle>
        <DialogContent>
          <Typography variant="body2" sx={{ mb: 2 }}>All your appointment requests are shown below. Click a row for details and actions.</Typography>
          <Divider sx={{ mb: 2 }} />
          <TableContainer component={Paper} sx={{ background: mode === 'light' ? '#E6F3EC' : '#2C2F36' }}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>User</TableCell>
                  <TableCell>Date</TableCell>
                  <TableCell>Time</TableCell>
                  <TableCell>Status</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={4}>
                      <Skeleton animation="wave" height={50} />
                    </TableCell>
                  </TableRow>
                ) : appointments.map((appt, i) => (
                  <TableRow key={i} hover onClick={() => setSelected(appt)} style={{ cursor: 'pointer' }}>
                    <TableCell>{appt.user?.name || appt.user}</TableCell>
                    <TableCell>{appt.date}</TableCell>
                    <TableCell>{appt.time}</TableCell>
                    <TableCell>{appt.status.charAt(0).toUpperCase() + appt.status.slice(1)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
          <TablePagination
            rowsPerPageOptions={[10, 25, 50]}
            component="div"
            count={appointments.length}
            rowsPerPage={rowsPerPage}
            page={page}
            onPageChange={handlePageChange}
            onRowsPerPageChange={handleRowsPerPageChange}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>

      {/* Appointment Details Dialog */}
      <Dialog open={!!selected} onClose={() => setSelected(null)}>
        <DialogTitle>Appointment Details</DialogTitle>
        <DialogContent>
          {selected && (
            <>
              <Typography>User: {selected.user?.name || selected.user}</Typography>
              <Typography>Date: {selected.date}</Typography>
              <Typography>Time: {selected.time}</Typography>
              <Typography>Status: {selected.status}</Typography>
            </>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setSelected(null)}>Close</Button>
          {selected && selected.status === 'pending' && (
            <>
              <Button onClick={() => handleStatus(selected._id, 'accepted')} color="success">Accept</Button>
              <Button onClick={() => handleStatus(selected._id, 'rejected')} color="error">Reject</Button>
            </>
          )}
        </DialogActions>
      </Dialog>

      {/* Slot Management Dialog */}
      <Dialog open={slotsOpen} onClose={() => setSlotsOpen(false)} fullWidth maxWidth="xs">
        <DialogTitle>Manage Slots</DialogTitle>
        <DialogContent>
          <Typography variant="body2" sx={{ mb: 2 }}>Add or remove your available time slots for users to book.</Typography>
          <Divider sx={{ mb: 2 }} />
          {slots.filter(slot => /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/.test(slot)).map((slot, i) => {
            const isBooked = appointments.some(appt => `${appt.date} ${appt.time}` === slot && appt.status !== 'rejected');
            return (
              <ListItem key={i} secondaryAction={
                <IconButton edge="end" aria-label="delete" onClick={() => handleRemoveSlot(slot)} disabled={isBooked}>
                  <DeleteIcon />
                </IconButton>
              }>
                <ListItemText primary={slot} secondary={isBooked ? 'Booked' : 'Available'} />
              </ListItem>
            );
          })}
          <LocalizationProvider dateAdapter={AdapterDateFns}>
            <Box sx={{ display: 'flex', gap: 2, mt: 2 }}>
              <DatePicker
                label="Date"
                value={slotDate}
                onChange={setSlotDate}
                slotProps={{ textField: { fullWidth: true } }}
              />
              <TimePicker
                label="Time"
                value={slotTime}
                onChange={setSlotTime}
                slotProps={{ textField: { fullWidth: true } }}
              />
              <Button
                onClick={async () => {
                  if (!slotDate || !slotTime) return;
                  // Prevent adding past slots
                  const now = new Date();
                  const slotDateTime = new Date(slotDate);
                  slotDateTime.setHours(slotTime.getHours(), slotTime.getMinutes(), 0, 0);
                  if (slotDateTime <= now) {
                    setSlotMsg('Cannot add a slot in the past.');
                    return;
                  }
                  const dateStr = `${slotDate.getFullYear()}-${pad(slotDate.getMonth() + 1)}-${pad(slotDate.getDate())}`;
                  const timeStr = `${pad(slotTime.getHours())}:${pad(slotTime.getMinutes())}`;
                  setNewSlot(`${dateStr} ${timeStr}`);
                  await handleAddSlot();
                  setSlotDate(null);
                  setSlotTime(null);
                }}
                variant="contained"
              >Add</Button>
            </Box>
          </LocalizationProvider>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setSlotsOpen(false)}>Close</Button>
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

      {/* Therapist Collaboration Dialog/Panel */}
      <Dialog open={collabOpen} onClose={() => setCollabOpen(false)} fullWidth maxWidth="md">
        <DialogTitle>Therapist Collaboration</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
            <Button variant={collabTab === 'therapists' ? 'contained' : 'outlined'} onClick={() => setCollabTab('therapists')}>Therapists</Button>
            <Button variant={collabTab === 'threads' ? 'contained' : 'outlined'} onClick={() => setCollabTab('threads')}>Discussion Threads</Button>
          </Box>
          {collabTab === 'therapists' && (
            <Box>
              <Typography variant="subtitle1" sx={{ mb: 1 }}>All Therapists</Typography>
              {/* Therapist list (mock for now) */}
              <List>
                <ListItem><ListItemText primary="Dr. Alice Smith" secondary="Specialization: Anxiety" /></ListItem>
                <ListItem><ListItemText primary="Dr. Bob Lee" secondary="Specialization: Depression" /></ListItem>
                <ListItem><ListItemText primary="Dr. Carol Jones" secondary="Specialization: Relationships" /></ListItem>
              </List>
            </Box>
          )}
          {collabTab === 'threads' && (
            <Box>
              <Typography variant="subtitle1" sx={{ mb: 1 }}>Discussion Threads</Typography>
              {/* Thread list (mock for now) */}
              <List>
                <ListItem button onClick={() => setSelectedThread({ id: 1, title: 'Case: Adolescent Anxiety', messages: [] })}>
                  <ListItemText primary="Case: Adolescent Anxiety" secondary="Started by Dr. Alice Smith" />
                </ListItem>
                <ListItem button onClick={() => setSelectedThread({ id: 2, title: 'Case: Sleep Disorders', messages: [] })}>
                  <ListItemText primary="Case: Sleep Disorders" secondary="Started by Dr. Bob Lee" />
                </ListItem>
              </List>
              <Button variant="outlined" sx={{ mt: 2 }}>Start New Thread</Button>
              {/* Thread chat area (mock for now) */}
              {selectedThread && (
                <Box sx={{ mt: 2, p: 2, bgcolor: '#F5F7FA', borderRadius: 2, border: '1px solid #AEDFF7' }}>
                  <Typography variant="h6" sx={{ color: '#4A90E2' }}>{selectedThread.title}</Typography>
                  <Box sx={{ minHeight: 120, mb: 2 }}>
                    {/* Messages would go here */}
                    <Typography variant="body2" color="text.secondary">No messages yet.</Typography>
                  </Box>
                  <TextField label="Type your message" fullWidth multiline minRows={2} sx={{ mb: 1 }} />
                  <Button variant="contained">Send</Button>
                </Box>
              )}
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCollabOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>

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

      {/* Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={handleSnackbarClose}
      >
        <Alert onClose={handleSnackbarClose} severity="success" sx={{ width: '100%' }}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default TherapistPanel; 