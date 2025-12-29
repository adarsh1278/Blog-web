import { Link } from "react-router-dom";
import AnimationWrapper from "../common/page-animation";

const PageNotFound = () => {
    return (
        <AnimationWrapper>
            <section className="page-not-found">
                <div className="not-found-content">
                    <div className="not-found-emoji">🧀</div>
                    <h1 className="not-found-title">404</h1>
                    <h2 className="not-found-subtitle">Page Not Found</h2>
                    <p className="not-found-text">
                        Oops! The page you're looking for seems to have wandered off.
                        Maybe it's on a cheese hunt?
                    </p>
                    <Link to="/" className="not-found-btn">
                        <i className="fi fi-rr-home"></i>
                        Go Home
                    </Link>
                </div>
            </section>
        </AnimationWrapper>
    );
};

export default PageNotFound;