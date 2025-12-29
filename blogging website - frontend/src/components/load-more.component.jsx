const LoadMoreDataBtn = ({ state, fetchDataFun, additionalParam }) => {
    if (state !== null && state.totalDocs > state.results.length) {
        return (
            <button
                className="load-more-btn"
                onClick={() => fetchDataFun({ ...additionalParam, page: state.page + 1 })}
            >
                <span>Load More</span>
                <i className="fi fi-rr-arrow-down"></i>
            </button>
        );
    }
    return null;
};

export default LoadMoreDataBtn;