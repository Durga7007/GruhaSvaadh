import React, { useRef, useEffect } from 'react';
import { Box, Typography, Button, Grid, Card, CardContent, CardMedia, Container, IconButton } from '@mui/material';
import { useNavigate } from 'react-router-dom'; // Import useNavigate
import ArrowBackIosIcon from '@mui/icons-material/ArrowBackIos';
import ArrowForwardIosIcon from '@mui/icons-material/ArrowForwardIos';
import StarIcon from '@mui/icons-material/Star';
import Footer from '../components/Footer';
import Banner from '../components/Banner';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { motion } from 'framer-motion';
import './home.css'; // Import the CSS file
import LoadingScreen from '../components/LoadingScreen';

const colorPalette = {
  primary: '#000000',
  secondary: '#ffffff',
  accent1: '#e6c9aa',
  accent2: '#cd9355',
  accent3: '#b45d00',
};

const images = [
  'kitchendeepcleaning.jpg',
  'acservice.jpg',
  'waterpurifier.png',
  'carpetcleaning.jpg'
];
//before css
const Home = () => {
  const scrollRef2 = useRef(null);
  const scrollRef1 = useRef(null);
  const navigate = useNavigate();
  const [services, setServices] = React.useState([]);
  const [repairServices, setRepairServices] = React.useState([]);
  const [featuredServices, setFeaturedServices] = React.useState([]);
  const [items, setItems] = React.useState([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    const fetchServices = async () => {
      try {
        const response = await axios.get('http://localhost:7000/services');
        const data = response.data;
  
        // Map MySQL attributes to frontend expected names
        const allServices = data.map(service => ({
          id: service.serviceid,
          name: service.servicename,
          image: service.serviceimage,
          rating: service.servicerating,
          description: service.servicedescription,
          price: service.serviceprice,
          category: service.servicecategory,
        }));
        
        // Function to get random services
        const getRandomServices = (services, count) => {
          const shuffled = [...services].sort(() => 0.5 - Math.random());
          return shuffled.slice(0, count);
        };
  
        // Set random services instead of fixed ranges
        setServices(getRandomServices(allServices, 8));
        setRepairServices(allServices.filter(s => s.id >= 9 && s.id <= 18));
        setFeaturedServices(allServices.filter(s => s.id >= 19 && s.id <= 23));
        setItems(allServices.filter(s => s.id >= 24 && s.id <= 38));
      } catch (error) {
        console.error('Error fetching services:', error);
      } finally {
        setLoading(false);
      }
    };
  
    fetchServices();
  }, []);
  
  const scroll2 = (direction) => {
    if (scrollRef2.current) {
      scrollRef2.current.scrollBy({ left: direction * 300, behavior: 'smooth' });
    }
  };
  const scroll1 = (direction) => {
    if (scrollRef1.current) {
      scrollRef1.current.scrollBy({ left: direction * 300, behavior: 'smooth' });
    }
  };

  const handleServiceClick = (id) => {
    navigate(/services/+id); // Navigate to /services+id
  };

  return (
    <>
    <Box sx={{ padding: 3, backgroundColor: colorPalette.secondary, color: colorPalette.primary }}>
      {/* Hero Section with Animation */}
      <Box 
        className="hero-section"
        sx={{ 
          textAlign: 'center', 
          marginBottom: 4,
          position: 'relative',
          padding: '80px 20px 40px', // Increased top padding
          backgroundImage: 'url("https://images.unsplash.com/photo-1584622650111-993a426fbf0a?ixlib=rb-4.0.3")',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          borderRadius: '15px',
          minHeight: '90vh', // Added to ensure enough space
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'flex-start', // Align content to top
          alignItems: 'center',
          '&::before': {
            content: '""',
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(255, 255, 255, 0.9)', // Increased opacity
            backdropFilter: 'blur(2px)',
            borderRadius: '15px',
            zIndex: 0
          }
        }}
      >
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          style={{ 
            position: 'relative', 
            zIndex: 1,
            marginBottom: '4rem', // Increased spacing
            marginTop: '2rem'
          }}
        >
          <Typography 
            variant="h1" // Changed to h2 for larger size
            sx={{ 
              fontWeight: 'bold',
              color: colorPalette.primary,
              textShadow: '1px 1px 2px rgba(0,0,0,0.1)',
              fontSize: { xs: '1rem', sm: '2rem', md: '3.5rem' }, // Responsive font size
              maxWidth: '100%',
              margin: '0 auto'
            }}
          >
            Home Services at Your Doorstep
          </Typography>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.3 }}
          style={{ 
            position: 'relative', 
            zIndex: 1,
            width: '100%',
            maxWidth: '1200px' 
          }}
        >
          {/* Services container continues... */}
          <Container
            className='mt-4'
            style={{
              border: `1px solid ${colorPalette.accent2}`,
              textAlign: 'center',
              padding: '30px',
              borderRadius: '15px',
              boxShadow: '0 8px 20px rgba(0, 0, 0, 0.08)',
              background: 'rgba(255, 255, 255, 0.9)',
              backdropFilter: 'blur(10px)'
            }}
          >
            <Typography 
              variant='h5' 
              style={{ 
                marginBottom: '30px', 
                fontWeight: 'bold',
                color: colorPalette.accent3
              }}
            >
              What are you looking for?
            </Typography>
            <Grid container spacing={3} justifyContent='center'>
              {services.map((service, index) => (
                <Grid item xs={12} sm={6} md={3} key={index}>
                  <motion.div
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: index * 0.1 }}
                  >
                    <Card 
                      style={{ 
                        padding: '15px', 
                        textAlign: 'center', 
                        borderRadius: '12px',
                        boxShadow: '0 6px 15px rgba(0, 0, 0, 0.1)',
                        height: '320px', // <-- Set fixed height
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between'
                      }}
                    >
                      <CardMedia
                        component='img'
                        image={service.image}
                        alt={service.name}
                        style={{ 
                          height: '120px', 
                          marginBottom: '12px',
                          borderRadius: '8px',
                          objectFit: 'cover'
                        }}
                      />
                      <Typography 
                        variant='subtitle1' 
                        style={{ 
                          fontWeight: 'bold',
                          marginBottom: '10px',
                          color: colorPalette.accent3
                        }}
                      >
                        {service.name}
                      </Typography>
                      <Button 
                        variant='contained' 
                        color='primary' 
                        size='medium' 
                        style={{ 
                          marginTop: '8px',
                          background: `linear-gradient(45deg, ${colorPalette.accent3} 30%, ${colorPalette.accent2} 90%)`,
                          boxShadow: '0 5px 15px rgba(205, 147, 85, .3)',
                          borderRadius: '25px',
                          padding: '10px 25px',
                          position: 'relative',
                          overflow: 'hidden',
                          transition: 'all 0.3s ease',
                          fontWeight: 'bold',
                          letterSpacing: '0.5px',
                          textTransform: 'none'
                        }}
                        onClick={() => handleServiceClick(service.id)}
                      >
                        View Details
                      </Button>
                    </Card>
                  </motion.div>
                </Grid>
              ))}
            </Grid>
          </Container>
        </motion.div>
      </Box>

      {/* Stats Section with Animation */}
      <Box 
        sx={{ 
          backgroundColor: colorPalette.accent2, 
          padding: 6, 
          textAlign: 'center', 
          marginBottom: 4,
          borderRadius: '15px',
          boxShadow: '0 10px 30px rgba(180, 93, 0, 0.2)',
          background: `linear-gradient(135deg, ${colorPalette.accent2} 0%, ${colorPalette.accent3} 100%)`,
          position: 'relative',
          overflow: 'hidden'
        }}
      >
        {/* Background animated elements */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, margin: "-100px" }}
          style={{
            position: 'absolute',
            width: '150px',
            height: '150px',
            borderRadius: '50%',
            background: 'rgba(255, 255, 255, 0.1)',
            top: '-50px',
            left: '10%',
          }}
          animate={{
            x: [0, 30, 0],
            y: [0, 20, 0],
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        />
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, margin: "-100px" }}
          style={{
            position: 'absolute',
            width: '100px',
            height: '100px',
            borderRadius: '50%',
            background: 'rgba(255, 255, 255, 0.1)',
            bottom: '-30px',
            right: '15%',
          }}
          animate={{
            x: [0, -20, 0],
            y: [0, -15, 0],
          }}
          transition={{
            duration: 6,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        />

        <Grid container spacing={5} justifyContent="center">
          <Grid item>
            <motion.div
              initial={{ opacity: 0, scale: 0.5 }}
              whileInView={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8 }}
              viewport={{ once: true, margin: "-100px" }}
            >
              <motion.div
                whileHover={{ scale: 1.1 }}
                transition={{ type: "spring", stiffness: 400, damping: 10 }}
              >
                <Box sx={{ 
                  backgroundColor: 'rgba(255, 255, 255, 0.15)', 
                  padding: 3, 
                  borderRadius: '12px',
                  backdropFilter: 'blur(5px)',
                  boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)'
                }}>
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2, duration: 0.5 }}
                    viewport={{ once: true, margin: "-100px" }}
                  >
                    <Typography variant="h3" sx={{ fontWeight: 'bold', color: colorPalette.secondary, marginBottom: 1 }}>
                      4.8
                    </Typography>
                    <Typography variant="subtitle1" sx={{ color: colorPalette.secondary, fontWeight: 'medium' }}>
                      Service Rating
                    </Typography>
                  </motion.div>
                </Box>
              </motion.div>
            </motion.div>
          </Grid>
          
          <Grid item>
            <motion.div
              initial={{ opacity: 0, scale: 0.5 }}
              whileInView={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              viewport={{ once: true, margin: "-100px" }}
            >
              <motion.div
                whileHover={{ scale: 1.1 }}
                transition={{ type: "spring", stiffness: 400, damping: 10 }}
              >
                <Box sx={{ 
                  backgroundColor: 'rgba(255, 255, 255, 0.15)', 
                  padding: 3, 
                  borderRadius: '12px',
                  backdropFilter: 'blur(5px)',
                  boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)'
                }}>
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4, duration: 0.5 }}
                    viewport={{ once: true, margin: "-100px" }}
                  >
                    <Typography variant="h3" sx={{ fontWeight: 'bold', color: colorPalette.secondary, marginBottom: 1 }}>
                      12M+
                    </Typography>
                    <Typography variant="subtitle1" sx={{ color: colorPalette.secondary, fontWeight: 'medium' }}>
                      Customers Globally
                    </Typography>
                  </motion.div>
                </Box>
              </motion.div>
            </motion.div>
          </Grid>
        </Grid>
      </Box>


      {/* Featured Services */}
      <Box sx={{ marginBottom: 4 }}>
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          viewport={{ once: true, margin: "-50px" }}
        >
          <Typography variant="h4" sx={{ fontWeight: 'bold', textAlign: 'center', marginBottom: 3, color: colorPalette.primary }}>
            Featured Services
          </Typography>
        </motion.div>

        <Grid container spacing={3}>
          {/* Left Column: Cards Component with Animations */}
          <Grid item xs={12} md={6}>
            <Grid container spacing={3} justifyContent="center">
              {featuredServices.map((service, index) => (
                <Grid item key={index}>
                  <motion.div
                    initial={{ opacity: 0, x: -50 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    transition={{ 
                      duration: 0.6, 
                      delay: index * 0.2,
                      type: "spring",
                      stiffness: 100
                    }}
                    viewport={{ once: true, margin: "-100px" }}
                    whileHover={{ 
                      scale: 1.05,
                      boxShadow: "0px 10px 25px rgba(180, 93, 0, 0.3)"
                    }}
                  >
                    <Card 
                      sx={{ 
                        width: 300, 
                        backgroundColor: colorPalette.accent3, 
                        borderRadius: "12px",
                        overflow: "hidden",
                        transition: "all 0.3s ease"
                      }} 
                    >
                      <motion.div
                        whileHover={{ scale: 1.1 }}
                        transition={{ duration: 0.5 }}
                      >
                        <CardMedia
                          component="img"
                          height="140"
                          image={service.image}
                          alt={service.name}
                        />
                      </motion.div>
                      <CardContent>
                        <motion.div
                          initial={{ opacity: 0, y: 20 }}
                          whileInView={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.5, delay: 0.2 + index * 0.1 }}
                          viewport={{ once: true }}
                        >
                          <Typography variant="h6" sx={{ fontWeight: 'bold', color: colorPalette.secondary }}>
                            {service.name}
                          </Typography>
                        </motion.div>
                        <motion.div
                          initial={{ opacity: 0 }}
                          whileInView={{ opacity: 1 }}
                          transition={{ duration: 0.5, delay: 0.3 + index * 0.1 }}
                          viewport={{ once: true }}
                        >
                          <Typography variant="body2" sx={{ marginBottom: 2, color: colorPalette.accent1 }}>
                            {service.description}
                          </Typography>
                        </motion.div>
                        <motion.div
                          whileHover={{ 
                            scale: 1.05,
                          }}
                          whileTap={{ 
                            scale: 0.95,
                          }}
                          transition={{
                            type: "spring",
                            stiffness: 400,
                            damping: 10
                          }}
                        >
                          <Button 
                            variant="contained" 
                            color="primary"
                            onClick={() => handleServiceClick(service.id)}
                            sx={{
                              background: `linear-gradient(45deg, ${colorPalette.accent2} 0%, ${colorPalette.accent3} 100%)`,
                              color: colorPalette.secondary,
                              boxShadow: '0 4px 12px rgba(180, 93, 0, 0.3)',
                              transition: 'all 0.3s ease',
                              borderRadius: '8px',
                              padding: '8px 20px',
                              fontWeight: 'bold',
                              textTransform: 'none',
                              position: 'relative',
                              overflow: 'hidden',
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
                              '&:hover': {
                                boxShadow: '0 6px 15px rgba(180, 93, 0, 0.5)',
                              },
                              '&:hover::before': {
                                left: '100%'
                              }
                            }}
                          >
                            Book Now
                          </Button>
                        </motion.div>
                      </CardContent>
                    </Card>
                  </motion.div>
                </Grid>
              ))}
            </Grid>
          </Grid>

          {/* Right Column: Photo Grid Component */}
          <Grid item xs={12} md={6}>
            <Container>
              <Grid container spacing={2} justifyContent="center" alignItems="center">
                {/* Left Column */}
                <Grid item xs={12} sm={6} md={6} sx={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <Card sx={{ width: '100%', height: '250px', boxShadow: '0 4px 8px rgba(0, 0, 0, 0.2)', '&:hover': { transform: 'scale(1.05)' }, transition: 'transform 0.3s ease-in-out', // Smooth transition
 }}>
                    <CardMedia
                      component="img"
                      height="100%"
                      image={images[0]}
                      alt="Top-Left Image"
                      sx={{ objectFit: 'cover' }}
                    />
                  </Card>
                  <Card sx={{ width: '100%', height: '400px', boxShadow: '0 4px 8px rgba(0, 0, 0, 0.2)', '&:hover': { transform: 'scale(1.05)' }, transition: 'transform 0.3s ease-in-out', // Smooth transition
}}>
                    <CardMedia
                      component="img"
                      height="100%"
                      image={images[1]}
                      alt="Bottom-Left Image"
                      sx={{ objectFit: 'cover' }}
                    />
                  </Card>
                </Grid>
                {/* Right Column */}
                <Grid item xs={12} sm={6} md={6} sx={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <Card sx={{ width: '100%', height: '400px', boxShadow: '0 4px 8px rgba(0, 0, 0, 0.2)', '&:hover': { transform: 'scale(1.05)' }, transition: 'transform 0.3s ease-in-out', // Smooth transition
 }}>
                    <CardMedia
                      component="img"
                      height="100%"
                      image={images[2]}
                      alt="Top-Right Image"
                      sx={{ objectFit: 'cover' }}
                    />
                  </Card>
                  <Card sx={{ width: '100%', height: '250px', boxShadow: '0 4px 8px rgba(0, 0, 0, 0.2)', '&:hover': { transform: 'scale(1.05)' }, transition: 'transform 0.3s ease-in-out', // Smooth transition
 }}>
                    <CardMedia
                      component="img"
                      height="100%"
                      image={images[3]}
                      alt="Bottom-Right Image"
                      sx={{ objectFit: 'cover' }}
                    />
                  </Card>
                </Grid>
              </Grid>
            </Container>
          </Grid>
        </Grid>
      </Box>

      {/* Most Booked Services */}
      <Container 
  className='mt-5 mb-5' 
  style={{ 
    textAlign: 'center', 
    padding: '20px', 
    borderRadius: '10px', 
    border: `1px solid ${colorPalette.accent2}`, // ✅ fixed this line
    height: '400px', 
    display: 'flex', 
    flexDirection: 'column', 
    justifyContent: 'center' 
  }}
>

  <Typography variant='h5' style={{ marginBottom: '20px', fontWeight: 'bold' }}>
    Most booked services
  </Typography>
  <div style={{ display: 'flex', alignItems: 'center' }}>
    <IconButton onClick={() => scroll2(-1)}><ArrowBackIosIcon /></IconButton>
    <div 
      ref={scrollRef2} 
      style={{ 
        display: 'flex', 
        overflowX: 'auto', 
        gap: '16px', 
        scrollBehavior: 'smooth', 
        width: '100%', 
      }}
    >
      {items.map((service, index) => (
        <Card 
          key={index} 
          className='mb-1'
          style={{ 
            minWidth: '250px',
            height : '320px', // <-- Set fixed height
            padding: '10px', 
            textAlign: 'center', 
            borderRadius: '8px',  
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between'
          }}
          onClick={() => handleServiceClick(service.id)} >
          <CardMedia
            component='img'
            image={service.image}
            alt={service.name}
            style={{ height: '140px', marginBottom: '8px', objectFit: 'cover' }}
          />
          <Typography variant='subtitle1' style={{ fontWeight: 'bold' }}>
            {service.name}
          </Typography>
          <Typography variant='body2'>⭐{service.rating}</Typography>
          <Typography variant='body2'>₹{service.price}</Typography>
        </Card>
      ))}
    </div>
    <IconButton onClick={() => scroll2(1)}><ArrowForwardIosIcon /></IconButton>
  </div>
</Container>
          
          <Banner />

        {/* Quick Home repairs */}
      <Container
        className='mt-5'
        style={{
          textAlign: 'center',
          padding: '20px',
          borderRadius: '10px',
          border: `1px solid ${colorPalette.accent2}`,
          height: '400px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center'
        }}
      >
        <Typography variant='h5' style={{ marginBottom: '20px', fontWeight: 'bold' }}>
          Quick home repairs
        </Typography>
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <IconButton onClick={() => scroll1(-1)}><ArrowBackIosIcon /></IconButton>
          <div
            ref={scrollRef1}
            style={{
              display: 'flex',
              overflowX: 'auto',
              gap: '16px',
              scrollBehavior: 'smooth',
              width: '100%',
            }}
          >
            {repairServices.map((service, index) => (
              <Card
                key={index}
                className='mb-1'
                style={{
                  minWidth: '250px',
                  height: '320px', // <-- Set fixed height
                  padding: '10px',
                  textAlign: 'center',
                  borderRadius: '8px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between'
                }}
                onClick={() => handleServiceClick(service.id)}
              >
                <CardMedia
                  component='img'
                  image={service.image}
                  alt={service.name}
                  style={{ height: '140px', marginBottom: '8px', objectFit: 'cover' }}
                />
                <Typography variant='subtitle1' style={{ fontWeight: 'bold' }}>
                  {service.name}
                </Typography>
                <Typography variant='body2'>⭐{service.rating}</Typography>
                <Typography variant='body2'>₹{service.price}</Typography>
              </Card>
            ))}
          </div>
          <IconButton onClick={() => scroll1(1)}><ArrowForwardIosIcon /></IconButton>
        </div>
      </Container>
    </Box>
    
    </>
  );
};

export default Home;