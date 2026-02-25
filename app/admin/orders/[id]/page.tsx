"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { adminService } from "@/services/admin.service";
import {
  ArrowLeft,
  Printer,
  Truck,
  CheckCircle,
  XCircle,
  Download,
  MapPin,
  Phone,
  User,
  CreditCard,
  FileJson,
  Package,
} from "lucide-react";

// --- INTERFACES ---
interface DesignLayer {
  id: string;
  src: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

interface DesignData {
  front: DesignLayer[];
  back: DesignLayer[];
}

export default function OrderDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const res = await adminService.getOrderDetail(id);
        // API trả về: { code: 200, message: "...", data: { ... } }
        setOrder(res.data.data || res.data);
      } catch (error) {
        console.error("Lỗi tải đơn hàng:", error);
        // alert("Không tìm thấy đơn hàng"); // Có thể bỏ alert để tránh phiền khi dev
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchOrder();
  }, [id]);

  const handleUpdateStatus = async (newStatus: string) => {
    if (!confirm(`Xác nhận chuyển trạng thái sang "${newStatus}"?`)) return;

    setUpdating(true);
    try {
      await adminService.updateOrderStatus(id, newStatus);
      setOrder((prev: any) => ({ ...prev, status: newStatus }));
      alert("Cập nhật thành công!");
    } catch (error) {
      alert("Lỗi cập nhật trạng thái");
    } finally {
      setUpdating(false);
    }
  };

  if (loading)
    return (
      <div className="flex h-64 items-center justify-center text-stone-500">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-stone-300 border-t-black"></div>
      </div>
    );
  if (!order) return <div className="p-8 text-center">Order not found.</div>;

  // Helper màu trạng thái
  const getStatusColor = (status: string) => {
    const colors: any = {
      pending: "bg-yellow-100 text-yellow-800 border-yellow-200",
      paid: "bg-blue-50 text-blue-800 border-blue-100",
      confirmed: "bg-blue-100 text-blue-800 border-blue-200",
      shipping: "bg-purple-100 text-purple-800 border-purple-200",
      completed: "bg-green-100 text-green-800 border-green-200",
      cancelled: "bg-red-100 text-red-800 border-red-200",
    };
    return colors[status] || "bg-stone-100 text-stone-800";
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6 pb-20">
      {/* --- HEADER --- */}
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <Link
            href="/admin/orders"
            className="mb-2 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-stone-600 transition-colors hover:text-black"
          >
            <ArrowLeft size={14} /> Back to List
          </Link>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-black uppercase tracking-tight text-stone-600">
              Order <span className="text-sm">#{order.id}</span>
            </h1>
            <span
              className={`rounded border px-3 py-1 text-[10px] font-bold uppercase tracking-wider ${getStatusColor(
                order.status,
              )}`}
            >
              {order.status}
            </span>
          </div>
          <p className="mt-1 text-xs text-stone-500">
            Placed on {new Date(order.created_at).toLocaleString("vi-VN")}
          </p>
        </div>

        {/* --- ACTION BUTTONS --- */}
        <div className="flex flex-wrap gap-2">
          {order.status === "pending" && (
            <button
              disabled={updating}
              onClick={() => handleUpdateStatus("confirmed")}
              className="flex items-center gap-2 rounded bg-blue-600 px-4 py-2 text-xs font-bold uppercase text-white hover:bg-blue-700 disabled:opacity-50"
            >
              <CheckCircle size={16} /> Xác nhận
            </button>
          )}
          {order.status === "confirmed" && (
            <button
              disabled={updating}
              onClick={() => handleUpdateStatus("shipping")}
              className="flex items-center gap-2 rounded bg-purple-600 px-4 py-2 text-xs font-bold uppercase text-white hover:bg-purple-700 disabled:opacity-50"
            >
              <Truck size={16} /> Giao hàng
            </button>
          )}
          {order.status === "shipping" && (
            <button
              disabled={updating}
              onClick={() => handleUpdateStatus("completed")}
              className="flex items-center gap-2 rounded bg-green-600 px-4 py-2 text-xs font-bold uppercase text-white hover:bg-green-700 disabled:opacity-50"
            >
              <CheckCircle size={16} /> Hoàn tất
            </button>
          )}
          {order.status !== "cancelled" && order.status !== "completed" && (
            <button
              disabled={updating}
              onClick={() => handleUpdateStatus("cancelled")}
              className="flex items-center gap-2 rounded border border-red-200 bg-white px-4 py-2 text-xs font-bold uppercase text-red-600 hover:bg-red-50 disabled:opacity-50"
            >
              <XCircle size={16} /> Hủy đơn
            </button>
          )}
          <button className="flex items-center gap-2 rounded bg-stone-100 px-4 py-2 text-xs font-bold uppercase text-stone-600 hover:bg-stone-200">
            <Printer size={16} /> In phiếu
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* --- LEFT: PRODUCT LIST --- */}
        <div className="space-y-6 lg:col-span-2">
          <div className="overflow-hidden rounded-sm border border-stone-200 bg-white">
            <div className="border-b border-stone-200 bg-stone-50 px-6 py-4">
              <h3 className="text-xs font-bold uppercase tracking-widest text-stone-600">
                Order Items ({order.items?.length || 0})
              </h3>
            </div>

            <div className="divide-y divide-stone-100">
              {order.items?.map((item: any) => {
                // Parse Design Data
                let designData: DesignData | null = null;
                if (item.custom_design_data) {
                  try {
                    designData =
                      typeof item.custom_design_data === "string"
                        ? JSON.parse(item.custom_design_data)
                        : item.custom_design_data;
                  } catch (e) {
                    console.error("Error parsing design data", e);
                  }
                }

                // Gom assets in ấn
                const allAssets = designData
                  ? [...(designData.front || []), ...(designData.back || [])]
                  : [];

                // Fallback Image: Custom Preview -> Variant Image -> Default
                const displayImage =
                  item.custom_preview_image ||
                  item.product_variant?.image ||
                  null;

                return (
                  <div key={item.id} className="p-6">
                    <div className="flex gap-4">
                      {/* Image Thumbnail */}
                      <div className="h-24 w-24 flex-shrink-0 rounded-sm border border-stone-200 bg-stone-100 p-1">
                        {displayImage ? (
                          <img
                            src={displayImage}
                            alt="Preview"
                            className="h-full w-full object-contain mix-blend-multiply"
                          />
                        ) : (
                          <div className="flex h-full w-full flex-col items-center justify-center text-stone-300">
                            <Package size={20} />
                            <span className="text-[9px]">No img</span>
                          </div>
                        )}
                      </div>

                      {/* Info */}
                      <div className="flex-1">
                        <div className="flex justify-between items-start">
                          <div>
                            <h4 className="text-sm font-bold text-stone-800">
                              {item.product_name}
                            </h4>
                            {/* Hiển thị Variant: Ưu tiên tên snapshot trong product_name, 
                                nhưng nếu muốn hiển thị chi tiết Size/Color từ object variant thì dùng dưới đây */}
                            {item.product_variant && (
                              <div className="mt-1 flex flex-wrap gap-2">
                                <span className="rounded bg-stone-100 px-1.5 py-0.5 text-[10px] font-bold text-stone-600">
                                  Color: {item.product_variant.color}
                                </span>
                                <span className="rounded bg-stone-100 px-1.5 py-0.5 text-[10px] font-bold text-stone-600">
                                  Size: {item.product_variant.size}
                                </span>
                                <span className="text-[10px] font-mono text-stone-600">
                                  SKU: {item.product_variant.sku_code}
                                </span>
                              </div>
                            )}
                            <p className="mt-1 text-xs text-stone-500">
                              Quantity:{" "}
                              <span className="font-bold text-black">
                                {item.quantity}
                              </span>
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="text-sm font-bold text-stone-600">
                              {item.price?.toLocaleString()} đ
                            </p>
                            <p className="text-xs text-stone-600">
                              Total:{" "}
                              {(item.price * item.quantity).toLocaleString()} đ
                            </p>
                          </div>
                        </div>

                        {/* --- IN ẤN ASSETS (Chỉ hiện nếu có custom design) --- */}
                        {allAssets.length > 0 && (
                          <div className="mt-4 rounded border border-blue-100 bg-blue-50/50 p-3">
                            <div className="mb-2 flex items-center gap-2">
                              <FileJson size={14} className="text-blue-500" />
                              <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600">
                                Print Assets ({allAssets.length} layers)
                              </span>
                            </div>

                            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                              {allAssets.map((layer, idx) => (
                                <div
                                  key={idx}
                                  className="flex items-center justify-between rounded border border-blue-100 bg-white p-2 text-xs"
                                >
                                  <div className="flex items-center gap-2 overflow-hidden">
                                    <img
                                      src={layer.src}
                                      className="h-6 w-6 rounded bg-stone-100 object-contain"
                                      alt="Asset"
                                    />
                                    <span className="truncate text-stone-500">
                                      Layer {idx + 1}
                                    </span>
                                  </div>
                                  <a
                                    href={layer.src}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="flex items-center gap-1 font-bold text-blue-600 hover:underline"
                                  >
                                    <Download size={12} /> DL
                                  </a>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Nếu không có Custom Design nhưng có ảnh preview (trường hợp đặc biệt) */}
                        {!designData && item.custom_preview_image && (
                          <div className="mt-2">
                            <p className="text-[10px] italic text-stone-600">
                              Has custom preview image but no layer data.
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* BILLING SUMMARY */}
            <div className="flex flex-col gap-2 border-t border-stone-200 bg-stone-50 px-6 py-4">
              <div className="flex justify-between text-sm">
                <span className="text-stone-500">Subtotal</span>
                <span className="font-medium text-stone-800">
                  {order.total_amount?.toLocaleString()} đ
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-stone-500">Shipping Fee</span>
                <span className="font-medium text-stone-800">
                  {order.shipping_fee?.toLocaleString()} đ
                </span>
              </div>
              {order.discount_amount > 0 && (
                <div className="flex justify-between text-sm text-green-600">
                  <span>Discount</span>
                  <span className="font-bold">
                    -{order.discount_amount?.toLocaleString()} đ
                  </span>
                </div>
              )}
              <div className="mt-2 flex text-stone-600 justify-between border-t border-stone-200 pt-2 text-lg font-black">
                <span>Total</span>
                <span>{order.final_amount?.toLocaleString()} đ</span>
              </div>
            </div>
          </div>
        </div>

        {/* --- RIGHT: INFO --- */}
        <div className="space-y-6">
          {/* Customer */}
          <div className="rounded-sm border border-stone-200 bg-white p-6">
            <h3 className="mb-4 flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-stone-600">
              <User size={14} /> Customer
            </h3>
            {order.user_id ? (
              <div className="mb-4 ">
                <Link
                  href={`/admin/users/${order.user.id}`}
                  className="font-bold text-blue-600 hover:underline "
                >
                  {order.user.full_name || "No Name"}
                </Link>
                <p className="text-xs text-stone-500">{order.user.email}</p>
                <div className="mt-2 flex gap-2">
                  <span className="bg-stone-100 text-[9px] text-stone-600 font-bold px-1.5 py-0.5 rounded uppercase">
                    {order.user.current_tier}
                  </span>
                  <span className="text-[9px] text-stone-600 py-0.5">
                    {order.user.loyalty_points} pts
                  </span>
                </div>
              </div>
            ) : (
              <div className="mb-4">
                <p className="text-sm font-bold text-stone-600">
                  Guest Checkout
                </p>
                <p className="text-xs text-stone-500">{order.guest_email}</p>
              </div>
            )}

            <div className="border-t border-stone-100 pt-4">
              <div className="flex gap-3">
                <Phone size={16} className="mt-0.5 text-stone-600" />
                <div>
                  <p className="text-xs font-bold uppercase text-stone-500">
                    Contact Phone
                  </p>
                  <p className="text-sm font-mono text-stone-600">
                    {order.shipping_phone}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Shipping */}
          <div className="rounded-sm border border-stone-200 bg-white p-6">
            <h3 className="mb-4 flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-stone-600">
              <MapPin size={14} /> Shipping To
            </h3>
            <p className="mb-1 text-sm font-bold text-stone-600">
              {order.shipping_name}
            </p>
            <p className="text-sm leading-relaxed text-stone-600">
              {order.shipping_address}
            </p>
            {order.note && (
              <div className="mt-4 rounded border border-yellow-100 bg-yellow-50 p-3">
                <p className="mb-1 text-[10px] font-bold uppercase text-yellow-600">
                  Note:
                </p>
                <p className="text-xs italic text-yellow-800">"{order.note}"</p>
              </div>
            )}
          </div>

          {/* Payment */}
          <div className="rounded-sm border border-stone-200 bg-white p-6">
            <h3 className="mb-4 flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-stone-600">
              <CreditCard size={14} /> Payment
            </h3>
            <div className="flex items-center justify-between">
              <span className="text-sm capitalize text-stone-600">
                {order.payment_method}
              </span>
              <span
                className={`rounded px-2 py-1 text-[10px] font-bold uppercase ${
                  order.status === "pending" || order.status === "cancelled"
                    ? "bg-stone-100 text-stone-500"
                    : "bg-green-100 text-green-700"
                }`}
              >
                {order.status === "pending" ? "Unpaid" : "Paid"}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
