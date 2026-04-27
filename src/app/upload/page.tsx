import { UploadForm } from "@/components/upload-form";
import { requireUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function UploadPage() {
  await requireUser();

  return (
    <div className="container-page py-10">
      <div className="mb-8 max-w-2xl">
        <h1 className="text-3xl font-semibold text-starbucks">Выложить публикацию</h1>
        <p className="mt-3 leading-7 muted">
          Выберите формат: PDF-материал или текстовый совет. После отправки публикация попадет на модерацию и появится в каталоге после одобрения.
        </p>
      </div>
      <UploadForm />
    </div>
  );
}
