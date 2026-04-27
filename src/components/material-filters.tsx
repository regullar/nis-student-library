import Link from "next/link";
import {
  adviceCategoryLabels,
  adviceCategoryOptions,
  gradeLabels,
  gradeOptions,
  languageOptions,
  materialTypeLabels,
  typeOptions
} from "@/lib/validations";
import type { AdviceCategory, Grade, MaterialType } from "@prisma/client";

type MaterialFiltersProps = {
  grade?: string;
  type?: string;
  subject?: string;
  language?: string;
  verified?: string;
  sort?: string;
  subjects?: string[];
  mode?: "materials" | "advice";
};

export function MaterialFilters({ grade, type, subject, language, verified, sort, subjects = [], mode = "materials" }: MaterialFiltersProps) {
  const isAdvice = mode === "advice";

  return (
    <div className="card grid gap-4 p-4 md:grid-cols-2 lg:grid-cols-6">
      <label>
        <span className="label">Класс</span>
        <select className="field" name="grade" defaultValue={grade ?? ""}>
          <option value="">Все</option>
          {gradeOptions.map((option: Grade) => (
            <option key={option} value={option}>
              {gradeLabels[option]}
            </option>
          ))}
        </select>
      </label>
      <label>
        <span className="label">Предмет</span>
        <input className="field" name="subject" defaultValue={subject ?? ""} placeholder="История" list="subject-options" />
        {subjects.length > 0 ? (
          <datalist id="subject-options">
            {subjects.map((item) => (
              <option key={item} value={item} />
            ))}
          </datalist>
        ) : null}
      </label>
      <label>
        <span className="label">{isAdvice ? "Категория" : "Тип"}</span>
        <select className="field" name="type" defaultValue={type ?? ""}>
          <option value="">Все</option>
          {isAdvice
            ? adviceCategoryOptions.map((option: AdviceCategory) => (
                <option key={option} value={option}>
                  {adviceCategoryLabels[option]}
                </option>
              ))
            : typeOptions.map((option: MaterialType) => (
                <option key={option} value={option}>
                  {materialTypeLabels[option]}
                </option>
              ))}
        </select>
      </label>
      <label>
        <span className="label">Язык</span>
        <select className="field" name="language" defaultValue={language ?? ""}>
          <option value="">Все</option>
          {languageOptions.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </label>
      <label>
        <span className="label">Проверка</span>
        <select className="field" name="verified" defaultValue={verified ?? "yes"}>
          <option value="yes">Только проверенные</option>
          <option value="all">Все доступные</option>
        </select>
      </label>
      <label>
        <span className="label">Сортировка</span>
        <select className="field" name="sort" defaultValue={sort ?? "new"}>
          <option value="new">Новые</option>
          <option value="popular">Популярные</option>
          <option value="rating">Рейтинг</option>
        </select>
      </label>
      <div className="flex items-end gap-2 lg:col-span-6">
        <button className="btn btn-primary" type="submit">
          Применить фильтры
        </button>
        <Link className="btn btn-outline" href={isAdvice ? "/advice" : "/materials"}>
          Сбросить
        </Link>
      </div>
    </div>
  );
}
