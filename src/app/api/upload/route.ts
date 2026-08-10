import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { uploadImage, InvalidFileError, BUCKETS } from "@/lib/minio";

const BUCKET_PERMISSIONS: Record<keyof typeof BUCKETS, Array<"CUSTOMER" | "SELLER" | "MODERATOR" | "ADMIN" | "SUPER_ADMIN">> = {
  products: ["SELLER", "ADMIN", "SUPER_ADMIN"],
  documents: ["SELLER", "ADMIN", "SUPER_ADMIN"],
  avatars: ["CUSTOMER", "SELLER", "MODERATOR", "ADMIN", "SUPER_ADMIN"],
};

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Не авторизован" }, { status: 401 });
  }

  const formData = await request.formData();
  const file = formData.get("file");
  const bucket = formData.get("bucket") as keyof typeof BUCKETS | null;

  if (!(file instanceof File) || !bucket || !(bucket in BUCKETS)) {
    return NextResponse.json({ error: "Некорректный запрос" }, { status: 400 });
  }

  const allowedRoles = BUCKET_PERMISSIONS[bucket];
  if (!allowedRoles.includes(session.user.role as never)) {
    return NextResponse.json({ error: "Недостаточно прав" }, { status: 403 });
  }

  try {
    const buffer = Buffer.from(await file.arrayBuffer());
    const result = await uploadImage({ bucket, file: buffer, contentType: file.type, originalName: file.name });
    return NextResponse.json(result);
  } catch (err) {
    if (err instanceof InvalidFileError) {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }
    return NextResponse.json({ error: "Не удалось загрузить файл" }, { status: 500 });
  }
}
