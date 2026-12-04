import type { ReactNode } from "react";

type PageHeadingProps = {
    title: ReactNode;
    description?: ReactNode;
    centered?: boolean;
    inverse?: boolean;
    className?: string;
};

export function PageHeading({ title, description, centered = false, inverse = false, className }: PageHeadingProps) {
    return (
        <div className={className}>
            <h1 className={`break-words text-4xl font-extrabold leading-tight tracking-tight md:text-5xl ${centered ? "text-center" : ""} ${inverse ? "text-white" : "text-text"}`}>
                {title}
            </h1>
            {description && (
                <p className={`mt-4 max-w-2xl break-words text-base leading-relaxed md:text-lg ${centered ? "mx-auto text-center" : ""} ${inverse ? "text-white/90" : "text-slate-600"}`}>
                    {description}
                </p>
            )}
        </div>
    );
}

export default function PageIntro({ title, description, children }: Pick<PageHeadingProps, "title" | "description"> & { children?: ReactNode }) {
    return (
        <header className="page-intro px-5 py-12 text-center sm:px-10 md:py-16">
            <span aria-hidden="true" className="mx-auto mb-5 block h-[3px] w-8 bg-accent" />
            <PageHeading title={title} description={description} centered className="mx-auto max-w-4xl" />
            {children && <div className="mt-8">{children}</div>}
        </header>
    );
}
