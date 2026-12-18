export const ANALYTICS_SCHEMA_VERSION = 1;

export const InformationSource = {
	home: "home",
	collection: "collection",
	profile: "profile",
	direct: "direct",
} as const;

export type InformationSource = (typeof InformationSource)[keyof typeof InformationSource];

export type PhotoContext = {
	photo_id: string;
	source: InformationSource;
	position?: number;
	impression_id: string;
};

export type PhotoView = PhotoContext & {
	view_id: string;
};

export type AnalyticsEventMap = {
	photo_impression: PhotoContext;

	photo_click: PhotoView;

	photo_like: PhotoView;

	photo_unlike: PhotoView;

	photo_original_open: PhotoView;

	photo_view_duration: PhotoView & {
		duration_ms: number;
	};

	collection_open: {
		collection_id: string;
	};

	profile_open: {
		profile_id: string;
	};
};

export type AnalyticsEvent = {
	[K in keyof AnalyticsEventMap]: {
		event_id: string;
		event_type: K;
		occurred_at: number;
		schema_version: number;
		payload: AnalyticsEventMap[K];
	};
}[keyof AnalyticsEventMap];
