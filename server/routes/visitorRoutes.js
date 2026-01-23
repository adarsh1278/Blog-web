import express from "express";
import { getVisits, trackVisit } from "../controllers/visitorController.js";

const router = express.Router();

router.post("/visitors/track", trackVisit);
router.get("/visitors", getVisits);

export default router;
