const NoDataMessage = ({ message }) => {
    return (
        <div className="no-data-container">
            <div className="no-data-icon">
                <i className="fi fi-rr-inbox"></i>
            </div>
            <p className="no-data-message">{message}</p>
        </div>
    );
};

export default NoDataMessage;