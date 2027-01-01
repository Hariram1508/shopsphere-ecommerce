import { Clock, Headset, RotateCcw } from "lucide-react";
import Title from "@/components/Title";

const SPECS = [
  {
    title: "Free Shipping",
    description:
      "Enjoy fast, free delivery on every order above ₹499 — and always free for ShopSphere Plus members.",
    icon: Clock,
    accent: "#05DF72",
  },
  {
    title: "7 Days Easy Return",
    description:
      "Changed your mind? No problem. Return eligible items effortlessly within 7 days of delivery.",
    icon: RotateCcw,
    accent: "#FF8904",
  },
  {
    title: "24/7 Customer Support",
    description:
      "We are here whenever you need help with orders, seller inquiries, or product recommendations.",
    icon: Headset,
    accent: "#A684FF",
  },
];

export default function OurSpecs() {
  return (
    <section className="container-shell my-20">
      <Title
        visibleButton={false}
        title="Our Specifications"
        description="We offer top-tier service and reliable multi-vendor shopping to keep every order effortless."
      />
      <div className="mt-16 grid grid-cols-1 gap-x-7 gap-y-12 md:grid-cols-3">
        {SPECS.map((spec) => {
          const Icon = spec.icon;
          return (
            <div
              key={spec.title}
              className="group relative flex flex-col items-center justify-center rounded-xl border px-7 pb-9 pt-12 text-center"
              style={{
                backgroundColor: `${spec.accent}12`,
                borderColor: `${spec.accent}35`,
              }}
            >
              <div
                className="absolute -top-5 flex h-11 w-11 items-center justify-center rounded-lg text-white shadow-sm transition group-hover:scale-105"
                style={{ backgroundColor: spec.accent }}
              >
                <Icon size={20} />
              </div>
              <h3 className="text-base font-semibold text-slate-800">
                {spec.title}
              </h3>
              <p className="mt-2.5 text-sm leading-6 text-slate-600">
                {spec.description}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
