import React, { useState } from "react";
import cl from "./Dropzone.module.css";

interface DropzoneProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
	onDrop: React.DragEventHandler<HTMLButtonElement>;
	children: React.ReactNode;
}

const Dropzone = ({ onDrop, children, ...props }: DropzoneProps) => {
	const [isDragging, setIsDragging] = useState(false);

	const onDragOver: React.DragEventHandler<HTMLButtonElement> = (e) => {
		e.preventDefault();
		e.dataTransfer.dropEffect = "copy";
		setIsDragging(true);
	};

	const onDragLeave: React.DragEventHandler<HTMLButtonElement> = (e) => {
		e.preventDefault();
		setIsDragging(false);
	};

	const onDropHandler: React.DragEventHandler<HTMLButtonElement> = (e) => {
		e.preventDefault();
		setIsDragging(false);
		onDrop(e);
	};

	return (
		<button
			type="button"
			onDrop={onDropHandler}
			onDragOver={onDragOver}
			onDragLeave={onDragLeave}
			className={cl.dropzone}
			style={{ background: isDragging ? "#f0f8ff" : "transparent" }}
			{...props}
		>
			{children}
		</button>
	);
};

export default Dropzone;
