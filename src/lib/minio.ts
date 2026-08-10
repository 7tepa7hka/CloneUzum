import { Client as MinioClient } from "minio";
import { nanoid } from "nanoid";

export const minioClient = new MinioClient({
  endPoint: process.env.MINIO_ENDPOINT ?? "localhost",
  port: Number(process.env.MINIO_PORT ?? 9000),
  useSSL: process.env.MINIO_USE_SSL === "true",
  accessKey: process.env.MINIO_ROOT_USER ?? "",
  secretKey: process.env.MINIO_ROOT_PASSWORD ?? "",
});

export const BUCKETS = {
  products: process.env.MINIO_BUCKET_PRODUCTS ?? "products",
  avatars: process.env.MINIO_BUCKET_AVATARS ?? "avatars",
  documents: process.env.MINIO_BUCKET_DOCUMENTS ?? "documents",
} as const;

const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5MB — п.11 ТЗ

/**
 * Гарантирует существование бакета и публичной read-политики. Вызывается
 * лениво при первой загрузке в бакет (идемпотентно).
 */
async function ensureBucket(bucket: string, publicRead: boolean) {
  const exists = await minioClient.bucketExists(bucket).catch(() => false);
  if (!exists) {
    await minioClient.makeBucket(bucket);
    if (publicRead) {
      await minioClient.setBucketPolicy(
        bucket,
        JSON.stringify({
          Version: "2012-10-17",
          Statement: [
            {
              Effect: "Allow",
              Principal: "*",
              Action: ["s3:GetObject"],
              Resource: [`arn:aws:s3:::${bucket}/*`],
            },
          ],
        })
      );
    }
  }
}

export class InvalidFileError extends Error {}

/**
 * Загружает изображение с валидацией типа и размера (п.11: File Upload —
 * валидация типа + размера, max 5MB). Возвращает публичный URL.
 */
export async function uploadImage(params: {
  bucket: keyof typeof BUCKETS;
  file: Buffer;
  contentType: string;
  originalName: string;
}): Promise<{ url: string; key: string }> {
  if (!ALLOWED_IMAGE_TYPES.includes(params.contentType)) {
    throw new InvalidFileError(`Недопустимый тип файла: ${params.contentType}`);
  }
  if (params.file.byteLength > MAX_IMAGE_SIZE_BYTES) {
    throw new InvalidFileError("Файл превышает максимальный размер 5MB");
  }

  const bucketName = BUCKETS[params.bucket];
  await ensureBucket(bucketName, true);

  const extension = params.originalName.split(".").pop() ?? "jpg";
  const key = `${nanoid()}.${extension}`;

  await minioClient.putObject(bucketName, key, params.file, params.file.byteLength, {
    "Content-Type": params.contentType,
  });

  const publicUrl = process.env.MINIO_PUBLIC_URL ?? `http://localhost:9000`;
  return { url: `${publicUrl}/${bucketName}/${key}`, key };
}

export async function deleteFile(bucket: keyof typeof BUCKETS, key: string) {
  await minioClient.removeObject(BUCKETS[bucket], key);
}
