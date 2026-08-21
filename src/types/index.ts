export interface Product {
  id: string;
  tenSanPham: string;
  gia: number;
  loaiSanPham: string;
}

export interface Order {
  id?: string;
  maDonHang: string;
  productId: string;
  ngayMua: string; // ISO String YYYY-MM-DD
  soLuong: number;
  tongTien: number;
  product?: Product;
}

export interface OrderFormValues {
  maDonHang: string;
  productId: string;
  ngayMua: string;
  soLuong: number;
}
