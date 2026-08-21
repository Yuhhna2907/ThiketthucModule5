import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { deleteOrder, getOrders, getProducts } from '../services/api';
import type { Order, Product } from '../types';
import { formatDate } from '../utils/dateUtils';

// Helper phân biệt màu badge theo loại sản phẩm
const getCategoryBadgeClass = (category?: string) => {
  if (!category) return 'bg-slate-100 text-slate-700 border-slate-200';
  const lower = category.toLowerCase();
  if (lower.includes('điện thoại') || lower.includes('phone')) {
    return 'bg-blue-50 text-blue-700 border-blue-200';
  }
  if (lower.includes('laptop') || lower.includes('máy tính')) {
    return 'bg-purple-50 text-purple-700 border-purple-200';
  }
  return 'bg-emerald-50 text-emerald-700 border-emerald-200';
};

export const OrderList: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [filteredOrders, setFilteredOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  // Search state
  const [fromDate, setFromDate] = useState<string>('');
  const [toDate, setToDate] = useState<string>('');
  const [selectedProductId, setSelectedProductId] = useState<string>('');

  // Top list state
  const [topLimit, setTopLimit] = useState<number>(10);
  const [isTopView, setIsTopView] = useState<boolean>(false);

  // Pagination state
  const [currentPage, setCurrentPage] = useState<number>(1);
  const itemsPerPage = 5;

  const fetchData = async () => {
    setLoading(true);
    try {
      const [ordersData, productsData] = await Promise.all([
        getOrders(),
        getProducts(),
      ]);

      // Yêu cầu 1: Sắp xếp tăng dần theo giá sản phẩm (5 điểm)
      const sorted = [...ordersData].sort((a, b) => {
        const priceA = a.product?.gia ?? 0;
        const priceB = b.product?.gia ?? 0;
        return priceA - priceB;
      });

      setOrders(sorted);
      setProducts(productsData);
      setFilteredOrders(sorted);
    } catch (error) {
      console.error(error);
      toast.error('Lỗi khi tải dữ liệu từ máy chủ!');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Yêu cầu 3: Tìm kiếm theo khoảng ngày & sản phẩm
  const handleSearch = () => {
    setIsTopView(false);
    let result = [...orders];

    if (fromDate) {
      result = result.filter((order) => order.ngayMua >= fromDate);
    }

    if (toDate) {
      result = result.filter((order) => order.ngayMua <= toDate);
    }

    if (selectedProductId) {
      result = result.filter((order) => order.productId === selectedProductId);
    }

    // Duy trì sắp xếp tăng dần theo giá
    result.sort((a, b) => (a.product?.gia ?? 0) - (b.product?.gia ?? 0));

    setFilteredOrders(result);
    setCurrentPage(1);
  };

  // Reset bộ lọc
  const handleReset = () => {
    setFromDate('');
    setToDate('');
    setSelectedProductId('');
    setIsTopView(false);
    setFilteredOrders(orders);
    setCurrentPage(1);
  };

  // Yêu cầu 4: Xem top đơn hàng có tổng số tiền bán cao nhất (Đồng bộ reset input)
  const handleViewTop = () => {
    setFromDate('');
    setToDate('');
    setSelectedProductId('');
    setIsTopView(true);

    const sortedByTotalDesc = [...orders].sort((a, b) => b.tongTien - a.tongTien);
    const topOrders = sortedByTotalDesc.slice(0, topLimit);
    setFilteredOrders(topOrders);
    setCurrentPage(1);
  };

  // Xóa đơn hàng
  const handleDelete = async (id: string, maDonHang: string) => {
    if (window.confirm(`Bạn có chắc chắn muốn xóa đơn hàng mã ${maDonHang}?`)) {
      try {
        await deleteOrder(id);
        toast.success(`Đã xóa đơn hàng ${maDonHang} thành công!`);
        fetchData();
      } catch (error) {
        console.error(error);
        toast.error('Không thể xóa đơn hàng!');
      }
    }
  };

  // Tính toán phân trang
  const totalPages = Math.ceil(filteredOrders.length / itemsPerPage);
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentOrders = filteredOrders.slice(indexOfFirstItem, indexOfLastItem);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6">
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5 md:p-6">
        {/* Title Header */}
        <div className="pb-4 mb-5 border-b border-slate-100">
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">Thống kê đơn hàng</h1>
          <p className="text-xs text-slate-500 mt-0.5">Danh sách chi tiết và quản lý các đơn hàng đã bán</p>
        </div>

        {/* Filter Section (Yêu cầu 3 & Yêu cầu 4) */}
        <div className="bg-slate-50/80 rounded-lg p-4 border border-slate-200/80 mb-5">
          {/* Row 1: Search filters */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2">
              <label className="text-xs font-semibold text-slate-700 whitespace-nowrap">Danh sách từ:</label>
              <input
                type="date"
                className="bg-white border border-slate-300 text-slate-800 text-xs rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 px-2.5 py-1.5 shadow-2xs"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
              />
            </div>

            <div className="flex items-center gap-2">
              <label className="text-xs font-semibold text-slate-700 whitespace-nowrap">đến:</label>
              <input
                type="date"
                className="bg-white border border-slate-300 text-slate-800 text-xs rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 px-2.5 py-1.5 shadow-2xs"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
              />
            </div>

            <div className="flex items-center gap-2">
              <label className="text-xs font-semibold text-slate-700 whitespace-nowrap">Sản phẩm:</label>
              <select
                className="bg-white border border-slate-300 text-slate-800 text-xs rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 px-2.5 py-1.5 shadow-2xs min-w-[160px]"
                value={selectedProductId}
                onChange={(e) => setSelectedProductId(e.target.value)}
              >
                <option value="">-- Tất cả sản phẩm --</option>
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.tenSanPham} (${p.gia})
                  </option>
                ))}
              </select>
            </div>

            {/* Fixed responsive alignment: Nút bám cạnh phải trên màn hình lớn */}
            <div className="flex items-center gap-2 sm:ml-auto">
              <button
                onClick={handleSearch}
                className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold px-4 py-1.5 rounded-md transition-colors shadow-2xs cursor-pointer"
              >
                Xem
              </button>
              {(fromDate || toDate || selectedProductId || isTopView) && (
                <button
                  onClick={handleReset}
                  className="bg-white hover:bg-slate-50 text-slate-700 border border-slate-400/80 hover:border-slate-500 text-xs font-semibold px-3 py-1.5 rounded-md transition-colors shadow-2xs cursor-pointer"
                >
                  Đặt lại
                </button>
              )}
            </div>
          </div>

          {/* Row 2: Top orders filter */}
          <div className="flex items-center gap-2.5 flex-wrap pt-3 mt-3 border-t border-slate-200">
            <label className="text-xs font-semibold text-slate-700">Top:</label>
            <select
              className="bg-white border border-slate-300 text-slate-800 text-xs rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 px-2.5 py-1 shadow-2xs w-16"
              value={topLimit}
              onChange={(e) => setTopLimit(Number(e.target.value))}
            >
              <option value={3}>3</option>
              <option value={5}>5</option>
              <option value={10}>10</option>
            </select>
            <span className="text-xs font-medium text-slate-700">Đơn hàng có tổng số tiền bán cao nhất</span>
            <button
              onClick={handleViewTop}
              className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold px-3.5 py-1 rounded-md transition-colors shadow-2xs cursor-pointer ml-1"
            >
              Xem top
            </button>
          </div>
        </div>

        {/* Top View Indicator Banner */}
        {isTopView && (
          <div className="bg-indigo-50 border border-indigo-200 text-indigo-950 px-3.5 py-2 rounded-md text-xs flex items-center justify-between mb-4">
            <div className="flex items-center gap-1.5">
              {/* Target / Bullseye SVG Icon */}
              <svg
                className="w-4 h-4 text-indigo-600 shrink-0"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M12 8c-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4-1.79-4-4-4zm0 0V4m0 16v-4m8-4h-4M8 12H4"
                />
              </svg>
              <span>Đang hiển thị <strong>Top {topLimit}</strong> đơn hàng có tổng số tiền bán cao nhất</span>
            </div>
            <button
              onClick={handleReset}
              className="font-semibold text-indigo-700 hover:text-indigo-900 underline decoration-indigo-400 hover:decoration-indigo-700 cursor-pointer"
            >
              Xem tất cả đơn hàng →
            </button>
          </div>
        )}

        {/* Loading / Empty / Table States */}
        {loading ? (
          <div className="text-center py-10 text-slate-400 text-xs font-medium">Đang tải dữ liệu...</div>
        ) : filteredOrders.length === 0 ? (
          /* Semantic text color chuẩn slate-700, không dùng amber-800 */
          <div className="text-center py-10 px-4 border border-dashed border-slate-200 rounded-lg bg-slate-50/50 my-2">
            <p className="text-sm font-semibold text-slate-700">Không có kết quả</p>
            <p className="text-xs text-slate-500 mt-0.5">Không tìm thấy đơn hàng nào phù hợp với bộ lọc tìm kiếm.</p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto rounded-lg border border-slate-200">
              <table className="w-full text-xs text-left border-collapse">
                <thead className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200">
                  <tr>
                    <th className="px-3.5 py-3 text-center w-12">STT</th>
                    <th className="px-3.5 py-3">Mã đơn hàng</th>
                    <th className="px-3.5 py-3">Tên sản phẩm</th>
                    <th className="px-3.5 py-3 text-right">Giá (USD)</th>
                    <th className="px-3.5 py-3">Loại sản phẩm</th>
                    <th className="px-3.5 py-3 text-center">Ngày mua</th>
                    <th className="px-3.5 py-3 text-center">Số lượng</th>
                    <th className="px-3.5 py-3 text-right">Tổng tiền (USD)</th>
                    <th className="px-3.5 py-3 text-center w-24">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 bg-white">
                  {currentOrders.map((order, index) => (
                    <tr key={order.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-3.5 py-2.5 text-center text-slate-500 font-medium">
                        {indexOfFirstItem + index + 1}
                      </td>
                      <td className="px-3.5 py-2.5 font-mono font-semibold text-slate-800">
                        {order.maDonHang}
                      </td>
                      <td className="px-3.5 py-2.5 font-medium text-slate-900">
                        {order.product?.tenSanPham || <span className="text-slate-400 italic">Đã xóa</span>}
                      </td>
                      <td className="px-3.5 py-2.5 text-right font-medium text-slate-700">
                        ${order.product?.gia ?? 0}
                      </td>
                      <td className="px-3.5 py-2.5">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium border ${getCategoryBadgeClass(order.product?.loaiSanPham)}`}>
                          {order.product?.loaiSanPham || 'Khác'}
                        </span>
                      </td>
                      <td className="px-3.5 py-2.5 text-center text-slate-600">
                        {formatDate(order.ngayMua)}
                      </td>
                      <td className="px-3.5 py-2.5 text-center font-medium text-slate-700">
                        {order.soLuong}
                      </td>
                      <td className="px-3.5 py-2.5 text-right font-bold text-indigo-600">
                        ${order.tongTien}
                      </td>
                      <td className="px-3.5 py-2.5 text-center">
                        <div className="flex items-center justify-center gap-2.5">
                          <Link
                            to={`/edit/${order.id}`}
                            className="font-medium text-indigo-600 hover:text-indigo-800 hover:underline"
                          >
                            Sửa
                          </Link>
                          <button
                            onClick={() => order.id && handleDelete(order.id, order.maDonHang)}
                            className="font-medium text-rose-600 hover:text-rose-800 hover:underline cursor-pointer"
                          >
                            Xóa
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination Controls - Có aria-current="page" và layout dứt khoát */}
            {totalPages > 1 && (
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 mt-4 pt-3 border-t border-slate-200">
                <span className="text-xs text-slate-500">
                  Hiển thị <span className="font-semibold text-slate-700">{indexOfFirstItem + 1}</span> - <span className="font-semibold text-slate-700">{Math.min(indexOfLastItem, filteredOrders.length)}</span> trên <span className="font-semibold text-slate-700">{filteredOrders.length}</span> đơn hàng
                </span>
                <nav aria-label="Pagination" className="inline-flex rounded-md shadow-2xs -space-x-px">
                  <button
                    disabled={currentPage === 1}
                    onClick={() => setCurrentPage((prev) => prev - 1)}
                    className={`relative inline-flex items-center px-2.5 py-1 rounded-l-md border border-slate-300 text-xs font-medium ${
                      currentPage === 1
                        ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                        : 'bg-white text-slate-700 hover:bg-slate-50 cursor-pointer'
                    }`}
                  >
                    &lt;&lt;
                  </button>
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => {
                    const isActive = currentPage === page;
                    return (
                      <button
                        key={page}
                        onClick={() => setCurrentPage(page)}
                        aria-current={isActive ? 'page' : undefined}
                        className={`relative inline-flex items-center px-3 py-1 border text-xs font-medium ${
                          isActive
                            ? 'z-10 bg-indigo-600 border-indigo-600 text-white'
                            : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50 cursor-pointer'
                        }`}
                      >
                        {page}
                      </button>
                    );
                  })}
                  <button
                    disabled={currentPage === totalPages}
                    onClick={() => setCurrentPage((prev) => prev + 1)}
                    className={`relative inline-flex items-center px-2.5 py-1 rounded-r-md border border-slate-300 text-xs font-medium ${
                      currentPage === totalPages
                        ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                        : 'bg-white text-slate-700 hover:bg-slate-50 cursor-pointer'
                    }`}
                  >
                    &gt;&gt;
                  </button>
                </nav>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};
