import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { motion } from 'framer-motion';
import {
  Grid,
  Card,
  CardMedia,
  CardContent,
  Typography,
  Button,
  Container,
  TextField,
  MenuItem,
  CircularProgress,
  Box,
  Chip,
  Pagination,
  InputAdornment // Add this import
} from '@mui/material';
import {
  Search as SearchIcon,
  Star as StarIcon
} from '@mui/icons-material';
import LoadingScreen from '../components/LoadingScreen';

// Color Palette
const COLORS = {
  primary: '#2A2D43',
  secondary: '#F8F5F2',
  accent: '#E6B17E',
  darkAccent: '#B45D00',
  light: '#FFFFFF',
  text: '#333333',
  lightText: '#777777',
  border: '#E0E0E0'
};

// Animation Variants
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.2
    }
  }
};

const cardVariants = {
  hidden: { opacity: 0, y: 50 },
  visible: (i) => ({
    opacity: 1,
    y: 0,
    transition: {
      delay: i * 0.05,
      duration: 0.5,
      type: 'spring',
      stiffness: 80
    }
  }),
  hover: {
    y: -10,
    boxShadow: '0 15px 30px rgba(0,0,0,0.12)'
  }
};

const ServiceCard = ({ service, navigate, index }) => (
  <motion.div
    custom={index}
    variants={cardVariants}
    initial="hidden"
    animate="visible"
    whileHover="hover"
    style={{ height: '100%' }}
  >
    <Card sx={{
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
      borderRadius: 3,
      overflow: 'hidden',
      border: `1px solid ${COLORS.border}`,
      transition: 'all 0.3s ease',
      '&:hover': {
        borderColor: COLORS.accent
      }
    }}>
      <CardMedia
        component="img"
        image={service.image}
        alt={service.name}
        sx={{
          height: 240,
          objectFit: 'cover',
          objectPosition: 'center'
        }}
      />
      
      <CardContent sx={{ flexGrow: 1, p: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
          <Chip 
            label={service.category} 
            size="small" 
            sx={{ 
              backgroundColor: `${COLORS.accent}20`,
              color: COLORS.darkAccent,
              fontWeight: 600
            }} 
          />
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <StarIcon sx={{ color: '#FFC107', fontSize: '1.2rem', mr: 0.5 }} />
            <Typography variant="body2" sx={{ fontWeight: 600 }}>
              {service.rating}
            </Typography>
          </Box>
        </Box>
        
        <Typography variant="h6" sx={{ 
          fontWeight: 700,
          mb: 1,
          color: COLORS.primary,
          minHeight: '3em'
        }}>
          {service.name}
        </Typography>
        
        <Typography variant="body2" sx={{ 
          color: COLORS.lightText,
          mb: 2,
          minHeight: '4.5em'
        }}>
          {service.description.length > 100 
            ? `${service.description.substring(0, 100)}...` 
            : service.description}
        </Typography>
        
        <Typography variant="h6" sx={{ 
          fontWeight: 800,
          color: COLORS.darkAccent,
          mb: 2
        }}>
          {service.price}
        </Typography>
        
        <Button
          fullWidth
          variant="contained"
          onClick={() => navigate(`/services/${service.id}`)}
          sx={{
            backgroundColor: COLORS.accent,
            color: COLORS.light,
            fontWeight: 700,
            py: 1.5,
            borderRadius: 2,
            '&:hover': {
              backgroundColor: COLORS.darkAccent
            }
          }}
        >
          Book Now
        </Button>
      </CardContent>
    </Card>
  </motion.div>
);

const Explore = () => {
  const [services, setServices] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortOrder, setSortOrder] = useState('default');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const navigate = useNavigate();

  const itemsPerPage = 8;

  useEffect(() => {
    const fetchServices = async () => {
      try {
        setLoading(true);
        const response = await axios.get('http://localhost:7000/services');
        const data = response.data.map(service => ({
          id: service.serviceid,
          name: service.servicename,
          image: service.serviceimage || 'https://source.unsplash.com/random/400x300/?service',
          rating: service.servicerating || (4 + Math.random()).toFixed(1),
          description: service.servicedescription || 'Professional service with excellent quality and customer satisfaction.',
          price: `$${parseInt(service.serviceprice || '50') + Math.floor(Math.random() * 50)}`,
          category: service.servicecategory || 'general'
        }));
        setServices(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchServices();
  }, []);

  const getCategories = () => {
    const categories = new Set(services.map(service => service.category));
    return ['all', ...Array.from(categories)].sort();
  };

  const sortServices = (servicesToSort) => {
    const sorted = [...servicesToSort];
    switch (sortOrder) {
      case 'lowToHigh':
        return sorted.sort((a, b) => 
          parseInt(a.price.replace(/\D/g, '')) - parseInt(b.price.replace(/\D/g, '')));
      case 'highToLow':
        return sorted.sort((a, b) => 
          parseInt(b.price.replace(/\D/g, '')) - parseInt(a.price.replace(/\D/g, '')));
      case 'rating':
        return sorted.sort((a, b) => parseFloat(b.rating) - parseFloat(a.rating));
      default:
        return sorted;
    }
  };

  const filteredServices = sortServices(
    services.filter(service =>
      (selectedCategory === 'all' || service.category === selectedCategory) &&
      (service.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      service.description.toLowerCase().includes(searchTerm.toLowerCase()))
  ));

  const pageCount = Math.ceil(filteredServices.length / itemsPerPage);
  const paginatedServices = filteredServices.slice(
    (page - 1) * itemsPerPage,
    page * itemsPerPage
  );

  if (loading) {
    return <LoadingScreen message="Loading explore page..." />;
  }

  if (error) {
    return (
      <Box sx={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        minHeight: '80vh',
        flexDirection: 'column',
        textAlign: 'center',
        p: 3
      }}>
        <Typography variant="h5" color="error" sx={{ mb: 2 }}>
          Error Loading Services
        </Typography>
        <Typography variant="body1" sx={{ mb: 3 }}>
          {error}
        </Typography>
        <Button 
          variant="contained" 
          onClick={() => window.location.reload()}
          sx={{
            backgroundColor: COLORS.accent,
            '&:hover': { backgroundColor: COLORS.darkAccent }
          }}
        >
          Try Again
        </Button>
      </Box>
    );
  }

  return (
    <Container maxWidth="xl" sx={{ py: 6 }}>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
      >
        <Typography variant="h3" component="h1" sx={{
          fontWeight: 800,
          mb: 1,
          color: COLORS.primary,
          textAlign: 'center'
        }}>
          Discover Our Services
        </Typography>
        
        <Typography variant="body1" sx={{
          color: COLORS.lightText,
          textAlign: 'center',
          maxWidth: 700,
          mx: 'auto',
          mb: 6
        }}>
          Find the perfect service for your needs from our curated selection of professional offerings.
        </Typography>
      </motion.div>

      <Box sx={{ 
        backgroundColor: COLORS.light,
        borderRadius: 2,
        p: 3,
        boxShadow: '0 4px 20px rgba(0,0,0,0.05)',
        mb: 4,
        border: `1px solid ${COLORS.border}`
      }}>
        <Grid container spacing={2}>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              variant="outlined"
              placeholder="Search services..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon color="action" />
                  </InputAdornment>
                ),
                sx: {
                  borderRadius: 1,
                  backgroundColor: COLORS.secondary
                }
              }}
            />
          </Grid>
          
          <Grid item xs={12} sm={6} md={3}>
            <TextField
              select
              fullWidth
              variant="outlined"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              label="Category"
              InputProps={{
                sx: {
                  borderRadius: 1,
                  backgroundColor: COLORS.secondary
                }
              }}
            >
              {getCategories().map((category) => (
                <MenuItem key={category} value={category}>
                  {category.charAt(0).toUpperCase() + category.slice(1)}
                </MenuItem>
              ))}
            </TextField>
          </Grid>
          
          <Grid item xs={12} sm={6} md={3}>
            <TextField
              select
              fullWidth
              variant="outlined"
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
              label="Sort By"
              InputProps={{
                sx: {
                  borderRadius: 1,
                  backgroundColor: COLORS.secondary
                }
              }}
            >
              <MenuItem value="default">Default</MenuItem>
              <MenuItem value="lowToHigh">Price: Low to High</MenuItem>
              <MenuItem value="highToLow">Price: High to Low</MenuItem>
              <MenuItem value="rating">Highest Rated</MenuItem>
            </TextField>
          </Grid>
        </Grid>
      </Box>

      {filteredServices.length === 0 ? (
        <Box sx={{ textAlign: 'center', padding: '40px 0' }}>
          <Typography variant="h5" sx={{ mb: 2, color: COLORS.text }}>
            No services found
          </Typography>
          <Typography variant="body1" sx={{ color: COLORS.lightText, mb: 3 }}>
            Try adjusting your search or filters
          </Typography>
          <Button 
            variant="outlined" 
            onClick={() => {
              setSearchTerm('');
              setSelectedCategory('all');
              setSortOrder('default');
              setPage(1);
            }}
            sx={{
              borderColor: COLORS.accent,
              color: COLORS.accent,
              '&:hover': {
                borderColor: COLORS.darkAccent,
                color: COLORS.darkAccent
              }
            }}
          >
            Reset Filters
          </Button>
        </Box>
      ) : (
        <>
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            <Grid container spacing={4}>
              {paginatedServices.map((service, index) => (
                <Grid item key={service.id} xs={12} sm={6} md={4} lg={3}>
                  <ServiceCard service={service} navigate={navigate} index={index} />
                </Grid>
              ))}
            </Grid>
          </motion.div>

          {pageCount > 1 && (
            <Box sx={{ 
              display: 'flex', 
              justifyContent: 'center', 
              mt: 6
            }}>
              <Pagination
                count={pageCount}
                page={page}
                onChange={(e, value) => setPage(value)}
                shape="rounded"
                color="primary"
                size="large"
                sx={{
                  '& .MuiPaginationItem-root.Mui-selected': {
                    backgroundColor: COLORS.accent,
                    color: COLORS.light,
                    '&:hover': {
                      backgroundColor: COLORS.darkAccent
                    }
                  }
                }}
              />
            </Box>
          )}
        </>
      )}
    </Container>
  );
};

export default Explore;