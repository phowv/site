import { api } from "./axios";
import type { AccessModifier } from "./types/accessModifier";

export interface Photo {
	photo_uuid: string;
	owner_login: string;
	title: string;
	access_key: string;
	description: string;
	tags: PhotoTagMetadata[];
	created_at: number;
	took_at: number;
	access_level: AccessModifier;
	likes_count: number;
	is_liked: boolean;
}

export interface Tag {
	tag_uuid: string;
	tag_name: string;
	tag_description: string;
}

export interface UploadingTagMetadata {
	tag_name: string;
	tag_description?: string;
}

export interface PhotoTagMetadata {
	tag_uuid: string;
	tag_name: string;
}

export interface PatchPhotoProps {
	title?: string;
	description?: string;
	tag_uuids?: string[];
	access_level?: AccessModifier;
}

export interface GeneratePhotoAccessSecretProps {
	expires_duration: number; // seconds
}

export interface GeneratePhotoAccessSecretResponse {
	photo_uuid: string;
	access_secret: string;
}

export const PhotoSize = {
	small: "small",
	medium: "medium",
	raw: "raw",
} as const;

export interface UploadingFileUniversalMetadata {
	tag_uuids?: string[];
	access_level?: AccessModifier;
}

export interface UploadingFileMetadata extends UploadingFileUniversalMetadata {
	title?: string;
	description?: string;
}

export interface UploadingFile {
	file: File;
	metadata: UploadingFileMetadata;
	isUploaded: boolean;
	status?: "pending" | "uploading" | "uploaded" | "error";
}

export type PhotoSize = (typeof PhotoSize)[keyof typeof PhotoSize];

export function toPhotoSize(s: string): PhotoSize | undefined {
	if (s === PhotoSize.small) return PhotoSize.small;
	if (s === PhotoSize.medium) return PhotoSize.medium;
	if (s === PhotoSize.raw) return PhotoSize.raw;
	return undefined;
}

export async function getPhotoUrl(
	photo_uuid: string,
	access_key: string,
	photo_size?: string,
): Promise<string> {
	const res = await api.get(`/photo/${photo_uuid}/file`, {
		responseType: "blob",
		params: {
			access_key: access_key,
			photo_size: photo_size,
		},
	});

	return URL.createObjectURL(res.data);
}

interface fetchPhotosProps {
	limit?: number;
	skip?: number;
}

interface fetchPhotosByOwnerProps extends fetchPhotosProps {
	ownerLogin?: string;
}

export interface FetchPhotosResponse {
	photos: Array<Photo>;
	total: number;
	skip: number;
	limit: number;
}

export async function fetchPhotos({
	limit,
	skip,
	ownerLogin,
}: fetchPhotosByOwnerProps): Promise<FetchPhotosResponse> {
	try {
		const response = await api.get("/photos", {
			params: {
				owner_login: ownerLogin,
				limit,
				skip,
			},
		});
		return response.data;
	} catch (error: any) {
		const errorText = error.response?.data.error ?? error.message ?? "<unknown error>";

		console.error(`[api] Error loading photos  ${errorText}`);
		throw new Error(errorText);
	}
}

export async function fetchSelfPhotos({
	skip,
	limit,
}: fetchPhotosProps): Promise<FetchPhotosResponse> {
	try {
		const response = await api.get("/me/photos", { params: { limit, skip } });
		return response.data;
	} catch (error: any) {
		const errorText = error.response?.data.error ?? error.message ?? "<unknown error>";

		console.error(`[api] Error loading self photos  ${errorText}`);
		throw new Error(errorText);
	}
}

export async function fetchPhoto(photo_uuid: string, access_secret?: string): Promise<Photo> {
	try {
		const response = await api.get(`/photo/${photo_uuid}`, {
			params: access_secret ? { photo_access_secret: access_secret } : undefined,
		});
		return response.data;
	} catch (error: any) {
		const errorText = error.response?.data.error ?? error.message ?? "<unknown error>";

		console.error(`[api] Error loading photo ${errorText}`);
		throw new Error(errorText);
	}
}

export async function uploadPhoto(metadata: UploadingFileMetadata, photo: File) {
	const formData = new FormData();
	formData.append("metadata", JSON.stringify(metadata));
	formData.append("photo", photo);

	try {
		const response = await api.post("/photos", formData);
		return response.data;
	} catch (error: any) {
		const errorText = error.response?.data.error ?? error.message ?? "<unknown error>";

		console.error(`[api] Error uploading photo ${errorText}`);
		throw new Error(errorText);
	}
}

export async function deletePhoto(photo_uuid: string) {
	try {
		const response = await api.delete(`/photo/${photo_uuid}`);
		return response.data;
	} catch (error: any) {
		const errorText = error.response?.data.error ?? error.message ?? "<unknown error>";

		console.error(`[api] Error deleting photo ${errorText}`);
		throw new Error(errorText);
	}
}

export async function patchPhoto(photo_uuid: string, patchPhotoProps: PatchPhotoProps) {
	try {
		const response = await api.patch(`/photo/${photo_uuid}`, patchPhotoProps);
		return response.data;
	} catch (error: any) {
		const errorText = error.response?.data.error ?? error.message ?? "<unknown error>";

		console.error(`[api] Error patching photo ${errorText}`);
		throw new Error(errorText);
	}
}

export async function likePhoto(photo_uuid: string) {
	try {
		const response = await api.post(`/photo/${photo_uuid}/like`);
		return response.data;
	} catch (error: any) {
		const errorText = error.response?.data.error ?? error.message ?? "<unknown error>";

		console.error(`[api] Error like photo ${errorText}`);
		throw new Error(errorText);
	}
}

export async function unlikePhoto(photo_uuid: string) {
	try {
		const response = await api.delete(`/photo/${photo_uuid}/like`);
		return response.data;
	} catch (error: any) {
		const errorText = error.response?.data.error ?? error.message ?? "<unknown error>";

		console.error(`[api] Error unlike photo ${errorText}`);
		throw new Error(errorText);
	}
}

export async function generatePhotoAccessSecret(
	photo_uuid: string,
	props: GeneratePhotoAccessSecretProps,
): Promise<GeneratePhotoAccessSecretResponse> {
	try {
		const reqestProps: GeneratePhotoAccessSecretProps = {
			...props,
			expires_duration: props.expires_duration * 1e9,
		};
		const response = await api.post(`/photo/${photo_uuid}/secret`, reqestProps);
		return response.data;
	} catch (error: any) {
		const errorText = error.response?.data.error ?? error.message ?? "<unknown error>";

		console.error(`[api] Error generate photo access secret ${errorText}`);
		throw new Error(errorText);
	}
}

export async function deletePhotoAccessSecret(photo_uuid: string) {
	try {
		const response = await api.delete(`/photo/${photo_uuid}/secret`);
		return response.data;
	} catch (error: any) {
		const errorText = error.response?.data.error ?? error.message ?? "<unknown error>";

		console.error(`[api] Error delete photo access secret ${errorText}`);
		throw new Error(errorText);
	}
}

export async function fetchTags(photo_uuid?: string): Promise<Array<Tag>> {
	try {
		const response = await api.get("/tags", { params: photo_uuid ? { photo_uuid } : undefined });
		return Array.isArray(response.data) ? response.data : [];
	} catch (error: any) {
		const errorText = error.response?.data.error ?? error.message ?? "<unknown error>";

		console.error(`[api] Error loading tags ${errorText}`);
		throw new Error(errorText);
	}
}

export async function uploadTag(metadata: UploadingTagMetadata) {
	try {
		const response = await api.post("/tags", metadata);
		return response.data;
	} catch (error: any) {
		const errorText = error.response?.data.error ?? error.message ?? "<unknown error>";

		console.error(`[api] Error uploading tag ${errorText}`);
		throw new Error(errorText);
	}
}
