import { useContext, useEffect, useState } from "react";
import axios from "axios";
import { UserContext } from "../App";
import { filterPaginationData } from "../common/filter-pagination-data";
import Loader from "../components/loader.component";
import AnimationWrapper from "../common/page-animation";
import NoDataMessage from "../components/nodata.component";
import NotificationCard from "../components/notification-card.component";
import LoadMoreDataBtn from "../components/load-more.component";

const Notifications = () => {
    const [filter, setFilter] = useState("all");
    const [notifications, setNotifications] = useState(null);

    const filters = ["all", "like", "comment", "reply"];

    const { userAuth, userAuth: { access_token, new_notification_available }, setUserAuth } = useContext(UserContext);

    const fetchNotifications = async ({ page, deletedDocCount = 0 }) => {
        try {
            const { data } = await axios.post(
                import.meta.env.VITE_SERVER_DOMAIN + "/api/notifications",
                { page, filter, deletedDocCount },
                { headers: { "Authorization": `Bearer ${access_token}` } }
            );

            if (new_notification_available) {
                setUserAuth({ ...userAuth, new_notification_available: false });
            }

            const formattedData = await filterPaginationData({
                state: notifications,
                data: data.data?.notifications || data.notifications || [],
                page,
                countRoute: "/api/all-notifications-count",
                data_to_send: { filter },
                user: access_token
            });

            setNotifications(formattedData);
        } catch (err) {
            console.log(err);
        }
    };

    useEffect(() => {
        if (access_token) {
            fetchNotifications({ page: 1 });
        }
    }, [access_token, filter]);

    const handleFilterChange = (filterName) => {
        setFilter(filterName);
        setNotifications(null);
    };

    return (
        <div className="notifications-page">
            <h1 className="notifications-title">Recent Notifications</h1>

            <div className="notification-filters">
                {filters.map((filterName, i) => (
                    <button
                        key={i}
                        className={`filter-btn ${filter === filterName ? "active" : ""}`}
                        onClick={() => handleFilterChange(filterName)}
                    >
                        {filterName}
                    </button>
                ))}
            </div>

            {notifications === null ? (
                <Loader />
            ) : notifications.results.length ? (
                <>
                    {notifications.results.map((notification, i) => (
                        <AnimationWrapper key={i} transition={{ delay: i * 0.08 }}>
                            <NotificationCard
                                data={notification}
                                index={i}
                                notificationState={{ notifications, setNotifications }}
                            />
                        </AnimationWrapper>
                    ))}

                    <LoadMoreDataBtn
                        state={notifications}
                        fetchDataFun={fetchNotifications}
                        additionalParam={{ deletedDocCount: notifications.deletedDocCount }}
                    />
                </>
            ) : (
                <NoDataMessage message="No notifications yet" />
            )}
        </div>
    );
};

export default Notifications;