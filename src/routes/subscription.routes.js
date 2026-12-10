import { Router } from "express";
import { verifyJWT } from "../middlewares/auth.middleware.js"
import { 
    subscribe,
    unsubscribe,
    getSubscribedChannels,
    getSubscribedFeed 
} from "../controllers/subscription.controller.js";


const router = Router()

router.use(verifyJWT)

router.route("/feed").get(getSubscribedFeed);
router.route("/profile/channels").get(getSubscribedChannels);
router.route("/:channel").post(subscribe)
router.route("/:channel").delete(unsubscribe)

export default router