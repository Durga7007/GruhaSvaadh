import React, { useState, useRef } from 'react';
import './LoginPage.css';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import ReCAPTCHA from 'react-google-recaptcha';

import GitHubIcon from '@mui/icons-material/GitHub';
import FacebookIcon from '@mui/icons-material/Facebook';
import LinkedInIcon from '@mui/icons-material/LinkedIn';
import EmailIcon from '@mui/icons-material/Email';

const LoginPage = ({ setCookie }) => {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [captchaVerified, setCaptchaVerified] = useState(false);
  const recaptchaRef = useRef(null);
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleCaptchaChange = (value) => {
    // value will be null if captcha expires
    setCaptchaVerified(!!value);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Check if captcha is verified
    if (!captchaVerified) {
      setError('Please verify that you are not a robot');
      return;
    }
    
    setIsLoading(true);
    setError('');
    
    try {
      // Send login request to Spring Boot backend
      const response = await axios.post('http://localhost:7000/auth/login', formData, {
        timeout: 10000, // 10 seconds timeout
      });
      
      // If we get here, authentication was successful
      // The response should contain the user's email
      const authenticatedEmail = response.data;
      
      // Now fetch the complete user data from the users endpoint using the email
      const usersResponse = await axios.get(`http://localhost:7000/users?email=${authenticatedEmail}`);
      
      // Find the user that matches the email
      const userData = usersResponse.data.find(user => user.email === authenticatedEmail);
      
      if (!userData) {
        throw new Error('User data not found after authentication');
      }
      
      console.log('User data:', userData);
      // Update cookie and localStorage with the user data
      setCookie(userData);
      login(userData);
      
      // Navigate based on role
      switch (userData.role) {
        case 'admin':
          navigate('/admin-dashboard');
          break;
        case 'provider':
          navigate('/provider-dashboard');
          break;
        default:
          navigate('/');
      }
    } catch (err) {
      console.error('Login error:', err);
      
      // Handle different error types
      if (err.response) {
        // The server responded with an error status
        if (err.response.status === 401) {
          setError('Invalid email or password');
        } else if (err.response.status === 404) {
          setError('User not found');
        } else {
          setError(err.response.data.message || 'Authentication failed');
        }
      } else if (err.request) {
        // The request was made but no response was received (network error)
        setError('Network error. Please check your connection and try again.');
        
        // Try to ping the server to check if it's running
        try {
          await axios.get('http://localhost:7000', { timeout: 2000 });
        } catch (pingError) {
          setError('Cannot connect to the authentication server. Please try again later.');
        }
      } else {
        // Something happened in setting up the request
        setError('An unexpected error occurred. Please try again.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-welcome-container">
        <img src="./LogoNBG.png" alt="Logo" style={{ width: '300px', marginBottom: '1rem' }} />
        <h3>Welcome Back!</h3>
        <p>Don't have an account?</p>
        <button className="btn-reg" onClick={() => navigate('/register')}>Register</button>
      </div>

      <div className="login-form-container">
        <h2 className='mt-5'>Login</h2>
        {error && <p className="error-message">{error}</p>}
        <form onSubmit={handleSubmit}>
          <input 
            type="email" 
            name="email"
            placeholder="Email" 
            value={formData.email}
            onChange={handleChange}
            disabled={isLoading}
          />
          <input 
            type="password" 
            name="password"
            placeholder="Password" 
            value={formData.password}
            onChange={handleChange}
            disabled={isLoading}
          />
          
          {/* reCAPTCHA component */}
          <div className="captcha-container custom-captcha-style">
            <ReCAPTCHA
              ref={recaptchaRef}
              sitekey="6LeIxAcTAAAAAJcZVRqyHh71UMIEGNQ_MXjiZKhI"
              onChange={handleCaptchaChange}
              className="recaptcha"
            />
          </div>
          
          <button 
            type="submit" 
            className="login-btnn" 
            disabled={!captchaVerified || isLoading}
          >
            {isLoading ? 'Logging in...' : 'Login'}
          </button>
        </form>

        <p className='mt-3'>Official Social Media Platforms</p>
        <div className="login-social-icons">
          <button onClick={() => window.open('https://github.com', '_blank')}>
            <GitHubIcon />
          </button>
          <button onClick={() => window.open('https://facebook.com', '_blank')}>
            <FacebookIcon />
          </button>
          <button onClick={() => window.open('https://linkedin.com', '_blank')}>
            <LinkedInIcon />
          </button>
          <button onClick={() => window.open('mailto:gruhasvaadhofficial@gmail.com', '_blank')}>
            <EmailIcon />
          </button>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;