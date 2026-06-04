import React, { useState, useEffect } from 'react';
import { 
  Container, Typography, Grid, Card, Box, Tabs, Tab, Paper, 
  Button, IconButton, Avatar, Divider, List, ListItem, ListItemText,
  Tooltip, Badge, Chip, useTheme, useMediaQuery, Dialog, DialogTitle,
  DialogContent, DialogActions, CircularProgress, Alert, Zoom
} from '@mui/material';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { 
  Dashboard as DashboardIcon,
  People as PeopleIcon,
  Work as WorkIcon,
  BookOnline as BookingsIcon,
  MonetizationOn as MoneyIcon,
  TrendingUp as TrendingUpIcon,
  MoreVert as MoreVertIcon,
  Download as DownloadIcon,
  Refresh as RefreshIcon,
  Settings as SettingsIcon,
  Star as StarIcon,
  Notifications as NotificationsIcon,
  ArrowUpward as ArrowUpwardIcon,
  ArrowDownward as ArrowDownwardIcon
} from '@mui/icons-material';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell } from 'recharts';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { jsPDF } from "jspdf";
import 'jspdf-autotable';
import { useInView } from 'react-intersection-observer';

const COLORS = {
  black: '#000000',
  white: '#ffffff',
  lightAccent: '#e6c9aa',
  primary: '#cd9355',
  darkAccent: '#b45d00'
};

// Animation variants
const fadeInUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { 
    opacity: 1, 
    y: 0,
    transition: { duration: 0.5 }
  }
};

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.2
    }
  }
};

const pulseAnimation = {
  pulse: {
    scale: [1, 1.05, 1],
    transition: { duration: 1.5, repeat: Infinity, repeatType: "reverse" }
  }
};

const AdminDashboard = () => {
  const { cookie } = useAuth();
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [sidebarOpen, setSidebarOpen] = useState(!isMobile);
  const [activeTab, setActiveTab] = useState(0);
  const [stats, setStats] = useState({
    users: 0,
    providers: 0,
    bookings: 0,
    revenue: 0,
    recentBookings: [],
    recentUsers: []
  });
  const [chartData, setChartData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [headerRef, headerInView] = useInView({ triggerOnce: true, threshold: 0.1 });
  const [statsRef, statsInView] = useInView({ triggerOnce: true, threshold: 0.1 });
  const [chartRef, chartInView] = useInView({ triggerOnce: true, threshold: 0.1 });
  
  // Notification states
  const [notificationModalOpen, setNotificationModalOpen] = useState(false);
  const [providerRequests, setProviderRequests] = useState([]);
  const [processingRequest, setProcessingRequest] = useState(null);
  const [requestActionLoading, setRequestActionLoading] = useState(false);
  const [requestActionError, setRequestActionError] = useState(null);
  const [requestActionSuccess, setRequestActionSuccess] = useState(null);

  const menuItems = [
    { text: 'Dashboard', icon: <DashboardIcon />, path: '/admin-dashboard' },
    { text: 'Services', icon: <SettingsIcon />, path: '/admin-dashboard/manage-services' },
    { text: 'Providers', icon: <WorkIcon />, path: '/admin-dashboard/manage-providers' },
    { text: 'Ratings', icon: <StarIcon />, path: '/admin-dashboard/ratings' }
  ];

  useEffect(() => {
    fetchDashboardData();
    fetchProviderRequests();
    const interval = setInterval(() => {
      fetchDashboardData();
      fetchProviderRequests();
    }, 30000);
    
    // Simulate loading state for better animation display
    setTimeout(() => setIsLoading(false), 1000);
    
    return () => clearInterval(interval);
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [usersRes, bookingsRes] = await Promise.all([
        axios.get('http://localhost:7000/users'),
        axios.get('http://localhost:7000/history')
      ]);

      const users = usersRes.data.filter(user => user.role === 'user');
      const providers = usersRes.data.filter(user => user.role === 'provider');
      const revenue = bookingsRes.data.reduce((acc, curr) => acc + parseFloat(curr.bookingprice || 0), 0);

      setStats({ 
        users: users.length,
        providers: providers.length,
        bookings: bookingsRes.data.length,
        revenue,
        recentBookings: bookingsRes.data.slice(-5).reverse(),
        recentUsers: usersRes.data.slice(-5).reverse()
      });

      setChartData(processChartData(bookingsRes.data));
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    }
  };
  
  const fetchProviderRequests = async () => {
    try {
      const response = await axios.get('http://localhost:7000/requests');
      setProviderRequests(response.data || []);
    } catch (error) {
      console.error('Error fetching provider requests:', error);
    }
  };
  
  const handleAcceptRequest = async (request) => {
    setProcessingRequest(request.id);
    setRequestActionLoading(true);
    setRequestActionError(null);
    setRequestActionSuccess(null);
    
    try {
      // Create a new user with provider role
      await axios.post('http://localhost:7000/users', {
        name: request.name,
        email: request.email,
        password: request.password,
        role: 'provider',
        address: null
      });
      
      // Delete the request
      await axios.delete(`http://localhost:7000/requests/${request.id}`);
      
      setRequestActionSuccess('Provider request accepted successfully');
      fetchProviderRequests(); // Refresh the requests list
      fetchDashboardData(); // Refresh dashboard data to update provider count
    } catch (error) {
      console.error('Error accepting provider request:', error);
      setRequestActionError('Failed to accept provider request. Please try again.');
    } finally {
      setRequestActionLoading(false);
      setTimeout(() => {
        setProcessingRequest(null);
        setRequestActionSuccess(null);
        setRequestActionError(null);
      }, 3000);
    }
  };
  
  const handleRejectRequest = async (request) => {
    setProcessingRequest(request.id);
    setRequestActionLoading(true);
    setRequestActionError(null);
    setRequestActionSuccess(null);
    
    try {
      // Delete the request
      await axios.delete(`http://localhost:7000/requests/${request.id}`);
      
      setRequestActionSuccess('Provider request rejected successfully');
      fetchProviderRequests(); // Refresh the requests list
    } catch (error) {
      console.error('Error rejecting provider request:', error);
      setRequestActionError('Failed to reject provider request. Please try again.');
    } finally {
      setRequestActionLoading(false);
      setTimeout(() => {
        setProcessingRequest(null);
        setRequestActionSuccess(null);
        setRequestActionError(null);
      }, 3000);
    }
  };

  const processChartData = (bookings) => {
    const grouped = bookings.reduce((acc, booking) => {
      const date = new Date(booking.bookingdate).toLocaleDateString();
      if (!acc[date]) {
        acc[date] = { bookings: 0, revenue: 0 };
      }
      acc[date].bookings++;
      acc[date].revenue += parseFloat(booking.bookingprice || 0);
      return acc;
    }, {});

    return Object.entries(grouped).map(([date, data]) => ({
      date,
      bookings: data.bookings,
      revenue: data.revenue
    }));
  };

  const StatCard = ({ title, value, icon, trend, index }) => {
    const [ref, inView] = useInView({
      triggerOnce: true,
      threshold: 0.1,
    });

    const cardVariants = {
      hidden: { opacity: 0, y: 50 },
      visible: { 
        opacity: 1, 
        y: 0,
        transition: { 
          duration: 0.5, 
          delay: index * 0.1,
          ease: "easeOut" 
        }
      }
    };

    const iconVariants = {
      hidden: { scale: 0 },
      visible: { 
        scale: 1,
        transition: { 
          type: "spring", 
          stiffness: 260, 
          damping: 20, 
          delay: 0.1 + index * 0.1 
        }
      }
    };

    const trendVariants = {
      hidden: { opacity: 0, x: -20 },
      visible: { 
        opacity: 1, 
        x: 0,
        transition: { delay: 0.3 + index * 0.1, duration: 0.5 }
      }
    };

    return (
      <motion.div 
        ref={ref}
        variants={cardVariants}
        initial="hidden"
        animate={inView ? "visible" : "hidden"}
        whileHover={{ 
          y: -10, 
          boxShadow: `0 10px 25px ${COLORS.primary}30`,
          transition: { duration: 0.3 }
        }}
      >
        <Card sx={{ 
          p: 3,
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          bgcolor: COLORS.white,
          borderRadius: 3,
          boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
          border: `1px solid ${COLORS.lightAccent}`,
          overflow: 'hidden',
          position: 'relative',
          '&::before': {
            content: '""',
            position: 'absolute',
            top: 0,
            left: 0,
            width: '6px',
            height: '100%',
            backgroundColor: COLORS.primary,
            transition: 'all 0.3s ease'
          },
          '&:hover::before': {
            width: '100%',
            opacity: 0.05
          }
        }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
            <motion.div variants={iconVariants}>
              <Box sx={{ 
                bgcolor: COLORS.primary,
                color: COLORS.white,
                p: 1.5,
                borderRadius: '16px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: `0 4px 12px ${COLORS.primary}40`,
                width: 48,
                height: 48
              }}>
                {icon}
              </Box>
            </motion.div>
            <IconButton 
              size="small" 
              sx={{ 
                color: COLORS.black,
                '&:hover': { bgcolor: `${COLORS.lightAccent}30` }
              }}
            >
              <MoreVertIcon />
            </IconButton>
          </Box>
          <Typography variant="h4" sx={{ fontWeight: 700, color: COLORS.black, mb: 1 }}>
            {value}
          </Typography>
          <Typography variant="body2" sx={{ color: COLORS.black, opacity: 0.7, mb: 2 }}>
            {title}
          </Typography>
          {trend && (
            <motion.div variants={trendVariants}>
              <Box sx={{ 
                mt: 'auto',
                display: 'flex', 
                alignItems: 'center',
                bgcolor: `${COLORS.lightAccent}30`,
                color: COLORS.darkAccent,
                px: 1.5,
                py: 0.7,
                borderRadius: 2,
                width: 'fit-content',
                fontSize: '0.75rem'
              }}>
                <TrendingUpIcon sx={{ fontSize: '1rem', mr: 0.5 }} />
                <Typography variant="caption" sx={{ fontWeight: 600 }}>+{trend}% from last month</Typography>
              </Box>
            </motion.div>
          )}
        </Card>
      </motion.div>
    );
  };

  const handleDownload = () => {
    const doc = new jsPDF({ orientation: "portrait", unit: "pt", format: "a4" });
    const pageWidth = doc.internal.pageSize.getWidth();

    doc.setFontSize(20);
    doc.text('GruhaSvaadh Dashboard Report', pageWidth/2, 40, { align: 'center' });
    doc.setFontSize(12);
    doc.text(`Generated on: ${new Date().toLocaleDateString()}`, pageWidth/2, 60, { align: 'center' });

    const statsData = [
      ['Metric', 'Value'],
      ['Total Users', stats.users],
      ['Service Providers', stats.providers],
      ['Total Bookings', stats.bookings],
      ['Total Revenue', `₹${stats.revenue.toLocaleString()}`]
    ];

    doc.autoTable({
      startY: 80,
      head: [statsData[0]],
      body: statsData.slice(1),
      theme: 'grid',
      headStyles: { 
        fillColor: COLORS.primary,
        textColor: COLORS.white
      },
      styles: {
        cellPadding: 6,
        fontSize: 10,
        valign: 'middle'
      }
    });

    doc.save(`GruhaSvaadh_Report_${new Date().toLocaleDateString().replace(/\//g, '-')}.pdf`);
  };

  const sidebarVariants = {
    open: { width: 240 },
    closed: { width: 72 }
  };

  const contentVariants = {
    open: { marginLeft: 0 },
    closed: { marginLeft: '-72px' }
  };

  const pageTransition = {
    type: "spring",
    stiffness: 100,
    damping: 20
  };

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: COLORS.white, overflow: 'hidden' }}>
      {/* Loading Overlay */}
      <AnimatePresence>
        {isLoading && (
          <motion.div
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: COLORS.white,
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              zIndex: 9999
            }}
          >
            <motion.div
              animate={{
                scale: [1, 1.2, 1],
                rotate: [0, 180, 360],
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                ease: "easeInOut"
              }}
            >
              <Box
                sx={{
                  width: 80,
                  height: 80,
                  borderRadius: '50%',
                  background: `linear-gradient(135deg, ${COLORS.primary}, ${COLORS.darkAccent})`,
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                }}
              >
                <DashboardIcon sx={{ color: COLORS.white, fontSize: 40 }} />
              </Box>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <motion.div
        initial={false}
        animate={sidebarOpen ? "open" : "closed"}
        variants={sidebarVariants}
        style={{
          backgroundColor: COLORS.black,
          color: COLORS.white,
          display: 'flex',
          flexDirection: 'column',
          padding: '24px 0',
          position: 'relative',
          zIndex: 2,
          boxShadow: '2px 0 12px rgba(0,0,0,0.1)',
          borderRadius: '0 20px 20px 0',
          overflow: 'hidden'
        }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      >
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.5 }}
          style={{ 
            display: 'flex', 
            justifyContent: sidebarOpen ? 'flex-start' : 'center',
            alignItems: 'center',
            padding: sidebarOpen ? '0 24px' : '0',
            marginBottom: 24
          }}
        >
          {sidebarOpen ? (
            <Typography variant="h5" sx={{ 
              fontWeight: 700, 
              color: COLORS.white,
              background: `linear-gradient(90deg, ${COLORS.primary}, ${COLORS.lightAccent})`,
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              letterSpacing: 1
            }}>
              GruhaSvaadh
            </Typography>
          ) : (
            <Avatar sx={{ 
              bgcolor: COLORS.primary,
              width: 40,
              height: 40,
              fontWeight: 700
            }}>
              G
            </Avatar>
          )}
        </motion.div>

        <List sx={{ px: sidebarOpen ? 2 : 0 }}>
          {menuItems.map((item, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 * index + 0.3, duration: 0.5 }}
            >
              <ListItem 
                onClick={() => navigate(item.path)}
                sx={{
                  borderRadius: 2,
                  mb: 1,
                  px: sidebarOpen ? 2 : '16px',
                  py: 1.5,
                  justifyContent: sidebarOpen ? 'flex-start' : 'center',
                  transition: 'all 0.3s',
                  cursor: 'pointer',
                  position: 'relative',
                  overflow: 'hidden',
                  '&::before': {
                    content: '""',
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: '100%',
                    background: `linear-gradient(90deg, ${COLORS.primary}20, transparent)`,
                    opacity: 0,
                    transition: 'opacity 0.3s ease'
                  },
                  '&:hover': {
                    backgroundColor: 'rgba(255,255,255,0.1)'
                  },
                  '&:hover::before': {
                    opacity: 1
                  },
                  ...(item.path === '/admin-dashboard' && {
                    backgroundColor: COLORS.primary,
                    '&:hover': {
                      backgroundColor: COLORS.darkAccent
                    }
                  })
                }}
              >
                <Tooltip title={!sidebarOpen ? item.text : ""} placement="right">
                  <Box sx={{ 
                    display: 'flex', 
                    alignItems: 'center',
                    width: '100%'
                  }}>
                    {React.cloneElement(item.icon, { 
                      sx: { 
                        color: item.path === '/admin-dashboard' ? COLORS.white : COLORS.lightAccent,
                        fontSize: 24,
                        transition: 'transform 0.2s',
                        '&:hover': { transform: 'scale(1.1)' }
                      } 
                    })}
                    {sidebarOpen && (
                      <motion.div
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.3 }}
                      >
                        <ListItemText 
                          primary={item.text} 
                          sx={{ 
                            ml: 2, 
                            '& span': { 
                              fontWeight: 500,
                              whiteSpace: 'nowrap',
                              color: item.path === '/admin-dashboard' ? COLORS.white : COLORS.white,
                              opacity: item.path === '/admin-dashboard' ? 1 : 0.7
                            } 
                          }} 
                        />
                      </motion.div>
                    )}
                  </Box>
                </Tooltip>
              </ListItem>
            </motion.div>
          ))}
        </List>

        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            style={{ marginTop: 'auto', padding: '16px 24px' }}
          >
            <Divider sx={{ bgcolor: 'rgba(255,255,255,0.1)', my: 2 }} />
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <Avatar sx={{ 
                bgcolor: COLORS.primary, 
                width: 36, 
                height: 36,
                mr: 2
              }}>
                {cookie?.name?.charAt(0).toUpperCase()}
              </Avatar>
              <Box>
                <Typography variant="body2" sx={{ color: COLORS.white, fontWeight: 600 }}>
                  {cookie?.name}
                </Typography>
                <Typography variant="caption" sx={{ color: COLORS.white, opacity: 0.6 }}>
                  Administrator
                </Typography>
              </Box>
            </Box>
          </motion.div>
        )}
      </motion.div>

      {/* Main Content */}
      <motion.div
        initial={false}
        animate={sidebarOpen ? "open" : "closed"}
        variants={contentVariants}
        transition={pageTransition}
        style={{
          flex: 1,
          overflow: 'auto',
          backgroundColor: '#f8f9fa',
          padding: '24px'
        }}
      >
        <Container maxWidth="xl" sx={{ py: 0 }}>
          {/* Header */}
          <motion.div
            ref={headerRef}
            variants={fadeInUp}
            initial="hidden"
            animate={headerInView ? "visible" : "hidden"}
          >
            <Paper sx={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'center', 
              mb: 4,
              p: 3,
              bgcolor: COLORS.white,
              borderRadius: 3,
              boxShadow: '0 4px 20px rgba(0,0,0,0.05)',
              overflow: 'hidden',
              position: 'relative',
              '&::after': {
                content: '""',
                position: 'absolute',
                top: 0,
                right: 0,
                width: '30%',
                height: '100%',
                background: `linear-gradient(90deg, transparent, ${COLORS.lightAccent}10)`,
                zIndex: 0
              }
            }}>
              <Box sx={{ display: 'flex', alignItems: 'center', zIndex: 1 }}>
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ 
                    type: "spring",
                    stiffness: 260,
                    damping: 20,
                    delay: 0.2 
                  }}
                >
                  <Avatar sx={{ 
                    bgcolor: COLORS.primary, 
                    width: 64, 
                    height: 64, 
                    mr: 3,
                    color: COLORS.white,
                    fontWeight: 600,
                    boxShadow: `0 4px 14px ${COLORS.primary}60`
                  }}>
                    {cookie?.name?.charAt(0).toUpperCase()}
                  </Avatar>
                </motion.div>
                <Box>
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3, duration: 0.5 }}
                  >
                    <Typography variant="h4" sx={{ 
                      fontWeight: 800, 
                      color: COLORS.black,
                      mb: 0.5,
                      background: `linear-gradient(90deg, ${COLORS.black}, ${COLORS.primary})`,
                      WebkitBackgroundClip: 'text',
                      WebkitTextFillColor: 'transparent',
                    }}>
                      Welcome back, {cookie?.name}
                    </Typography>
                  </motion.div>
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4, duration: 0.5 }}
                  >
                    <Typography variant="body1" sx={{ color: COLORS.black, opacity: 0.7 }}>
                      Here's your dashboard overview
                    </Typography>
                  </motion.div>
                </Box>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', zIndex: 1 }}>
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.5, duration: 0.3 }}
                >
                  <Tooltip title="Provider Requests">
                    <IconButton 
                      onClick={() => setNotificationModalOpen(true)}
                      sx={{ 
                        mr: 2,
                        bgcolor: `${COLORS.lightAccent}20`,
                        '&:hover': { bgcolor: `${COLORS.lightAccent}40` }
                      }}
                    >
                      <Badge badgeContent={providerRequests.length} color="error">
                        <NotificationsIcon sx={{ color: COLORS.primary }} />
                      </Badge>
                    </IconButton>
                  </Tooltip>
                </motion.div>
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.6, duration: 0.3 }}
                >
                  <Tooltip title="Refresh Data">
                    <IconButton 
                      onClick={fetchDashboardData} 
                      sx={{ 
                        mr: 2,
                        bgcolor: `${COLORS.lightAccent}20`,
                        '&:hover': { bgcolor: `${COLORS.lightAccent}40` }
                      }}
                    >
                      <RefreshIcon sx={{ color: COLORS.primary }} />
                    </IconButton>
                  </Tooltip>
                </motion.div>
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.7, duration: 0.5 }}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Button
                    variant="contained"
                    startIcon={<DownloadIcon />}
                    onClick={handleDownload}
                    sx={{ 
                      bgcolor: COLORS.primary,
                      color: COLORS.white,
                      fontWeight: 600,
                      px: 3,
                      py: 1.2,
                      borderRadius: 2,
                      boxShadow: `0 4px 14px ${COLORS.primary}40`,
                      '&:hover': { 
                        bgcolor: COLORS.darkAccent,
                        boxShadow: `0 6px 20px ${COLORS.darkAccent}60`
                      }
                    }}
                  >
                    Export Report
                  </Button>
                </motion.div>
              </Box>
            </Paper>
          </motion.div>

          {/* Stats Cards */}
          <motion.div
            ref={statsRef}
            variants={staggerContainer}
            initial="hidden"
            animate={statsInView ? "visible" : "hidden"}
          >
            <Grid container spacing={3} sx={{ mb: 4 }}>
              {[
                { title: 'Total Users', value: stats.users, icon: <PeopleIcon />, trend: 12 },
                { title: 'Service Providers', value: stats.providers, icon: <WorkIcon />, trend: 8 },
                { title: 'Total Bookings', value: stats.bookings, icon: <BookingsIcon />, trend: 15 },
                { title: 'Total Revenue', value: `₹${stats.revenue.toLocaleString()}`, icon: <MoneyIcon />, trend: 20 }
              ].map((stat, index) => (
                <Grid item xs={12} sm={6} md={3} key={index}>
                  <StatCard {...stat} index={index} />
                </Grid>
              ))}
            </Grid>
          </motion.div>

          {/* Charts Section */}
          <motion.div
            ref={chartRef}
            variants={fadeInUp}
            initial="hidden"
            animate={chartInView ? "visible" : "hidden"}
          >
            <Grid container spacing={3}>
              <Grid item xs={12} lg={8}>
                <Paper sx={{ 
                  p: 3, 
                  borderRadius: 3,
                  bgcolor: COLORS.white,
                  boxShadow: '0 4px 20px rgba(0,0,0,0.05)',
                  height: '100%',
                  overflow: 'hidden',
                  position: 'relative'
                }}>
                  <Box sx={{ 
                    display: 'flex', 
                    justifyContent: 'space-between', 
                    alignItems: 'center',
                    mb: 3
                  }}>
                    <Typography variant="h6" sx={{ 
                      fontWeight: 700,
                      color: COLORS.black,
                      mb: 1
                    }}>
                      Revenue Overview
                    </Typography>
                    <Tabs 
                      value={activeTab} 
                      onChange={(e, v) => setActiveTab(v)}
                      sx={{
                        '& .MuiTab-root': { color: COLORS.black },
                        '& .Mui-selected': { color: COLORS.primary }
                      }}
                    >
                      <Tab label="Weekly" />
                      <Tab label="Monthly" />
                      <Tab label="Yearly" />
                    </Tabs>
                  </Box>
                  <ResponsiveContainer width="100%" height={400}>
                    <AreaChart data={chartData}>
                      <defs>
                        <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor={COLORS.primary} stopOpacity={0.8}/>
                          <stop offset="95%" stopColor={COLORS.primary} stopOpacity={0.1}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke={COLORS.lightAccent} />
                      <XAxis 
                        dataKey="date" 
                        tick={{ fill: COLORS.black, fontSize: 12 }}
                        axisLine={{ stroke: COLORS.lightAccent }}
                      />
                      <YAxis 
                        tick={{ fill: COLORS.black, fontSize: 12 }}
                        tickFormatter={(value) => `₹${(value/1000)}k`}
                        axisLine={{ stroke: COLORS.lightAccent }}
                      />
                      <RechartsTooltip 
                        formatter={(value) => [`₹${value.toLocaleString()}`, 'Revenue']}
                        labelFormatter={(label) => `Date: ${label}`}
                        contentStyle={{
                          background: COLORS.white,
                          border: `1px solid ${COLORS.lightAccent}`,
                          borderRadius: '4px',
                          boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
                        }}
                      />
                      <Area 
                        type="monotone" 
                        dataKey="revenue" 
                        stroke={COLORS.primary} 
                        strokeWidth={2}
                        fill="url(#colorRevenue)" 
                        activeDot={{ 
                          stroke: COLORS.white, 
                          strokeWidth: 2, 
                          r: 6,
                          fill: COLORS.primary
                        }}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </Paper>
              </Grid>

              <Grid item xs={12} lg={4}>
                <Paper sx={{ 
                  p: 3, 
                  borderRadius: 3,
                  bgcolor: COLORS.white,
                  boxShadow: '0 4px 20px rgba(0,0,0,0.05)',
                  height: '100%'
                }}>
                  <Typography variant="h6" sx={{ fontWeight: 700, color: COLORS.black, mb: 3 }}>
                    Recent Bookings
                  </Typography>
                  <List sx={{ p: 0 }}>
                    {stats.recentBookings.map((booking, index) => (
                      <React.Fragment key={index}>
                        <ListItem sx={{ 
                          px: 0,
                          py: 1.5,
                          '&:hover': { 
                            backgroundColor: `${COLORS.lightAccent}30`,
                            borderRadius: '4px'
                          }
                        }}>
                          <ListItemText
                            primary={
                              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                <Typography variant="body2" sx={{ fontWeight: 500 }}>
                                  {new Date(booking.bookingdate).toLocaleDateString()}
                                </Typography>
                                <Typography variant="body2" sx={{ fontWeight: 700, color: COLORS.primary }}>
                                  ₹{parseFloat(booking.bookingprice).toLocaleString()}
                                </Typography>
                              </Box>
                            }
                            secondary={
                              <Typography component="div" variant="body2">
                                <Box sx={{
                                  mt: 1,
                                  display: 'inline-block',
                                  px: 1.5,
                                  py: 0.5,
                                  borderRadius: 1,
                                  fontSize: '0.75rem',
                                  fontWeight: 500,
                                  bgcolor: booking.bookingstatus === 'Completed' ? `${COLORS.primary}20` : `${COLORS.lightAccent}30`,
                                  color: COLORS.black
                                }}>
                                  {booking.bookingstatus}
                                </Box>
                              </Typography>
                            }
                            sx={{ my: 0 }}
                          />
                        </ListItem>
                        {index < stats.recentBookings.length - 1 && (
                          <Divider sx={{ borderColor: `${COLORS.lightAccent}80` }} />
                        )}
                      </React.Fragment>
                    ))}
                  </List>
                </Paper>
              </Grid>
            </Grid>
          </motion.div>
        </Container>
      </motion.div>
      
      {/* Provider Requests Modal */}
      <AnimatePresence>
        <Dialog 
          open={notificationModalOpen} 
          onClose={() => setNotificationModalOpen(false)}
          maxWidth="md"
          fullWidth
          TransitionComponent={Zoom}
          TransitionProps={{ timeout: 400 }}
          PaperProps={{
            component: motion.div,
            initial: { opacity: 0, scale: 0.9 },
            animate: { opacity: 1, scale: 1 },
            transition: { type: "spring", stiffness: 300, damping: 25 },
            sx: { overflow: 'hidden', borderRadius: 3 }
          }}
        >
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.4 }}
          >
            <DialogTitle sx={{ 
              bgcolor: COLORS.primary, 
              color: COLORS.white,
              fontWeight: 700,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              py: 2.5,
              px: 3,
              borderBottom: `4px solid ${COLORS.darkAccent}`
            }}>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <WorkIcon sx={{ mr: 1.5, fontSize: 28 }} />
                Provider Registration Requests
              </Box>
              <motion.div
                animate={{ scale: [1, 1.1, 1] }}
                transition={{ duration: 1, repeat: 3, repeatType: "reverse" }}
              >
                <Chip 
                  label={`${providerRequests.length} Pending`} 
                  color="error" 
                  size="small" 
                  sx={{ 
                    ml: 2, 
                    fontWeight: 700,
                    px: 1,
                    '& .MuiChip-label': { px: 1 }
                  }}
                />
              </motion.div>
            </DialogTitle>
          </motion.div>
          
          <DialogContent sx={{ py: 3, px: 3 }}>
            {providerRequests.length === 0 ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5 }}
              >
                <Box sx={{ 
                  textAlign: 'center', 
                  py: 6,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  <motion.div
                    animate={pulseAnimation.pulse}
                  >
                    <Box sx={{ 
                      bgcolor: `${COLORS.lightAccent}30`,
                      p: 2,
                      borderRadius: '50%',
                      mb: 2
                    }}>
                      <WorkIcon sx={{ fontSize: 40, color: COLORS.primary }} />
                    </Box>
                  </motion.div>
                  <Typography variant="h6" sx={{ fontWeight: 600, color: COLORS.primary, mb: 1 }}>
                    No Pending Requests
                  </Typography>
                  <Typography variant="body1" color="textSecondary">
                    There are no provider registration requests at this time
                  </Typography>
                </Box>
              </motion.div>
            ) : (
              <Box>
                <AnimatePresence>
                  {requestActionError && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.3 }}
                    >
                      <Alert 
                        severity="error" 
                        sx={{ 
                          mb: 2,
                          borderRadius: 2,
                          boxShadow: '0 2px 8px rgba(211, 47, 47, 0.2)'
                        }}
                      >
                        {requestActionError}
                      </Alert>
                    </motion.div>
                  )}
                  {requestActionSuccess && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.3 }}
                    >
                      <Alert 
                        severity="success" 
                        sx={{ 
                          mb: 2,
                          borderRadius: 2,
                          boxShadow: '0 2px 8px rgba(56, 142, 60, 0.2)'
                        }}
                      >
                        {requestActionSuccess}
                      </Alert>
                    </motion.div>
                  )}
                </AnimatePresence>
                
                <motion.div
                  variants={staggerContainer}
                  initial="hidden"
                  animate="visible"
                >
                  <Grid container spacing={3}>
                    {providerRequests.map((request, index) => (
                      <Grid item xs={12} sm={6} md={4} key={request.id}>
                        <motion.div
                          variants={fadeInUp}
                          custom={index}
                          initial="hidden"
                          animate="visible"
                          whileHover={{ y: -8, transition: { duration: 0.3 } }}
                        >
                          <Card sx={{ 
                            borderRadius: 3, 
                            boxShadow: '0 8px 24px rgba(0,0,0,0.08)',
                            border: `1px solid ${COLORS.lightAccent}`,
                            height: '100%',
                            display: 'flex',
                            flexDirection: 'column',
                            overflow: 'hidden',
                            transition: 'all 0.3s ease',
                            '&:hover': {
                              boxShadow: `0 12px 28px rgba(${parseInt(COLORS.primary.slice(1, 3), 16)}, ${parseInt(COLORS.primary.slice(3, 5), 16)}, ${parseInt(COLORS.primary.slice(5, 7), 16)}, 0.15)`,
                              borderColor: COLORS.primary
                            }
                          }}>
                            <Box sx={{ 
                              p: 2.5, 
                              bgcolor: `${COLORS.lightAccent}30`,
                              borderBottom: `3px solid ${COLORS.primary}20`
                            }}>
                              <Typography variant="h6" sx={{ fontWeight: 700, color: COLORS.primary, mb: 0.5 }}>
                                {request.name}
                              </Typography>
                              <Typography variant="body2" sx={{ color: COLORS.black, opacity: 0.7 }}>
                                {request.email}
                              </Typography>
                              <Chip 
                                label="pending" 
                                size="small" 
                                sx={{ 
                                  mt: 1.5,
                                  bgcolor: `${COLORS.darkAccent}20`,
                                  color: COLORS.darkAccent,
                                  fontWeight: 600,
                                  borderRadius: '4px',
                                  fontSize: '0.7rem',
                                  height: 24
                                }}
                              />
                            </Box>
                            <Box sx={{ p: 2.5, flexGrow: 1 }}>
                              <Typography variant="body2" sx={{ mb: 1, display: 'flex', alignItems: 'center' }}>
                                <strong>Request Date:</strong> 
                                <Box component="span" sx={{ ml: 1 }}>
                                  {new Date(request.requestDate).toLocaleDateString()}
                                </Box>
                              </Typography>
                            </Box>
                            <Divider sx={{ borderColor: `${COLORS.lightAccent}50` }} />
                            <Box sx={{ p: 2.5, display: 'flex', justifyContent: 'space-between' }}>
                              {processingRequest === request.id && requestActionLoading ? (
                                <Box sx={{ display: 'flex', justifyContent: 'center', width: '100%', py: 0.5 }}>
                                  <motion.div
                                    animate={{ rotate: 360 }}
                                    transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
                                  >
                                    <CircularProgress size={28} sx={{ color: COLORS.primary }} />
                                  </motion.div>
                                </Box>
                              ) : (
                                <>
                                  <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} style={{ flex: 1, marginRight: 8 }}>
                                    <Button 
                                      variant="contained" 
                                      fullWidth
                                      onClick={() => handleAcceptRequest(request)}
                                      disabled={!!processingRequest}
                                      sx={{ 
                                        fontWeight: 700,
                                        py: 1.2,
                                        borderRadius: 2,
                                        backgroundColor: '#4caf50',
                                        '&:hover': {
                                          backgroundColor: '#388e3c',
                                          boxShadow: '0 4px 12px rgba(76, 175, 80, 0.3)'
                                        }
                                      }}
                                    >
                                      Accept
                                    </Button>
                                  </motion.div>
                                  <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} style={{ flex: 1, marginLeft: 8 }}>
                                    <Button 
                                      variant="contained" 
                                      fullWidth
                                      onClick={() => handleRejectRequest(request)}
                                      disabled={!!processingRequest}
                                      sx={{ 
                                        fontWeight: 700,
                                        py: 1.2,
                                        borderRadius: 2,
                                        backgroundColor: '#f44336',
                                        '&:hover': {
                                          backgroundColor: '#d32f2f',
                                          boxShadow: '0 4px 12px rgba(244, 67, 54, 0.3)'
                                        }
                                      }}
                                    >
                                      Reject
                                    </Button>
                                  </motion.div>
                                </>
                              )}
                            </Box>
                          </Card>
                        </motion.div>
                      </Grid>
                    ))}
                  </Grid>
                </motion.div>
              </Box>
            )}
          </DialogContent>
          
          <DialogActions sx={{ px: 3, py: 2, borderTop: `1px solid ${COLORS.lightAccent}40` }}>
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Button 
                onClick={() => setNotificationModalOpen(false)} 
                variant="outlined"
                sx={{ 
                  fontWeight: 600, 
                  px: 3,
                  borderColor: COLORS.primary,
                  color: COLORS.primary,
                  borderRadius: 2,
                  '&:hover': {
                    borderColor: COLORS.darkAccent,
                    backgroundColor: `${COLORS.lightAccent}20`
                  }
                }}
              >
                CLOSE
              </Button>
            </motion.div>
          </DialogActions>
        </Dialog>
      </AnimatePresence>
    </Box>
  );
};

export default AdminDashboard;