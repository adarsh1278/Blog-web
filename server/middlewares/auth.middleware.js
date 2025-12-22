import jwt from 'jsonwebtoken';
import { ApiError } from '../utils/ApiError.js';

export const verifyJWT = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(" ")[1];

    if (!token) {
        throw new ApiError(401, "No access token provided");
    }

    jwt.verify(token, process.env.SECRET_ACCESS_KEY, (err, user) => {
        if (err) {
            throw new ApiError(403, "Access token is invalid");
        }
        req.user = user.id;
        next();
    });
};
