import type React from "react";
import cl from "./Image.module.css";

export interface ImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
	src: string;
	open: () => void;
	containerStyle?: React.CSSProperties;
}

const Image = ({ src, open, containerStyle, ...props }: ImageProps) => {
	return (
		<button type="button" className={cl.imageCard} onClick={open} style={containerStyle}>
			<img src={src} {...props} />
		</button>
	);
};

export function PhotoSkeleton({ message }: { message?: string }) {
	return (
		<div
			className={`${cl.skeleton} ${message ? cl.skeletonError : ""}`}
			aria-hidden={message ? undefined : true}
		>
			{message}
		</div>
	);
}

export default Image;
