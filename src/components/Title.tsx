import Link from "next/link";
import { ArrowRight } from "lucide-react";

interface TitleProps {
  title: string;
  description: string;
  visibleButton?: boolean;
  href?: string;
}

export default function Title({
  title,
  description,
  visibleButton = true,
  href = "/shop",
}: TitleProps) {
  return (
    <div className="flex flex-col items-center text-center">
      <h2 className="text-2xl font-semibold text-slate-800 sm:text-3xl">{title}</h2>
      <div className="mt-2 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-sm text-slate-600">
        <p className="max-w-lg">{description}</p>
        {visibleButton && (
          <Link
            href={href}
            className="inline-flex items-center gap-1 font-medium text-green-600 transition hover:text-green-700"
          >
            View more <ArrowRight size={14} />
          </Link>
        )}
      </div>
    </div>
  );
}
