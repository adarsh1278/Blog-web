import axios from "axios";

export const uploadImage = (img) => {
    let formData = new FormData();
    formData.append("image", img);

    return axios.post(import.meta.env.VITE_SERVER_DOMAIN + "/api/upload-image", formData)
        .then(({ data }) => {
            // Handle both old format { url } and new format { data: { url } }
            return data.data?.url || data.url;
        })
}
