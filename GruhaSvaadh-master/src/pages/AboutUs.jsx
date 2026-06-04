import './AboutUs.css';
import React from 'react';
import { motion } from 'framer-motion';
import { FaLeaf, FaHandshake, FaTools, FaUserShield } from 'react-icons/fa';



const AboutUs = () => {
  return (
    <div className="about-container">
      <section className="hero-section">
        <div className="hero-content">
          <motion.h1
            initial={{ y: 50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.8 }}
          >
            Welcome to GruhaSvaadh
          </motion.h1>
          <motion.p
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            Your Trusted Partner for Home Services
          </motion.p>
        </div>
      </section>

      <section className="mission-section">
        <div className="container mission-container">
          <motion.div 
            className="mission-content"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
          >
            <motion.h2
              initial={{ opacity: 0, x: -50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="mission-title"
            >
              Our Mission
            </motion.h2>
            <div className="mission-grid">
              <motion.div 
                className="mission-text"
                initial={{ opacity: 0, x: -30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: 0.4 }}
              >
                <p>
                  At GruhaSvaadh, we're dedicated to transforming the home service industry
                  through innovation, reliability, and excellence. Our platform connects skilled
                  professionals with homeowners, ensuring quality service delivery every time.
                </p>
                <ul className="mission-points">
                  <li>Quality Service Delivery</li>
                  <li>Professional Excellence</li>
                  <li>Customer Satisfaction</li>
                  <li>Innovative Solutions</li>
                </ul>
              </motion.div>
              <motion.div 
                className="mission-image"
                initial={{ opacity: 0, scale: 0.8 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, delay: 0.3 }}
              >
                <img 
                  src="https://images.unsplash.com/photo-1581578731548-c64695cc6952?ixlib=rb-4.0.3" 
                  alt="Home Services"
                />
              </motion.div>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="values-section">
        <div className="container">
          <motion.h2
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            Our Core Values
          </motion.h2>
          <div className="values-grid">
            {[
              {
                icon: <FaLeaf />,
                title: "Quality First",
                description: "We maintain the highest standards in home services through rigorous quality control."
              },
              {
                icon: <FaHandshake />,
                title: "Trust & Reliability",
                description: "Building lasting relationships through transparent and dependable service."
              },
              {
                icon: <FaTools />,
                title: "Expert Service",
                description: "Our network of skilled professionals delivers excellence in every task."
              },
              {
                icon: <FaUserShield />,
                title: "Customer Safety",
                description: "Your security and satisfaction are our top priorities."
              }
            ].map((value, index) => (
              <motion.div
                key={index}
                className="value-card"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.2 }}
              >
                <div className="value-icon">{value.icon}</div>
                <h3>{value.title}</h3>
                <p>{value.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="team-section">
        <div className="container">
          <motion.div 
            className="team-header"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2>Our Team</h2>
            <p>Meet the experts behind GruhaSvaadh</p>
          </motion.div>
          <div className="team-grid">
            {[
              {
                image: '/team/NS.jpg',  // Updated path
                name: "K. Nrusimha Sai",
                role: "Co-Founder & CEO",
                bio: "Leading our vision for transforming home services with innovation and excellence."
              },
              {
                image: '/team/sasank.jpg',  // Updated path
                name: "K. Sasank",
                role: "Co-Founder & CTO",
                bio: "Driving our technological advancement and ensuring seamless service delivery."
              },
              {
                image: '/team/Durga.jpeg',  // Updated path
                name: "Durga",
                role: "Co-Founder &Operations Head",
                bio: "Managing operations and maintaining service quality standards."
              }
            ].map((member, index) => (
              <motion.div
                key={index}
                className="team-member"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.2 }}
              >
                <motion.div 
                  className="member-image"
                  whileHover={{ scale: 1.05 }}
                  transition={{ type: "spring", stiffness: 300 }}
                >
                  <img src={member.image} alt={member.name} />
                </motion.div>
                <h3>{member.name}</h3>
                <p className="member-role">{member.role}</p>
                <p className="member-bio">{member.bio}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="cta-section">
        <div className="container">
          <motion.h2
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            Join GruhaSvaadh Today
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            Experience the future of home services
          </motion.p>
          <motion.div 
            className="cta-buttons"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <a href="/explore" className="btn primary-btn">Explore Services</a>
            <a href="/contact" className="btn secondary-btn">Contact Us</a>
          </motion.div>
        </div>
      </section>
    </div>
  );
};

export default AboutUs;