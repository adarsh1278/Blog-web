import { getFullDay } from "../common/date";

const AboutUser = ({ className, bio, social_links, joinedAt }) => {
    return (
        <div className={`about-user ${className || ""}`}>
            <p className="about-bio">{bio?.length ? bio : "Nothing to read here"}</p>

            <div className="about-social-links">
                {Object.keys(social_links || {}).map((key) => {
                    const link = social_links[key];

                    return link ? (
                        <a
                            key={key}
                            href={link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="social-item"
                        >
                            <i className={`fi ${key !== 'website' ? 'fi-brands-' + key : 'fi-rr-globe'}`}></i>
                        </a>
                    ) : null;
                })}
            </div>

            <p className="about-joined">Joined on {getFullDay(joinedAt)}</p>
        </div>
    );
};

export default AboutUser;