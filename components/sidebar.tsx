import { UserButton } from "@stackframe/stack";
import { BarChart3, Package, Plus, Settings } from "lucide-react";
import Link from "next/link";

export default function SideBar({currentPath='/dashboard',}:{currentPath:string}){
  const navigation = [
    { name: "Dashboard", href: "/dashboard", icon: BarChart3 },
    { name: "Inventory", href: "/inventory", icon: Package },
    { name: "Add Product", href: "/add-product", icon: Plus },
    { name: "Settings", href: "/settings", icon: Settings },
  ];
return (
    <div className="fixed left-0 top-0 w-64 bg-gray-700 min-h-screen p-6 z-10 text-white">
        <div className="mb-8">
            <div className="flex items-center space-x-2">
                <BarChart3 className="w-7 h-7"/>
                <span className="text-lg font-semibold">Inventory App</span>
            </div>
        </div>
        <nav className="space-y-1">
            <div className="text-sm font-semibold uppercase text-gray-400">inventory</div>
            {navigation.map((item,index)=>{
                const IconComponent=item.icon;
                const isActive=currentPath===item.href;
                return (
                    <Link href={item.href} key={index} className={`flex items-center space-x-3 py-2 rounded-lg px-3 ${isActive?"bg-purple-400 text-gray-800":"hover:bg-gray-600 text-gray-300"}`}>
                        <IconComponent className="w-5 h-5"/>
                        <span className="text-md">{item.name}</span>
                    </Link>
                )
            })}
        </nav>

        <div className="absolute bottom-0 left-0 right-0 p-6 border-t border-gray-700">
            <div className="flex items-center justify-between ">
            <UserButton showUserInfo />

            </div>
        </div>
    </div>
)
}