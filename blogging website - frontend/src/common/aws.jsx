import axios from "axios";

export const uploadImage = (img) => {
    let formData = new FormData();
    formData.append("image", img);

    return axios.post("http://localhost:3000/upload-image", formData)
        .then(({ data }) => {
            return data.url;
        })
}
