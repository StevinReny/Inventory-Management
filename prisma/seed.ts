import {PrismaClient} from "@prisma/client"

const prisma = new PrismaClient();

async function main() {
  const demoUserId = "4d14e35d-3d78-44e5-a52f-9d6c18edeb0f";

  // Create sample products - matching your schema exactly
  await prisma.product.createMany({
    data: Array.from({ length: 25 }).map((_, i) => ({
      userId: demoUserId,
      name: `Product ${i + 26}`,
      sku: `SKU-${1000 + i+26}`, // Added SKU field
      price: ((Math.random() * 90 + 10).toFixed(2)), // Use Decimal type
      quantity: Math.floor(Math.random() * 20),
      lowStock: 5, // Changed from lowStockAt to lowStock
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * (i * 5)),
      // updatedAt will be automatically set by @updatedAt
    })),
  });

  console.log("Seed data created successfully!");
  console.log(`Created 25 products for user ID: ${demoUserId}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });