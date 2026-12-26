import { useRef, useState } from "react";
import { useAnalytics } from "../../../analytics/react/useAnalythics";
import type { PhotoView } from "../../../analytics/types";
import { useTranslation } from "react-i18next";
import useAuth from "../../../lib/hooks/useAuth";
import { likePhoto, unlikePhoto } from "../../../lib/api/photoApi";
import cl from './LikeButton.module.css';

type LikeButtonProps = {
    photoUuid: string;
    view: PhotoView;
    likesCount: number;
    isLiked: boolean;
    onLikedChange: (isLiked: boolean) => void;
};

export function LikeButton({
    photoUuid,
    view,
    likesCount,
    isLiked,
    onLikedChange,
}: LikeButtonProps) {
    const { t } = useTranslation();
    const analytics = useAnalytics();
    const { isAuth, isLoading, user } = useAuth();
    const session = useRef(user?.login);
    session.current = user?.login;
    const [isPending, setIsPending] = useState(false);
    const pendingRef = useRef(false);

    const handleClick = async (
        event: React.MouseEvent<HTMLButtonElement>,
    ) => {
        event.stopPropagation();

        if (!isAuth || isLoading || pendingRef.current) {
            return;
        }

        const login = user?.login;
        pendingRef.current = true;
        setIsPending(true);

        try {
            if (isLiked) {
                await unlikePhoto(photoUuid);
            } else {
                await likePhoto(photoUuid);
            }

            if (session.current === login) {
                onLikedChange(!isLiked);
                analytics.track(isLiked ? "photo_unlike" : "photo_like", view);
            }
        } catch (error) {
            console.error("Failed to update photo like", error);
        } finally {
            pendingRef.current = false;
            setIsPending(false);
        }
    };

    return (
        <button
            type="button"
            className={`${cl.like_button} ${isLiked && isAuth ? cl.liked : ""}`}
            disabled={!isAuth || isLoading || isPending}
            onClick={handleClick}
            aria-pressed={isAuth && isLiked}
            aria-busy={isPending}
            aria-label={t(isLiked && isAuth ? "photos.unlike" : "photos.like")}
            title={t(
                !isAuth
                    ? "photos.loginToLike"
                    : isLiked
                      ? "photos.unlike"
                      : "photos.like",
            )}
        >
						<svg width="20" height="20" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true">
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78L12 21.23l7.78-7.78a5.5 5.5 0 0 0 0-7.84Z" />
            </svg>
            <span>{likesCount}</span>
        </button>
    );
}