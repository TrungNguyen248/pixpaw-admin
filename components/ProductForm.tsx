"use client";
import { useState, useEffect } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { useRouter } from "next/navigation";
import {
  adminService,
  Product,
  ProductVariant,
} from "@/services/admin.service";
import {
  Save,
  ArrowLeft,
  Trash2,
  Plus,
  Image as ImageIcon,
  Wand2,
} from "lucide-react";
import TagInput from "@/components/ui/TagInput";

// Interface cho cấu trúc danh mục từ API
interface CategoryNode {
  id: number;
  name: string;
  children?: CategoryNode[];
}

// Interface cho danh mục sau khi làm phẳng để hiển thị select
interface FlatCategory {
  id: number;
  name: string;
  level: number;
}

interface ProductFormProps {
  initialData?: Product;
  isEditMode?: boolean;
}

export default function ProductForm({
  initialData,
  isEditMode = false,
}: ProductFormProps) {
  const router = useRouter();

  // State lưu danh sách danh mục đã làm phẳng
  const [flatCategories, setFlatCategories] = useState<FlatCategory[]>([]);
  const [loading, setLoading] = useState(false);

  // State để quản lý việc sinh variants
  const [colors, setColors] = useState<string[]>([]);
  const [sizes, setSizes] = useState<string[]>([]);

  // React Hook Form Setup
  const { register, control, handleSubmit, watch, setValue, getValues, reset } =
    useForm<Product>({
      defaultValues: initialData || {
        name: "",
        slug: "",
        description: "",
        base_price: 0,
        category_id: 0,
        is_active: true,
        is_customizable: false,
        is_best_seller: false,
        is_new: false,
        images: [],
        variants: [],
      },
    });

  const { fields, append, remove, replace } = useFieldArray({
    control,
    name: "variants",
  });

  const watchBasePrice = watch("base_price");

  // --- HÀM XỬ LÝ DANH MỤC ĐA CẤP ---
  const flattenCategories = (
    nodes: CategoryNode[],
    level = 0,
  ): FlatCategory[] => {
    let flat: FlatCategory[] = [];
    nodes.forEach((node) => {
      // Thêm node hiện tại
      flat.push({ id: node.id, name: node.name, level });

      // Nếu có con thì đệ quy
      if (node.children && node.children.length > 0) {
        flat = flat.concat(flattenCategories(node.children, level + 1));
      }
    });
    return flat;
  };

  // Load Categories & Init Data
  useEffect(() => {
    // 1. Gọi API lấy danh mục
    adminService.getCategories().then((res) => {
      const rawData: CategoryNode[] = res.data.data || [];
      const flattened = flattenCategories(rawData);
      setFlatCategories(flattened);

      // [QUAN TRỌNG] Chỉ set giá trị category_id SAU KHI danh mục đã tải xong
      if (isEditMode && initialData) {
        // Ép kiểu về chuỗi hoặc số tùy theo <option value={...}>
        setValue("category_id", initialData.category_id);
      }
    });

    // 2. Reset các field khác ngay lập tức
    if (isEditMode && initialData) {
      reset(initialData);

      // Khôi phục Variants
      if (initialData.variants) {
        const uniqueColors = Array.from(
          new Set(initialData.variants.map((v) => v.color).filter(Boolean)),
        );
        const uniqueSizes = Array.from(
          new Set(initialData.variants.map((v) => v.size).filter(Boolean)),
        );
        setColors(uniqueColors);
        setSizes(uniqueSizes);
      }
    }
  }, [initialData, isEditMode, reset, setValue]);

  // --- LOGIC SINH BIẾN THỂ ---
  const generateVariants = () => {
    const currentBasePrice = Number(getValues("base_price")) || 0;
    const newVariants: ProductVariant[] = [];

    const colorList = colors.length > 0 ? colors : [""];
    const sizeList = sizes.length > 0 ? sizes : [""];

    colorList.forEach((color) => {
      sizeList.forEach((size) => {
        if (!color && !size) return;

        const slug = getValues("slug") || "PD";
        // Tạo SKU đơn giản: SLUG-COLOR-SIZE (viết hoa, bỏ ký tự đặc biệt)
        const cleanSlug = slug.toUpperCase().replace(/[^A-Z0-9]/g, "");
        const cleanColor = color.toUpperCase().replace(/[^A-Z0-9]/g, "");
        const cleanSize = size.toUpperCase().replace(/[^A-Z0-9]/g, "");

        const sku = `${cleanSlug}-${cleanColor}-${cleanSize}`
          .replace(/--+/g, "-")
          .replace(/^-|-$/g, "");

        newVariants.push({
          sku_code: sku,
          color: color,
          size: size,
          stock_quantity: 10,
          price_adjustment: 0,
          ui_price: currentBasePrice, // UI helper
          image: "",
        });
      });
    });

    replace(newVariants);
  };

  const onSubmit = async (data: Product) => {
    setLoading(true);
    try {
      const payload = {
        ...data,
        category_id: Number(data.category_id), // Ép kiểu về số
        base_price: Number(data.base_price),
        variants: data.variants.map((v) => ({
          ...v,
          stock_quantity: Number(v.stock_quantity),
          // Tính chênh lệch giá để gửi backend
          price_adjustment: (Number(v.ui_price) || 0) - Number(data.base_price),
        })),
      };

      if (isEditMode && initialData?.id) {
        await adminService.updateProduct(initialData.id, payload);
        alert("Cập nhật thành công!");
      } else {
        await adminService.createProduct(payload);
        alert("Tạo mới thành công!");
      }

      router.push("/admin/products");
      router.refresh();
    } catch (error) {
      console.error(error);
      alert("Đã có lỗi xảy ra");
    } finally {
      setLoading(false);
    }
  };

  const addImage = () => {
    const url = prompt("Nhập URL ảnh:");
    if (url) {
      const current = getValues("images") || [];
      setValue("images", [...current, url]);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="pb-24 space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* --- CỘT TRÁI: THÔNG TIN CHÍNH --- */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white p-6 border border-stone-200 rounded-sm shadow-sm space-y-4">
            <h3 className="font-bold text-sm uppercase tracking-wider border-b pb-2 mb-4 text-stone-500">
              Thông tin chung
            </h3>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-stone-500 uppercase">
                  Tên sản phẩm
                </label>
                <input
                  {...register("name", { required: true })}
                  className="w-full border p-2 text-sm mt-1 focus:border-black text-stone-700"
                  placeholder="Ví dụ: Áo Thun Basic"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-stone-500 uppercase">
                  Slug (URL)
                </label>
                <input
                  {...register("slug", { required: true })}
                  className="w-full border p-2 text-sm mt-1 focus:border-black text-stone-700"
                  placeholder="ao-thun-basic"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-stone-500 uppercase">
                Mô tả
              </label>
              <textarea
                {...register("description")}
                rows={4}
                className="w-full border p-2 text-sm mt-1 focus:border-black text-stone-700"
              />
            </div>

            {/* IMAGE UPLOAD */}
            <div>
              <label className="text-xs font-bold text-stone-500 uppercase mb-2 block">
                Hình ảnh sản phẩm
              </label>
              <div className="flex flex-wrap gap-4">
                {watch("images")?.map((img, idx) => (
                  <div key={idx} className="w-24 h-24 border relative group">
                    <img src={img} className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => {
                        const newImgs = getValues("images").filter(
                          (_, i) => i !== idx,
                        );
                        setValue("images", newImgs);
                      }}
                      className="absolute top-0 right-0 bg-red-500 text-white p-1 opacity-0 group-hover:opacity-100"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={addImage}
                  className="w-24 h-24 border-2 border-dashed border-stone-300 flex flex-col items-center justify-center text-stone-400 hover:border-black hover:text-black transition-colors"
                >
                  <ImageIcon size={20} />
                  <span className="text-[10px] mt-1 font-bold">Add</span>
                </button>
              </div>
            </div>
          </div>

          {/* --- BIẾN THỂ (VARIANTS) --- */}
          <div className="bg-white p-6 border border-stone-200 rounded-sm shadow-sm">
            <div className="flex justify-between items-center border-b pb-2 mb-4">
              <h3 className="font-bold text-sm uppercase tracking-wider text-stone-500">
                Phân loại hàng
              </h3>
              <button
                type="button"
                onClick={generateVariants}
                className="text-xs bg-black text-white px-3 py-1.5 font-bold uppercase flex items-center gap-2 hover:bg-stone-800"
              >
                <Wand2 size={12} /> Tạo SKU tự động
              </button>
            </div>

            <div className="space-y-4 mb-6">
              <div>
                <label className="text-xs font-bold text-stone-500 uppercase mb-1 block">
                  Màu sắc (Ấn Enter để thêm)
                </label>
                <TagInput
                  tags={colors}
                  onChange={setColors}
                  placeholder="Ví dụ: Đỏ, Xanh, Vàng..."
                />
              </div>
              <div>
                <label className="text-xs font-bold text-stone-500 uppercase mb-1 block">
                  Kích thước (Ấn Enter để thêm)
                </label>
                <TagInput
                  tags={sizes}
                  onChange={setSizes}
                  placeholder="Ví dụ: S, M, L, XL..."
                />
              </div>
            </div>

            {/* TABLE SKU */}
            {fields.length > 0 && (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse border border-stone-200 text-sm text-stone-600">
                  <thead className="bg-stone-50">
                    <tr>
                      <th className="border p-2 text-xs font-bold uppercase w-10 text-center">
                        #
                      </th>
                      <th className="border p-2 text-xs font-bold uppercase">
                        Thuộc tính
                      </th>
                      <th className="border p-2 text-xs font-bold uppercase">
                        Mã SKU
                      </th>
                      <th className="border p-2 text-xs font-bold uppercase w-24">
                        Tồn kho
                      </th>
                      <th className="border p-2 text-xs font-bold uppercase w-32">
                        Giá bán
                      </th>
                      <th className="border p-2 text-xs font-bold uppercase w-10 text-center">
                        Xóa
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {fields.map((field, index) => (
                      <tr key={field.id} className="hover:bg-stone-50">
                        <td className="border p-2 text-center text-stone-400">
                          {index + 1}
                        </td>
                        <td className="border p-2 font-medium">
                          {field.color && (
                            <span className="mr-2 inline-block bg-stone-100 px-1.5 rounded text-xs border">
                              {field.color}
                            </span>
                          )}
                          {field.size && (
                            <span className="inline-block bg-stone-100 px-1.5 rounded text-xs border">
                              {field.size}
                            </span>
                          )}
                        </td>
                        <td className="border p-2">
                          <input
                            {...register(`variants.${index}.sku_code`)}
                            className="w-full bg-transparent outline-none font-mono text-xs text-stone-700"
                          />
                        </td>
                        <td className="border p-2">
                          <input
                            type="number"
                            {...register(`variants.${index}.stock_quantity`)}
                            className="w-full border border-stone-200 p-1 text-center focus:border-black"
                          />
                        </td>
                        <td className="border p-2">
                          <input
                            type="number"
                            {...register(`variants.${index}.ui_price`)}
                            className="w-full border border-stone-200 p-1 text-right font-bold focus:border-black"
                            placeholder={watchBasePrice.toString()}
                          />
                        </td>
                        <td className="border p-2 text-center">
                          <button
                            type="button"
                            onClick={() => remove(index)}
                            className="text-stone-300 hover:text-red-500"
                          >
                            <Trash2 size={16} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            {fields.length === 0 && (
              <div className="text-center py-8 text-stone-400 text-xs italic bg-stone-50 rounded border border-dashed border-stone-200">
                Chưa có biến thể nào. Vui lòng nhập Màu/Size và ấn "Tạo SKU tự
                động".
              </div>
            )}
          </div>
        </div>

        {/* --- CỘT PHẢI: THIẾT LẬP GIÁ & DANH MỤC --- */}
        <div className="space-y-6">
          <div className="bg-white p-6 border border-stone-200 rounded-sm shadow-sm space-y-4">
            <h3 className="font-bold text-sm uppercase tracking-wider border-b pb-2 mb-4 text-stone-500">
              Thiết lập
            </h3>

            <div>
              <label className="text-xs font-bold text-stone-500 uppercase mb-1 block">
                Giá cơ bản (VND)
              </label>
              <input
                type="number"
                {...register("base_price", { required: true })}
                className="w-full border p-2 text-sm font-bold text-stone-700 focus:border-black"
              />
              <p className="text-[10px] text-stone-400 mt-1 italic">
                Giá gốc dùng để tính chênh lệch cho từng biến thể.
              </p>
            </div>

            <div>
              <label className="text-xs font-bold text-stone-500 uppercase mb-1 block">
                Danh mục sản phẩm
              </label>
              <select
                {...register("category_id")}
                className="w-full border p-2 text-sm text-stone-700 focus:border-black"
                defaultValue={"2"}
              >
                <option value="0">-- Chọn danh mục --</option>
                {flatCategories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {/* Tạo khoảng trắng dựa trên level */}
                    {Array(c.level).fill("\u00A0\u00A0\u00A0\u00A0").join("")}
                    {c.level > 0 ? "-- " : ""}
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-3 pt-4 border-t border-stone-100 text-stone-600">
              <label className="flex items-center gap-2 cursor-pointer hover:text-black">
                <input
                  type="checkbox"
                  {...register("is_active")}
                  className="w-4 h-4 accent-black"
                />
                <span className="text-xs font-medium uppercase">
                  Hiển thị sản phẩm
                </span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer hover:text-black">
                <input
                  type="checkbox"
                  {...register("is_customizable")}
                  className="w-4 h-4 accent-black"
                />
                <span className="text-xs font-medium uppercase">
                  Cho phép Custom 3D
                </span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer hover:text-black">
                <input
                  type="checkbox"
                  {...register("is_new")}
                  className="w-4 h-4 accent-black"
                />
                <span className="text-xs font-medium uppercase">
                  Đánh dấu hàng Mới
                </span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer hover:text-black">
                <input
                  type="checkbox"
                  {...register("is_best_seller")}
                  className="w-4 h-4 accent-black"
                />
                <span className="text-xs font-medium uppercase">
                  Đánh dấu Bán chạy
                </span>
              </label>
            </div>
          </div>
        </div>
      </div>

      {/* FOOTER ACTIONS */}
      <div className="fixed bottom-0 left-0 right-0 md:left-64 bg-white border-t border-stone-200 p-4 px-8 flex justify-between items-center z-50 shadow-lg">
        <button
          type="button"
          onClick={() => router.back()}
          className="text-xs font-bold uppercase flex items-center gap-2 text-stone-500 hover:text-black transition-colors"
        >
          <ArrowLeft size={16} /> Quay lại
        </button>
        <button
          type="submit"
          disabled={loading}
          className="bg-[#111] text-white px-8 py-3 text-xs font-bold uppercase tracking-widest hover:bg-black disabled:opacity-70 flex items-center gap-2 transition-colors shadow-md"
        >
          {loading ? (
            "Đang xử lý..."
          ) : (
            <>
              <Save size={16} /> Lưu thay đổi
            </>
          )}
        </button>
      </div>
    </form>
  );
}
