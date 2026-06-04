import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';
import './Services.css';
import Modal from 'react-modal';
import { motion, AnimatePresence } from 'framer-motion'; // Added the missing import
import {
  Container,
  Grid,
  Card,
  CardMedia,
  CardContent,
  Typography,
  Button,
  Box,
  Chip,
  Rating,
  Divider,
  CircularProgress,
  Alert,
} from '@mui/material';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import PriorityHighIcon from '@mui/icons-material/PriorityHigh';
import EventIcon from '@mui/icons-material/Event';
import LoadingScreen from '../components/LoadingScreen';

const colorPalette = {
  primary: '#000000',
  secondary: '#ffffff',
  accent1: '#e6c9aa',
  accent2: '#cd9355',
  accent3: '#b45d00',
  background: '#f8f5f0',
  error: '#d32f2f',
};

// Animation variants
const pageVariants = {
  initial: { opacity: 0 },
  animate: { 
    opacity: 1,
    transition: { 
      duration: 0.5,
      staggerChildren: 0.2
    }
  },
  exit: { opacity: 0 }
};

const cardVariants = {
  initial: { opacity: 0, y: 50 },
  animate: { 
    opacity: 1, 
    y: 0,
    transition: { 
      duration: 0.8, 
      ease: "easeOut" 
    }
  }
};

const imageVariants = {
  initial: { opacity: 0, scale: 0.9 },
  animate: { 
    opacity: 1, 
    scale: 1,
    transition: { 
      duration: 0.7,
      ease: "easeOut"
    }
  },
  hover: {
    scale: 1.05,
    transition: {
      duration: 0.3,
      ease: "easeInOut"
    }
  }
};

const contentVariants = {
  initial: { opacity: 0, x: 30 },
  animate: { 
    opacity: 1, 
    x: 0,
    transition: { 
      duration: 0.6,
      staggerChildren: 0.1
    }
  }
};

const buttonVariants = {
  initial: { opacity: 0, y: 20 },
  animate: { 
    opacity: 1, 
    y: 0,
    transition: { duration: 0.4, delay: 0.6 }
  },
  hover: { 
    scale: 1.05,
    boxShadow: "0px 8px 15px rgba(180, 93, 0, 0.3)",
    transition: {
      type: "spring",
      stiffness: 400,
      damping: 10
    }
  },
  tap: { scale: 0.95 }
};

const modalVariants = {
  initial: { opacity: 0, y: -50, scale: 0.9 },
  animate: { 
    opacity: 1, 
    y: 0, 
    scale: 1,
    transition: {
      duration: 0.5,
      type: "spring",
      stiffness: 300,
      damping: 25
    }
  },
  exit: { 
    opacity: 0, 
    y: 50,
    transition: { duration: 0.3 }
  }
};

Modal.setAppElement('#root');

const Services = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [service, setService] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [selectedPriority, setSelectedPriority] = useState('low');
  const [bookingStatus, setBookingStatus] = useState({ type: '', message: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const fetchService = async () => {
      try {
        setLoading(true);
        const response = await axios.get(`http://localhost:7000/services/${id}`);
        const data = response.data;

        console.log("Service data:", data);
        
        // Process the image URL to ensure it's properly formatted
        let imageUrl = data.serviceimage;
        if (imageUrl && !imageUrl.startsWith('http') && !imageUrl.startsWith('/')) {
          // If it's a relative path without leading slash, add it
          imageUrl = `/${imageUrl}`;
        }
        
        setService({
          id: Number(data.serviceid),
          name: data.servicename,
          image: imageUrl,
          rating: data.servicerating,
          description: data.servicedescription,
          price: typeof data.serviceprice === 'string'
            ? parseFloat(data.serviceprice.replace(/[^0-9.]/g, ''))
            : Number(data.serviceprice),
          category: data.servicecategory,
        });
      } catch (err) {
        console.error("Error fetching service:", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchService();
  }, [id]);

  const handleBookNow = () => {
    setIsBookingModalOpen(true);
    setBookingStatus({ type: '', message: '' });
  };

  const handlePriorityChange = (e) => setSelectedPriority(e.target.value);

  const calculatePrice = () => {
    const base = service?.price ?? 0;
    let adjusted = base;

    if (selectedPriority === 'moderate') {
      adjusted += base * 0.10;
    } else if (selectedPriority === 'high') {
      adjusted += base * 0.15;
    }

    return adjusted.toFixed(2);
  };

  const handleConfirmBooking = async () => {
    if (!selectedDate || !selectedTime) {
      setBookingStatus({ 
        type: 'error', 
        message: 'Please select both date and time for your booking' 
      });
      return;
    }

    // Prepare booking details
    const bookingDetails = {
      serviceid: Number(service?.id),
      bookingdate: selectedDate,
      bookingtime: `${selectedTime}:00`,  // ensure seconds are included
      servicename: service?.name || '',
      bookingprice: Number(calculatePrice()),
      bookingpriority: selectedPriority
    };

    // Navigate to checkout/payment page with booking details
    navigate('/checkout', { state: { bookingDetails } });
  };

  const goBack = () => {
    navigate(-1);
  };

  if (loading) {
    return <LoadingScreen message="Loading services..." />;
  }

  if (error) {
    return (
      <Box sx={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        minHeight: '100vh',
        backgroundColor: colorPalette.background,
        padding: 3
      }}>
        <Alert severity="error" sx={{ maxWidth: 600 }}>
          Error loading service: {error}
        </Alert>
      </Box>
    );
  }

  if (!service) {
    return (
      <Box sx={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        minHeight: '100vh',
        backgroundColor: colorPalette.background,
        padding: 3
      }}>
        <Alert severity="warning" sx={{ maxWidth: 600 }}>
          Service not found. <Button onClick={goBack}>Go Back</Button>
        </Alert>
      </Box>
    );
  }

  return (
    <motion.div
      initial="initial"
      animate="animate"
      exit="exit"
      variants={pageVariants}
      style={{ backgroundColor: colorPalette.background, minHeight: '100vh', paddingTop: '2rem', paddingBottom: '4rem' }}
    >
      <Container maxWidth="lg">
        <motion.div variants={cardVariants}>
          <Button 
            variant="outlined" 
            onClick={goBack}
            sx={{ 
              mb: 3, 
              color: colorPalette.accent3, 
              borderColor: colorPalette.accent3,
              '&:hover': { 
                borderColor: colorPalette.accent2, 
                backgroundColor: 'rgba(205, 147, 85, 0.05)' 
              }
            }}
          >
            ← Back to Services
          </Button>
          
          <Card
            sx={{
              display: 'flex',
              flexDirection: { xs: 'column', md: 'row' },
              width: '100%',
              boxShadow: '0 8px 30px rgba(0, 0, 0, 0.12)',
              borderRadius: '16px',
              overflow: 'hidden',
              backgroundColor: colorPalette.secondary,
              border: `2.5px solid ${colorPalette.accent1}`,
              transition: 'all 0.3s ease',
            }}
          >
            <Grid container>
              <Grid item xs={12} md={6} sx={{ position: 'relative', height: { xs: 'auto', md: '100%' } }}>
                <motion.div 
                  variants={imageVariants}
                  whileHover="hover"
                  style={{ height: '100%' }}
                >
                  <Box sx={{ 
                    position: 'relative', 
                    height: { xs: '350px', md: '100%' },
                    minHeight: { xs: '350px', md: '450px' },
                    maxHeight: { md: '600px' },
                    overflow: 'hidden'
                  }}>
                    <CardMedia
                      component="img"
                      image={service.image}
                      alt={service.name}
                      sx={{
                        height: '100%',
                        width: '100%',
                        objectFit: 'cover',
                        objectPosition: 'center',
                      }}
                      onError={(e) => {
                        console.error("Image failed to load:", service.image);
                        e.target.src = 'data:image/svg+xml;charset=UTF-8,%3Csvg%20width%3D%22400%22%20height%3D%22300%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20400%20300%22%20preserveAspectRatio%3D%22none%22%3E%3Cdefs%3E%3Cstyle%20type%3D%22text%2Fcss%22%3E%23holder_189e13e8c11%20text%20%7B%20fill%3A%23999%3Bfont-weight%3Anormal%3Bfont-family%3AArial%2C%20Helvetica%2C%20Open%20Sans%2C%20sans-serif%2C%20monospace%3Bfont-size%3A20pt%20%7D%20%3C%2Fstyle%3E%3C%2Fdefs%3E%3Cg%20id%3D%22holder_189e13e8c11%22%3E%3Crect%20width%3D%22400%22%20height%3D%22300%22%20fill%3D%22%23E6C9AA%22%3E%3C%2Frect%3E%3Cg%3E%3Ctext%20x%3D%22148.828125%22%20y%3D%22159.3%22%3ENo%20Image%3C%2Ftext%3E%3C%2Fg%3E%3C%2Fg%3E%3C%2Fsvg%3E';
                      }}
                    />
                    <Box sx={{ 
                      position: 'absolute', 
                      top: 16, 
                      left: 16, 
                      zIndex: 2 
                    }}>
                      <Chip 
                        label={service.category} 
                        sx={{ 
                          backgroundColor: colorPalette.accent3, 
                          color: colorPalette.secondary,
                          fontWeight: 'bold',
                          px: 1
                        }} 
                      />
                    </Box>
                  </Box>
                </motion.div>
              </Grid>
              
              <Grid item xs={12} md={6}>
                <motion.div 
                  variants={contentVariants}
                  style={{ height: '100%' }}
                >
                  <CardContent sx={{ 
                    p: { xs: 3, md: 5 }, 
                    height: '100%', 
                    display: 'flex', 
                    flexDirection: 'column',
                    justifyContent: 'space-between'
                  }}>
                    <Box sx={{ mb: 4 }}>
                      <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5 }}
                      >
                        <Typography 
                          variant="h3" 
                          component="h1" 
                          sx={{ 
                            fontWeight: 700, 
                            color: colorPalette.primary,
                            mb: 2,
                            fontSize: { xs: '2rem', md: '2.5rem' }
                          }}
                        >
                          {service.name}
                        </Typography>
                      </motion.div>
                      
                      <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                        <Rating 
                          value={parseFloat(service.rating)} 
                          precision={0.5} 
                          readOnly 
                          sx={{ color: colorPalette.accent3 }}
                        />
                        <Typography variant="body2" sx={{ ml: 1, color: colorPalette.accent2 }}>
                          ({service.rating})
                        </Typography>
                      </Box>
                      
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.5, delay: 0.2 }}
                      >
                        <Typography 
                          variant="body1" 
                          sx={{ 
                            color: 'text.secondary',
                            mb: 3,
                            lineHeight: 1.8
                          }}
                        >
                          {service.description}
                        </Typography>
                      </motion.div>
                    </Box>
                    
                    <Divider sx={{ mb: 3 }} />
                    
                    <Box sx={{ mt: 'auto' }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                        <Typography variant="h4" sx={{ fontWeight: 700, color: colorPalette.accent3 }}>
                          ₹{service.price}
                        </Typography>
                        <Chip 
                          label="Available Now" 
                          sx={{ 
                            backgroundColor: '#e6f7e9', 
                            color: '#2e7d32',
                            fontWeight: 'medium'
                          }} 
                        />
                      </Box>
                      
                      <motion.div
                        variants={buttonVariants}
                        whileHover="hover"
                        whileTap="tap"
                      >
                        <Button
                          variant="contained"
                          fullWidth
                          onClick={handleBookNow}
                          sx={{
                            py: 1.8,
                            fontWeight: 600,
                            fontSize: '1rem',
                            backgroundColor: colorPalette.accent2,
                            color: colorPalette.secondary,
                            borderRadius: '8px',
                            position: 'relative',
                            overflow: 'hidden',
                            '&:hover': {
                              backgroundColor: colorPalette.accent3,
                            },
                            '&::before': {
                              content: '""',
                              position: 'absolute',
                              top: 0,
                              left: '-100%',
                              width: '100%',
                              height: '100%',
                              background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent)',
                              transition: 'all 0.6s ease',
                            },
                            '&:hover::before': {
                              left: '100%'
                            }
                          }}
                        >
                          Book This Service
                        </Button>
                      </motion.div>
                    </Box>
                  </CardContent>
                </motion.div>
              </Grid>
            </Grid>
          </Card>
        </motion.div>
      </Container>

      {/* Booking Modal */}
      <AnimatePresence>
        {isBookingModalOpen && (
          <Modal
            isOpen={isBookingModalOpen}
            onRequestClose={() => !isSubmitting && setIsBookingModalOpen(false)}
            className="booking-modal"
            overlayClassName="booking-overlay"
            style={{
              content: {
                backgroundColor: colorPalette.secondary,
                color: colorPalette.primary,
                borderRadius: '16px',
                padding: '0',
                maxWidth: '500px',
                margin: 'auto',
                boxShadow: '0 10px 30px rgba(0, 0, 0, 0.2)',
                border: 'none',
                overflow: 'hidden',
              },
              overlay: {
                backgroundColor: 'rgba(0, 0, 0, 0.7)',
                zIndex: 1000,
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
              },
            }}
          >
            <motion.div
              initial="initial"
              animate="animate"
              exit="exit"
              variants={modalVariants}
            >
              <Box sx={{ 
                backgroundColor: colorPalette.accent2, 
                color: colorPalette.secondary,
                p: 3,
                borderTopLeftRadius: '16px',
                borderTopRightRadius: '16px',
              }}>
                <Typography variant="h5" sx={{ fontWeight: 600 }}>
                  Book {service.name}
                </Typography>
              </Box>
              
              <Box sx={{ p: 3 }}>
                {bookingStatus.type && (
                  <Alert 
                    severity={bookingStatus.type} 
                    sx={{ mb: 3 }}
                  >
                    {bookingStatus.message}
                  </Alert>
                )}
                
                <Box sx={{ mb: 3 }}>
                  <Typography variant="subtitle1" sx={{ mb: 1, display: 'flex', alignItems: 'center' }}>
                    <EventIcon sx={{ mr: 1, color: colorPalette.accent3 }} /> Select Date
                  </Typography>
                  <motion.div
                    initial={{ x: -20, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ delay: 0.1 }}
                  >
                    <input
                      type="date"
                      value={selectedDate}
                      onChange={(e) => setSelectedDate(e.target.value)}
                      min={new Date().toISOString().split('T')[0]}
                      style={{ 
                        width: '100%',
                        padding: '12px',
                        borderRadius: '8px',
                        border: `1px solid ${colorPalette.accent1}`,
                        fontSize: '16px'
                      }}
                    />
                  </motion.div>
                </Box>
                
                <Box sx={{ mb: 3 }}>
                  <Typography variant="subtitle1" sx={{ mb: 1, display: 'flex', alignItems: 'center' }}>
                    <AccessTimeIcon sx={{ mr: 1, color: colorPalette.accent3 }} /> Select Time
                  </Typography>
                  <motion.div
                    initial={{ x: -20, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ delay: 0.2 }}
                  >
                    <input
                      type="time"
                      value={selectedTime}
                      onChange={(e) => setSelectedTime(e.target.value)}
                      style={{ 
                        width: '100%',
                        padding: '12px',
                        borderRadius: '8px',
                        border: `1px solid ${colorPalette.accent1}`,
                        fontSize: '16px'
                      }}
                    />
                  </motion.div>
                </Box>
                
                <Box sx={{ mb: 4 }}>
                  <Typography variant="subtitle1" sx={{ mb: 1, display: 'flex', alignItems: 'center' }}>
                    <PriorityHighIcon sx={{ mr: 1, color: colorPalette.accent3 }} /> Select Priority
                  </Typography>
                  <motion.div
                    initial={{ x: -20, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ delay: 0.3 }}
                  >
                    <select
                      value={selectedPriority}
                      onChange={handlePriorityChange}
                      style={{ 
                        width: '100%',
                        padding: '12px',
                        borderRadius: '8px',
                        border: `1px solid ${colorPalette.accent1}`,
                        fontSize: '16px'
                      }}
                    >
                      <option value="low">Low Priority (Standard Price)</option>
                      <option value="moderate">Moderate Priority (+10%)</option>
                      <option value="high">High Priority (+15%)</option>
                    </select>
                  </motion.div>
                </Box>
                
                <Box sx={{ 
                  backgroundColor: colorPalette.background, 
                  p: 2, 
                  borderRadius: '8px',
                  mb: 3
                }}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                    Total Price:
                  </Typography>
                  <Typography variant="h5" sx={{ color: colorPalette.accent3, fontWeight: 700 }}>
                    ₹{calculatePrice()}
                  </Typography>
                </Box>
                
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <motion.div
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <Button
                      variant="outlined"
                      onClick={() => !isSubmitting && setIsBookingModalOpen(false)}
                      disabled={isSubmitting}
                      sx={{
                        px: 3,
                        py: 1.2,
                        color: colorPalette.accent3,
                        borderColor: colorPalette.accent3,
                        '&:hover': {
                          borderColor: colorPalette.accent2,
                          backgroundColor: 'rgba(205, 147, 85, 0.05)'
                        }
                      }}
                    >
                      Cancel
                    </Button>
                  </motion.div>
                  
                  <motion.div
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <Button
                      variant="contained"
                      onClick={handleConfirmBooking}
                      disabled={isSubmitting}
                      sx={{
                        px: 3,
                        py: 1.2,
                        backgroundColor: colorPalette.accent2,
                        color: colorPalette.secondary,
                        '&:hover': {
                          backgroundColor: colorPalette.accent3,
                        }
                      }}
                    >
                      {isSubmitting ? (
                        <CircularProgress size={24} sx={{ color: colorPalette.secondary }} />
                      ) : (
                        'Confirm Booking'
                      )}
                    </Button>
                  </motion.div>
                </Box>
              </Box>
            </motion.div>
          </Modal>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default Services;
