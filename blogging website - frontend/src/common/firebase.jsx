// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { GoogleAuthProvider, getAuth, signInWithPopup } from "firebase/auth";

// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
    apiKey: "AIzaSyC_qWUCAm_mou5KERMxX7I3bgWPqGDTjIs",
    authDomain: "blog-1fb4a.firebaseapp.com",
    projectId: "blog-1fb4a",
    storageBucket: "blog-1fb4a.firebasestorage.app",
    messagingSenderId: "323758411286",
    appId: "1:323758411286:web:bd07c5e23e6e1b4a9eef37",
    measurementId: "G-4S35CZK6MT"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);

const provider = new GoogleAuthProvider();

const auth = getAuth();

const authWithGoogle = async () => {
    let user = null;

    await signInWithPopup(auth, provider)
        .then((result) => {
            user = result.user;
        })
        .catch((err) => {
            console.log(err);
        })

    return user;
}

export { authWithGoogle };