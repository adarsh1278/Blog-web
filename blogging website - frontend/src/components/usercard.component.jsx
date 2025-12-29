import { Link } from "react-router-dom";

const UserCard = ({ user }) => {
    const { personal_info: { fullname, username, profile_img } } = user;

    return (
        <Link to={`/user/${username}`} className="user-card">
            <img src={profile_img} alt={fullname} className="user-card-avatar" />
            <div className="user-card-info">
                <h4 className="user-card-name">{fullname}</h4>
                <p className="user-card-username">@{username}</p>
            </div>
            <i className="fi fi-rr-angle-right user-card-arrow"></i>
        </Link>
    );
};

export default UserCard;