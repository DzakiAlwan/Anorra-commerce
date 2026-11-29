import { revalidatePath } from "next/cache";

export function revalidateStockViews(): void {
  revalidatePath("/");
  revalidatePath("/produk", "layout");
  revalidatePath("/admin");
  revalidatePath("/admin/produk");
}
