import React, { useEffect, useState, useRef } from 'react';
import { 
  Container, Typography, Grid, Card, CardMedia, CardContent, CardActions, 
  Button, Box, Dialog, DialogTitle, DialogContent, DialogActions, TextField, 
  IconButton, Snackbar, Alert, CircularProgress, Chip, MenuItem, Select,
  FormControl, InputLabel, InputAdornment, Tooltip, Tabs, Tab, Divider,
  Rating, Skeleton, Paper, Zoom, Fade, useTheme, useMediaQuery
} from '@mui/material';
import { 
  Add as AddIcon, 
  Delete as DeleteIcon, 
  Edit as EditIcon,
  FilterList as FilterIcon,
  Search as SearchIcon,
  Sort as SortIcon,
  Star as StarIcon,
  Visibility as VisibilityIcon,
  Category as CategoryIcon,
  AttachMoney as MoneyIcon
} from '@mui/icons-material';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { useInView } from 'react-intersection-observer';
import logo from '/LogoNBG.png';

const COLORS = {
  black: '#000000',
  white: '#ffffff',
  primary: '#cd9355',
  secondary: '#b45d00',
  background: '#f5f5f5',
  lightPrimary: '#e6c9aa',
  error: '#f44336',
  success: '#4caf50',
  warning: '#ff9800',
  info: '#2196f3'
};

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
      stiffness: 100,
      damping: 15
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

const fadeInVariants = {
  hidden: { opacity: 0 },
  visible: { 
    opacity: 1,
    transition: { duration: 0.5 }
  }
};

const scaleVariants = {
  hover: {
    scale: 1.05,
    boxShadow: '0 8px 20px rgba(205, 147, 85, 0.2)',
    transition: { duration: 0.3 }
  }
};

const ManageServices = () => {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openAdd, setOpenAdd] = useState(false);
  const [openEdit, setOpenEdit] = useState(false);
  const [newService, setNewService] = useState({
    servicename: '',
    servicecategory: '',
    servicedescription: '',
    serviceimage: '',
    serviceprice: '',
    servicerating: ''
  });
  const [editService, setEditService] = useState({
    serviceid: '',
    servicename: '',
    servicecategory: '',
    servicedescription: '',
    serviceimage: '',
    serviceprice: '',
    servicerating: ''
  });
  const [deleteId, setDeleteId] = useState(null);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [sortBy, setSortBy] = useState('name');
  const [categories, setCategories] = useState([]);
  const [updateLoading, setUpdateLoading] = useState(false);
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  const fetchServices = async () => {
    setLoading(true);
    try {
      const res = await axios.get('http://localhost:7000/services');
      setServices(res.data);
      
      // Extract unique categories for filtering
      const uniqueCategories = [...new Set(res.data.map(service => service.servicecategory))];
      setCategories(['all', ...uniqueCategories.filter(Boolean)]);
    } catch (err) {
      console.error('Error fetching services:', err);
      setSnackbar({ open: true, message: 'Failed to fetch services', severity: 'error' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchServices();
  }, []);

  const handleAddService = async () => {
    try {
      // Make sure the image path is just the filename without /public/ prefix
      const imageValue = newService.serviceimage.startsWith('/public/') 
        ? newService.serviceimage.substring(8) 
        : newService.serviceimage;
        
      await axios.post('http://localhost:7000/services', {
        ...newService,
        serviceimage: imageValue,
        serviceprice: parseFloat(newService.serviceprice),
        servicerating: parseFloat(newService.servicerating)
      });
      setSnackbar({ open: true, message: 'Service added successfully', severity: 'success' });
      setOpenAdd(false);
      setNewService({ servicename: '', servicecategory: '', servicedescription: '', serviceimage: '', serviceprice: '', servicerating: '' });
      fetchServices();
    } catch (err) {
      setSnackbar({ open: true, message: 'Failed to add service', severity: 'error' });
    }
  };

  const handleEditService = async () => {
    setUpdateLoading(true);
    try {
      // Validate inputs before submission
      if (!editService.servicename || editService.serviceprice <= 0) {
        setSnackbar({ open: true, message: 'Please fill all required fields correctly', severity: 'warning' });
        setUpdateLoading(false);
        return;
      }
      
      // Normalize the image path consistently
      const imageValue = editService.serviceimage 
        // ? (editService.serviceimage.startsWith('/public/') 
        //     ? editService.serviceimage.substring(8) 
        //     : editService.serviceimage)
        // : '';
        ;
      
      const response = await axios.put(`http://localhost:7000/services/${editService.serviceid}`, {
        ...editService,
        serviceimage: imageValue,
        serviceprice: parseFloat(editService.serviceprice) || 0,
        servicerating: parseFloat(editService.servicerating) || 0
      });
      
      if (response.status === 200) {
        setSnackbar({ open: true, message: 'Service updated successfully', severity: 'success' });
        setOpenEdit(false);
        fetchServices();
      } else {
        throw new Error('Server returned non-success status');
      }
    } catch (err) {
      console.error('Error updating service:', err);
      setSnackbar({ 
        open: true, 
        message: `Failed to update service: ${err.response?.data?.message || err.message}`, 
        severity: 'error' 
      });
    } finally {
      setUpdateLoading(false);
    }
  };
  
  const handleOpenEditDialog = (service) => {
    setEditService({
      serviceid: service.serviceid,
      servicename: service.servicename,
      servicecategory: service.servicecategory,
      servicedescription: service.servicedescription,
      serviceimage: service.serviceimage,
      serviceprice: service.serviceprice,
      servicerating: service.servicerating
    });
    setOpenEdit(true);
  };

  const handleDeleteService = async () => {
    try {
      await axios.delete(`http://localhost:7000/services/${deleteId}`);
      setSnackbar({ open: true, message: 'Service deleted successfully', severity: 'success' });
      setDeleteId(null);
      fetchServices();
    } catch (err) {
      console.error('Error deleting service:', err);
      setSnackbar({ open: true, message: 'Failed to delete service', severity: 'error' });
    }
  };

  // Filter and sort services
  const filteredServices = services
    .filter(service => {
      const matchesSearch = service.servicename.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          service.servicedescription.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = filterCategory === 'all' || service.servicecategory === filterCategory;
      return matchesSearch && matchesCategory;
    })
    .sort((a, b) => {
      if (sortBy === 'name') {
        return a.servicename.localeCompare(b.servicename);
      } else if (sortBy === 'price-low') {
        return parseFloat(a.serviceprice) - parseFloat(b.serviceprice);
      } else if (sortBy === 'price-high') {
        return parseFloat(b.serviceprice) - parseFloat(a.serviceprice);
      } else if (sortBy === 'rating') {
        return parseFloat(b.servicerating) - parseFloat(a.servicerating);
      }
      return 0;
    });

  return (
    <Box sx={{ bgcolor: COLORS.background, minHeight: '100vh', py: 4 }}>
      <Container maxWidth="xl">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
            <Typography variant="h4" sx={{ fontWeight: 700, color: COLORS.black }}>
              Manage Services
            </Typography>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => setOpenAdd(true)}
              sx={{ 
                bgcolor: COLORS.primary, 
                color: COLORS.white, 
                fontWeight: 600, 
                '&:hover': { 
                  bgcolor: COLORS.secondary,
                  transform: 'translateY(-3px)',
                  boxShadow: '0 6px 12px rgba(205, 147, 85, 0.3)'
                },
                transition: 'all 0.3s ease',
                display: { xs: 'flex', md: 'none' }
              }}
            >
              Add Service
            </Button>
          </Box>
        </motion.div>
        
        {/* Search and Filter Controls */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.5 }}
        >
          <Paper elevation={0} sx={{ p: 2, mb: 4, borderRadius: 2, bgcolor: COLORS.white }}>
            <Grid container spacing={2} alignItems="center">
              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  placeholder="Search services..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchIcon sx={{ color: COLORS.primary }} />
                      </InputAdornment>
                    ),
                  }}
                  sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
                />
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <FormControl fullWidth>
                  <Select
                    value={filterCategory}
                    onChange={(e) => setFilterCategory(e.target.value)}
                    startAdornment={
                      <InputAdornment position="start">
                        <CategoryIcon sx={{ color: COLORS.primary }} />
                      </InputAdornment>
                    }
                  >
                    {categories.map((category) => (
                      <MenuItem key={category} value={category}>
                        {category === 'all' ? 'All Categories' : category}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <FormControl fullWidth>
                  <Select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    startAdornment={
                      <InputAdornment position="start">
                        <SortIcon sx={{ color: COLORS.primary }} />
                      </InputAdornment>
                    }
                  >
                    <MenuItem value="name">Name</MenuItem>
                    <MenuItem value="price-low">Price: Low to High</MenuItem>
                    <MenuItem value="price-high">Price: High to Low</MenuItem>
                    <MenuItem value="rating">Rating</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} md={2} sx={{ display: 'flex', justifyContent: { xs: 'center', md: 'flex-end' } }}>
                <Button
                  variant="contained"
                  startIcon={<AddIcon />}
                  onClick={() => setOpenAdd(true)}
                  sx={{ 
                    bgcolor: COLORS.primary, 
                    color: COLORS.white,
                    display: { xs: 'none', md: 'flex' },
                    '&:hover': { 
                      bgcolor: COLORS.secondary,
                      transform: 'translateY(-3px)',
                      boxShadow: '0 6px 12px rgba(205, 147, 85, 0.3)'
                    },
                    transition: 'all 0.3s ease'
                  }}
                >
                  Add Service
                </Button>
              </Grid>
            </Grid>
          </Paper>
        </motion.div>
        {loading ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8 }}
          >
            <Box sx={{ 
              display: 'flex', 
              justifyContent: 'center', 
              flexDirection: 'column', 
              alignItems: 'center', 
              mt: 8,
              p: 5,
              position: 'relative',
              overflow: 'hidden'
            }}>
              {/* Animated particles */}
              {[...Array(12)].map((_, i) => (
                <motion.div
                  key={i}
                  style={{
                    position: 'absolute',
                    width: Math.random() * 10 + 5,
                    height: Math.random() * 10 + 5,
                    borderRadius: '50%',
                    background: `${COLORS.primary}${Math.floor(Math.random() * 50 + 30)}`,
                    top: `${Math.random() * 100}%`,
                    left: `${Math.random() * 100}%`,
                    zIndex: 0
                  }}
                  animate={{
                    x: [0, Math.random() * 100 - 50],
                    y: [0, Math.random() * 100 - 50],
                    opacity: [0, 0.8, 0],
                    scale: [0, 1.5, 0]
                  }}
                  transition={{
                    duration: Math.random() * 3 + 2,
                    repeat: Infinity,
                    repeatType: 'loop',
                    ease: 'easeInOut',
                    delay: Math.random() * 2
                  }}
                />
              ))}
              
              {/* Logo with enhanced animation */}
              <motion.div
                animate={{
                  scale: [1, 1.15, 1],
                  rotate: [0, 8, -8, 0],
                  y: [0, -15, 0]
                }}
                transition={{
                  duration: 3,
                  repeat: Infinity,
                  repeatType: 'loop',
                  ease: 'easeInOut'
                }}
                style={{
                  position: 'relative',
                  zIndex: 2
                }}
              >
                {/* Glow effect behind logo */}
                <motion.div
                  style={{
                    position: 'absolute',
                    width: '100%',
                    height: '100%',
                    borderRadius: '50%',
                    background: `radial-gradient(circle, ${COLORS.primary}50 0%, transparent 70%)`,
                    filter: 'blur(15px)',
                    top: 0,
                    left: 0,
                    zIndex: -1
                  }}
                  animate={{
                    opacity: [0.4, 0.8, 0.4],
                    scale: [0.8, 1.2, 0.8]
                  }}
                  transition={{
                    duration: 3,
                    repeat: Infinity,
                    repeatType: 'loop'
                  }}
                />
                <img 
                  src={logo} 
                  alt="GruhaSvaadh Logo" 
                  style={{ 
                    width: '180px', 
                    height: 'auto', 
                    marginBottom: '1.5rem',
                    filter: 'drop-shadow(0 8px 16px rgba(205, 147, 85, 0.5))'
                  }} 
                />
              </motion.div>
              
              {/* Staggered text animation */}
              <Box sx={{ 
                position: 'relative', 
                height: '50px', 
                mb: 3, 
                zIndex: 2,
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                width: '100%'
              }}>
                <Box sx={{ 
                  display: 'flex', 
                  justifyContent: 'center', 
                  width: '100%',
                  position: 'relative',
                  height: '100%'
                }}>
                  <AnimatePresence>
                    {['Loading', 'services', 'for', 'you'].map((word, i) => (
                      <motion.div
                        key={word}
                        style={{
                          position: 'relative',
                          display: 'inline-block',
                          marginRight: i === 3 ? '0' : '8px',
                          marginLeft: i === 0 ? '0' : '4px'
                        }}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ 
                          opacity: 1, 
                          y: 0,
                          transition: { delay: i * 0.25 }
                        }}
                        exit={{ opacity: 0, y: -20 }}
                        transition={{
                          duration: 0.5,
                          repeat: 1,
                          repeatType: 'reverse',
                          repeatDelay: 2.5
                        }}
                      >
                        <Typography 
                          variant="h5" 
                          sx={{ 
                            fontWeight: 700, 
                            color: i === 0 ? COLORS.primary : COLORS.secondary,
                            display: 'inline-block',
                            letterSpacing: '0.5px',
                            whiteSpace: 'nowrap' // Prevent text wrapping
                          }}
                        >
                          {word}{i === 0 ? '' : i === 3 ? '...' : ' '}
                        </Typography>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </Box>
              </Box>
              
              {/* Enhanced progress indicator */}
              <Box sx={{ 
                position: 'relative', 
                width: '240px', 
                height: '6px',
                borderRadius: '3px',
                backgroundColor: 'rgba(230, 201, 170, 0.2)',
                overflow: 'hidden',
                zIndex: 2,
                mx: 'auto'
              }}>
                {/* Animated gradient progress bar */}
                <motion.div
                  initial={{ x: '-100%' }}
                  animate={{ x: '100%' }}
                  transition={{ 
                    duration: 2.5, 
                    repeat: Infinity,
                    ease: 'easeInOut'
                  }}
                  style={{
                    position: 'absolute',
                    height: '100%',
                    width: '50%',
                    background: `linear-gradient(90deg, 
                      transparent 0%, 
                      ${COLORS.primary} 50%, 
                      transparent 100%
                    )`,
                    borderRadius: '3px'
                  }}
                />
                
                {/* Shimmering effect */}
                <motion.div
                  animate={{
                    opacity: [0, 0.5, 0],
                    x: ['-100%', '100%']
                  }}
                  transition={{
                    duration: 1.5,
                    repeat: Infinity,
                    repeatDelay: 0.5
                  }}
                  style={{
                    position: 'absolute',
                    height: '100%',
                    width: '20%',
                    background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.8), transparent)',
                    borderRadius: '3px'
                  }}
                />
              </Box>
            </Box>
          </motion.div>
        ) : (
          <>
            {filteredServices.length === 0 ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5 }}
              >
                <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', mt: 8 }}>
                  <Typography variant="h6" sx={{ color: COLORS.secondary, mb: 2 }}>
                    No services found matching your criteria
                  </Typography>
                  <Button 
                    variant="outlined" 
                    onClick={() => {
                      setSearchTerm('');
                      setFilterCategory('all');
                      setSortBy('name');
                    }}
                    sx={{ color: COLORS.primary, borderColor: COLORS.primary }}
                  >
                    Clear Filters
                  </Button>
                </Box>
              </motion.div>
            ) : (
              <motion.div
                variants={containerVariants}
                initial="hidden"
                animate="visible"
              >
                <Grid container spacing={3}>
                  <AnimatePresence>
                    {filteredServices.map((service, index) => (
                      <Grid item xs={12} sm={6} md={4} lg={3} key={service.serviceid}>
                        <motion.div
                          variants={itemVariants}
                          initial="hidden"
                          animate="visible"
                          exit="exit"
                          whileHover="hover"
                          custom={index}
                          layoutId={`service-${service.serviceid}`}
                        >
                          <Card 
                            sx={{ 
                              borderRadius: 3, 
                              overflow: 'hidden',
                              height: '100%',
                              display: 'flex',
                              flexDirection: 'column',
                              transition: 'all 0.3s ease',
                              '&:hover': { 
                                boxShadow: `0 8px 24px rgba(${COLORS.primary.replace('#', '').match(/../g).map(hex => parseInt(hex, 16)).join(', ')}, 0.2)`,
                                transform: 'translateY(-8px)'
                              }
                            }}
                          >
                            <Box sx={{ position: 'relative' }}>
                              <CardMedia
                                component="img"
                                height="180"
                                image={service.serviceimage ? 
                                  (service.serviceimage.startsWith('http') ? 
                                    service.serviceimage : 
                                    `/${service.serviceimage}`
                                  ) : 
                                  '/LogoNBG.png'
                                }
                                alt={service.servicename}
                                sx={{ 
                                  transition: 'transform 0.5s ease',
                                  '&:hover': { transform: 'scale(1.05)' },
                                  objectFit: 'cover'
                                }}
                                onError={(e) => {
                                  e.target.onerror = null;
                                  e.target.src = '/LogoNBG.png';
                                }}
                              />
                              <Chip 
                                label={service.servicecategory || 'General'}
                                size="small"
                                sx={{ 
                                  position: 'absolute', 
                                  top: 12, 
                                  right: 12,
                                  bgcolor: `${COLORS.primary}CC`,
                                  color: COLORS.white,
                                  fontWeight: 600,
                                  fontSize: '0.7rem'
                                }} 
                              />
                            </Box>
                            <CardContent sx={{ flexGrow: 1, p: 3 }}>
                              <Typography variant="h6" sx={{ fontWeight: 700, color: COLORS.primary, mb: 1 }}>
                                {service.servicename}
                              </Typography>
                              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                                <Rating 
                                  value={parseFloat(service.servicerating) || 0} 
                                  precision={0.5} 
                                  readOnly 
                                  size="small"
                                />
                                <Typography variant="body2" sx={{ ml: 1, color: COLORS.secondary }}>
                                  ({service.servicerating})
                                </Typography>
                              </Box>
                              <Typography 
                                variant="body2" 
                                sx={{ 
                                  color: COLORS.black, 
                                  opacity: 0.7, 
                                  mb: 2,
                                  display: '-webkit-box',
                                  overflow: 'hidden',
                                  WebkitBoxOrient: 'vertical',
                                  WebkitLineClamp: 3,
                                  height: '4.5em'
                                }}
                              >
                                {service.servicedescription}
                              </Typography>
                              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <Typography variant="h6" sx={{ fontWeight: 700, color: COLORS.secondary }}>
                                  ₹{service.serviceprice}
                                </Typography>
                              </Box>
                            </CardContent>
                            <CardActions sx={{ p: 2, pt: 0, justifyContent: 'space-between' }}>
                              <Tooltip title="Delete Service">
                                <IconButton 
                                  color="error" 
                                  onClick={() => setDeleteId(service.serviceid)}
                                  sx={{ 
                                    '&:hover': { 
                                      bgcolor: 'rgba(244, 67, 54, 0.1)',
                                      transform: 'scale(1.1)'
                                    },
                                    transition: 'all 0.2s ease'
                                  }}
                                >
                                  <DeleteIcon />
                                </IconButton>
                              </Tooltip>
                              <Tooltip title="View & Edit Details">
                                <IconButton 
                                  onClick={() => handleOpenEditDialog(service)}
                                  sx={{ 
                                    color: COLORS.primary,
                                    '&:hover': { 
                                      bgcolor: `${COLORS.primary}20`,
                                      transform: 'scale(1.1)'
                                    },
                                    transition: 'all 0.2s ease'
                                  }}
                                >
                                  <VisibilityIcon />
                                </IconButton>
                              </Tooltip>
                            </CardActions>
                          </Card>
                        </motion.div>
                      </Grid>
                    ))}
                  </AnimatePresence>
                </Grid>
              </motion.div>
            )}
          </>
        )}
        {/* Add Service Dialog */}
        <Dialog 
            open={openAdd} 
            onClose={() => setOpenAdd(false)} 
            maxWidth="sm" 
            fullWidth
            PaperProps={{
              sx: { 
                borderRadius: 3,
                boxShadow: '0 10px 30px rgba(0,0,0,0.1)',
                overflow: 'hidden'
              }
            }}
            TransitionComponent={Zoom}
            TransitionProps={{ 
              timeout: 400,
              mountOnEnter: true,
              unmountOnExit: true
            }}
          >
            <DialogTitle sx={{ 
              bgcolor: COLORS.primary, 
              color: COLORS.white,
              fontWeight: 700,
              py: 2
            }}>
              Add New Service
            </DialogTitle>
            <DialogContent sx={{ p: 3, mt: 1 }}>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
              >
                <Grid container spacing={2}>
                  <Grid item xs={12}>
                    <TextField
                      label="Service Name"
                      fullWidth
                      margin="normal"
                      value={newService.servicename}
                      onChange={e => setNewService({ ...newService, servicename: e.target.value })}
                      InputProps={{
                        sx: { borderRadius: 2 }
                      }}
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <TextField
                      label="Category"
                      fullWidth
                      margin="normal"
                      value={newService.servicecategory}
                      onChange={e => setNewService({ ...newService, servicecategory: e.target.value })}
                      InputProps={{
                        sx: { borderRadius: 2 },
                        startAdornment: (
                          <InputAdornment position="start">
                            <CategoryIcon sx={{ color: COLORS.primary }} />
                          </InputAdornment>
                        ),
                      }}
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <TextField
                      label="Description"
                      fullWidth
                      margin="normal"
                      multiline
                      minRows={3}
                      value={newService.servicedescription}
                      onChange={e => setNewService({ ...newService, servicedescription: e.target.value })}
                      InputProps={{
                        sx: { borderRadius: 2 }
                      }}
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <TextField
                      label="Image URL"
                      fullWidth
                      margin="normal"
                      value={newService.serviceimage}
                      onChange={e => setNewService({ ...newService, serviceimage: e.target.value })}
                      InputProps={{
                        sx: { borderRadius: 2 }
                      }}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      label="Price"
                      type="number"
                      fullWidth
                      margin="normal"
                      value={newService.serviceprice}
                      onChange={e => setNewService({ ...newService, serviceprice: e.target.value })}
                      InputProps={{
                        sx: { borderRadius: 2 },
                        startAdornment: (
                          <InputAdornment position="start">
                            <MoneyIcon sx={{ color: COLORS.primary }} />
                          </InputAdornment>
                        ),
                      }}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      label="Rating"
                      type="number"
                      fullWidth
                      margin="normal"
                      value={newService.servicerating}
                      onChange={e => setNewService({ ...newService, servicerating: e.target.value })}
                      InputProps={{
                        sx: { borderRadius: 2 },
                        startAdornment: (
                          <InputAdornment position="start">
                            <StarIcon sx={{ color: '#FFC107' }} />
                          </InputAdornment>
                        ),
                      }}
                    />
                  </Grid>
                </Grid>
              </motion.div>
            </DialogContent>
            <DialogActions sx={{ px: 3, pb: 3 }}>
              <Button 
                onClick={() => setOpenAdd(false)} 
                sx={{ 
                  color: COLORS.secondary,
                  fontWeight: 600,
                  '&:hover': { bgcolor: `${COLORS.secondary}10` }
                }}
              >
                Cancel
              </Button>
              <Button 
                onClick={handleAddService} 
                variant="contained" 
                sx={{ 
                  bgcolor: COLORS.primary, 
                  color: COLORS.white, 
                  fontWeight: 600,
                  px: 3,
                  py: 1,
                  borderRadius: 2,
                  '&:hover': { 
                    bgcolor: COLORS.secondary,
                    transform: 'translateY(-2px)',
                    boxShadow: '0 6px 10px rgba(205, 147, 85, 0.3)'
                  },
                  transition: 'all 0.3s ease'
                }}
              >
                Add Service
              </Button>
            </DialogActions>
          </Dialog>
        
        {/* Edit Service Dialog */}
        <Dialog 
          open={openEdit} 
          onClose={() => setOpenEdit(false)} 
          maxWidth="sm" 
          fullWidth
          PaperProps={{
            sx: { 
              borderRadius: 3,
              boxShadow: '0 10px 30px rgba(0,0,0,0.1)',
              overflow: 'hidden'
            }
          }}
          TransitionComponent={Zoom}
          TransitionProps={{ 
            timeout: 400,
            mountOnEnter: true,
            unmountOnExit: true
          }}
        >
          <DialogTitle sx={{ 
            bgcolor: COLORS.primary, 
            color: COLORS.white,
            fontWeight: 700,
            py: 2
          }}>
            Edit Service
          </DialogTitle>
          <DialogContent sx={{ p: 3, mt: 1 }}>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
            >
              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <TextField
                    label="Service Name"
                    fullWidth
                    margin="normal"
                    value={editService.servicename}
                    onChange={e => setEditService({ ...editService, servicename: e.target.value })}
                    InputProps={{
                      sx: { borderRadius: 2 }
                    }}
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    label="Category"
                    fullWidth
                    margin="normal"
                    value={editService.servicecategory}
                    onChange={e => setEditService({ ...editService, servicecategory: e.target.value })}
                    InputProps={{
                      sx: { borderRadius: 2 },
                      startAdornment: (
                        <InputAdornment position="start">
                          <CategoryIcon sx={{ color: COLORS.primary }} />
                        </InputAdornment>
                      ),
                    }}
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    label="Description"
                    fullWidth
                    margin="normal"
                    multiline
                    minRows={3}
                    value={editService.servicedescription}
                    onChange={e => setEditService({ ...editService, servicedescription: e.target.value })}
                    InputProps={{
                      sx: { borderRadius: 2 }
                    }}
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    label="Image URL"
                    fullWidth
                    margin="normal"
                    value={editService.serviceimage}
                    onChange={e => setEditService({ ...editService, serviceimage: e.target.value })}
                    InputProps={{
                      sx: { borderRadius: 2 }
                    }}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    label="Price"
                    type="number"
                    fullWidth
                    margin="normal"
                    value={editService.serviceprice}
                    onChange={e => setEditService({ ...editService, serviceprice: e.target.value })}
                    InputProps={{
                      sx: { borderRadius: 2 },
                      startAdornment: (
                        <InputAdornment position="start">
                          <MoneyIcon sx={{ color: COLORS.primary }} />
                        </InputAdornment>
                      ),
                    }}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    label="Rating"
                    type="number"
                    fullWidth
                    margin="normal"
                    value={editService.servicerating}
                    onChange={e => setEditService({ ...editService, servicerating: e.target.value })}
                    InputProps={{
                      sx: { borderRadius: 2 },
                      startAdornment: (
                        <InputAdornment position="start">
                          <StarIcon sx={{ color: COLORS.primary }} />
                        </InputAdornment>
                      ),
                    }}
                  />
                </Grid>
              </Grid>
            </motion.div>
          </DialogContent>
          <DialogActions sx={{ p: 3, pt: 0 }}>
            <Button 
              onClick={() => setOpenEdit(false)} 
              sx={{ 
                color: COLORS.secondary,
                fontWeight: 600,
                '&:hover': { bgcolor: `${COLORS.secondary}10` }
              }}
            >
              Cancel
            </Button>
            <Button 
              onClick={handleEditService} 
              variant="contained" 
              disabled={updateLoading}
              sx={{ 
                bgcolor: COLORS.primary, 
                color: COLORS.white, 
                fontWeight: 600,
                '&:hover': { bgcolor: COLORS.secondary },
                minWidth: '100px'
              }}
            >
              {updateLoading ? <CircularProgress size={24} sx={{ color: COLORS.white }} /> : 'Update'}
            </Button>
          </DialogActions>
        </Dialog>

        {/* Delete Confirmation Dialog */}
        <Dialog 
            open={!!deleteId} 
            onClose={() => setDeleteId(null)}
            PaperProps={{
              sx: { 
                borderRadius: 3,
                boxShadow: '0 10px 30px rgba(0,0,0,0.1)',
                overflow: 'hidden'
              }
            }}
            TransitionComponent={Zoom}
            TransitionProps={{ 
              timeout: 300,
              mountOnEnter: true,
              unmountOnExit: true
            }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.2 }}
            >
              <DialogTitle sx={{ 
                color: COLORS.error,
                fontWeight: 700,
                pb: 1
              }}>
                Delete Service
              </DialogTitle>
              <DialogContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <DeleteIcon sx={{ color: COLORS.error, mr: 1, fontSize: 28 }} />
                  <Typography variant="body1" sx={{ fontWeight: 500 }}>
                    Are you sure you want to delete this service?
                  </Typography>
                </Box>
                <Typography variant="body2" sx={{ color: COLORS.black, opacity: 0.6, mt: 1 }}>
                  This action cannot be undone. The service will be permanently removed from the system.
                </Typography>
              </DialogContent>
              <DialogActions sx={{ px: 3, pb: 3 }}>
                <Button 
                  onClick={() => setDeleteId(null)} 
                  sx={{ 
                    color: COLORS.secondary,
                    fontWeight: 600,
                    '&:hover': { bgcolor: `${COLORS.secondary}10` }
                  }}
                >
                  Cancel
                </Button>
                <Button 
                  onClick={handleDeleteService} 
                  color="error" 
                  variant="contained"
                  sx={{
                    fontWeight: 600,
                    px: 3,
                    py: 1,
                    borderRadius: 2,
                    '&:hover': { 
                      bgcolor: '#d32f2f',
                      transform: 'translateY(-2px)',
                      boxShadow: '0 6px 10px rgba(244, 67, 54, 0.3)'
                    },
                    transition: 'all 0.3s ease'
                  }}
                >
                  Delete
                </Button>
              </DialogActions>
            </motion.div>
          </Dialog>
        <Snackbar open={snackbar.open} autoHideDuration={3000} onClose={() => setSnackbar({ ...snackbar, open: false })}>
          <Alert onClose={() => setSnackbar({ ...snackbar, open: false })} severity={snackbar.severity} sx={{ width: '100%' }}>
            {snackbar.message}
          </Alert>
        </Snackbar>
      </Container>
    </Box>
  );
};

export default ManageServices;