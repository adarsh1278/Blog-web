const Footer = () => {
    return (
        <footer className="site-footer">
            <div className="footer-content">
                <div className="footer-brand">
                    <span className="footer-logo">🧀</span>
                    <span className="footer-name">CheeseTalk</span>
                </div>
                
                <p className="footer-tagline">
                    Where stories melt together
                </p>
                
                <div className="footer-made-with">
                    <span>Made with</span>
                    <span className="heart">❤️</span>
                    <span>by</span>
                    <a 
                        href="https://www.mousencheese.design/" 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="footer-link"
                    >
                        <span className="studio-icon">🐭</span>
                        Mouse & Cheese Design Studio
                    </a>
                </div>
                
                <p className="footer-copyright">
                    © {new Date().getFullYear()} CheeseTalk. All rights reserved.
                </p>
            </div>
        </footer>
    );
};

export default Footer;
