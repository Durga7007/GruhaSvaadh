import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  Box,
  Typography,
  Button,
  TextField,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  Divider,
  Paper,
  useTheme,
  useMediaQuery,
} from '@mui/material';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import ExitToAppIcon from '@mui/icons-material/ExitToApp';
import EventAvailableIcon from '@mui/icons-material/EventAvailable';
import HighlightOffIcon from '@mui/icons-material/HighlightOff';
import {
  LocalizationProvider,
  DatePicker,
} from '@mui/x-date-pickers';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import LoadingScreen from '../components/LoadingScreen';
import DashboardIcon from '@mui/icons-material/Dashboard';
import BuildIcon from '@mui/icons-material/Build';
import AssignmentTurnedInIcon from '@mui/icons-material/AssignmentTurnedIn';
import ScheduleIcon from '@mui/icons-material/Schedule';
import StarIcon from '@mui/icons-material/Star';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import LocalAtmIcon from '@mui/icons-material/LocalAtm';
import FeedbackIcon from '@mui/icons-material/Feedback';

const drawerWidth = 260;

function LeaveForm({ onSuccess }) {
  const [date, setDate] = useState(null); // Use null for DatePicker
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMsg('');
    try {
      await axios.post('http://localhost:9000/leaves', {
        date: date ? date.toISOString().split('T')[0] : '', 
        reason,
        submittedAt: new Date().toISOString()
      });
      setMsg('Leave applied successfully!');
      setDate(null);
      setReason('');
      if (onSuccess) onSuccess();
      setTimeout(() => setMsg(''), 2000);
    } catch (err) {
      setMsg('Failed to apply for leave.');
      setTimeout(() => setMsg(''), 2000);
    }
    setLoading(false);
  };

  return (
    <Paper
      sx={{
        p: 0,
        maxWidth: 500,
        mx: 'auto',
        borderRadius: 4,
        boxShadow: '0 8px 32px rgba(180,93,0,0.13)',
        overflow: 'hidden',
        bgcolor: '#fff',
      }}
    >
      {/* Accent Bar and Icon */}
      <Box
        sx={{
          bgcolor: 'linear-gradient(90deg, #cd9355 60%, #b45d00 100%)',
          background: 'linear-gradient(90deg, #cd9355 60%, #b45d00 100%)',
          px: 3,
          py: 2,
          display: 'flex',
          alignItems: 'center',
          gap: 1.5,
        }}
      >
        <EventAvailableIcon sx={{ color: '#fff', fontSize: 32 }} />
        <Typography variant="h5" sx={{ color: '#fff', fontWeight: 700 }}>
          Apply for Leave
        </Typography>
      </Box>
      <Box sx={{ p: 4 }}>
        <form onSubmit={handleSubmit}>
          <LocalizationProvider dateAdapter={AdapterDateFns}>
            <DatePicker
              label="Select Date"
              value={date}
              onChange={(newValue) => setDate(newValue)}
              renderInput={(params) => (
                <TextField
                  {...params}
                  sx={{
                    width: '100%',
                    maxWidth: 440,
                    mb: 2,
                    '& .MuiInputBase-root': {
                      borderRadius: 2,
                      bgcolor: '#f9f6f2',
                    },
                    '& label.Mui-focused': { color: '#b45d00' },
                    '& .Mui-focused .MuiOutlinedInput-notchedOutline': {
                      borderColor: '#cd9355',
                    },
                    '& .MuiSvgIcon-root': {
                      color: '#b45d00',
                    },
                  }}
                  required
                />
              )}
              componentsProps={{
                popper: {
                  sx: {
                    '& .MuiPaper-root': {
                      borderRadius: 3,
                      boxShadow: '0 4px 24px rgba(180,93,0,0.13)',
                      border: '1px solid #cd9355',
                    },
                    '& .MuiPickersDay-dayWithMargin': {
                      color: '#b45d00',
                    },
                    '& .Mui-selected': {
                      backgroundColor: '#cd9355 !important',
                      color: '#fff !important',
                    },
                  }
                }
              }}
            />
          </LocalizationProvider>
          <TextField
            label="Reason"
            fullWidth
            multiline
            rows={3}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            sx={{
              width: '100%',
              maxWidth: 440,
              mb: 2,
              '& .MuiInputBase-root': {
                borderRadius: 2,
                bgcolor: '#f9f6f2',
              },
              '& label.Mui-focused': { color: '#b45d00' },
              '& .Mui-focused .MuiOutlinedInput-notchedOutline': {
                borderColor: '#cd9355',
              },
            }}
            required
          />
          <Button
            type="submit"
            variant="contained"
            sx={{
              width: '100%',
              bgcolor: '#cd9355',
              color: '#fff',
              fontWeight: 600,
              fontSize: '1.1rem',
              borderRadius: 2,
              boxShadow: '0 2px 8px rgba(180,93,0,0.10)',
              '&:hover': { bgcolor: '#b45d00' },
            }}
            disabled={loading}
          >
            {loading ? 'Submitting...' : 'Apply Leave'}
          </Button>
          {msg && (
            <Typography
              sx={{ mt: 2, textAlign: 'center', fontWeight: 500 }}
              color={msg.includes('success') ? '#388e3c' : '#d32f2f'}
            >
              {msg}
            </Typography>
          )}
        </form>
      </Box>
    </Paper>
  );
}

function ResignationForm({ onSuccess }) {
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMsg('');
    try {
      // This will insert into the "resignation" table in db.json
      await axios.post('http://localhost:9000/resignation', { reason });
      setMsg('Resignation submitted successfully!');
      setReason('');
      if (onSuccess) onSuccess();
    } catch (err) {
      setMsg('Failed to submit resignation.');
    }
    setLoading(false);
  };

  return (
    <Paper
      sx={{
        p: 0,
        maxWidth: 500,
        mx: 'auto',
        borderRadius: 4,
        boxShadow: '0 8px 32px rgba(180,93,0,0.13)',
        overflow: 'hidden',
        bgcolor: '#fff',
      }}
    >
      {/* Accent Bar and Icon */}
      <Box
        sx={{
          bgcolor: 'linear-gradient(90deg, #cd9355 60%, #b45d00 100%)',
          background: 'linear-gradient(90deg, #cd9355 60%, #b45d00 100%)',
          px: 3,
          py: 2,
          display: 'flex',
          alignItems: 'center',
          gap: 1.5,
        }}
      >
        <HighlightOffIcon sx={{ color: '#fff', fontSize: 32 }} />
        <Typography variant="h5" sx={{ color: '#fff', fontWeight: 700 }}>
          Apply for Resignation
        </Typography>
      </Box>
      <Box sx={{ p: 4 }}>
        <form onSubmit={handleSubmit}>
          <TextField
            label="Reason"
            fullWidth
            multiline
            rows={4}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            sx={{
              mb: 2,
              '& .MuiInputBase-root': {
                borderRadius: 2,
                bgcolor: '#f9f6f2',
              },
              '& label.Mui-focused': { color: '#b45d00' },
              '& .Mui-focused .MuiOutlinedInput-notchedOutline': {
                borderColor: '#cd9355',
              },
            }}
            required
          />
          <Button
            type="submit"
            variant="contained"
            sx={{
              width: '100%',
              bgcolor: '#b45d00',
              color: '#fff',
              fontWeight: 600,
              fontSize: '1.1rem',
              borderRadius: 2,
              boxShadow: '0 2px 8px rgba(180,93,0,0.10)',
              '&:hover': { bgcolor: '#cd9355' },
            }}
            disabled={loading}
          >
            {loading ? 'Submitting...' : 'Apply Resignation'}
          </Button>
          {msg && (
            <Typography
              sx={{ mt: 2, textAlign: 'center', fontWeight: 500 }}
              color={msg.includes('success') ? '#388e3c' : '#d32f2f'}
            >
              {msg}
            </Typography>
          )}
        </form>
      </Box>
    </Paper>
  );
}

// Animated Counter Component
function AnimatedCounter({ value, duration = 1200, ...props }) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    let start = 0;
    const increment = value / (duration / 16);
    const step = () => {
      start += increment;
      if (start < value) {
        setCount(Math.floor(start));
        requestAnimationFrame(step);
      } else {
        setCount(value);
      }
    };
    step();
    // eslint-disable-next-line
  }, [value]);
  return (
    <Typography {...props}>{count}</Typography>
  );
}

// Add keyframes for animations
const fadeIn = {
  '@keyframes fadeIn': {
    from: { opacity: 0, transform: 'translateY(40px)' },
    to: { opacity: 1, transform: 'translateY(0)' }
  }
};
const glow = {
  '@keyframes glow': {
    '0%': { boxShadow: '0 0 10px 0 #cd9355' },
    '50%': { boxShadow: '0 0 30px 10px #cd9355' },
    '100%': { boxShadow: '0 0 10px 0 #cd9355' }
  }
};

const ProviderDashboard = () => {
  const [selected, setSelected] = useState('dashboard'); // Default to dashboard
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  // Mock data for demonstration
  const servicesDelivered = 128;
  const totalEarnings = 45200;
  const feedbacks = [
    { name: "John Doe", rating: 5, comment: "Excellent service!", date: "2024-06-01" },
    { name: "Jane Smith", rating: 4, comment: "Very good, will book again.", date: "2024-05-28" },
    { name: "Alex Lee", rating: 5, comment: "Professional and on time!", date: "2024-05-20" },
  ];

  let content;
  if (selected === 'dashboard') {
    content = (
      <Box sx={{
        width: '100%',
        maxWidth: 1000,
        mx: 'auto',
        ...fadeIn,
        animation: 'fadeIn 1s ease'
      }}>
        {/* Stats Cards */}
        <Box sx={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: 4,
          mb: 5,
          justifyContent: 'center'
        }}>
          {[{
            icon: <TrendingUpIcon sx={{ color: '#fff', fontSize: 44 }} />,
            value: servicesDelivered,
            label: 'Services Delivered',
            bg: 'linear-gradient(135deg, #cd9355 60%, #b45d00 100%)',
            glowColor: '#cd9355'
          }, {
            icon: <LocalAtmIcon sx={{ color: '#fff', fontSize: 44 }} />,
            value: totalEarnings,
            label: 'Total Earnings (₹)',
            bg: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
            glowColor: '#43e97b'
          }, {
            icon: <FeedbackIcon sx={{ color: '#fff', fontSize: 44 }} />,
            value: feedbacks.length,
            label: 'Feedbacks',
            bg: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            glowColor: '#764ba2'
          }].map((card, idx) => (
            <Paper
              key={card.label}
              elevation={6}
              sx={{
                p: 4,
                minWidth: 240,
                borderRadius: 5,
                background: card.bg,
                color: '#fff',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                position: 'relative',
                overflow: 'hidden',
                transform: 'scale(1)',
                transition: 'transform 0.3s, box-shadow 0.3s',
                animation: `fadeIn 0.7s ${0.1 + idx * 0.15}s both`,
                boxShadow: `0 4px 32px 0 ${card.glowColor}33`,
                '&:hover': {
                  transform: 'scale(1.07) rotate(-2deg)',
                  boxShadow: `0 0 32px 8px ${card.glowColor}99`,
                  animation: 'glow 1.2s infinite alternate'
                },
                ...glow
              }}
            >
              <Box sx={{
                mb: 2,
                p: 2,
                borderRadius: '50%',
                background: 'rgba(255,255,255,0.08)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: `0 2px 12px 0 ${card.glowColor}44`
              }}>
                {card.icon}
              </Box>
              <AnimatedCounter value={card.value} variant="h3" sx={{ fontWeight: 800, letterSpacing: 1 }} />
              <Typography sx={{ fontWeight: 500, fontSize: 18, mt: 1, opacity: 0.92 }}>{card.label}</Typography>
            </Paper>
          ))}
        </Box>
        {/* Feedbacks Section */}
        <Paper elevation={5} sx={{
          p: 4,
          borderRadius: 5,
          background: 'rgba(255,255,255,0.7)',
          boxShadow: '0 2px 24px 0 #cd935533',
          backdropFilter: 'blur(8px)',
          animation: 'fadeIn 1.2s 0.5s both',
          ...fadeIn
        }}>
          <Typography variant="h5" sx={{
            fontWeight: 800,
            color: '#b45d00',
            mb: 3,
            letterSpacing: 1.5,
            textShadow: '0 2px 8px #fffbe6'
          }}>
            Recent Feedbacks
          </Typography>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            {feedbacks.map((fb, idx) => (
              <Paper key={idx} elevation={2} sx={{
                p: 2.5,
                borderRadius: 4,
                background: 'rgba(255,255,255,0.95)',
                boxShadow: '0 1px 8px 0 #cd935533',
                transition: 'box-shadow 0.3s, transform 0.3s',
                animation: `fadeIn 0.7s ${0.7 + idx * 0.15}s both`,
                '&:hover': {
                  boxShadow: '0 4px 24px 0 #b45d0099',
                  transform: 'scale(1.03) rotate(-1deg)'
                },
                ...fadeIn
              }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                  <StarIcon sx={{ color: '#ffd700', mr: 0.5, fontSize: 22 }} />
                  <Typography sx={{ fontWeight: 700, color: '#b45d00', mr: 1 }}>{fb.rating}/5</Typography>
                  <Typography sx={{ color: '#888', fontSize: 13 }}>{fb.date}</Typography>
                </Box>
                <Typography sx={{ fontWeight: 500, fontSize: 16 }}>{fb.comment}</Typography>
                <Typography sx={{ color: '#888', fontSize: 13, mt: 0.5 }}>- {fb.name}</Typography>
              </Paper>
            ))}
          </Box>
        </Paper>
      </Box>
    );
  }
  else if (selected === 'manageservices') {
    // Mock: All available services in the system
    const allServices = [
      { id: 1, name: "Salon for Women" },
      { id: 2, name: "AC Repair" },
      { id: 3, name: "Cleaning" },
      { id: 4, name: "Plumbing" },
      { id: 5, name: "Painting" },
      { id: 6, name: "Car Washing" },
    ];
    // Mock: Services currently offered by provider
    const [providerServices, setProviderServices] = useState([1, 3, 6]); // service IDs

    // Add service to provider's list
    const handleAddService = (serviceId) => {
      if (!providerServices.includes(serviceId)) {
        setProviderServices([...providerServices, serviceId]);
      }
    };

    // Remove service from provider's list
    const handleRemoveService = (serviceId) => {
      setProviderServices(providerServices.filter(id => id !== serviceId));
    };

    // Services not yet added
    const availableToAdd = allServices.filter(s => !providerServices.includes(s.id));

    // For summary card
    const totalServices = providerServices.length;

    content = (
      <Paper sx={{ p: 4, maxWidth: 700, mx: 'auto', borderRadius: 4 }}>
        <Typography variant="h5" sx={{ fontWeight: 700, color: '#b45d00', mb: 2 }}>
          Manage Services
        </Typography>
        {/* Summary Card */}
        <Paper sx={{ p: 2, mb: 3, bgcolor: '#fffbe6', borderRadius: 3, display: 'inline-block' }}>
          <Typography sx={{ fontWeight: 600, color: '#b45d00' }}>
            Total Services Offered: {totalServices}
          </Typography>
        </Paper>
        {/* Current Services */}
        <Typography sx={{ fontWeight: 600, mb: 1 }}>Your Services:</Typography>
        {providerServices.length === 0 ? (
          <Typography sx={{ color: '#888', mb: 2 }}>You have not added any services yet.</Typography>
        ) : (
          <Box sx={{ mb: 2 }}>
            {providerServices.map(id => {
              const service = allServices.find(s => s.id === id);
              return (
                <Paper key={id} sx={{ p: 2, mb: 1, display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderRadius: 2 }}>
                  <Typography>{service?.name || 'Unknown Service'}</Typography>
                  <Button
                    variant="outlined"
                    color="error"
                    size="small"
                    onClick={() => handleRemoveService(id)}
                  >
                    Delete
                  </Button>
                </Paper>
              );
            })}
          </Box>
        )}
        {/* Add New Service */}
        <Typography sx={{ fontWeight: 600, mb: 1 }}>Add a New Service:</Typography>
        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', mb: 2 }}>
          {availableToAdd.length === 0 ? (
            <Typography sx={{ color: '#888' }}>All services already added.</Typography>
          ) : (
            availableToAdd.map(service => (
              <Button
                key={service.id}
                variant="contained"
                sx={{ bgcolor: '#cd9355', color: '#fff', borderRadius: 2, mb: 1, '&:hover': { bgcolor: '#b45d00' } }}
                onClick={() => handleAddService(service.id)}
              >
                {service.name}
              </Button>
            ))
          )}
        </Box>
        {/* Example extra component: Info */}
        <Paper sx={{ p: 2, mt: 2, bgcolor: '#e0ffe6', borderRadius: 3 }}>
          <Typography sx={{ color: '#388e3c', fontWeight: 500 }}>
            Tip: You can add or remove services anytime. Your changes will be reflected instantly!
          </Typography>
        </Paper>
      </Paper>
    );
  }
  else if (selected === 'leaves') {
    content = <LeaveForm />;
  } else if (selected === 'requests') {
    content = (
      <Paper sx={{ p: 4, maxWidth: 700, mx: 'auto', borderRadius: 4 }}>
        <Typography variant="h5" sx={{ fontWeight: 700, color: '#b45d00', mb: 2 }}>
          Requests
        </Typography>
        <Typography>View and manage your requests here.</Typography>
      </Paper>
    );
  } else if (selected === 'schedule') {
    content = (
      <Paper sx={{ p: 4, maxWidth: 700, mx: 'auto', borderRadius: 4 }}>
        <Typography variant="h5" sx={{ fontWeight: 700, color: '#b45d00', mb: 2 }}>
          Schedule
        </Typography>
        <Typography>Check your upcoming schedule here.</Typography>
      </Paper>
    );
  }

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: '#f7f7f7' }}>
      {/* Side Panel as Card */}
      <Box
        sx={{
          width: drawerWidth,
          height: '120vh', // Increased height here
          display: { xs: 'none', md: 'flex' },
          flexDirection: 'column',
          alignItems: 'stretch',
          px: 0,
        }}
      >
        <Paper
          elevation={6}
          sx={{
            width: drawerWidth,
            height: '120vh', // Increased height here
            borderRadius: '0 32px 32px 0',
            bgcolor: '#181818',
            color: '#fff',
            display: 'flex',
            flexDirection: 'column',
            boxShadow: '0 8px 32px rgba(180,93,0,0.18)',
            overflow: 'hidden',
          }}
        >
          <Box sx={{ p: 3, pb: 0 }}>
            <Typography variant="h5" sx={{ fontWeight: 700, color: '#cd9355', mb: 2 }}>
              Provider Panel
            </Typography>
          </Box>
          <Divider sx={{ bgcolor: '#333', mb: 2 }} />
          <List>
            <ListItem disablePadding>
              <ListItemButton
                selected={selected === 'dashboard'}
                onClick={() => setSelected('dashboard')}
                sx={{
                  borderRadius: 2,
                  mb: 1,
                  bgcolor: selected === 'dashboard' ? '#cd9355' : 'transparent',
                  color: selected === 'dashboard' ? '#fff' : '#fff',
                  '&:hover': { bgcolor: '#b45d00' },
                  transition: 'all 0.2s',
                }}
              >
                <DashboardIcon sx={{ mr: 2 }} />
                <ListItemText primary="Dashboard" />
              </ListItemButton>
            </ListItem>
            <ListItem disablePadding>
              <ListItemButton
                selected={selected === 'manageservices'}
                onClick={() => setSelected('manageservices')}
                sx={{
                  borderRadius: 2,
                  mb: 1,
                  bgcolor: selected === 'manageservices' ? '#cd9355' : 'transparent',
                  color: selected === 'manageservices' ? '#fff' : '#fff',
                  '&:hover': { bgcolor: '#b45d00' },
                  transition: 'all 0.2s',
                }}
              >
                <BuildIcon sx={{ mr: 2 }} />
                <ListItemText primary="Manage Services" />
              </ListItemButton>
            </ListItem>
            <ListItem disablePadding>
              <ListItemButton
                selected={selected === 'leaves'}
                onClick={() => setSelected('leaves')}
                sx={{
                  borderRadius: 2,
                  mb: 1,
                  bgcolor: selected === 'leaves' ? '#cd9355' : 'transparent',
                  color: selected === 'leaves' ? '#fff' : '#fff',
                  '&:hover': { bgcolor: '#b45d00' },
                  transition: 'all 0.2s',
                }}
              >
                <EventAvailableIcon sx={{ mr: 2 }} />
                <ListItemText primary="Leaves" />
              </ListItemButton>
            </ListItem>
            <ListItem disablePadding>
              <ListItemButton
                selected={selected === 'requests'}
                onClick={() => setSelected('requests')}
                sx={{
                  borderRadius: 2,
                  mb: 1,
                  bgcolor: selected === 'requests' ? '#cd9355' : 'transparent',
                  color: selected === 'requests' ? '#fff' : '#fff',
                  '&:hover': { bgcolor: '#b45d00' },
                  transition: 'all 0.2s',
                }}
              >
                <AssignmentTurnedInIcon sx={{ mr: 2 }} />
                <ListItemText primary="Requests" />
              </ListItemButton>
            </ListItem>
            <ListItem disablePadding>
              <ListItemButton
                selected={selected === 'schedule'}
                onClick={() => setSelected('schedule')}
                sx={{
                  borderRadius: 2,
                  mb: 1,
                  bgcolor: selected === 'schedule' ? '#cd9355' : 'transparent',
                  color: selected === 'schedule' ? '#fff' : '#fff',
                  '&:hover': { bgcolor: '#b45d00' },
                  transition: 'all 0.2s',
                }}
              >
                <ScheduleIcon sx={{ mr: 2 }} />
                <ListItemText primary="Schedule" />
              </ListItemButton>
            </ListItem>
          </List>
          <Box sx={{ flexGrow: 1 }} />
          <Box sx={{ p: 2, textAlign: 'center', opacity: 0.7, fontSize: 13 }}>
            <span style={{ color: '#cd9355' }}>GruhaSvaadh</span>
          </Box>
        </Paper>
      </Box>

      {/* Main Content */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: { xs: 2, md: 6 },
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'linear-gradient(120deg, #fffbe6 60%, #ffe0b2 100%)',
        }}
      >
        {content}
      </Box>
    </Box>
  );
};

export default ProviderDashboard;