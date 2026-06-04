import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import './Registration.css';
import { FaEye, FaEyeSlash, FaCheck, FaTimes, FaUser, FaUserTie } from 'react-icons/fa';

const Registration = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'user' // Default role
  });
  
  const [errors, setErrors] = useState({});
  const [passwordStrength, setPasswordStrength] = useState(0);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [submitStatus, setSubmitStatus] = useState(null);
  const [formTouched, setFormTouched] = useState({
    name: false,
    email: false,
    password: false
  });

  // Color palette as per design specification
  const colors = {
    primary: '#cd9355',
    secondary: '#2d2d2d',
    accent: '#b45d00',
    textLight: '#ffffff',
    textDark: '#333333',
    error: '#e74c3c',
    success: '#2ecc71',
    warning: '#f39c12',
    background: '#f5f5f5',
    gradient: 'linear-gradient(135deg, #cd9355, #b45d00)'
  };

  // Password strength criteria
  const strengthChecks = {
    hasLength: password => password.length >= 8,
    hasUppercase: password => /[A-Z]/.test(password),
    hasLowercase: password => /[a-z]/.test(password),
    hasNumber: password => /[0-9]/.test(password),
    hasSpecial: password => /[!@#$%^&*(),.?":{}|<>]/.test(password)
  };

  // Calculate password strength whenever password changes
  useEffect(() => {
    if (formData.password) {
      const checks = Object.values(strengthChecks).map(check => check(formData.password));
      const passedChecks = checks.filter(Boolean).length;
      setPasswordStrength((passedChecks / checks.length) * 100);
    } else {
      setPasswordStrength(0);
    }
  }, [formData.password]);

  // Form validation
  const validateForm = () => {
    const newErrors = {};
    
    // Name validation
    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    } else if (formData.name.trim().length < 3) {
      newErrors.name = 'Name must be at least 3 characters';
    }
    
    // Email validation
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }
    
    // Password validation
    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 8) {
      newErrors.password = 'Password must be at least 8 characters';
    } else if (passwordStrength < 60) {
      newErrors.password = 'Password is too weak';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Mark field as touched
    if (!formTouched[name]) {
      setFormTouched(prev => ({ ...prev, [name]: true }));
    }
    
    // Clear error when user starts typing again
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  // Handle role selection
  const handleRoleChange = (role) => {
    setFormData(prev => ({ ...prev, role }));
  };

  // Toggle password visibility
  const togglePasswordVisibility = () => {
    setShowPassword(prev => !prev);
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Reset status
    setSubmitStatus(null);
    
    // Validate form
    if (!validateForm()) {
      // Animate error fields
      return;
    }
    
    setIsLoading(true);
    
    try {
      // Send registration data to backend
      const response = await axios.post('http://localhost:7000/auth/register', formData, {
        // Add timeout to prevent long waiting times
        timeout: 10000,
        // Retry logic
        retry: 3,
        retryDelay: 1000
      });
      
      // Handle successful registration
      setSubmitStatus({
        type: 'success',
        message: 'Registration successful! Redirecting to login...'
      });
      
      // Clear form
      setFormData({
        name: '',
        email: '',
        password: '',
        role: 'user'
      });
      
      // Redirect to login page after 2 seconds
      setTimeout(() => {
        navigate('/login');
      }, 2000);
      
    } catch (error) {
      console.error('Registration error:', error);
      
      // Handle different error types
      if (error.response) {
        // Server responded with an error status
        if (error.response.status === 409) {
          setSubmitStatus({
            type: 'error',
            message: 'Email already exists. Please use a different email.'
          });
        } else {
          setSubmitStatus({
            type: 'error',
            message: error.response.data.message || 'Registration failed. Please try again.'
          });
        }
      } else if (error.request) {
        // Request was made but no response received (network error)
        setSubmitStatus({
          type: 'error',
          message: 'Network error. Please check your connection and try again.'
        });
        
        // Check if JSON Server is running
        try {
          // Try to ping the server with a simple GET request
          await axios.get('http://localhost:7000', { timeout: 2000 });
        } catch (pingError) {
          // If ping also fails, provide more specific error message
          setSubmitStatus({
            type: 'error',
            message: 'Cannot connect to the server. Please ensure the server is running.'
          });
        }
      } else {
        // Something else caused the error
        setSubmitStatus({
          type: 'error',
          message: 'An unexpected error occurred. Please try again.'
        });
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { duration: 0.5 }
    },
    exit: { opacity: 0 }
  };
  
  const formVariants = {
    hidden: { x: -50, opacity: 0 },
    visible: {
      x: 0,
      opacity: 1,
      transition: { duration: 0.5, delay: 0.2 }
    }
  };
  
  const heroVariants = {
    hidden: { x: 50, opacity: 0 },
    visible: {
      x: 0,
      opacity: 1,
      transition: { duration: 0.5, delay: 0.2 }
    }
  };

  return (
    <motion.div 
      className="registration-container"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      exit="exit"
      style={{ backgroundColor: colors.background }}
    >
      <motion.div 
        className="form-container"
        variants={formVariants}
        style={{ borderColor: colors.primary }}
      >
        <h2 style={{ color: colors.secondary }}>Create Your Account</h2>
        
        <form onSubmit={handleSubmit} className="registration-form">
          {/* Name Input */}
          <div className="form-group">
            <label htmlFor="name" style={{ color: colors.secondary }}>Full Name</label>
            <div className="input-container">
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Enter your full name"
                className={errors.name && formTouched.name ? 'error' : ''}
                style={{ borderColor: errors.name && formTouched.name ? colors.error : colors.primary }}
              />
              {formTouched.name && (
                <span className="validation-icon">
                  {errors.name ? 
                    <FaTimes style={{ color: colors.error }} /> : 
                    formData.name ? <FaCheck style={{ color: colors.success }} /> : null
                  }
                </span>
              )}
            </div>
            {errors.name && formTouched.name && (
              <motion.p 
                className="error-message"
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                style={{ color: colors.error }}
              >
                {errors.name}
              </motion.p>
            )}
          </div>
          
          {/* Email Input */}
          <div className="form-group">
            <label htmlFor="email" style={{ color: colors.secondary }}>Email Address</label>
            <div className="input-container">
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Enter your email address"
                className={errors.email && formTouched.email ? 'error' : ''}
                style={{ borderColor: errors.email && formTouched.email ? colors.error : colors.primary }}
              />
              {formTouched.email && (
                <span className="validation-icon">
                  {errors.email ? 
                    <FaTimes style={{ color: colors.error }} /> : 
                    formData.email ? <FaCheck style={{ color: colors.success }} /> : null
                  }
                </span>
              )}
            </div>
            {errors.email && formTouched.email && (
              <motion.p 
                className="error-message"
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                style={{ color: colors.error }}
              >
                {errors.email}
              </motion.p>
            )}
          </div>
          
          {/* Password Input */}
          <div className="form-group">
            <label htmlFor="password" style={{ color: colors.secondary }}>Password</label>
            <div className="input-container">
              <input
                type={showPassword ? "text" : "password"}
                id="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Create a strong password"
                className={errors.password && formTouched.password ? 'error' : ''}
                style={{ borderColor: errors.password && formTouched.password ? colors.error : colors.primary }}
              />
              <span 
                className="password-toggle" 
                onClick={togglePasswordVisibility}
                style={{ color: colors.secondary }}
              >
                {showPassword ? <FaEyeSlash /> : <FaEye />}
              </span>
            </div>
            {errors.password && formTouched.password && (
              <motion.p 
                className="error-message"
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                style={{ color: colors.error }}
              >
                {errors.password}
              </motion.p>
            )}
            
            {/* Password strength meter */}
            {formData.password && (
              <div className="password-strength">
                <div className="strength-meter">
                  <div 
                    className="strength-meter-fill" 
                    style={{
                      width: `${passwordStrength}%`,
                      backgroundColor: 
                        passwordStrength < 40 ? colors.error :
                        passwordStrength < 70 ? colors.warning :
                        colors.success
                    }}
                  ></div>
                </div>
                <p style={{ color: colors.secondary, fontSize: '0.8rem' }}>
                  {passwordStrength < 40 ? 'Weak' :
                   passwordStrength < 70 ? 'Medium' :
                   'Strong'} password
                </p>
              </div>
            )}
          </div>
          
          {/* Account Type Selection */}
          <div className="form-group">
            <label style={{ color: colors.secondary }}>Account Type</label>
            <div className="role-selector">
              <div 
                className={`role-option ${formData.role === 'user' ? 'selected' : ''}`}
                onClick={() => handleRoleChange('user')}
                style={{
                  borderColor: formData.role === 'user' ? colors.primary : '#ddd',
                  backgroundColor: formData.role === 'user' ? `${colors.primary}20` : 'transparent'
                }}
              >
                <FaUser style={{ color: formData.role === 'user' ? colors.primary : colors.secondary }} />
                <span style={{ color: colors.secondary }}>User</span>
              </div>
              <div 
                className={`role-option ${formData.role === 'provider' ? 'selected' : ''}`}
                onClick={() => handleRoleChange('provider')}
                style={{
                  borderColor: formData.role === 'provider' ? colors.primary : '#ddd',
                  backgroundColor: formData.role === 'provider' ? `${colors.primary}20` : 'transparent'
                }}
              >
                <FaUserTie style={{ color: formData.role === 'provider' ? colors.primary : colors.secondary }} />
                <span style={{ color: colors.secondary }}>Service Provider</span>
              </div>
            </div>
          </div>
          
          {/* Submit Button */}
          <button 
            type="submit" 
            className="register-button"
            disabled={isLoading}
            style={{
              background: colors.gradient,
              color: colors.textLight,
              opacity: isLoading ? 0.7 : 1
            }}
          >
            {isLoading ? (
              <>
                <span className="spinner"></span>
                <span>Registering...</span>
              </>
            ) : 'Register Now'}
          </button>
          
          {/* Status Message */}
          <AnimatePresence>
            {submitStatus && (
              <motion.div 
                className={`status-message ${submitStatus.type}`}
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                style={{
                  backgroundColor: submitStatus.type === 'success' ? `${colors.success}20` : `${colors.error}20`,
                  color: submitStatus.type === 'success' ? colors.success : colors.error,
                  border: `1px solid ${submitStatus.type === 'success' ? colors.success : colors.error}`
                }}
              >
                {submitStatus.message}
              </motion.div>
            )}
          </AnimatePresence>
          
          {/* Login Link */}
          <p className="login-link" style={{ color: colors.secondary }}>
            Already have an account? <a href="/login" style={{ color: colors.accent }}>Login here</a>
          </p>
        </form>
      </motion.div>
      
      {/* Hero Section */}
      <motion.div 
        className="hero-container"
        variants={heroVariants}
        style={{ backgroundColor: colors.primary }}
      >
        <div className="hero-content">
          {/* Logo */}
          <img 
            src="/LogoNBG.png" 
            alt="GruhaSvaadh Logo" 
            className="hero-logo"
          />
          <h1 style={{ color: colors.textLight }}>Welcome to GruhaSvaadh</h1>
          <p style={{ color: colors.textLight }}>Your one-stop solution for all home services</p>
          
          <div className="features">
            <div className="feature-item">
              <div className="feature-icon" style={{ backgroundColor: `${colors.textLight}20` }}>
                <span style={{ color: colors.textLight }}>✓</span>
              </div>
              <p style={{ color: colors.textLight }}>Verified professionals</p>
            </div>
            <div className="feature-item">
              <div className="feature-icon" style={{ backgroundColor: `${colors.textLight}20` }}>
                <span style={{ color: colors.textLight }}>✓</span>
              </div>
              <p style={{ color: colors.textLight }}>Secure payments</p>
            </div>
            <div className="feature-item">
              <div className="feature-icon" style={{ backgroundColor: `${colors.textLight}20` }}>
                <span style={{ color: colors.textLight }}>✓</span>
              </div>
              <p style={{ color: colors.textLight }}>100% satisfaction guarantee</p>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default Registration;