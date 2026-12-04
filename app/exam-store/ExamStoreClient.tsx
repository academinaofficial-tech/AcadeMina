"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { Prisma } from "@prisma/client";
import { useCartStore } from "@/lib/cartStore";

type ExamWithRelations = Prisma.ExamGetPayload<{
  include: {
    department: {
      include: {
        faculty: {
          include: {
            university: true;
          };
        };
      };
    };
  };
}>;

interface ExamStoreClientProps {
  initialExams: ExamWithRelations[];
}

const masterTags = [
  { tag: "東大院", cat: "大学" },
  { tag: "東京科学大学院", cat: "大学" },
  { tag: "京大院", cat: "大学" },
  { tag: "阪大院", cat: "大学" },
  { tag: "慶應院", cat: "大学" },
  { tag: "東北大院", cat: "大学" },
  { tag: "名大院", cat: "大学" },
  { tag: "九大院", cat: "大学" },
  { tag: "情報理工", cat: "専攻" },
  { tag: "機械工学", cat: "専攻" },
  { tag: "電気電子", cat: "専攻" },
  { tag: "数理科学", cat: "専攻" },
  { tag: "化学", cat: "専攻" },
  { tag: "生命科学", cat: "専攻" },
  { tag: "経済学", cat: "専攻" },
  { tag: "心理学", cat: "専攻" },
  { tag: "過去問", cat: "タイプ" },
  { tag: "過去問解説", cat: "タイプ" },
  { tag: "対策教材", cat: "タイプ" },
  { tag: "予想問題", cat: "タイプ" },
  { tag: "合格体験記", cat: "タイプ" },
  { tag: "研究計画書", cat: "タイプ" },
  { tag: "TOEFL", cat: "試験" },
  { tag: "TOEIC", cat: "試験" },
  { tag: "線形代数", cat: "科目" },
  { tag: "微分方程式", cat: "科目" },
  { tag: "統計学", cat: "科目" },
  { tag: "プログラミング", cat: "科目" },
  { tag: "物理", cat: "科目" },
  { tag: "有機化学", cat: "科目" },
];

// タグの略称を、教材データ側の正式名称でも一致させるための読み替え
const tagAliases: Record<string, string[]> = {
  "東大院": ["東京大学", "東大"],
  "東京科学大学院": ["東京科学大学", "東京工業大学", "東工大", "科学大"],
  "京大院": ["京都大学", "京大"],
  "阪大院": ["大阪大学", "阪大"],
  "慶應院": ["慶應義塾大学", "慶應", "慶応"],
  "東北大院": ["東北大学", "東北大"],
  "名大院": ["名古屋大学", "名大"],
  "九大院": ["九州大学", "九大"],
};
const matchesTerm = (text: string, term: string) =>
  [term, ...(tagAliases[term] || [])].some((t) => text.includes(t.toLowerCase()));

export default function ExamStoreClient({ initialExams }: ExamStoreClientProps) {
  // 価格の上限の初期値は、最も高い教材が必ず含まれる値にする
  const maxPrice = Math.max(100000, ...initialExams.map((exam) => exam.price));
  const { addItem, isInCart } = useCartStore();
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [suggestions, setSuggestions] = useState<{ tag: string; cat: string }[]>([]);
  const [priceRange, setPriceRange] = useState({ min: 0, max: maxPrice });
  const [showFilters, setShowFilters] = useState(false);

  const [selectedUniversity, setSelectedUniversity] = useState("");
  const [selectedFaculty, setSelectedFaculty] = useState("");
  const [selectedDepartment, setSelectedDepartment] = useState("");

  const addTag = (tag: string) => {
    if (!selectedTags.includes(tag)) {
      setSelectedTags([...selectedTags, tag]);
    }
    setSearchQuery("");
    setSuggestions([]);
  };

  const removeTag = (tag: string) => {
    setSelectedTags(selectedTags.filter((t) => t !== tag));
  };

  const handleSearchChange = (q: string) => {
    setSearchQuery(q);
    if (q.length > 0) {
      const matches = masterTags.filter((m) => m.tag.includes(q));
      setSuggestions(matches);
    } else {
      setSuggestions([]);
    }
  };

  const getSchoolData = (exam: ExamWithRelations) => {
    return {
      university: exam.department?.faculty?.university?.name || "",
      faculty: exam.department?.faculty?.name || "",
      department: exam.department?.name || "",
    };
  };

  const availableUniversities = useMemo(() => {
    const universities = initialExams
      .map((exam) => getSchoolData(exam).university)
      .filter(Boolean);

    return Array.from(new Set(universities));
  }, [initialExams]);

  const availableFaculties = useMemo(() => {
    if (!selectedUniversity) return [];

    const faculties = initialExams
      .filter((exam) => getSchoolData(exam).university === selectedUniversity)
      .map((exam) => getSchoolData(exam).faculty)
      .filter(Boolean);

    return Array.from(new Set(faculties));
  }, [initialExams, selectedUniversity]);

  const availableDepartments = useMemo(() => {
    if (!selectedFaculty) return [];

    const departments = initialExams
      .filter((exam) => {
        const school = getSchoolData(exam);
        return school.university === selectedUniversity && school.faculty === selectedFaculty;
      })
      .map((exam) => getSchoolData(exam).department)
      .filter(Boolean);

    return Array.from(new Set(departments));
  }, [initialExams, selectedUniversity, selectedFaculty]);

  const filteredExams = useMemo(() => {
    return initialExams.filter((exam) => {
      if (exam.price < priceRange.min || exam.price > priceRange.max) return false;

      const school = getSchoolData(exam);

      if (selectedUniversity && school.university !== selectedUniversity) return false;
      if (selectedFaculty && school.faculty !== selectedFaculty) return false;
      if (selectedDepartment && school.department !== selectedDepartment) return false;

      // 入力中の文字（空白区切り）と選択中のタグは、すべて含む教材だけに絞る
      const terms = [...selectedTags, ...searchQuery.trim().split(/\s+/).filter(Boolean)];
      if (terms.length > 0) {
        const text = `
          ${exam.title}
          ${exam.category}
          ${exam.description || ""}
          ${school.university}
          ${school.faculty}
          ${school.department}
        `.toLowerCase();

        if (!terms.every((term) => matchesTerm(text, term.toLowerCase()))) {
          return false;
        }
      }

      return true;
    });
  }, [
    initialExams,
    priceRange,
    selectedTags,
    searchQuery,
    selectedUniversity,
    selectedFaculty,
    selectedDepartment,
  ]);

  const handleResetFilters = () => {
    setSelectedTags([]);
    setSearchQuery("");
    setSuggestions([]);
    setPriceRange({ min: 0, max: maxPrice });
    setSelectedUniversity("");
    setSelectedFaculty("");
    setSelectedDepartment("");
  };

  return (
    <>
      <div className="site-container pt-8 md:pt-10">
        <div className="relative mx-auto max-w-3xl">
          <div className="flex flex-wrap gap-2 mb-3 min-h-[0px]">
            {selectedTags.map((tag) => (
              <span
                key={tag}
                className="flex items-center gap-1 bg-white/95 text-accent py-1 px-3 rounded-full text-sm font-bold"
              >
                #{tag}
                <button onClick={() => removeTag(tag)} className="hover:text-red-500">
                  ×
                </button>
              </span>
            ))}
          </div>

          <div className="relative">
            <label htmlFor="store-search" className="mb-2 block text-sm font-bold text-text">教材を検索</label>
            <input
              id="store-search"
              autoComplete="off"
              className="form-field px-4 py-3.5 text-base"
              placeholder="大学名、科目、キーワードを入力"
              value={searchQuery}
              onChange={(e) => handleSearchChange(e.target.value)}
              onKeyDown={(e) => {
                // Enter で入力中の文字をタグとして確定
                if (e.key === "Enter" && !e.nativeEvent.isComposing && searchQuery.trim()) {
                  e.preventDefault();
                  addTag(searchQuery.trim());
                }
              }}
            />
            {suggestions.length > 0 && (
              <div className="absolute inset-x-0 top-full z-20 mt-1 max-h-[250px] overflow-y-auto rounded-md border border-border bg-white shadow-md">
                {suggestions.map((s) => (
                  <button
                    type="button"
                    key={s.tag}
                    className="flex w-full cursor-pointer items-center justify-between gap-2 px-5 py-3 text-left text-text hover:bg-surface focus-visible:bg-surface"
                    onClick={() => addTag(s.tag)}
                  >
                    <span>#{s.tag}</span>
                    <span className="text-xs bg-gray-200 px-2 py-1 rounded">{s.cat}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="site-container flex flex-col items-start gap-6 py-10 lg:flex-row lg:gap-8">
        <aside className="w-full shrink-0 rounded-md border border-border bg-white lg:w-[238px] lg:p-5">
          <h2 className="hidden border-b border-border pb-3 text-lg font-bold text-text lg:mb-4 lg:block">絞り込み</h2>
          <button
            type="button"
            className="flex w-full cursor-pointer items-center justify-between gap-4 p-4 text-left font-bold text-text focus-visible:outline-2 focus-visible:outline-accent lg:hidden"
            aria-expanded={showFilters}
            aria-controls="store-filters"
            onClick={() => setShowFilters((open) => !open)}
          >
            絞り込み
            <span aria-hidden="true" className="text-accent">{showFilters ? "−" : "+"}</span>
          </button>
          <div id="store-filters" className={`${showFilters ? "block border-t border-border p-4" : "hidden"} lg:block lg:border-0 lg:p-0`}>

            <div className="space-y-4">
              <div>
                <label htmlFor="store-university" className="mb-2 block text-sm font-bold">大学</label>
                <select
                  id="store-university"
                  className="form-field p-3 text-sm"
                  value={selectedUniversity}
                  onChange={(e) => {
                    setSelectedUniversity(e.target.value);
                    setSelectedFaculty("");
                    setSelectedDepartment("");
                  }}
                >
                  <option value="">すべての大学</option>
                  {availableUniversities.map((university) => (
                    <option key={university} value={university}>
                      {university}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="store-faculty" className="mb-2 block text-sm font-bold">研究科・学部</label>
                <select
                  id="store-faculty"
                  className="form-field p-3 text-sm"
                  value={selectedFaculty}
                  onChange={(e) => {
                    setSelectedFaculty(e.target.value);
                    setSelectedDepartment("");
                  }}
                  disabled={!selectedUniversity}
                >
                  <option value="">すべての研究科</option>
                  {availableFaculties.map((faculty) => (
                    <option key={faculty} value={faculty}>
                      {faculty}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="store-department" className="mb-2 block text-sm font-bold">専攻</label>
                <select
                  id="store-department"
                  className="form-field p-3 text-sm"
                  value={selectedDepartment}
                  onChange={(e) => setSelectedDepartment(e.target.value)}
                  disabled={!selectedFaculty}
                >
                  <option value="">すべての専攻</option>
                  {availableDepartments.map((department) => (
                    <option key={department} value={department}>
                      {department}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-bold mb-2">価格帯</label>
                <div className="flex gap-2 items-center">
                  <input
                    type="number"
                    aria-label="最低価格（円）"
                    className="form-field min-w-0 p-2 text-sm"
                    placeholder="¥0"
                    value={priceRange.min}
                    onChange={(e) =>
                      setPriceRange({ ...priceRange, min: Number(e.target.value) || 0 })
                    }
                  />
                  <span>〜</span>
                  <input
                    type="number"
                    aria-label="最高価格（円）"
                    className="form-field min-w-0 p-2 text-sm"
                    placeholder="¥10万"
                    value={priceRange.max}
                    onChange={(e) =>
                      setPriceRange({ ...priceRange, max: Number(e.target.value) || maxPrice })
                    }
                  />
                </div>
              </div>

              <button
                onClick={handleResetFilters}
                className="action-button w-full py-3 font-bold"
              >
                条件をクリア
              </button>
            </div>
          </div>
        </aside>

        <div className="w-full min-w-0 flex-1">
          <h2 className="mb-5 flex flex-wrap items-baseline gap-3 border-b-2 border-navy pb-3 text-2xl font-extrabold">
            すべての教材
            <span className="text-sm font-medium text-slate-600">{filteredExams.length}件</span>
          </h2>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {filteredExams.map((exam) => {
              const school = getSchoolData(exam);
              const inCart = isInCart(exam.id);

              return (
                <div
                  key={exam.id}
                  className="editorial-card group flex h-full flex-col overflow-hidden"
                >
                  <Link href={`/exam/product/${exam.id}`} className="block" tabIndex={-1} aria-hidden="true">
                    <div
                      className="h-40 shrink-0 bg-surface bg-cover bg-center"
                      style={{ backgroundImage: `url("${exam.image || "/images/exam.png"}")` }}
                    />
                  </Link>

                  <div className="flex flex-1 flex-col p-5">
                    <div className="text-xs font-bold text-accent uppercase mb-2">
                      {exam.category}
                    </div>

                    <h3 className="mb-3 font-bold leading-relaxed break-words">
                      <Link href={`/exam/product/${exam.id}`} className="hover:text-accent">{exam.title}</Link>
                    </h3>

                    {(school.university || school.faculty || school.department) && (
                      <div className="flex flex-wrap gap-2 mb-4">
                        {school.university && (
                          <span className="text-xs bg-blue-50 text-blue-700 px-2 py-1 rounded">
                            {school.university}
                          </span>
                        )}
                        {school.faculty && (
                          <span className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded">
                            {school.faculty}
                          </span>
                        )}
                        {school.department && (
                          <span className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded">
                            {school.department}
                          </span>
                        )}
                      </div>
                    )}

                    <div className="mt-auto border-t border-border pt-4">
                      <span className="mb-3 block text-xl font-extrabold">
                        ¥{exam.price.toLocaleString()}
                      </span>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => addItem({ examId: exam.id, title: exam.title, price: exam.price, image: exam.image })}
                          aria-pressed={inCart}
                          className="action-button flex-1 px-3 py-2 text-xs font-bold"
                        >
                          {inCart ? "✓ 追加済み" : "+ カートに追加"}
                        </button>
                        <Link href={`/exam/product/${exam.id}`} className="action-button flex-1 px-3 py-2 text-center text-xs font-bold">
                          詳細を見る
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {filteredExams.length === 0 && (
            <div className="text-center py-20 text-gray-400">
              該当する教材が見つかりませんでした。
            </div>
          )}
        </div>
      </div>

    </>
  );
}
