"use client";

import { useState } from "react";
import { FileText, Lightbulb } from "lucide-react";
import { ContentKind } from "@prisma/client";
import { uploadMaterialAction } from "@/app/actions";
import { AutoTextarea } from "@/components/auto-textarea";
import { FormSubmitButton } from "@/components/form-submit-button";
import {
  adviceCategoryLabels,
  adviceCategoryOptions,
  gradeLabels,
  gradeOptions,
  languageOptions,
  materialTypeLabels,
  typeOptions
} from "@/lib/validations";

export function UploadForm() {
  const [kind, setKind] = useState<ContentKind>(ContentKind.MATERIAL);
  const isMaterial = kind === ContentKind.MATERIAL;

  return (
    <form action={uploadMaterialAction} className="card grid gap-5 p-5 md:p-6">
      <input type="hidden" name="kind" value={kind} />
      <div>
        <span className="label">Что вы хотите выложить?</span>
        <div className="grid gap-3 sm:grid-cols-2">
          <button
            className={`rounded-xl border p-4 text-left transition ${isMaterial ? "border-accent bg-[#d4e9e2]" : "border-black/10 bg-white"}`}
            type="button"
            onClick={() => setKind(ContentKind.MATERIAL)}
          >
            <span className="flex items-center gap-2 font-semibold text-starbucks">
              <FileText size={18} /> Материал
            </span>
            <span className="mt-2 block text-sm muted">PDF: конспект, проект, презентация, СОР/СОЧ.</span>
          </button>
          <button
            className={`rounded-xl border p-4 text-left transition ${!isMaterial ? "border-accent bg-[#d4e9e2]" : "border-black/10 bg-white"}`}
            type="button"
            onClick={() => setKind(ContentKind.ADVICE)}
          >
            <span className="flex items-center gap-2 font-semibold text-starbucks">
              <Lightbulb size={18} /> Совет
            </span>
            <span className="mt-2 block text-sm muted">Текстовый опыт: как учиться, готовиться и не терять темп.</span>
          </button>
        </div>
      </div>

      <label>
        <span className="label">Название</span>
        <input className="field" name="title" required minLength={4} maxLength={120} placeholder={isMaterial ? "Конспект по биологии: генетика" : "Как готовиться к СОР без ночных марафонов"} />
      </label>
      <label>
        <span className="label">Короткое описание</span>
        <AutoTextarea
          className="field min-h-24"
          name="description"
          required
          minLength={10}
          maxLength={1200}
          placeholder={isMaterial ? "Кратко объясните, чем полезен материал." : "Кому поможет совет и какой результат он дает."}
        />
      </label>

      <div className="grid gap-4 md:grid-cols-2">
        <label>
          <span className="label">Класс</span>
          <select className="field" name="grade" required>
            {gradeOptions.map((grade) => (
              <option key={grade} value={grade}>
                {gradeLabels[grade]}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span className="label">Предмет</span>
          <input className="field" name="subject" required placeholder="Математика" />
        </label>
        {isMaterial ? (
          <label>
            <span className="label">Тип материала</span>
            <select className="field" name="type" required>
              {typeOptions.map((type) => (
                <option key={type} value={type}>
                  {materialTypeLabels[type]}
                </option>
              ))}
            </select>
          </label>
        ) : (
          <label>
            <span className="label">Категория совета</span>
            <select className="field" name="adviceCategory" required>
              {adviceCategoryOptions.map((category) => (
                <option key={category} value={category}>
                  {adviceCategoryLabels[category]}
                </option>
              ))}
            </select>
          </label>
        )}
        <label>
          <span className="label">Язык</span>
          <select className="field" name="language" required defaultValue="">
            <option value="" disabled>
              Выберите язык
            </option>
            {languageOptions.map((language) => (
              <option key={language} value={language}>
                {language}
              </option>
            ))}
          </select>
        </label>
      </div>

      {isMaterial ? (
        <label>
          <span className="label">PDF-файл</span>
          <input className="field" name="file" type="file" accept="application/pdf" required />
        </label>
      ) : (
        <label>
          <span className="label">Текст совета</span>
          <AutoTextarea
            className="field min-h-48"
            name="content"
            required
            minLength={40}
            maxLength={6000}
            placeholder="Опишите шаги, примеры, ошибки и выводы. Лучше конкретно: что делать до, во время и после подготовки."
          />
        </label>
      )}

      <label className="flex items-center gap-3 text-sm font-semibold">
        <input className="h-5 w-5 accent-accent" name="isAnonymous" type="checkbox" />
        Показывать публикацию анонимно
      </label>
      <div className="flex justify-end">
        <FormSubmitButton pendingText={isMaterial ? "Загружаем файл..." : "Отправляем совет..."}>
          Отправить на модерацию
        </FormSubmitButton>
      </div>
    </form>
  );
}
