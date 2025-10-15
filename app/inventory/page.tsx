import Pagination from "@/components/pagination";
import SideBar from "@/components/sidebar";
import { deleteProduct } from "@/lib/actions/products";
import getCurrentUser from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export default async function InventoryPage({searchParams}:{searchParams:Promise<{q?:string,page?:string}>}){

    const user=await getCurrentUser()
    
    const params=await searchParams
    const q=(params.q??"").trim()
    const pageSize=10
    const page=Math.max(1, Number(params.page??1));
    
    
    const where={
        userId:user.id,
        ...(q? {name:{contains:q ,mode:"insensitive" as const }}:{})
        
    }

    const [totalCount,totalProduct]=await Promise.all([
        prisma.product.count({where}),
        prisma.product.findMany({where,
            orderBy:{createdAt:"desc"},
            skip:(page-1)*pageSize,
            take:pageSize
        })
    ])

    const totalPages=Math.max(1,Math.ceil(totalCount/pageSize))

    return (
        <div className="min-h-screen bg-gray-50">
            <SideBar currentPath="/inventory"/>
            <main className="ml-64 p-8">
                <div className="mb-8">
                    <div className="flex justify-between items-center">
                        <div>
                            <h1 className="font-semibold text-2xl text-gray-800">Inventory</h1>
                            <p className="text-sm text-gray-400">Manage your products and track the inventory level</p>
                        </div>
                    </div>
                </div>


                <div className="space-y-8">
                    <div className="bg-white rounded-lg border border-gray-200">
                        <form className="flex gap-2" action="/inventory" method="get">
                            <input name="q" placeholder="Search products..."  className=" flex-2 px-4 py-2 border border-gray-300 rounded-lg focus:border-transparent"/>
                            <button className=" flex-1 px-6 py-2 bg-purple-600 text-white rounded-2xl hover:bg-purple-700">
                                Search 
                            </button>
                        </form>
                    </div>


                    <div className="bg-white rounded-lg border border-gray-200">
                        <table className="w-full">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">SKU</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Price</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Quantity</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Low Stock At</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {totalProduct.map((p,index)=>{
                                    return (
                                        <tr key={index} className="hover:bg-gray-50">
                                            <td className="px-6 py-4  text-sm  text-gray-500 ">{p.name}</td>
                                            <td className="px-6 py-4  text-sm  text-gray-500 ">{p.sku || '-'}</td>
                                            <td className="px-6 py-4  text-sm  text-gray-500 ">${Number(p.price).toFixed(2)}</td>
                                            <td className="px-6 py-4  text-sm  text-gray-500 ">{p.quantity}</td>
                                            <td className="px-6 py-4  text-sm  text-gray-500 ">{p.lowStock || '-'}</td>
                                            <td className="px-6 py-4  text-sm  text-gray-500 ">
                                                <form action={async(formData:FormData)=>{
                                                    "use server"
                                                    await deleteProduct(formData)
                                                }}>
                                                    <input type="hidden" name='id' value={p.id} />
                                                    <button className="text-red-600 hover:text-red-900">Delete</button>
                                                </form>
                                            </td>
                                        </tr>
                                    )
                                })}
                            </tbody>
                        </table>
                    </div>


                    {totalPages>1 && (
                        <div className="bg-white rounded-lg border border-gray-200 p-6">
                            <Pagination currentPage={page} totalPages={totalPages} baseUrl="/inventory" searchParams={{
                                q,
                                pageSize:String(pageSize)
                            }}/>
                        </div>
                    )}
                </div>

            </main> 
        </div>
    )
}