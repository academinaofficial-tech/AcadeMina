"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { formatDate } from "@/lib/cms";

interface StoryClientProps {
    initialArticles: any[];
    masterSchools: any[];
}

export default function StoryClient({ initialArticles, masterSchools }: StoryClientProps) {
    const [selectedUni, setSelectedUni] = useState("");
    const [selectedFaculty, setSelectedFaculty] = useState("");
    const [selectedMajor, setSelectedMajor] = useState("");

    const getSchoolData = (article: any) => {
        const info = article.school_info || article;
        return {
            university: info?.university || "",
            faculty: info?.faculty || "",
            major: info?.major || ""
        };
    };

    const availableUnis = useMemo(() => {
        const unis = masterSchools.map(s => s.university).filter(Boolean);
        return Array.from(new Set(unis));
    }, [masterSchools]);

    const availableFaculties = useMemo(() => {
        if (!selectedUni) return [];
        const faculties = masterSchools
            .filter(s => s.university === selectedUni)
            .map(s => s.faculty)
            .filter(Boolean);
        return Array.from(new Set(faculties));
    }, [masterSchools, selectedUni]);

    const availableMajors = useMemo(() => {
        if (!selectedFaculty) return [];
        const majors = masterSchools
            .filter(s => 
                s.university === selectedUni && 
                s.faculty === selectedFaculty
            )
            .map(s => s.major)
            .filter(Boolean);
        return Array.from(new Set(majors));
    }, [masterSchools, selectedUni, selectedFaculty]);

    const filteredArticles = useMemo(() => {
        return initialArticles.filter(a => {
            const school = getSchoolData(a);
            if (selectedUni && school.university !== selectedUni) return false;
            if (selectedFaculty && school.faculty !== selectedFaculty) return false;
            if (selectedMajor && school.major !== selectedMajor) return false;
            return true;
        });
    }, [initialArticles, selectedUni, selectedFaculty, selectedMajor]);

    const handleReset = () => {
        setSelectedUni("");
        setSelectedFaculty("");
        setSelectedMajor("");
    };

    return (
        <div className="site-container py-10 md:py-14">
            <div className="mb-10 rounded-md border border-border bg-white p-5 md:p-7">
                <div className="grid items-end gap-4 sm:grid-cols-2 lg:flex">
                    <div className="min-w-0 lg:flex-1">
                        <label htmlFor="story-university" className="mb-2 block text-sm font-bold">大学</label>
                        <select
                            id="story-university"
                            className="form-field px-3 py-3 text-sm"
                            value={selectedUni}
                            onChange={(e) => {
                                setSelectedUni(e.target.value);
                                setSelectedFaculty("");
                                setSelectedMajor("");
                            }}
                        >
                            <option value="">すべての大学</option>
                            {availableUnis.map(uni => (
                                <option key={uni as string} value={uni as string}>{uni as string}</option>
                            ))}
                        </select>
                    </div>

                    <div className="min-w-0 lg:flex-1">
                        <label htmlFor="story-faculty" className="mb-2 block text-sm font-bold">研究科・学部</label>
                        <select
                            id="story-faculty"
                            className="form-field px-3 py-3 text-sm"
                            value={selectedFaculty}
                            onChange={(e) => {
                                setSelectedFaculty(e.target.value);
                                setSelectedMajor("");
                            }}
                            disabled={!selectedUni}
                        >
                            <option value="">すべての研究科</option>
                            {availableFaculties.map(fac => (
                                <option key={fac as string} value={fac as string}>{fac as string}</option>
                            ))}
                        </select>
                    </div>

                    <div className="min-w-0 lg:flex-1">
                        <label htmlFor="story-major" className="mb-2 block text-sm font-bold">専攻</label>
                        <select
                            id="story-major"
                            className="form-field px-3 py-3 text-sm"
                            value={selectedMajor}
                            onChange={(e) => setSelectedMajor(e.target.value)}
                            disabled={!selectedFaculty}
                        >
                            <option value="">すべての専攻</option>
                            {availableMajors.map(maj => (
                                <option key={maj as string} value={maj as string}>{maj as string}</option>
                            ))}
                        </select>
                    </div>

                    {(selectedUni || selectedFaculty || selectedMajor) && (
                        <div className="min-w-0 lg:w-auto">
                            <button
                                onClick={handleReset}
                                className="action-button w-full px-6 py-3 font-bold whitespace-nowrap"
                            >
                                クリア
                            </button>
                        </div>
                    )}
                </div>
            </div>

            <div className="mb-6 flex items-center justify-between gap-3 border-b-2 border-navy pb-4">
                <h2 className="text-2xl font-extrabold tracking-tight">検索結果</h2>
                <span className="text-sm font-medium tabular-nums text-slate-600">
                    {filteredArticles.length} 件
                </span>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {filteredArticles.map((a: any) => (
                    <Link key={a.id} href={`/story/${a.slug || a.id}`} className="group no-underline text-inherit">
                        <div className="editorial-card relative flex h-full flex-col overflow-hidden">
                            {getSchoolData(a).university && (
                                <div className="absolute top-4 left-4 z-10 bg-white/90 backdrop-blur-sm text-black text-[10px] font-extrabold px-3 py-1.5 rounded-md shadow-sm">
                                    {getSchoolData(a).university}
                                </div>
                            )}
                            <div
                                className="h-48 bg-gray-100 bg-cover bg-center relative"
                                style={{ backgroundImage: `url("${a.eyecatch?.url || '/images/exam.png'}")` }}
                            />
                            <div className="p-6 flex-1 flex flex-col">
                                <h3 className="text-lg font-bold leading-snug mb-3 group-hover:text-accent transition-colors line-clamp-2">{a.title}</h3>

                                {(getSchoolData(a).faculty || getSchoolData(a).major) && (
                                    <div className="text-xs text-gray-500 font-medium mb-4 flex flex-wrap gap-1">
                                        {getSchoolData(a).faculty && <span className="bg-gray-100 px-2 py-1 rounded">{getSchoolData(a).faculty}</span>}
                                        {getSchoolData(a).major && <span className="bg-gray-100 px-2 py-1 rounded">{getSchoolData(a).major}</span>}
                                    </div>
                                )}

                                <div className="mt-auto text-xs text-gray-400 flex justify-between font-medium border-t border-gray-50 pt-4">
                                    <span>{formatDate(a.publishedAt)}</span>
                                    <span>{a.author || 'AcadeMina編集部'}</span>
                                </div>
                            </div>
                        </div>
                    </Link>
                ))}
            </div>

            {filteredArticles.length === 0 && (
                <div className="rounded-md border border-border bg-white py-16 text-center">
                    <h3 className="text-xl font-bold text-gray-800 mb-2">体験記が見つかりません</h3>
                    <p className="text-gray-500">選択した条件に合致する体験記はまだ投稿されていません。<br/>検索条件をクリアしてお試しください。</p>
                </div>
            )}
        </div>
    );
}
