import {Router} from 'express';
import {createLiveStream,
        startLiveStream,
        endLiveStream,
        getAllLiveStreams,
        getLiveStreamById,
        scheduleLiveStream,
        getScheduledLiveStreams,
        likeLiveStream
        }  
    from '../controllers/liveStream.controller.js';
import {verifyJWT} from '../middlewares/auth.middleware.js';

const router=Router();
router.use(verifyJWT); // Apply verifyJWT middleware to all routes in this file

router.route("/create").post(createLiveStream);
router.route("/live").get(getAllLiveStreams);
router.route("/scheduled").get(getScheduledLiveStreams);
router.route("/:streamId/start").patch(startLiveStream);
router.route("/:streamId/end").patch(endLiveStream);
router.route("/:streamId/schedule").patch(scheduleLiveStream);
router.route("/:streamId").get(getLiveStreamById);
router.route("/:streamId/like").post(likeLiveStream);

export default router;