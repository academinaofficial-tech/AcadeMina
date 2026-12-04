import React from "react";
import Link from "next/link";
import { UrlObject } from "url";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

type Url = string | UrlObject;

type ButtonBaseProps = {
    className?: string;
    children: React.ReactNode;
};

type ButtonAsButtonProps = ButtonBaseProps & React.ButtonHTMLAttributes<HTMLButtonElement> & {
    href?: never;
};

type ButtonAsLinkProps = ButtonBaseProps & React.AnchorHTMLAttributes<HTMLAnchorElement> & {
    href: Url;
};

export type ButtonProps = ButtonAsButtonProps | ButtonAsLinkProps;

export default function Button({
    href,
    className = "",
    children,
    ...props
}: ButtonProps) {
    const combinedClassName = cn(
        "action-button inline-flex items-center justify-center gap-2 px-12 py-4 font-bold text-center",
        className,
    );

    // href が渡された場合は Next.js の Link としてレンダリングする
    if (href) {
        return (
            <Link href={href} className={combinedClassName} {...(props as React.AnchorHTMLAttributes<HTMLAnchorElement>)}>
                {children}
            </Link>
        );
    }

    // href がない場合は通常の button としてレンダリングする
    return (
        <button className={combinedClassName} {...(props as React.ButtonHTMLAttributes<HTMLButtonElement>)}>
            {children}
        </button>
    );
}
