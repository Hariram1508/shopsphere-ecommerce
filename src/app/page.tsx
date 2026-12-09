import ProductCollection from "@/components/ProductCollection";
import { connectDB } from "@/lib/mongodb";
import Product from "@/models/Product";
import type { Product as ProductType } from "@/types";
import { ArrowRight, Truck, ShieldCheck, Headphones } from "lucide-react";
import Link from "next/link";

async function getProducts(): Promise<ProductType[]> {
  try {
    await connectDB();
    const docs = await Product.find().sort({ featured: -1, createdAt: -1 }).lean();
    return JSON.parse(JSON.stringify(docs));
  } catch { return []; }
}
const fallback: ProductType[] = [
  { _id:"demo-1", name:"Studio Wireless Headphones", description:"Rich sound, soft cushions and a clean everyday design.", price:3499, category:"Electronics", image:"https://images.unsplash.com/photo-150 podcast?auto=format&fit=crop&w=900&q=80".replace("photo-150 podcast","photo-1506619216599-9d16d0903dfd"), stock:20, featured:true },
  { _id:"demo-2", name:"Minimal Everyday Backpack", description:"A practical companion with space for all your daily essentials.", price:2199, category:"Lifestyle", image:"https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=900&q=80", stock:15 },
  { _id:"demo-3", name:"Ceramic Coffee Set", description:"A calm start to your morning with a handcrafted feel.", price:1299, category:"Home", image:"https://images.unsplash.com/photo-1514228742587-6b1558f_stmt?auto=format&fit=crop&w=900&q=80".replace("photo-1514228742587-6b1558f_stmt","photo-1514228742587-6b1558f_stmt"), stock:12 },
  { _id:"demo-4", name:"Classic Running Sneakers", description:"Lightweight comfort designed for your everyday movement.", price:2899, category:"Fashion", image:"https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=80", stock:8 }
];
export default async function HomePage({ searchParams }: { searchParams?: { q?: string | string[] } }) {
  const products = await getProducts();
  const list = products.length ? products : fallback;
  const query = typeof searchParams?.q === "string" ? searchParams.q.trim() : "";
  return <main>
    <section className="container-shell grid items-center gap-10 py-14 md:grid-cols-[1.05fr_.95fr] md:py-20">
      <div><span className="inline-flex rounded-full bg-mint px-4 py-2 text-xs font-bold uppercase tracking-widest text-emerald-800">Your everyday, upgraded</span><h1 className="mt-6 max-w-xl text-5xl font-black leading-[1.08] tracking-tight text-ink md:text-7xl">Find your next <span className="text-brand">favourite</span> thing.</h1><p className="mt-6 max-w-lg text-lg leading-8 text-slate-500">A considered collection of useful, beautiful things. Discover pieces that make everyday living a little better.</p><Link href="#products" className="mt-8 inline-flex items-center gap-3 rounded-full bg-brand px-7 py-4 font-bold text-white shadow-lg shadow-indigo-200 transition hover:-translate-y-1">Explore collection <ArrowRight size={18}/></Link><div className="mt-10 flex flex-wrap gap-6 text-sm font-semibold text-slate-500"><span className="flex items-center gap-2"><Truck size={17}/> Fast delivery</span><span className="flex items-center gap-2"><ShieldCheck size={17}/> Secure checkout</span></div></div>
      <div className="relative"><div className="absolute -left-5 -top-5 h-28 w-28 rounded-full bg-mint blur-2xl"/><img src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1200&q=85" alt="Curated modern store" className="relative h-[420px] w-full rounded-[2rem] object-cover shadow-soft"/><div className="absolute -bottom-5 -left-5 rounded-2xl bg-white p-4 shadow-soft"><p className="text-xs text-slate-500">Curated for you</p><p className="font-black text-ink">Quality meets simplicity.</p></div></div>
    </section>
    <ProductCollection products={list} initialQuery={query}/>
    <section id="why-us" className="container-shell grid gap-5 py-12 md:grid-cols-3">{[{icon:Truck,title:"Delivery you can count on",desc:"Clear delivery updates and careful packaging."},{icon:ShieldCheck,title:"Shop with confidence",desc:"A simple, secure shopping experience."},{icon:Headphones,title:"Here when you need us",desc:"Friendly support for your shopping questions."}].map(({icon:Icon,title,desc})=><div key={title} className="rounded-3xl bg-white p-7 shadow-soft"><Icon className="text-brand" size={25}/><h3 className="mt-4 font-bold">{title}</h3><p className="mt-2 text-sm leading-6 text-slate-500">{desc}</p></div>)}</section>
  </main>;
}
