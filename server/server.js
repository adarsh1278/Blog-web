import express from 'express';
import mongoose from 'mongoose';
import 'dotenv/config';
import cors from 'cors';
import authRoutes from './routes/authRoutes.js';
import admin from "firebase-admin";
import serviceAccountKey from "./react-js-blog-website-yt-firebase-adminsdk-qmx1b-59ebae4882.json" with { type: "json" };
import { getAuth } from "firebase-admin/auth";
import User from './Schema/User.js';
import { formatDatatoSend, generateUsername } from './controllers/authController.js';
import { v2 as cloudinary } from 'cloudinary';
import multer from 'multer';

const server = express();
let PORT = 3000;

admin.initializeApp({
    credential: admin.credential.cert(serviceAccountKey)
})

server.use(express.json());
server.use(cors({
    origin: 'http://localhost:5173'
}));

mongoose.connect(process.env.DB_LOCATION, {
    autoIndex: true
})
.then(() => {
    console.log("DB Connected");
})
.catch((err) => {
    console.log(err);
})

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
});

const upload = multer({ storage: multer.memoryStorage() });

server.post('/upload-image', upload.single('image'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No image file provided' });
        }

        const result = await new Promise((resolve, reject) => {
            const uploadStream = cloudinary.uploader.upload_stream(
                {
                    folder: 'blog_images',
                },
                (error, result) => {
                    if (error) reject(error);
                    else resolve(result);
                }
            );
            uploadStream.end(req.file.buffer);
        });

        return res.status(200).json({ url: result.secure_url });

    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: 'Image upload failed' });
    }
});

server.use('/', authRoutes);

server.post("/google-auth", async (req, res) => {

    let { access_token } = req.body;

    getAuth()
    .verifyIdToken(access_token)
    .then(async (decodedUser) => {
        
        let { email, name, picture } = decodedUser;

        picture = picture.replace("s96-c", "s384-c");

        let user = await User.findOne({"personal_info.email": email}).select("personal_info.fullname personal_info.username personal_info.profile_img google_auth").catch(err => {
            return res.status(500).json({"error": err.message})
        })

        if(user) { // login
            if(!user.google_auth){
                return res.status(403).json({"error": "This email was signed up without google. Please log in with password to access the account"})
            }
        }
        else { // sign up
            let username = await generateUsername(email);

            user = new User({
                personal_info: { fullname: name, email, profile_img: picture, username },
                google_auth: true
            })

            await user.save().then((u) => {
                user = u;
            })
            .catch(err => {
                return res.status(500).json({ "error": err.message })
            })
        }

        return res.status(200).json(formatDatatoSend(user))

    })
    .catch(err => {
        return res.status(500).json({ "error": "Failed to authenticate you with google. Try with some other google account" })
    })

})

server.listen(PORT, () => {
    console.log('listening on port -> ' + PORT);
})
