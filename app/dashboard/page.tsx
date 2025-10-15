import { prisma } from "@/lib/prisma";
import SideBar from "../../components/sidebar";
import getCurrentUser from "@/lib/auth";
import { TrendingUp } from "lucide-react";
import ProductChart from "@/components/ProductChart";

export default async function DashboardPage() {
  const user = await getCurrentUser();

  const totalProduct = await prisma.product.count({
    where: { userId: user.id },
  });

  const lowStocks = await prisma.product.count({
    where: { userId: user.id, lowStock: { not: null }, quantity: { lte: 5 } },
  });
  const recents = await prisma.product.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    take: 5,
  });

  const allProducts = await prisma.product.findMany({
    where: { userId: user.id },
    select: { price: true, quantity: true, createdAt: true },
  });
  const totalValue = allProducts.reduce(
    (sum, product) => sum + Number(product.price) * Number(product.quantity),
    0
  );
  console.log(totalProduct);

  const now = new Date();
  const weeklyProductsData = [];

  for (let i = 11; i >= 0; i--) {
    const weekStart = new Date(now);
    weekStart.setDate(weekStart.getDate() - i * 7);
    weekStart.setHours(0, 0, 0, 0);

    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekEnd.getDate() + 6);
    weekStart.setHours(23, 59, 59, 999);

    const weekLabel = `${String(weekStart.getMonth() + 1).padStart(
      2,
      "0"
    )}/${String(weekStart.getDate() + 1).padStart(2, "0")}`;

    const weekProducts = allProducts.filter((product) => {
      const productDate = new Date(product.createdAt);
      return productDate >= weekStart && productDate <= weekEnd;
    });

    weeklyProductsData.push({
      week: weekLabel,
      products: weekProducts.length,
    });
  }

  const lowStockCount=allProducts.filter((p)=>Number(p.quantity)<=5 && Number(p.quantity)>=1).length
  const inStockCount=allProducts.filter((p)=>Number(p.quantity)>5).length

  const outOfStockCount=allProducts.filter((p)=>Number(p.quantity)===0).length


  const inStockPercentage=totalProduct>0?Math.round((inStockCount/totalProduct)*100):0;
   const outOfStockPercentage=totalProduct>0?Math.round((outOfStockCount/totalProduct)*100):0;
    const lowStockPercentage=totalProduct>0?Math.round((lowStockCount/totalProduct)*100):0;
  return (
    <div className="min-h-screen bg-gray-50">
      <SideBar currentPath="/dashboard" />

      <main className="ml-64 p-8">
        <div className="mb-8">
          <div>
            <div>
              <h1 className="text-2xl font-semibold text-gray-800">
                Dashboard page
              </h1>
              <p className="text-sm text-gray-600">
                Welcome back! Here is an overview of inventory
              </p>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8 ">
          <div className="bg-white rounded-lg border border-gray-200 p-6 ">
            <h2 className="font-semibold text-lg text-gray-700">Key Metrics</h2>
            <div className="grid grid-cols-3 gap-6">
              <div className="text-center">
                <div className="text-gray-900 font-bold text-3xl">
                  {totalProduct}
                </div>
                <div className="text-gray-600 text-sm">Total Products</div>
                <div className="flex justify-center space-x-3 mt-1">
                  <TrendingUp className="text-green-600 w-4 h-4 ml-1" />
                  <span className="text-green-600 text-xs">
                    +{totalProduct}
                  </span>
                </div>
              </div>

              <div className="text-center">
                <div className="text-gray-900 font-bold text-3xl">
                  {totalValue.toFixed(0)}
                </div>
                <div className="text-gray-600 text-sm">Total Value</div>
                <div className="flex justify-center space-x-3 mt-1">
                  <TrendingUp className="text-green-600 w-4 h-4 ml-1" />
                  <span className="text-green-600 text-xs">
                    +{totalValue.toFixed(0)}
                  </span>
                </div>
              </div>

              <div className="text-center">
                <div className="text-gray-900 font-bold text-3xl">
                  {lowStocks}
                </div>
                <div className="text-gray-600 text-sm">Low Stock</div>
                <div className="flex justify-center space-x-3 mt-1">
                  <TrendingUp className="text-green-600 w-4 h-4 ml-1" />
                  <span className="text-green-600 text-xs">+{lowStocks}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg border border-gray-200 p-6 ">
            <div className="flex items-center mb-6">
              <h2>New product per week</h2>
            </div>
            <div className="h-48">
              <ProductChart data={weeklyProductsData} />
            </div>
          </div>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Stock Level */}

          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center justify-center mb-6">
              <h2 className="text-lg font-semibold text-gray-900 ">
                Stock Level
              </h2>
            </div>
            <div>
              {recents.map((product, index) => {
                const stockLevel =
                  product.quantity === 0
                    ? 0
                    : product.quantity <= (product.lowStock || 5)
                    ? 1
                    : 2;
                const bgColor = ["bg-red-600", "bg-yellow-600", "bg-green-600"];
                const textColor = [
                  "text-red-600",
                  "text-yellow-600",
                  "text-green-600",
                ];
                return (
                  <div
                    key={index}
                    className={`flex justify-between p-3 rounded-lg bg-gray-50 }`}
                  >
                    <div className="flex items-center space-x-3">
                      <div
                        className={`w-3 h-3 rounded-full ${bgColor[stockLevel]}`}
                      />
                      <span className="text-sm font-medium text-gray-900">
                        {product.name}
                      </span>
                    </div>
                    <div
                      className={`text-sm font-medium ${textColor[stockLevel]}`}
                    >
                      {product.quantity} units
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-gray-900">
                Efficiency
              </h2>
            </div>
            <div className="flex items-center justify-center">
              <div className="relative w-48 h-48 ">

              <div className="absolute inset-0 rounded-full border-8 border-gray-200"></div>
              <div className="absolute inset-0 rounded-full border-8 border-purple-400"  style={{
                    clipPath:
                      "polygon(50% 50%, 50% 0%, 100% 0%, 100% 100%, 0% 100%, 0% 30%)",
                  }}></div>

                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="text-center">
                        <div className="text-2xl font-bold text-gray-900" >{inStockPercentage}%</div>
                        <div className="text-sm text-gray-600">In Stock</div>
                    </div>
                  </div>
              </div>
            </div>

            <div className="mt-6 space-y-2">
                <div className="flex items-center justify-between px-2 text-sm text-gray-500">
                    <div className="flex items-center space-x-2">
                        <div className="w-3 h-3 rounded-full bg-green-600"/>
                        <span>InStock ({inStockPercentage}%)</span>
                    </div>
                     <div className="flex items-center space-x-2">
                        <div className="w-3 h-3 rounded-full bg-red-600"/>
                        <span>Out of Stock ({outOfStockPercentage}%)</span>
                    </div>
                     <div className="flex items-center space-x-2">
                        <div className="w-3 h-3 rounded-full bg-orange-500"/>
                        <span>Low Stock ({lowStockPercentage}%)</span>
                    </div>
                </div>
            </div>

          </div>
        </div>
      </main>
    </div>
  );
}
