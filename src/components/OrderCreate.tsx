import React, { useEffect, useState } from 'react';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { useNavigate, Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { createOrder, getProducts } from '../services/api';
import type { Product, OrderFormValues } from '../types';
import { getTodayString } from '../utils/dateUtils';

export const OrderCreate: React.FC = () => {
  const navigate = useNavigate();
  const [products, setProducts] = useState<Product[]>([]);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const data = await getProducts();
        setProducts(data);
      } catch (error) {
        console.error(error);
        toast.error('Không thể tải danh sách sản phẩm!');
      }
    };
    fetchProducts();
  }, []);

  // Yêu cầu 2: Validation Schema bằng Yup
  const validationSchema = Yup.object({
    maDonHang: Yup.string()
      .trim()
      .required('Mã đơn hàng là bắt buộc'),
    productId: Yup.string()
      .required('Vui lòng chọn sản phẩm'),
    ngayMua: Yup.date()
      .required('Ngày mua là bắt buộc')
      .max(new Date(), 'Ngày mua không được lớn hơn ngày hiện tại'),
    soLuong: Yup.number()
      .required('Số lượng là bắt buộc')
      .typeError('Số lượng phải là số')
      .integer('Số lượng phải là số nguyên')
      .positive('Số lượng phải là số nguyên lớn hơn 0'),
  });

  const initialValues: OrderFormValues = {
    maDonHang: '',
    productId: '',
    ngayMua: getTodayString(),
    soLuong: 1,
  };

  const formik = useFormik<OrderFormValues>({
    initialValues,
    validationSchema,
    onSubmit: async (values) => {
      setIsSubmitting(true);
      try {
        const selectedProduct = products.find((p) => p.id === values.productId);
        if (!selectedProduct) {
          toast.error('Sản phẩm không hợp lệ!');
          setIsSubmitting(false);
          return;
        }

        // Tự động tính tổng tiền = Giá * Số lượng
        const tongTien = selectedProduct.gia * Number(values.soLuong);

        const newOrder = {
          maDonHang: values.maDonHang.trim(),
          productId: values.productId,
          ngayMua: values.ngayMua,
          soLuong: Number(values.soLuong),
          tongTien,
        };

        await createOrder(newOrder);
        toast.success('Thêm mới đơn hàng thành công!');
        navigate('/');
      } catch (error) {
        console.error(error);
        toast.error('Thêm đơn hàng thất bại!');
      } finally {
        setIsSubmitting(false);
      }
    },
  });

  const selectedProduct = products.find((p) => p.id === formik.values.productId);
  const calculatedTotal =
    selectedProduct && Number(formik.values.soLuong) > 0
      ? selectedProduct.gia * Number(formik.values.soLuong)
      : 0;

  return (
    <div className="max-w-xl mx-auto px-4 sm:px-6 py-6">
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5 md:p-6">
        <div className="flex items-center justify-between pb-4 mb-5 border-b border-slate-100">
          <div>
            <h2 className="text-lg font-bold text-slate-900 tracking-tight">Thêm Mới Đơn Hàng</h2>
            <p className="text-xs text-slate-500 mt-0.5">Nhập đầy đủ thông tin để tạo đơn hàng mới</p>
          </div>
          <Link
            to="/"
            className="text-xs font-semibold text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 px-3 py-1.5 rounded-md transition-colors"
          >
            ← Quay lại
          </Link>
        </div>

        <form onSubmit={formik.handleSubmit} className="space-y-4">
          {/* Mã đơn hàng */}
          <div>
            <label htmlFor="maDonHang" className="block text-xs font-semibold text-slate-700 mb-1">
              Mã đơn hàng <span className="text-rose-500">*</span>
            </label>
            <input
              id="maDonHang"
              name="maDonHang"
              type="text"
              placeholder="VD: 206"
              className={`w-full bg-white border text-xs rounded-md px-3 py-2 text-slate-900 shadow-2xs focus:ring-2 focus:ring-indigo-500 focus:outline-none ${
                formik.touched.maDonHang && formik.errors.maDonHang ? 'border-rose-400 focus:ring-rose-500' : 'border-slate-300'
              }`}
              value={formik.values.maDonHang}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
            />
            {formik.touched.maDonHang && formik.errors.maDonHang && (
              <p className="text-xs text-rose-600 mt-1">{formik.errors.maDonHang}</p>
            )}
          </div>

          {/* Chọn sản phẩm */}
          <div>
            <label htmlFor="productId" className="block text-xs font-semibold text-slate-700 mb-1">
              Sản phẩm <span className="text-rose-500">*</span>
            </label>
            <select
              id="productId"
              name="productId"
              className={`w-full bg-white border text-xs rounded-md px-3 py-2 text-slate-900 shadow-2xs focus:ring-2 focus:ring-indigo-500 focus:outline-none ${
                formik.touched.productId && formik.errors.productId ? 'border-rose-400 focus:ring-rose-500' : 'border-slate-300'
              }`}
              value={formik.values.productId}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
            >
              <option value="">-- Chọn sản phẩm từ danh sách --</option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.tenSanPham} - ${p.gia} ({p.loaiSanPham})
                </option>
              ))}
            </select>
            {formik.touched.productId && formik.errors.productId && (
              <p className="text-xs text-rose-600 mt-1">{formik.errors.productId}</p>
            )}
          </div>

          {/* Ngày mua */}
          <div>
            <label htmlFor="ngayMua" className="block text-xs font-semibold text-slate-700 mb-1">
              Ngày mua <span className="text-rose-500">*</span>
            </label>
            <input
              id="ngayMua"
              name="ngayMua"
              type="date"
              className={`w-full bg-white border text-xs rounded-md px-3 py-2 text-slate-900 shadow-2xs focus:ring-2 focus:ring-indigo-500 focus:outline-none ${
                formik.touched.ngayMua && formik.errors.ngayMua ? 'border-rose-400 focus:ring-rose-500' : 'border-slate-300'
              }`}
              value={formik.values.ngayMua}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
            />
            {formik.touched.ngayMua && formik.errors.ngayMua && (
              <p className="text-xs text-rose-600 mt-1">{formik.errors.ngayMua}</p>
            )}
            <p className="text-[11px] text-slate-400 mt-0.5">Ngày mua không được lớn hơn ngày hiện tại.</p>
          </div>

          {/* Số lượng */}
          <div>
            <label htmlFor="soLuong" className="block text-xs font-semibold text-slate-700 mb-1">
              Số lượng <span className="text-rose-500">*</span>
            </label>
            <input
              id="soLuong"
              name="soLuong"
              type="number"
              min="1"
              step="1"
              className={`w-full bg-white border text-xs rounded-md px-3 py-2 text-slate-900 shadow-2xs focus:ring-2 focus:ring-indigo-500 focus:outline-none ${
                formik.touched.soLuong && formik.errors.soLuong ? 'border-rose-400 focus:ring-rose-500' : 'border-slate-300'
              }`}
              value={formik.values.soLuong}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
            />
            {formik.touched.soLuong && formik.errors.soLuong && (
              <p className="text-xs text-rose-600 mt-1">{formik.errors.soLuong}</p>
            )}
          </div>

          {/* Tổng tiền tự động */}
          <div className="bg-slate-50 border border-slate-200 rounded-md p-3.5 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-700">Tổng tiền:</p>
              <p className="text-[11px] text-slate-400 mt-0.5">(Tự động = Giá × Số lượng)</p>
            </div>
            <p className="text-xl font-bold text-indigo-600">
              ${calculatedTotal.toLocaleString()}
            </p>
          </div>

          {/* Buttons */}
          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="bg-white hover:bg-slate-100 text-slate-700 font-medium px-4 py-2 rounded-md text-xs border border-slate-300 transition-colors shadow-2xs cursor-pointer"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-semibold px-5 py-2 rounded-md text-xs transition-colors shadow-2xs cursor-pointer"
            >
              {isSubmitting ? 'Đang lưu...' : 'Thêm mới'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
