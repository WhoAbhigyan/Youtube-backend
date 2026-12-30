import { useCallback, useEffect, useState } from "react";
import { likeApi } from "../services/endpoints";
import { getErrorMessage } from "../services/api";
import useAuth from "./useAuth";

let cache = new Map();
let inFlight = new Map();

const fetchLikedVideos = (userId) => {
    if (cache.has(userId)) {
        return Promise.resolve(cache.get(userId));
    }

    if (!inFlight.has(userId)) {
        const request = likeApi
            .likedVideos()
            .then((likes) => {
                const videos = (likes || [])
                    .map((like) => like.video)
                    .filter((video) => video && video._id);

                const result = {
                    ids: videos.map((video) => video._id),
                    videos
                };

                cache.set(userId, result);
                return result;
            })
            .finally(() => {
                inFlight.delete(userId);
            });

        inFlight.set(userId, request);
    }

    return inFlight.get(userId);
};

export const invalidateLikedVideos = () => {
    cache.clear();
};

const useLikedVideos = () => {
    const { user } = useAuth();

    const [videos, setVideos] = useState([]);
    const [ids, setIds] = useState(new Set());
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        let active = true;

        if (!user) {
            setVideos([]);
            setIds(new Set());
            setLoading(false);
            setError("");
            return;
        }

        const userId = user._id;

        setLoading(true);
        setError("");

        fetchLikedVideos(userId)
            .then((result) => {
                if (!active) return;

                setVideos(result.videos);
                setIds(new Set(result.ids));
            })
            .catch((err) => {
                console.error("Failed to load liked videos:", err);

                if (active) {
                    setError(
                        getErrorMessage(
                            err,
                            "Could not load liked videos"
                        )
                    );
                }
            })
            .finally(() => {
                if (active) setLoading(false);
            });

        return () => {
            active = false;
        };
    }, [user?._id]);

    const isLiked = useCallback(
        (videoId) => ids.has(videoId),
        [ids]
    );

    return { videos, ids, isLiked, loading, error };
};

export default useLikedVideos;
