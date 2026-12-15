import React, { forwardRef, useImperativeHandle, useLayoutEffect, useRef } from "react";

interface MasonryProps extends React.BaseHTMLAttributes<HTMLDivElement> {
	columns: number;
	gap?: number;
	children: React.ReactNode;
}

export type MasonryGridHandle = {
	reflow: () => void;
};

export const MasonryGrid = forwardRef<MasonryGridHandle, MasonryProps>(
	({ columns, gap = 8, children, ...props }, ref) => {
		const gridRef = useRef<HTMLDivElement>(null);
		const columnLimit = Number.isFinite(columns) ? Math.max(1, Math.floor(columns)) : 5;

		const reflow = () => {
			const grid = gridRef.current;
			if (!grid) return;

			const rowHeight = 10;

			const items = Array.from(grid.children) as HTMLElement[];

			items.forEach((item) => {
				const content = item.firstElementChild as HTMLElement | null;
				if (!content) return;

				const height = content.getBoundingClientRect().height;
				const span = Math.ceil((height + gap) / (rowHeight + gap));
				item.style.gridRowEnd = `span ${span}`;
			});
		};

		useImperativeHandle(ref, () => ({
			reflow,
		}));

		useLayoutEffect(() => {
			const grid = gridRef.current;
			if (!grid) return;
			const observer = new ResizeObserver(() => {
				reflow();
			});
			observer.observe(grid);
			Array.from(grid.children).forEach((item) => {
				if (item.firstElementChild) observer.observe(item.firstElementChild);
			});
			reflow();
			return () => observer.disconnect();
		}, [children, columns, gap]);

		return (
			<div
				ref={gridRef}
				style={{
					display: "grid",
					gridTemplateColumns: `repeat(auto-fill, minmax(min(100%, max(140px, calc((100% - ${(columnLimit - 1) * gap}px) / ${columnLimit}))), 1fr))`,
					gridAutoRows: "10px",
					gap: `${gap}px`,
				}}
				{...props}
			>
				{children}
			</div>
		);
	},
);

MasonryGrid.displayName = "MasonryGrid";
