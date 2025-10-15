"use server"

import { redirect } from "next/navigation";
import getCurrentUser from "../auth";

import { z } from "zod";
import { prisma } from "../prisma";
import { Prisma } from "@prisma/client";

const ProductSchema = z.object({
  name: z.string().min(1, "Name is required"),
  price: z.coerce.number().nonnegative("Price must be non-negative"),
  quantity: z.coerce.number().int().min(0, "Quantity must be non-negative"),
  sku: z.string().optional(),
  lowStock: z.coerce.number().int().min(0).optional(),
});

export async function deleteProduct(formData:FormData){
    const user=await getCurrentUser()

    const id=String(formData.get("id")||"")

    await prisma.product.deleteMany({where:{id,userId:user.id}})


}

export async function createProduct(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) throw new Error("User not logged in");

  const parsed = ProductSchema.safeParse({
    name: formData.get("name"),
    price: formData.get("price"),
    quantity: formData.get("quantity"),
    sku: formData.get("sku") || undefined,
    lowStock: formData.get("lowStockAt") || undefined,
  });

  if (!parsed.success) {
    console.error("Validation error:", parsed.error);
    throw new Error("Validation failed");
  }

  try {
    await prisma.product.create({
      data: {
        name: parsed.data.name,
        price: new Prisma.Decimal(parsed.data.price),
        quantity: parsed.data.quantity,
        sku: parsed.data.sku,
        lowStock: parsed.data.lowStock,
        userId: user.id,
      },
    });
} catch (err) {
    console.error("❌ Prisma create error:", err);
    throw new Error("Failed to create product.");
}
redirect("/inventory");
}
