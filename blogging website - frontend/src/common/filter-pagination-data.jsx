import axios from "axios";

export const filterPaginationData = async ({
    state,
    data,
    page,
    countRoute,
    data_to_send = {},
    create_new_arr = false
}) => {
    let obj;

    // Build query params for count
    const params = new URLSearchParams();
    if (data_to_send.tag) params.append('tag', data_to_send.tag);
    if (data_to_send.search) params.append('search', data_to_send.search);
    if (data_to_send.author) params.append('author', data_to_send.author);

    if (state !== null && !create_new_arr) {
        obj = {
            ...state,
            results: [...state.results, ...data],
            page: page
        };
    } else {
        try {
            const { data: { data: { totalDocs } } } = await axios.get(
                import.meta.env.VITE_SERVER_DOMAIN + countRoute + '?' + params.toString()
            );

            obj = {
                results: data,
                page: page,
                totalDocs
            };
        } catch (err) {
            console.log("Count fetch error:", err);
            obj = {
                results: data,
                page: page,
                totalDocs: data.length
            };
        }
    }

    return obj;
};