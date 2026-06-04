import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  TextField,
  Button,
  Container,
  Paper,
  Grid,
  Avatar,
  Divider,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  CircularProgress,
  Alert,
  Snackbar,
  IconButton,
  Chip
} from '@mui/material';
import {
  Edit as EditIcon,
  Save as SaveIcon,
  Cancel as CancelIcon,
  History as HistoryIcon,
  Person as PersonIcon,
  Phone as PhoneIcon,
  Email as EmailIcon,
  Home as HomeIcon,
  Logout as LogoutIcon
} from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import './Registration.css';
import LoadingScreen from '../components/LoadingScreen';

// Color palette matching existing theme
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

const Profile = ({ cookie, setCookie }) => {
  const navigate = useNavigate();
  const { logout } = useAuth();
  // User state
  const [userData, setUserData] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    address: '',
    phone: ''
  });
  
  // Order history state
  const [orderHistory, setOrderHistory] = useState([]);
  
  // UI state
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [openSnackbar, setOpenSnackbar] = useState(false);

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        duration: 0.5
      }
    },
    exit: {
      opacity: 0,
      transition: {
        duration: 0.3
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
        stiffness: 100,
        damping: 10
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
  
  const cardHoverVariants = {
    hover: {
      scale: 1.02,
      boxShadow: '0 10px 30px rgba(0, 0, 0, 0.15)',
      transition: {
        type: 'spring',
        stiffness: 300,
        damping: 20
      }
    }
  };
  
  const statusVariants = {
    initial: { scale: 0.8, opacity: 0 },
    animate: { scale: 1, opacity: 1, transition: { duration: 0.3 } }
  };

  // Load user data from cookie
  useEffect(() => {
    if (!cookie) {
      setError('Please log in to view your profile');
      setLoading(false);
      return;
    }

    let userInfo;
    if (typeof cookie === 'string') {
      try {
        userInfo = JSON.parse(cookie);
      } catch (err) {
        setError('Invalid user data format');
        setLoading(false);
        return;
      }
    } else if (typeof cookie === 'object') {
      userInfo = cookie;
    } else {
      setError('Invalid user data format');
      setLoading(false);
      return;
    }

    setUserData(userInfo);
    setFormData({
      name: userInfo.name || '',
      email: userInfo.email || '',
      address: userInfo.address || '',
      phone: userInfo.phone ? userInfo.phone.toString() : ''
    });

    // Fetch order history
    fetchOrderHistory(userInfo.id);
  }, [cookie]);

  // Fetch order history from API
  const fetchOrderHistory = async (userId) => {
    try {
      const response = await axios.get(`http://localhost:7000/history`);
      // Filter orders to only show those matching the user's ID
      const userOrders = response.data.filter(order => order.userid.toString() === userId.toString());
      setOrderHistory(userOrders);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching order history:', err);
      setError('Failed to load order history');
      setLoading(false);
    }
  };

  // Handle form input changes
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Update user data in API
      const response = await axios.put(`http://localhost:7000/users/${userData.id}`, {
        ...userData,
        name: formData.name,
        email: formData.email,
        address: formData.address,
        phone: formData.phone
      });

      // Update local state and cookie
      const updatedUserData = {
        ...userData,
        name: formData.name,
        email: formData.email,
        address: formData.address,
        phone: formData.phone
      };

      setUserData(updatedUserData);
      setCookie(updatedUserData);
      localStorage.setItem('userCookie', JSON.stringify(updatedUserData));

      setSuccess('Profile updated successfully!');
      setOpenSnackbar(true);
      setEditMode(false);
    } catch (err) {
      console.error('Error updating profile:', err);
      setError('Failed to update profile');
      setOpenSnackbar(true);
    } finally {
      setLoading(false);
    }
  };
  
  // Handle logout
  const handleLogout = () => {
    logout();
    navigate('/');
  };

  // Format date for display
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    try {
      const [year, month, day] = dateString.split('-');
      return `${day}/${month}/${year}`;
    } catch (e) {
      return dateString;
    }
  };

  // Format time for display
  const formatTime = (timeString) => {
    if (!timeString) return 'N/A';
    try {
      return timeString.substring(0, 5);
    } catch (e) {
      return timeString;
    }
  };

  // Get status color for order status
  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'completed':
        return 'success';
      case 'pending':
        return 'warning';
      case 'cancelled':
        return 'error';
      default:
        return 'default';
    }
  };

  if (error && !userData) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '80vh' }}>
        <Alert severity="error">{error}</Alert>
      </Box>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 5 }}>
      <AnimatePresence mode="wait">
        <motion.div
          key="profile-content"
          initial="hidden"
          animate="visible"
          exit="exit"
          variants={containerVariants}
        >
          {/* Profile Section */}
          <motion.div variants={itemVariants}>
            <motion.div
              whileHover="hover"
              variants={cardHoverVariants}
            >
              <Paper 
                elevation={3} 
                sx={{ 
                  p: 4, 
                  mb: 4, 
                  borderRadius: 2,
                  background: `linear-gradient(135deg, ${colorPalette.secondary} 0%, ${colorPalette.lightGray} 100%)`,
                  boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)',
                  position: 'relative',
                  transition: 'all 0.3s ease-in-out'
                }}
            >
              {/* Logout Button */}
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                style={{
                  position: 'absolute',
                  top: 16,
                  right: 16,
                  zIndex: 1
                }}
              >
                <Button
                  variant="contained"
                  color="primary"
                  startIcon={<LogoutIcon />}
                  onClick={handleLogout}
                  sx={{
                    bgcolor: colorPalette.accent3,
                    '&:hover': { bgcolor: colorPalette.accent2 },
                    borderRadius: 2,
                    boxShadow: '0 4px 10px rgba(180, 93, 0, 0.3)'
                  }}
                >
                  Logout
                </Button>
              </motion.div>
              
              <Box sx={{ textAlign: 'center', mb: 3 }}>
                <Typography variant="h4" component="h1" sx={{ fontWeight: 'bold', color: colorPalette.primary }}>
                  Personal Information
                </Typography>
              </Box>
              
              <Grid container spacing={4} alignItems="center">
                {/* Profile Avatar */}
                <Grid item xs={12} md={3} sx={{ textAlign: 'center' }}>
                  <motion.div
                    whileHover={{ scale: 1.05, rotate: 3 }}
                    transition={{ type: 'spring', stiffness: 300 }}
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1, transition: { type: 'spring', stiffness: 260, damping: 20, delay: 0.2 } }}
                  >
                    <Avatar
                      sx={{
                        width: 150,
                        height: 150,
                        mx: 'auto',
                        bgcolor: colorPalette.accent3,
                        border: `4px solid ${colorPalette.accent2}`,
                        boxShadow: '0 8px 16px rgba(0, 0, 0, 0.2)'
                      }}
                    >
                      {userData?.name?.charAt(0) || 'U'}
                    </Avatar>
                  </motion.div>
                  <Typography variant="h5" sx={{ mt: 2, fontWeight: 'bold', color: colorPalette.primary }}>
                    {userData?.name}
                  </Typography>
                  <Chip 
                    label={userData?.role?.toUpperCase() || 'USER'} 
                    sx={{ 
                      mt: 1, 
                      bgcolor: colorPalette.accent2, 
                      color: colorPalette.secondary,
                      fontWeight: 'bold'
                    }} 
                  />
                  <Typography variant="body2" sx={{ mt: 1, color: colorPalette.darkGray }}>
                    Member since {userData?.joinDate || '2023'}
                  </Typography>
                </Grid>

                {/* Profile Details */}
                <Grid item xs={12} md={9}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                    <Typography variant="h5" sx={{ fontWeight: 'bold', color: colorPalette.accent3 }}>
                      Profile Details
                    </Typography>
                    {!editMode ? (
                      <Button
                        variant="contained"
                        startIcon={<EditIcon />}
                        onClick={() => setEditMode(true)}
                        sx={{
                          bgcolor: colorPalette.accent3,
                          '&:hover': { bgcolor: colorPalette.accent2 },
                          borderRadius: 2
                        }}
                      >
                        Edit Profile
                      </Button>
                    ) : (
                      <Box>
                        <Button
                          variant="contained"
                          color="error"
                          startIcon={<CancelIcon />}
                          onClick={() => {
                            setEditMode(false);
                            setFormData({
                              name: userData.name || '',
                              email: userData.email || '',
                              address: userData.address || '',
                              phone: userData.phone ? userData.phone.toString() : ''
                            });
                          }}
                          sx={{ mr: 1, borderRadius: 2 }}
                        >
                          Cancel
                        </Button>
                        <Button
                          variant="contained"
                          color="success"
                          startIcon={<SaveIcon />}
                          onClick={handleSubmit}
                          sx={{ borderRadius: 2 }}
                        >
                          Save
                        </Button>
                      </Box>
                    )}
                  </Box>

                  <Divider sx={{ mb: 3 }} />

                  <form>
                    <Grid container spacing={3}>
                      {/* Name Field */}
                      <Grid item xs={12} sm={6}>
                        <Box sx={{ display: 'flex', alignItems: 'flex-start' }}>
                          <PersonIcon sx={{ mr: 1, color: colorPalette.accent3 }} />
                          {editMode ? (
                            <TextField
                              fullWidth
                              label="Name"
                              name="name"
                              value={formData.name}
                              onChange={handleChange}
                              variant="outlined"
                              sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
                            />
                          ) : (
                            <Box>
                              <Typography variant="body2" color="textSecondary">
                                Name
                              </Typography>
                              <Typography variant="body1">{userData?.name}</Typography>
                            </Box>
                          )}
                        </Box>
                      </Grid>

                      {/* Email Field */}
                      <Grid item xs={12} sm={6}>
                        <Box sx={{ display: 'flex', alignItems: 'flex-start' }}>
                          <EmailIcon sx={{ mr: 1, color: colorPalette.accent3 }} />
                          {editMode ? (
                            <TextField
                              fullWidth
                              label="Email"
                              name="email"
                              value={formData.email}
                              onChange={handleChange}
                              variant="outlined"
                              sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
                            />
                          ) : (
                            <Box>
                              <Typography variant="body2" color="textSecondary">
                                Email
                              </Typography>
                              <Typography variant="body1">{userData?.email}</Typography>
                            </Box>
                          )}
                        </Box>
                      </Grid>

                      {/* Phone Field */}
                      <Grid item xs={12} sm={6}>
                        <Box sx={{ display: 'flex', alignItems: 'flex-start' }}>
                          <PhoneIcon sx={{ mr: 1, color: colorPalette.accent3 }} />
                          {editMode ? (
                            <TextField
                              fullWidth
                              label="Phone"
                              name="phone"
                              value={formData.phone}
                              onChange={handleChange}
                              variant="outlined"
                              sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
                            />
                          ) : (
                            <Box>
                              <Typography variant="body2" color="textSecondary">
                                Phone
                              </Typography>
                              <Typography variant="body1">{userData?.phone || 'Not provided'}</Typography>
                            </Box>
                          )}
                        </Box>
                      </Grid>

                      {/* Address Field */}
                      <Grid item xs={12} sm={6}>
                        <Box sx={{ display: 'flex', alignItems: 'flex-start' }}>
                          <HomeIcon sx={{ mr: 1, color: colorPalette.accent3 }} />
                          {editMode ? (
                            <TextField
                              fullWidth
                              label="Address"
                              name="address"
                              value={formData.address}
                              onChange={handleChange}
                              variant="outlined"
                              multiline
                              rows={2}
                              sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
                            />
                          ) : (
                            <Box>
                              <Typography variant="body2" color="textSecondary">
                                Address
                              </Typography>
                              <Typography variant="body1">{userData?.address || 'Not provided'}</Typography>
                            </Box>
                          )}
                        </Box>
                      </Grid>
                    </Grid>
                  </form>
                </Grid>
              </Grid>
            </Paper>
            </motion.div>
          </motion.div>

          {/* Order History Section */}
          <motion.div variants={itemVariants}>
            <motion.div
              whileHover="hover"
              variants={cardHoverVariants}
            >
              <Paper 
                elevation={3} 
                sx={{ 
                  p: 4, 
                  borderRadius: 2,
                  background: `linear-gradient(135deg, ${colorPalette.secondary} 0%, ${colorPalette.lightGray} 100%)`,
                  boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)',
                  transition: 'all 0.3s ease-in-out'
                }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                <HistoryIcon sx={{ mr: 1, color: colorPalette.accent3, fontSize: 28 }} />
                <Typography variant="h4" sx={{ fontWeight: 'bold', color: colorPalette.accent3 }}>
                  Order History
                </Typography>
              </Box>
              
              <Divider sx={{ mb: 3 }} />

              {orderHistory.length > 0 ? (
                <TableContainer component={Paper} sx={{ boxShadow: 'none', bgcolor: 'transparent' }}>
                  <Table>
                    <TableHead>
                      <TableRow sx={{ '& th': { fontWeight: 'bold', bgcolor: colorPalette.accent1 } }}>
                        <TableCell>Booking ID</TableCell>
                        <TableCell>Service</TableCell>
                        <TableCell>Date</TableCell>
                        <TableCell>Time</TableCell>
                        <TableCell>Price</TableCell>
                        <TableCell>Priority</TableCell>
                        <TableCell>Status</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {orderHistory.map((order) => (
                        <motion.tr
                          key={order.bookingid}
                          component={TableRow}
                          whileHover={{ backgroundColor: colorPalette.lightGray, scale: 1.01 }}
                          transition={{ duration: 0.2 }}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                        >
                          <TableCell>{order.bookingid}</TableCell>
                          <TableCell>{order.servicename}</TableCell>
                          <TableCell>{formatDate(order.bookingdate)}</TableCell>
                          <TableCell>{formatTime(order.bookingtime)}</TableCell>
                          <TableCell>₹{order.bookingprice}</TableCell>
                          <TableCell>{order.bookingpriority}</TableCell>
                          <TableCell>
                            <Chip 
                              label={order.bookingstatus} 
                              color={getStatusColor(order.bookingstatus)}
                              size="small"
                            />
                          </TableCell>
                        </motion.tr>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              ) : (
                <Box sx={{ textAlign: 'center', py: 4 }}>
                  <Typography variant="h6" color="textSecondary">
                    No order history found
                  </Typography>
                </Box>
              )}
            </Paper>
            </motion.div>
          </motion.div>
        </motion.div>
      </AnimatePresence>

      {/* Success/Error Snackbar */}
      <Snackbar
        open={openSnackbar}
        autoHideDuration={6000}
        onClose={() => setOpenSnackbar(false)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert 
          onClose={() => setOpenSnackbar(false)} 
          severity={success ? "success" : "error"} 
          sx={{ width: '100%' }}
        >
          {success || error}
        </Alert>
      </Snackbar>
    </Container>
  );
};

export default Profile;