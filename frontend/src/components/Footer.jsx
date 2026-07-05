import { Link } from 'react-router-dom';
import './Footer.css';

export default function Footer() {
    return (
        <footer className="global-footer">
            <div className="footer-container">
                <div className="footer-brand">
                    <div className="footer-logo">
                        <i className="ph-fill ph-graduation-cap"></i> ScholarSphere
                    </div>
                    <p>Re-Imagining Education</p>
                    <p className="footer-description">
                        Active Classroom (ScholarSphere) brings top-tier educators and enthusiastic learners together on a modern, robust platform tailored for SSC & HSC students.
                    </p>
                </div>
                
                <div className="footer-links">
                    <div className="footer-column">
                        <h4>Explore</h4>
                        <ul>
                            <li><Link to="/">Home</Link></li>
                            <li><Link to="/courses">All Courses</Link></li>
                            <li><Link to="/about">About Us</Link></li>
                            <li><Link to="/privacy">Privacy Policy</Link></li>
                        </ul>
                    </div>
                    
                    <div className="footer-column">
                        <h4>Get In Touch</h4>
                        <ul className="contact-info">
                            <li><i className="ph ph-phone"></i> +880 123456789</li>
                            <li><i className="ph ph-envelope"></i> scholarsphere@gmail.com</li>
                            <li><i className="ph ph-map-pin"></i> Dhaka, Bangladesh</li>
                        </ul>
                    </div>
                    
                    <div className="footer-column">
                        <h4>Stay Updated</h4>
                        <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>
                            Subscribe to receive updates about new courses and offers.
                        </p>
                        <form className="newsletter-form">
                            <input type="email" placeholder="Enter your email" required />
                            <button type="submit"><i className="ph ph-paper-plane-tilt"></i></button>
                        </form>
                        <div className="social-links">
                            <a href="#"><i className="ph ph-facebook-logo"></i></a>
                            <a href="#"><i className="ph ph-youtube-logo"></i></a>
                            <a href="#"><i className="ph ph-instagram-logo"></i></a>
                        </div>
                    </div>
                </div>
            </div>
            
            <div className="footer-bottom">
                <p>&copy; {new Date().getFullYear()} Active Classroom / ScholarSphere. All rights reserved.</p>
                <div className="footer-credits">
                    Developed by <span style={{ color: 'var(--accent-teal)'}}>Tanvir</span>
                </div>
            </div>
        </footer>
    );
}
