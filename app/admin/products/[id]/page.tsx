"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { adminService, Product } from "@/services/admin.service";
import ProductForm from "@/components/ProductForm";

export default function EditProductPage() {
  const params = useParams();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const id = Array.isArray(params.id) ? params.id[0] : params.id;
        const res = await adminService.getProductById(id);

        // Transform data backend về format UI cần (tính ui_price)
        const rawData = res.data.data;
        const formattedData: Product = {
          ...rawData,
          variants: rawData.variants.map((v: any) => ({
            ...v,
            // Tính ngược lại giá hiển thị = Base + Adjustment
            ui_price: rawData.base_price + v.price_adjustment,
          })),
        };

        setProduct(formattedData);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [params.id]);

  if (loading) return <div>Đang tải...</div>;
  if (!product) return <div>Không tìm thấy sản phẩm.</div>;

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-black uppercase tracking-tight text-stone-500">
          Chỉnh sửa sản phẩm
        </h1>
        <p className="text-stone-500 text-sm">
          Cập nhật thông tin và kho hàng.
        </p>
      </div>
      <ProductForm initialData={product} isEditMode={true} />
    </div>
  );
}
