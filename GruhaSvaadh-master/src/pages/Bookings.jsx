import React, { useEffect, useState } from 'react';
import axios from 'axios';
import {
  Box,
  Typography,
  Button,
  CircularProgress,
  Alert,
  Grid,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Rating,
  Snackbar,
  Card,
  CardMedia,
  CardContent,
  CardActions,
  Chip,
  Divider,
  IconButton,
  useTheme,
  useMediaQuery,
  Avatar
} from '@mui/material';
import {
  CalendarToday,
  AccessTime,
  AttachMoney,
  PriorityHigh,
  Edit,
  Cancel,
  Feedback,
  Close,
  CheckCircle
} from '@mui/icons-material';
import Confetti from 'react-confetti';
import { motion, AnimatePresence } from 'framer-motion';

const colorPalette = {
  primary: '#000000',
  secondary: '#ffffff',
  accent1: '#e6c9aa',
  accent2: '#cd9355',
  accent3: '#b45d00',
  lightGray: '#f5f5f5',
  mediumGray: '#e0e0e0',
  darkGray: '#757575'
};

const Bookings = ({ cookie }) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  
  const [bookings, setBookings] = useState([]);
  const [services, setServices] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [openReschedule, setOpenReschedule] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [newDate, setNewDate] = useState('');
  const [newTime, setNewTime] = useState('');

  const [openCancelConfirm, setOpenCancelConfirm] = useState(false);
  const [openFeedback, setOpenFeedback] = useState(false);
  const [feedbackText, setFeedbackText] = useState('');
  const [rating, setRating] = useState(0);

  const [showSuccess, setShowSuccess] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [userId, setUserId] = useState(null);

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        type: 'spring',
        stiffness: 100
      }
    },
    exit: {
      y: -20,
      opacity: 0,
      transition: {
        duration: 0.3
      }
    }
  };

  // 1️⃣ Extract userId from cookie prop
  useEffect(() => {
    if (!cookie) {
      setError('Please log in to view your bookings');
      setLoading(false);
      return;
    }
    let id = null;
    if (typeof cookie === 'string') {
      try {
        id = JSON.parse(cookie).id;
      } catch {}
    } else if (typeof cookie === 'object' && cookie.id != null) {
      id = cookie.id;
    }
    if (id != null) {
      setUserId(id.toString());
    } else {
      setError('Unable to identify user');
      setLoading(false);
    }
  }, [cookie]);

  // 2️⃣ Fetch bookings & services when userId is ready
  useEffect(() => {
    if (!userId) return;
    (async () => {
      try {
        const [bookRes, servRes] = await Promise.all([
          axios.get('http://localhost:7000/bookings'),
          axios.get('http://localhost:7000/services')
        ]);
        const svcMap = servRes.data.reduce((acc, svc) => {
          acc[svc.serviceid] = {
            name: svc.servicename,
            image: svc.serviceimage,
            rating: svc.servicerating,
            price: svc.serviceprice
          };
          return acc;
        }, {});
        setServices(svcMap);

        const userBookings = bookRes.data
          .filter(b => b.userid.toString() === userId)
          .map(b => ({ ...b, serviceDetails: svcMap[b.serviceid] }));

        setBookings(userBookings);
      } catch (err) {
        setError(err.response?.data?.message || err.message);
      } finally {
        setLoading(false);
      }
    })();
  }, [userId]);

  // Format date for display
  const formatDate = (dateString) => {
    try {
      const [year, month, day] = dateString.split('-');
      return `${day}/${month}/${year}`;
    } catch (e) {
      return dateString;
    }
  };

  // ▶ Reschedule
  const handleReschedule = b => {
    setSelectedBooking(b);
    setNewDate(b.bookingdate);
    setNewTime(b.bookingtime);
    setOpenReschedule(true);
  };
  
  const handleRescheduleSubmit = async () => {
    try {
      await axios.put(`http://localhost:7000/bookings/${selectedBooking.bookingid}`, {
        ...selectedBooking,
        bookingdate: newDate,
        bookingtime: newTime
      });
      setBookings(bs =>
        bs.map(b =>
          b.bookingid === selectedBooking.bookingid
            ? { ...b, bookingdate: newDate, bookingtime: newTime }
            : b
        )
      );
      setSuccessMessage('Booking rescheduled successfully!');
      setShowSuccess(true);
      setOpenReschedule(false);
    } catch {
      setError('Failed to reschedule');
    }
  };

  // ▶ Cancel
  const handleCancel = async () => {
    try {
      // 1️⃣ Save the booking data to order history before deletion
      const orderHistoryData = {
        bookingid: selectedBooking.bookingid,
        bookingdate: selectedBooking.bookingdate,
        bookingprice: selectedBooking.bookingprice,
        bookingpriority: selectedBooking.bookingpriority,
        bookingstatus: 'Cancelled', // Add status as 'Cancelled'
        bookingtime: selectedBooking.bookingtime,
        serviceid: selectedBooking.serviceid,
        servicename: selectedBooking.servicename,
        userid: selectedBooking.userid,
      };
  
      // 2️⃣ Post the data to the order history table
      await axios.post('http://localhost:7000/history', orderHistoryData);
  
      // 3️⃣ Delete the booking from the bookings table
      await axios.delete(`http://localhost:7000/bookings/${selectedBooking.bookingid}`);
  
      // 4️⃣ Update the state to reflect the cancellation
      setBookings(bs => bs.filter(b => b.bookingid !== selectedBooking.bookingid));
  
      // 5️⃣ Show success feedback
      setSuccessMessage('Booking cancelled successfully!');
      setShowSuccess(true);
      setOpenCancelConfirm(false);
  
    } catch (err) {
      setError('Failed to cancel');
    }
  };
  
  // ▶ Feedback
  const handleFeedbackSubmit = async () => {
    try {
      await axios.post('http://localhost:7000/feedback', {
        bookingid: selectedBooking.bookingid,
        serviceid: selectedBooking.serviceid,
        userid: parseInt(userId, 10),
        rating,
        feedback: feedbackText
      });
      await axios.delete(`http://localhost:7000/bookings/${selectedBooking.bookingid}`);
      setBookings(bs => bs.filter(b => b.bookingid !== selectedBooking.bookingid));
      setSuccessMessage('Feedback submitted successfully!');
      setShowSuccess(true);
      setOpenFeedback(false);
    } catch {
      setError('Failed to submit feedback');
    }
  };

  if (loading) {
    return (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: '80vh',
          backgroundColor: colorPalette.lightGray,
          flexDirection: 'column',
          gap: 2
        }}
      >
        <CircularProgress sx={{ color: colorPalette.accent3 }} />
        <Typography variant="h6" sx={{ color: colorPalette.primary, mt: 2 }}>
          Loading your bookings...
        </Typography>
      </Box>
    );
  }

  return (
    <Box
      sx={{
        backgroundColor: colorPalette.lightGray,
        minHeight: '100vh',
        py: 4,
        px: { xs: 2, sm: 3, md: 4 }
      }}
    >
      {showSuccess && <Confetti recycle={false} numberOfPieces={200} />}
      
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Box 
          sx={{ 
            maxWidth: '1200px', 
            mx: 'auto',
            mb: 4,
            display: 'flex',
            flexDirection: 'column'
          }}
        >
          <Typography
            variant="h4"
            gutterBottom
            sx={{ 
              color: colorPalette.primary,
              fontWeight: 700,
              position: 'relative',
              display: 'inline-block',
              mb: 3
            }}
          >
            Your Bookings
            <Box 
              sx={{ 
                position: 'absolute',
                height: '4px',
                width: '60px',
                backgroundColor: colorPalette.accent3,
                bottom: '-8px',
                left: 0,
                borderRadius: '2px'
              }} 
            />
          </Typography>
          
          {error && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
            >
              <Alert 
                severity="error" 
                sx={{ 
                  mb: 3,
                  '& .MuiAlert-icon': {
                    color: colorPalette.accent3
                  }
                }}
                action={
                  <IconButton
                    color="inherit"
                    size="small"
                    onClick={() => setError(null)}
                  >
                    <Close fontSize="small" />
                  </IconButton>
                }
              >
                {error}
              </Alert>
            </motion.div>
          )}
        </Box>
      </motion.div>

      {bookings.length === 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <Box 
            sx={{
              textAlign: 'center', 
              py: 10,
              maxWidth: '600px',
              mx: 'auto',
              backgroundColor: colorPalette.secondary,
              borderRadius: 4,
              boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
              p: 5
            }}
          >
            <Box 
              component="img"
              src="/empty-bookings.png" 
              alt="No bookings"
              sx={{ 
                width: '180px', 
                height: '180px', 
                mb: 3,
                opacity: 0.8
              }}
            />
            <Typography variant="h5" sx={{ color: colorPalette.primary, fontWeight: 600, mb: 2 }}>
              No bookings found
            </Typography>
            <Typography sx={{ color: colorPalette.darkGray, mb: 4 }}>
              You haven't made any bookings yet. Explore our services and book one to get started.
            </Typography>
            <Button
              variant="contained"
              component={motion.button}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => window.location.href = '/explore'}
              sx={{
                backgroundColor: colorPalette.accent3,
                color: colorPalette.secondary,
                px: 4,
                py: 1.5,
                borderRadius: 2,
                fontWeight: 600,
                '&:hover': { backgroundColor: colorPalette.accent2 }
              }}
            >
              Explore Services
            </Button>
          </Box>
        </motion.div>
      ) : (
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          <Grid container spacing={3} sx={{ maxWidth: '1200px', mx: 'auto' }}>
            <AnimatePresence>
              {bookings.map(b => (
                <Grid item xs={12} sm={6} md={4} key={b.bookingid}>
                  <motion.div variants={itemVariants} layout>
                    <Card 
                      elevation={2} 
                      sx={{ 
                        borderRadius: 3,
                        overflow: 'hidden',
                        transition: 'all 0.3s ease',
                        position: 'relative',
                        '&:hover': {
                          transform: 'translateY(-5px)',
                          boxShadow: '0 12px 20px rgba(0,0,0,0.1)'
                        },
                        '&:hover .card-overlay': {
                          opacity: 1
                        },
                        '&:hover .card-content': {
                          transform: 'translateY(0)'
                        }
                      }}
                    >
                      <CardMedia
                        component="img"
                        height="200"
                        image={b.serviceDetails?.image || '/placeholder.jpg'}
                        alt={b.servicename}
                        sx={{ 
                          objectFit: 'cover',
                          position: 'relative',
                          transition: 'all 0.5s ease',
                          '&:hover': {
                            transform: 'scale(1.05)'
                          }
                        }}
                      />
                      <Box 
                        className="card-overlay"
                        sx={{ 
                          position: 'absolute', 
                          top: 0,
                          left: 0,
                          right: 0,
                          height: '200px',
                          background: 'linear-gradient(to bottom, rgba(0,0,0,0.1), rgba(0,0,0,0.4))',
                          opacity: 0,
                          transition: 'opacity 0.3s ease'
                        }}
                      />
                      <Box 
                        sx={{ 
                          position: 'absolute', 
                          top: 16, 
                          right: 16,
                          backgroundColor: colorPalette.accent3,
                          color: colorPalette.secondary,
                          borderRadius: 5,
                          px: 1.5,
                          py: 0.5,
                          fontWeight: 600,
                          fontSize: '0.8rem',
                          boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
                          zIndex: 2
                        }}
                      >
                        {b.bookingpriority}
                      </Box>
                      
                      <CardContent 
                        className="card-content"
                        sx={{ 
                          p: 3,
                          transition: 'transform 0.3s ease',
                          transform: 'translateY(0)'
                        }}
                      >
                        <Typography
                          variant="h6"
                          gutterBottom
                          sx={{ 
                            color: colorPalette.primary,
                            fontWeight: 600,
                            mb: 2
                          }}
                        >
                          {b.servicename}
                        </Typography>
                        
                        <Box sx={{ mb: 2 }}>
                          <Chip 
                            icon={<AttachMoney fontSize="small" />}
                            label={`₹${b.bookingprice}`}
                            sx={{ 
                              backgroundColor: colorPalette.accent1,
                              color: colorPalette.primary,
                              fontWeight: 600,
                              mr: 1,
                              mb: 1
                            }}
                          />
                        </Box>
                        
                        <Box 
                          sx={{ 
                            display: 'flex', 
                            flexDirection: 'column',
                            gap: 1.5,
                            mb: 2
                          }}
                        >
                          <Box display="flex" alignItems="center">
                            <Avatar 
                              sx={{ 
                                bgcolor: `${colorPalette.accent1}33`,
                                width: 36,
                                height: 36,
                                mr: 2
                              }}
                            >
                              <CalendarToday fontSize="small" sx={{ color: colorPalette.accent3 }} />
                            </Avatar>
                            <Box>
                              <Typography variant="body2" sx={{ color: colorPalette.darkGray, fontSize: '0.75rem' }}>
                                DATE
                              </Typography>
                              <Typography sx={{ color: colorPalette.primary, fontWeight: 500 }}>
                                {formatDate(b.bookingdate)}
                              </Typography>
                            </Box>
                          </Box>
                          
                          <Box display="flex" alignItems="center">
                            <Avatar 
                              sx={{ 
                                bgcolor: `${colorPalette.accent1}33`,
                                width: 36,
                                height: 36,
                                mr: 2
                              }}
                            >
                              <AccessTime fontSize="small" sx={{ color: colorPalette.accent3 }} />
                            </Avatar>
                            <Box>
                              <Typography variant="body2" sx={{ color: colorPalette.darkGray, fontSize: '0.75rem' }}>
                                TIME
                              </Typography>
                              <Typography sx={{ color: colorPalette.primary, fontWeight: 500 }}>
                                {b.bookingtime}
                              </Typography>
                            </Box>
                          </Box>
                        </Box>
                      </CardContent>
                      
                      <Divider />
                      
                      <CardActions sx={{ 
                        p: 2, 
                        justifyContent: 'space-between',
                        gap: 2
                      }}>
                        <Button
                          startIcon={<Edit />}
                          onClick={() => handleReschedule(b)}
                          component={motion.button}
                          whileHover={{ scale: 1.10, boxShadow: '0 6px 24px 0 rgba(180,93,0,0.18)' }}
                          whileTap={{ scale: 0.97 }}
                          sx={{
                            color: colorPalette.accent3,
                            borderColor: colorPalette.accent3,
                            background: 'linear-gradient(90deg, #fff 80%, #ffe5c7 100%)',
                            borderRadius: '24px',
                            fontWeight: 700,
                            letterSpacing: 1,
                            px: 3,
                            py: 1.2,
                            boxShadow: '0 2px 8px 0 rgba(180,93,0,0.06)',
                            textTransform: 'uppercase',
                            position: 'relative',
                            overflow: 'hidden',
                            transition: 'all 0.25s cubic-bezier(.4,2,.6,1)',
                            '&:hover': { 
                              background: 'linear-gradient(90deg, #ffe5c7 0%, #fff 100%)',
                              borderColor: colorPalette.accent3,
                              color: colorPalette.primary
                            },
                            '&::after': {
                              content: '""',
                              position: 'absolute',
                              left: '50%',
                              top: '50%',
                              width: 0,
                              height: 0,
                              background: `${colorPalette.accent3}22`,
                              borderRadius: '50%',
                              transform: 'translate(-50%, -50%)',
                              transition: 'width 0.4s cubic-bezier(.4,2,.6,1), height 0.4s cubic-bezier(.4,2,.6,1)',
                              zIndex: 0
                            },
                            '&:active::after': {
                              width: '200%',
                              height: '200%',
                            }
                          }}
                          variant="outlined"
                          size={isMobile ? "small" : "medium"}
                        >
                          RESCHEDULE
                        </Button>
                        
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                          <Button
                            startIcon={<Feedback />}
                            onClick={() => {
                              setSelectedBooking(b);
                              setOpenFeedback(true);
                            }}
                            component={motion.button}
                            whileHover={{ scale: 1.10, boxShadow: '0 6px 24px 0 rgba(205,147,85,0.18)' }}
                            whileTap={{ scale: 0.97 }}
                            sx={{
                              color: colorPalette.accent2,
                              borderColor: colorPalette.accent2,
                              background: 'linear-gradient(90deg, #fff 80%, #ffe5c7 100%)',
                              borderRadius: '24px',
                              fontWeight: 700,
                              letterSpacing: 1,
                              px: 3,
                              py: 1.2,
                              boxShadow: '0 2px 8px 0 rgba(205,147,85,0.06)',
                              textTransform: 'uppercase',
                              position: 'relative',
                              overflow: 'hidden',
                              transition: 'all 0.25s cubic-bezier(.4,2,.6,1)',
                              '&:hover': { 
                                background: 'linear-gradient(90deg, #ffe5c7 0%, #fff 100%)',
                                borderColor: colorPalette.accent2,
                                color: colorPalette.primary
                              },
                              '&::after': {
                                content: '""',
                                position: 'absolute',
                                left: '50%',
                                top: '50%',
                                width: 0,
                                height: 0,
                                background: `${colorPalette.accent2}22`,
                                borderRadius: '50%',
                                transform: 'translate(-50%, -50%)',
                                transition: 'width 0.4s cubic-bezier(.4,2,.6,1), height 0.4s cubic-bezier(.4,2,.6,1)',
                                zIndex: 0
                              },
                              '&:active::after': {
                                width: '200%',
                                height: '200%',
                              }
                            }}
                            variant="outlined"
                            size={isMobile ? "small" : "medium"}
                          >
                            FEEDBACK
                          </Button>
                          
                          <Button
                            startIcon={<Cancel />}
                            onClick={() => {
                              setSelectedBooking(b);
                              setOpenCancelConfirm(true);
                            }}
                            component={motion.button}
                            whileHover={{ scale: 1.10, boxShadow: '0 6px 24px 0 rgba(211,47,47,0.18)' }}
                            whileTap={{ scale: 0.97 }}
                            sx={{
                              color: '#d32f2f',
                              borderColor: '#d32f2f',
                              background: 'linear-gradient(90deg, #fff 80%, #ffd6d6 100%)',
                              borderRadius: '24px',
                              fontWeight: 700,
                              letterSpacing: 1,
                              px: 3,
                              py: 1.2,
                              boxShadow: '0 2px 8px 0 rgba(211,47,47,0.06)',
                              textTransform: 'uppercase',
                              position: 'relative',
                              overflow: 'hidden',
                              transition: 'all 0.25s cubic-bezier(.4,2,.6,1)',
                              '&:hover': { 
                                background: 'linear-gradient(90deg, #ffd6d6 0%, #fff 100%)',
                                borderColor: '#d32f2f',
                                color: colorPalette.primary
                              },
                              '&::after': {
                                content: '""',
                                position: 'absolute',
                                left: '50%',
                                top: '50%',
                                width: 0,
                                height: 0,
                                background: '#d32f2f22',
                                borderRadius: '50%',
                                transform: 'translate(-50%, -50%)',
                                transition: 'width 0.4s cubic-bezier(.4,2,.6,1), height 0.4s cubic-bezier(.4,2,.6,1)',
                                zIndex: 0
                              },
                              '&:active::after': {
                                width: '200%',
                                height: '200%',
                              }
                            }}
                            variant="outlined"
                            size={isMobile ? "small" : "medium"}
                          >
                            CANCEL
                          </Button>
                        </Box>
                      </CardActions>
                    </Card>
                  </motion.div>
                </Grid>
              ))}
            </AnimatePresence>
          </Grid>
        </motion.div>
      )}

      {/* Reschedule Dialog */}
      <Dialog 
        open={openReschedule} 
        onClose={() => setOpenReschedule(false)}
        PaperProps={{
          sx: {
            borderRadius: 3,
            boxShadow: '0 10px 30px rgba(0,0,0,0.2)',
            maxWidth: '500px',
            width: '100%'
          }
        }}
        TransitionComponent={motion.div}
      >
        <DialogTitle sx={{ 
          color: colorPalette.primary,
          fontWeight: 600,
          pb: 1,
          pt: 3,
          px: 3
        }}>
          Reschedule Booking
          <Typography variant="body2" color="text.secondary">
            {selectedBooking?.servicename}
          </Typography>
        </DialogTitle>
        <DialogContent sx={{ p: 3 }}>
          <TextField
            label="Date"
            type="date"
            fullWidth
            value={newDate}
            onChange={e => setNewDate(e.target.value)}
            margin="normal"
            InputLabelProps={{ 
              shrink: true, 
              sx: { color: colorPalette.primary } 
            }}
            sx={{ 
              input: { color: colorPalette.primary },
              mb: 2,
              '& .MuiOutlinedInput-root': {
                '&:hover .MuiOutlinedInput-notchedOutline': {
                  borderColor: colorPalette.accent2,
                },
                '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                  borderColor: colorPalette.accent3,
                }
              }
            }}
          />
          <TextField
            label="Time"
            type="time"
            fullWidth
            value={newTime}
            onChange={e => setNewTime(e.target.value)}
            margin="normal"
            InputLabelProps={{ 
              shrink: true, 
              sx: { color: colorPalette.primary } 
            }}
            sx={{ 
              input: { color: colorPalette.primary },
              '& .MuiOutlinedInput-root': {
                '&:hover .MuiOutlinedInput-notchedOutline': {
                  borderColor: colorPalette.accent2,
                },
                '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                  borderColor: colorPalette.accent3,
                }
              }
            }}
          />
        </DialogContent>
        <DialogActions sx={{ p: 3, pt: 1 }}>
          <Button 
            onClick={() => setOpenReschedule(false)} 
            sx={{ 
              color: colorPalette.darkGray,
              '&:hover': {
                backgroundColor: colorPalette.mediumGray
              }
            }}
          >
            Cancel
          </Button>
          <Button 
            onClick={handleRescheduleSubmit} 
            variant="contained" 
            component={motion.button}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            sx={{ 
              backgroundColor: colorPalette.accent3,
              color: colorPalette.secondary,
              '&:hover': {
                backgroundColor: colorPalette.accent2
              },
              px: 3
            }}
          >
            Confirm
          </Button>
        </DialogActions>
      </Dialog>

      {/* Cancel Confirmation Dialog */}
      <Dialog 
        open={openCancelConfirm} 
        onClose={() => setOpenCancelConfirm(false)}
        PaperProps={{
          sx: {
            borderRadius: 3,
            boxShadow: '0 10px 30px rgba(0,0,0,0.2)',
            maxWidth: '500px',
            width: '100%'
          }
        }}
      >
        <DialogTitle sx={{ 
          color: colorPalette.primary,
          fontWeight: 600,
          pb: 1,
          pt: 3,
          px: 3
        }}>
          Confirm Cancellation
          <Typography variant="body2" color="text.secondary">
            {selectedBooking?.servicename}
          </Typography>
        </DialogTitle>
        <DialogContent sx={{ p: 3 }}>
          <Typography sx={{ color: colorPalette.primary }}>
            Are you sure you want to cancel this booking? This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ p: 3, pt: 1 }}>
          <Button 
            onClick={() => setOpenCancelConfirm(false)} 
            sx={{ 
              color: colorPalette.darkGray,
              '&:hover': {
                backgroundColor: colorPalette.mediumGray
              }
            }}
          >
            No, Keep It
          </Button>
          <Button 
            onClick={handleCancel} 
            variant="contained" 
            component={motion.button}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            sx={{ 
              backgroundColor: '#d32f2f',
              color: colorPalette.secondary,
              '&:hover': {
                backgroundColor: '#b71c1c'
              },
              px: 3
            }}
          >
            Yes, Cancel
          </Button>
        </DialogActions>
      </Dialog>

      {/* Feedback Dialog */}
      <Dialog 
        open={openFeedback} 
        onClose={() => setOpenFeedback(false)}
        PaperProps={{
          sx: {
            borderRadius: 3,
            boxShadow: '0 10px 30px rgba(0,0,0,0.2)',
            maxWidth: '500px',
            width: '100%'
          }
        }}
      >
        <DialogTitle sx={{ 
          color: colorPalette.primary,
          fontWeight: 600,
          pb: 1,
          pt: 3,
          px: 3
        }}>
          Provide Feedback
          <Typography variant="body2" color="text.secondary">
            {selectedBooking?.servicename}
          </Typography>
        </DialogTitle>
        <DialogContent sx={{ p: 3 }}>
          <Box sx={{ textAlign: 'center', mb: 2 }}>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
              How would you rate this service?
            </Typography>
            <Rating
              value={rating}
              onChange={(e, v) => setRating(v)}
              precision={0.5}
              size="large"
              sx={{ 
                color: colorPalette.accent3,
                fontSize: '2rem'
              }}
            />
          </Box>
          <TextField
            label="Your Feedback"
            multiline
            rows={4}
            fullWidth
            value={feedbackText}
            onChange={e => setFeedbackText(e.target.value)}
            margin="normal"
            placeholder="Tell us about your experience..."
            InputLabelProps={{ sx: { color: colorPalette.primary } }}
            sx={{ 
              input: { color: colorPalette.primary },
              '& .MuiOutlinedInput-root': {
                '&:hover .MuiOutlinedInput-notchedOutline': {
                  borderColor: colorPalette.accent2,
                },
                '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                  borderColor: colorPalette.accent3,
                }
              }
            }}
          />
        </DialogContent>
        <DialogActions sx={{ p: 3, pt: 1 }}>
          <Button 
            onClick={() => setOpenFeedback(false)} 
            sx={{ 
              color: colorPalette.darkGray,
              '&:hover': {
                backgroundColor: colorPalette.mediumGray
              }
            }}
          >
            Cancel
          </Button>
          <Button 
            onClick={handleFeedbackSubmit} 
            variant="contained" 
            component={motion.button}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            disabled={!rating}
            sx={{ 
              backgroundColor: colorPalette.accent3,
              color: colorPalette.secondary,
              '&:hover': {
                backgroundColor: colorPalette.accent2
              },
              px: 3
            }}
          >
            Submit Feedback
          </Button>
        </DialogActions>
      </Dialog>

      {/* Success Snackbar */}
      <Snackbar
        open={showSuccess}
        autoHideDuration={4000}
        onClose={() => setShowSuccess(false)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        TransitionComponent={(props) => (
          <motion.div
            initial={{ y: 50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 50, opacity: 0 }}
            {...props}
          />
        )}
      >
        <Alert 
          icon={<CheckCircle />}
          onClose={() => setShowSuccess(false)} 
          severity="success" 
          sx={{ 
            backgroundColor: colorPalette.accent3,
            color: colorPalette.secondary,
            width: '100%',
            boxShadow: '0 4px 20px rgba(0,0,0,0.15)',
            '& .MuiAlert-icon': {
              color: colorPalette.secondary
            }
          }}
        >
          {successMessage}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default Bookings;