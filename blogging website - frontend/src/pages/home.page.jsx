import { Link } from "react-router-dom";
import AnimationWrapper from "../common/page-animation";

const HomePage = () => {
    return (
        <AnimationWrapper>
            <section className="home-hero">
                {/* Hero Section */}
                <div className="hero-content">
                    <div className="hero-badge">
                        <span>🚀 Coming Soon</span>
                    </div>
                    <h1 className="hero-title">
                        Welcome to <span className="hero-brand">🧀 CheeseTalk</span>
                    </h1>
                    <p className="hero-subtitle">
                        A modern blogging platform where stories come alive. Share your thoughts, 
                        connect with readers, and build your audience.
                    </p>
                    <div className="hero-cta">
                        <Link to="/editor" className="hero-btn-primary">
                            <i className="fi fi-rr-edit"></i>
                            Start Writing
                        </Link>
                        <Link to="/signin" className="hero-btn-secondary">
                            Sign In
                        </Link>
                    </div>
                </div>

                {/* Features Section */}
                <div className="features-section">
                    <h2 className="features-title">What's Coming</h2>
                    <div className="features-grid">
                        <div className="feature-card">
                            <div className="feature-icon">
                                <i className="fi fi-rr-edit"></i>
                            </div>
                            <h3>Rich Text Editor</h3>
                            <p>Write beautiful blogs with our powerful editor powered by EditorJS</p>
                        </div>
                        <div className="feature-card">
                            <div className="feature-icon">
                                <i className="fi fi-rr-picture"></i>
                            </div>
                            <h3>Image Uploads</h3>
                            <p>Upload images seamlessly with Cloudinary integration</p>
                        </div>
                        <div className="feature-card">
                            <div className="feature-icon">
                                <i className="fi fi-rr-heart"></i>
                            </div>
                            <h3>Engagement</h3>
                            <p>Like, comment, and interact with your favorite stories</p>
                        </div>
                        <div className="feature-card">
                            <div className="feature-icon">
                                <i className="fi fi-rr-user"></i>
                            </div>
                            <h3>User Profiles</h3>
                            <p>Create your profile and showcase your writing journey</p>
                        </div>
                        <div className="feature-card">
                            <div className="feature-icon">
                                <i className="fi fi-rr-search"></i>
                            </div>
                            <h3>Discover</h3>
                            <p>Find trending blogs and discover new writers</p>
                        </div>
                        <div className="feature-card">
                            <div className="feature-icon">
                                <i className="fi fi-rr-bell"></i>
                            </div>
                            <h3>Notifications</h3>
                            <p>Stay updated with real-time notifications</p>
                        </div>
                    </div>
                </div>

                {/* Stats Section */}
                <div className="stats-section">
                    <div className="stat-item">
                        <span className="stat-number">✨</span>
                        <span className="stat-label">Modern UI</span>
                    </div>
                    <div className="stat-item">
                        <span className="stat-number">🔐</span>
                        <span className="stat-label">Secure Auth</span>
                    </div>
                    <div className="stat-item">
                        <span className="stat-number">📱</span>
                        <span className="stat-label">Responsive</span>
                    </div>
                    <div className="stat-item">
                        <span className="stat-number">⚡</span>
                        <span className="stat-label">Fast & Reliable</span>
                    </div>
                </div>

                {/* Footer */}
                <div className="home-footer">
                    <p>Built with ❤️ using MERN Stack</p>
                    <p className="footer-tech">React • Node.js • MongoDB • Express • EditorJS • Cloudinary</p>
                </div>
            </section>
        </AnimationWrapper>
    );
};

export default HomePage;
