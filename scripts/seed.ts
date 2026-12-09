import mongoose from "mongoose";
import Product from "../src/models/Product";
const uri = process.env.MONGODB_URI;
if (!uri) throw new Error("MONGODB_URI is missing. Add it to .env.local before seeding.");
const products = [
 { name:"Studio Wireless Headphones",description:"Rich sound, soft cushions and a clean everyday design.",price:3499,category:"Electronics",image:"https://images.unsplash.com/photo-1506619216599-9d16d0903dfd?auto=format&fit=crop&w=900&q=80",stock:20,featured:true },
 { name:"Minimal Everyday Backpack",description:"A practical companion with space for all your daily essentials.",price:2199,category:"Lifestyle",image:"https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=900&q=80",stock:15,featured:true },
 { name:"Ceramic Coffee Set",description:"A calm start to your morning with a handcrafted feel.",price:1299,category:"Home",image:"https://images.unsplash.com/photo-1514228742587-6b1558f_stmt?auto=format&fit=crop&w=900&q=80",stock:12 },
 { name:"Classic Running Sneakers",description:"Lightweight comfort designed for your everyday movement.",price:2899,category:"Fashion",image:"https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=80",stock:8 }
];
async function main(){await mongoose.connect(uri!);await Product.deleteMany({});await Product.insertMany(products);console.log("Seeded sample products");await mongoose.disconnect();}
main().catch(e=>{console.error(e);process.exit(1);});
