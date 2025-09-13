import React, { useEffect, useState } from 'react';
import {
  Card, CardContent, Typography, Button, Box, Dialog, DialogTitle, DialogContent, DialogActions, Alert, Grid, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, Divider, Tooltip, IconButton, CircularProgress, Avatar, TextField, InputAdornment, TablePagination, Skeleton, Snackbar
} from '@mui/material';
import GroupIcon from '@mui/icons-material/Group';
import AssessmentIcon from '@mui/icons-material/Assessment';
import SmartToyIcon from '@mui/icons-material/SmartToy';
import EventAvailableIcon from '@mui/icons-material/EventAvailable';
import DeleteIcon from '@mui/icons-material/Delete';
import SearchIcon from '@mui/icons-material/Search';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import { useAuth } from '../context/AuthContext';
import { useThemeMode } from '../context/ThemeContext';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend, ResponsiveContainer } from 'recharts';

function stringAvatar(name: string) {
  if (!name) return '';
  const parts = name.split(' ');
  return parts.length === 1
    ? parts[0]?.[0]?.toUpperCase() || ''
    : (parts[0]?.[0]?.toUpperCase() || '') + (parts[1]?.[0]?.toUpperCase() || '');
}

const AdminPanel: React.FC = () => {
  const { token } = useAuth();
  const { mode } = useThemeMode();
  const [users, setUsers] = useState<any[]>([]);
  const [appointments, setAppointments] = useState<any[]>([]);
  const [slots, setSlots] = useState<any[]>([]);
  const [chatbotStats, setChatbotStats] = useState<any>(null);
  const [msg, setMsg] = useState('');
  const [usersOpen, setUsersOpen] = useState(false);
  const [apptsOpen, setApptsOpen] = useState(false);
  const [slotsOpen, setSlotsOpen] = useState(false);
  const [chatbotOpen, setChatbotOpen] = useState(false);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [loadingAppts, setLoadingAppts] = useState(false);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [loadingChatbot, setLoadingChatbot] = useState(false);
  const [searchUser, setSearchUser] = useState('');
  const [searchAppt, setSearchAppt] = useState('');
  const [userPage, setUserPage] = useState(0);
  const [userRowsPerPage, setUserRowsPerPage] = useState(5);
  const [apptPage, setApptPage] = useState(0);
  const [apptRowsPerPage, setApptRowsPerPage] = useState(5);
  const [deleteDialog, setDeleteDialog] = useState<{ open: boolean, id: string | null }>({ open: false, id: null });
  const [snackbar, setSnackbar] = useState<{ open: boolean, message: string, severity: 'success' | 'error' }>({ open: false, message: '', severity: 'success' });
  const [summary, setSummary] = useState<{ totalUsers: number, therapists: number, admins: number, last24h: number, totalAppts: number }>({ totalUsers: 0, therapists: 0, admins: 0, last24h: 0, totalAppts: 0 });
  const [selectedUser, setSelectedUser] = useState<any | null>(null);
  const [userActivity, setUserActivity] = useState<{ lastLogin?: string, lastActivity?: string, loginHistory: { timestamp: string, ip: string }[] }>({ loginHistory: [] });
  const [activityLoading, setActivityLoading] = useState(true);
  const [loginData, setLoginData] = useState<any[]>([]);
  const [bookingData, setBookingData] = useState<any[]>([]);
  const [chatData, setChatData] = useState<any[]>([]);

  // Fetch all users/therapists
  useEffect(() => {
    if (token) {
      setLoadingUsers(true);
      fetch('/api/admin/users', { headers: { Authorization: `Bearer ${token}` } })
        .then(res => res.json())
        .then(data => {
          setUsers(Array.isArray(data) ? data : []);
          // Calculate summary
          setSummary(s => ({
            ...s,
            totalUsers: data.length,
            therapists: data.filter((u: any) => u.role === 'therapist').length,
            admins: data.filter((u: any) => u.role === 'admin').length
          }));
        })
        .finally(() => setLoadingUsers(false));
    }
  }, [token, msg]);

  // Fetch all appointments
  useEffect(() => {
    if (token) {
      setLoadingAppts(true);
      fetch('/api/admin/appointments', { headers: { Authorization: `Bearer ${token}` } })
        .then(res => res.json())
        .then(data => {
          setAppointments(Array.isArray(data) ? data : []);
          setSummary(s => ({ ...s, totalAppts: data.length, last24h: data.filter((a: any) => {
            const d = new Date(a.createdAt);
            return Date.now() - d.getTime() < 24 * 60 * 60 * 1000;
          }).length }));
        })
        .finally(() => setLoadingAppts(false));
    }
  }, [token, msg]);

  // Fetch all therapists' slots
  useEffect(() => {
    if (token) {
      setLoadingSlots(true);
      fetch('/api/admin/slots', { headers: { Authorization: `Bearer ${token}` } })
        .then(res => res.json())
        .then(data => setSlots(Array.isArray(data) ? data : []))
        .finally(() => setLoadingSlots(false));
    }
  }, [token]);

  // Fetch chatbot usage stats
  useEffect(() => {
    if (token) {
      setLoadingChatbot(true);
      fetch('/api/admin/chatbot/usage', { headers: { Authorization: `Bearer ${token}` } })
        .then(res => res.json())
        .then(data => setChatbotStats(data && typeof data === 'object' ? data : null))
        .finally(() => setLoadingChatbot(false));
    }
  }, [token]);

  // Fetch activity chart data
  useEffect(() => {
    setActivityLoading(true);
    Promise.all([
      fetch('/api/admin/activity/logins', { headers: { Authorization: `Bearer ${token}` } }).then(res => res.json()),
      fetch('/api/admin/activity/bookings', { headers: { Authorization: `Bearer ${token}` } }).then(res => res.json()),
      fetch('/api/admin/activity/chats', { headers: { Authorization: `Bearer ${token}` } }).then(res => res.json()),
    ]).then(([logins, bookings, chats]) => {
      const days = Array.from({ length: 30 }).map((_, i) => {
        const d = new Date(Date.now() - (29 - i) * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
        return d;
      });
      setLoginData(days.map(d => ({ date: d, count: logins[d] || 0 })));
      setBookingData(days.map(d => ({ date: d, count: bookings[d] || 0 })));
      setChatData(days.map(d => ({ date: d, count: chats[d] || 0 })));
    }).finally(() => setActivityLoading(false));
  }, [token]);

  // Filtering and pagination
  const filteredUsers = users.filter(u =>
    u.name.toLowerCase().includes(searchUser.toLowerCase()) ||
    u.email.toLowerCase().includes(searchUser.toLowerCase()) ||
    (u.specialization || '').toLowerCase().includes(searchUser.toLowerCase())
  );
  const pagedUsers = filteredUsers.slice(userPage * userRowsPerPage, userPage * userRowsPerPage + userRowsPerPage);

  const filteredAppts = appointments.filter(a =>
    (a.user?.name || '').toLowerCase().includes(searchAppt.toLowerCase()) ||
    (a.therapist?.name || '').toLowerCase().includes(searchAppt.toLowerCase()) ||
    (a.reason || '').toLowerCase().includes(searchAppt.toLowerCase())
  );
  const pagedAppts = filteredAppts.slice(apptPage * apptRowsPerPage, apptPage * apptRowsPerPage + apptRowsPerPage);

  // Export helpers
  const exportUsers = () => {
    const csv = [
      ['Name', 'Email', 'Role', 'Specialization', 'Last Login'].join(','),
      ...filteredUsers.map(u => [u.name, u.email, u.role, u.specialization || '-', u.lastLogin || '-'].join(','))
    ].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'users.csv';
    a.click();
    URL.revokeObjectURL(url);
  };
  const exportAppts = () => {
    const csv = [
      ['User', 'Therapist', 'Date', 'Time', 'Status', 'Reason', 'Notes', 'Contact'].join(','),
      ...filteredAppts.map(a => [
        a.user?.name || a.user, a.therapist?.name || a.therapist, a.date, a.time, a.status, a.reason || '-', a.notes || '-', a.contact || '-'
      ].join(','))
    ].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'appointments.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  // Delete confirmation
  const handleDelete = async (id: string) => {
    setDeleteDialog({ open: false, id: null });
    setMsg('');
    const res = await fetch(`/api/admin/users/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) setSnackbar({ open: true, message: 'User deleted', severity: 'success' });
    else setSnackbar({ open: true, message: 'Failed to delete user', severity: 'error' });
    setMsg('User deleted');
  };

  // Skeletons
  const skeletonRows = Array.from({ length: 5 });

  // Export login history for selected user
  const exportLoginHistory = () => {
    if (!userActivity.loginHistory || userActivity.loginHistory.length === 0) return;
    const csv = [
      ['Timestamp', 'IP Address'].join(','),
      ...userActivity.loginHistory.map(entry => [new Date(entry.timestamp).toLocaleString(), entry.ip].join(','))
    ].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${selectedUser?.name || 'user'}_login_history.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };
  // Export all chat logs
  const exportAllChats = async () => {
    const res = await fetch('/api/admin/chats', { headers: { Authorization: `Bearer ${token}` } });
    const data = await res.json();
    const csv = [
      ['User', 'Sender', 'Message', 'Timestamp'].join(','),
      ...data.flatMap((chat: any) =>
        (chat.messages || []).map((m: any) => [chat.user, m.sender, '"' + m.text.replace(/"/g, '""') + '"', new Date(m.timestamp).toLocaleString()].join(','))
      )
    ].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'all_chat_logs.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Box sx={{ mt: 2, background: mode === 'light' ? 'linear-gradient(135deg, #F5F7FA 0%, #C9E7F2 100%)' : 'linear-gradient(135deg, #23272A 0%, #1A222B 100%)', minHeight: '100vh', pb: 8, color: mode === 'light' ? '#333' : '#F5F5F5' }}>
      {/* Summary Card */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12} md={3}>
          <Card sx={{ bgcolor: '#E6F3EC', textAlign: 'center' }}>
            <CardContent>
              <Typography variant="h6"><GroupIcon sx={{ mr: 1, color: '#4A90E2' }} />Total Users</Typography>
              <Typography variant="h4">{summary.totalUsers}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={3}>
          <Card sx={{ bgcolor: '#E6F3EC', textAlign: 'center' }}>
            <CardContent>
              <Typography variant="h6"><EventAvailableIcon sx={{ mr: 1, color: '#4A90E2' }} />Therapists</Typography>
              <Typography variant="h4">{summary.therapists}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={3}>
          <Card sx={{ bgcolor: '#E6F3EC', textAlign: 'center' }}>
            <CardContent>
              <Typography variant="h6"><AssessmentIcon sx={{ mr: 1, color: '#4A90E2' }} />Appointments</Typography>
              <Typography variant="h4">{summary.totalAppts}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={3}>
          <Card sx={{ bgcolor: '#E6F3EC', textAlign: 'center' }}>
            <CardContent>
              <Typography variant="h6"><SmartToyIcon sx={{ mr: 1, color: '#4A90E2' }} />24h Bookings</Typography>
              <Typography variant="h4">{summary.last24h}</Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
      {/* Main Panel Cards */}
      <Typography variant="h4" color="primary" gutterBottom sx={{ mb: 3, textAlign: 'center' }}>
        <GroupIcon sx={{ fontSize: 40, color: '#4A90E2', mb: -1, mr: 1 }} />
        Welcome, Admin!
      </Typography>
      <Typography variant="body1" sx={{ mb: 4, textAlign: 'center', color: mode === 'light' ? '#333' : '#F5F5F5' }}>
        Manage users, therapists, appointments, slots, and monitor chatbot usage.
      </Typography>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h5" sx={{ mb: 2 }}>Activity Dashboard (Last 30 Days)</Typography>
        {activityLoading ? <CircularProgress /> : (
          <Grid container spacing={2}>
            <Grid item xs={12} md={4}>
              {/* You may want to add chart or content here */}
            </Grid>
          </Grid>
        )}
      </Box>
      <Grid container spacing={4} justifyContent="center">
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Typography variant="h6" sx={{ color: '#4A90E2', mb: 1 }}><GroupIcon sx={{ mr: 1 }} />Manage Users & Therapists</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>View, add, or remove users and therapists.</Typography>
              <Button variant="contained" color="primary" fullWidth sx={{ mb: 1 }} onClick={() => setUsersOpen(true)}>Manage</Button>
              {msg && <Alert severity="info" sx={{ mt: 2 }}>{msg}</Alert>}
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Typography variant="h6" sx={{ color: '#4A90E2', mb: 1 }}><SmartToyIcon sx={{ mr: 1 }} />Chatbot Monitor</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>Monitor AI chatbot usage and handovers.</Typography>
              <Button variant="outlined" color="primary" fullWidth sx={{ mb: 1 }} onClick={() => setChatbotOpen(true)}>Monitor</Button>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Typography variant="h6" sx={{ color: '#4A90E2', mb: 1 }}><AssessmentIcon sx={{ mr: 1 }} />Reports</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>View appointments and activity logs.</Typography>
              <Button variant="outlined" color="primary" fullWidth sx={{ mb: 1 }} onClick={() => setApptsOpen(true)}>View Reports</Button>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={3}>
          <Card>
            <CardContent>
              <Typography variant="h6" sx={{ color: '#4A90E2', mb: 1 }}><EventAvailableIcon sx={{ mr: 1 }} />Therapist Slots</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>View all therapists' available slots.</Typography>
              <Button variant="outlined" color="primary" fullWidth sx={{ mb: 1 }} onClick={() => setSlotsOpen(true)}>View Slots</Button>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Users/Therapists Dialog */}
      <Dialog open={usersOpen} onClose={() => setUsersOpen(false)} fullWidth maxWidth="md">
        <DialogTitle>Users & Therapists</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
            <TextField
              label="Search users"
              value={searchUser}
              onChange={e => setSearchUser(e.target.value)}
              size="small"
              sx={{ mr: 2 }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon />
                  </InputAdornment>
                ),
              }}
            />
            <Tooltip title="Export as CSV"><IconButton onClick={exportUsers}><FileDownloadIcon /></IconButton></Tooltip>
          </Box>
          <Divider sx={{ mb: 2 }} />
          {loadingUsers ? (
            <TableContainer component={Paper} sx={{ background: mode === 'light' ? '#E6F3EC' : '#2C2F36' }}>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell><Skeleton width={80} /></TableCell>
                    <TableCell><Skeleton width={120} /></TableCell>
                    <TableCell><Skeleton width={60} /></TableCell>
                    <TableCell><Skeleton width={120} /></TableCell>
                    <TableCell><Skeleton width={80} /></TableCell>
                    <TableCell><Skeleton width={80} /></TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {skeletonRows.map((_, i) => (
                    <TableRow key={i}>
                      <TableCell><Skeleton variant="circular" width={40} height={40} /></TableCell>
                      <TableCell><Skeleton width={120} /></TableCell>
                      <TableCell><Skeleton width={60} /></TableCell>
                      <TableCell><Skeleton width={120} /></TableCell>
                      <TableCell><Skeleton width={80} /></TableCell>
                      <TableCell><Skeleton width={80} /></TableCell>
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
                    <Tooltip title="User avatar/initials"><TableCell>Avatar</TableCell></Tooltip>
                    <Tooltip title="Full name of the user or therapist"><TableCell>Name</TableCell></Tooltip>
                    <Tooltip title="Email address"><TableCell>Email</TableCell></Tooltip>
                    <Tooltip title="Role (User, Therapist, Admin)"><TableCell>Role</TableCell></Tooltip>
                    <Tooltip title="Therapist's specialization (if any)"><TableCell>Specialization</TableCell></Tooltip>
                    <Tooltip title="Last login or activity"><TableCell>Last Login</TableCell></Tooltip>
                    <Tooltip title="Delete user/therapist"><TableCell>Actions</TableCell></Tooltip>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {pagedUsers.map((u, i) => (
                    <TableRow key={i} hover style={{ cursor: 'pointer' }} onClick={() => {
                      setSelectedUser(u);
                      setActivityLoading(true);
                      fetch(`/api/admin/users/${u._id}/activity`, { headers: { Authorization: `Bearer ${token}` } })
                        .then(res => res.json())
                        .then(data => setUserActivity(data))
                        .finally(() => setActivityLoading(false));
                    }}>
                      <TableCell><Avatar>{stringAvatar(u.name)}</Avatar> {Date.now() - new Date(u.lastActivity || u.lastLogin || 0).getTime() < 10 * 60 * 1000 ? <span style={{ color: 'green', fontSize: 12, marginLeft: 6 }}>●</span> : null}</TableCell>
                      <TableCell>{u.name}</TableCell>
                      <TableCell>{u.email}</TableCell>
                      <TableCell>{u.role.charAt(0).toUpperCase() + u.role.slice(1)}</TableCell>
                      <TableCell>{u.specialization || '-'}</TableCell>
                      <TableCell>{u.lastLogin ? new Date(u.lastLogin).toLocaleString() : '-'}</TableCell>
                      <TableCell>
                        <Tooltip title="Delete user/therapist">
                          <IconButton color="error" onClick={e => { e.stopPropagation(); setDeleteDialog({ open: true, id: u._id }); }}><DeleteIcon /></IconButton>
                        </Tooltip>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              <TablePagination
                component="div"
                count={filteredUsers.length}
                page={userPage}
                onPageChange={(_, newPage) => setUserPage(newPage)}
                rowsPerPage={userRowsPerPage}
                onRowsPerPageChange={e => { setUserRowsPerPage(parseInt(e.target.value, 10)); setUserPage(0); }}
                rowsPerPageOptions={[5, 10, 25]}
              />
            </TableContainer>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setUsersOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>
      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialog.open} onClose={() => setDeleteDialog({ open: false, id: null })}>
        <DialogTitle>Confirm Delete</DialogTitle>
        <DialogContent>
          <Typography>Are you sure you want to delete this user? This action cannot be undone.</Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialog({ open: false, id: null })}>Cancel</Button>
          <Button color="error" variant="contained" onClick={() => deleteDialog.id && handleDelete(deleteDialog.id)}>Delete</Button>
        </DialogActions>
      </Dialog>
      {/* Appointments Dialog */}
      <Dialog open={apptsOpen} onClose={() => setApptsOpen(false)} fullWidth maxWidth="md">
        <DialogTitle>Appointments Report</DialogTitle>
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
                    <SearchIcon />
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
                    <TableCell><Skeleton width={80} /></TableCell>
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
                      <TableCell><Skeleton width={80} /></TableCell>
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
                    <Tooltip title="User who booked the appointment"><TableCell>User</TableCell></Tooltip>
                    <Tooltip title="Therapist for the appointment"><TableCell>Therapist</TableCell></Tooltip>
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
                      <TableCell>{appt.user?.name || appt.user}</TableCell>
                      <TableCell>{appt.therapist?.name || appt.therapist}</TableCell>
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
          <Button onClick={() => setApptsOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>
      {/* Therapist Slots Dialog */}
      <Dialog open={slotsOpen} onClose={() => setSlotsOpen(false)} fullWidth maxWidth="md">
        <DialogTitle>Therapist Slots</DialogTitle>
        <DialogContent>
          <Typography variant="body2" sx={{ mb: 2 }}>All therapists and their available slots are shown below.</Typography>
          <Divider sx={{ mb: 2 }} />
          {loadingSlots ? <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}><CircularProgress /></Box> : (
            <TableContainer component={Paper} sx={{ background: mode === 'light' ? '#E6F3EC' : '#2C2F36' }}>
              <Table>
                <TableHead>
                  <TableRow>
                    <Tooltip title="Therapist name"><TableCell>Name</TableCell></Tooltip>
                    <Tooltip title="Specialization"><TableCell>Specialization</TableCell></Tooltip>
                    <Tooltip title="Available slots"><TableCell>Slots</TableCell></Tooltip>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {slots.map((t, i) => (
                    <TableRow key={i}>
                      <TableCell>{t.name}</TableCell>
                      <TableCell>{t.specialization || '-'}</TableCell>
                      <TableCell>{(t.availability || []).join(', ') || 'None'}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setSlotsOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>
      {/* Chatbot Usage Dialog */}
      <Dialog open={chatbotOpen} onClose={() => setChatbotOpen(false)} fullWidth maxWidth="xs">
        <DialogTitle>Chatbot Usage</DialogTitle>
        <DialogContent>
          {loadingChatbot ? <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}><CircularProgress /></Box> : chatbotStats ? (
            <>
              <Typography>Total Chats: {chatbotStats.totalChats}</Typography>
              <Typography>Escalations: {chatbotStats.escalations}</Typography>
              <Typography>Chats in last 24h: {chatbotStats.last24h}</Typography>
            </>
          ) : (
            <Typography>Loading...</Typography>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setChatbotOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>
      {/* User Details Dialog */}
      <Dialog open={!!selectedUser} onClose={() => { setSelectedUser(null); setUserActivity({ loginHistory: [] }); }}>
        <DialogTitle>User Details</DialogTitle>
        <DialogContent>
          {activityLoading ? <CircularProgress /> : (
            <>
              <Typography variant="h6">{selectedUser?.name}</Typography>
              <Typography>Email: {selectedUser?.email}</Typography>
              <Typography>Role: {selectedUser?.role}</Typography>
              <Typography>Specialization: {selectedUser?.specialization || '-'}</Typography>
              <Typography>Last Login: {userActivity.lastLogin ? new Date(userActivity.lastLogin).toLocaleString() : '-'}</Typography>
              <Typography>Last Activity: {userActivity.lastActivity ? new Date(userActivity.lastActivity).toLocaleString() : '-'}</Typography>
              <Typography>Online Status: {userActivity.lastActivity && Date.now() - new Date(userActivity.lastActivity).getTime() < 10 * 60 * 1000 ? 'Online' : 'Offline'}</Typography>
              <Divider sx={{ my: 2 }} />
              <Typography variant="subtitle1">Login History</Typography>
              <Box sx={{ maxHeight: 200, overflowY: 'auto' }}>
                {userActivity.loginHistory.length === 0 ? <Typography>No login history.</Typography> : (
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>Timestamp</TableCell>
                        <TableCell>IP Address</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {userActivity.loginHistory.slice().reverse().map((entry, idx) => (
                        <TableRow key={idx}>
                          <TableCell>{new Date(entry.timestamp).toLocaleString()}</TableCell>
                          <TableCell>{entry.ip}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </Box>
            </>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={exportLoginHistory} disabled={!userActivity.loginHistory.length}>Export Login History</Button>
          <Button onClick={() => { setSelectedUser(null); setUserActivity({ loginHistory: [] }); }}>Close</Button>
        </DialogActions>
      </Dialog>
      {/* Snackbar for feedback */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        message={snackbar.message}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      />
      {/* Export all chats button */}
      <Box sx={{ mb: 2, display: 'flex', justifyContent: 'flex-end' }}>
        <Button variant="outlined" onClick={exportAllChats}>Export All Chat Logs</Button>
      </Box>
    </Box>
  );
};

export default AdminPanel; 