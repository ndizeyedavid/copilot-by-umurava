import {
  generateUploadButton,
  generateUploadDropzone,
} from "@uploadthing/react";
import { BACKEND_ORIGIN } from "./api/client";

const url = `${BACKEND_ORIGIN}/api/uploadthing`;

export const UploadButton = generateUploadButton({
  url,
});

export const UploadDropzone = generateUploadDropzone({
  url,
});
