"use client";
import ProductForm from "@/components/ProductForm";

export default function CreateProductPage() {
  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-black uppercase tracking-tight">
          Thêm sản phẩm mới
        </h1>
        <p className="text-stone-500 text-sm">
          Tạo sản phẩm với các tùy chọn màu sắc và kích thước.
        </p>
      </div>
      <ProductForm isEditMode={false} />
    </div>
  );
}
