import React from 'react';
import { Link, useLocation } from 'react-router-dom';

export const Navbar: React.FC = () => {
  const location = useLocation();

  return (
    <nav className="bg-slate-900 text-white shadow-sm border-b border-slate-800">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-14">
          <Link to="/" className="flex items-center gap-2.5 font-bold tracking-tight hover:text-indigo-400 transition-colors">
            {/* Clean SVG Shopping Bag / Order icon */}
            <svg
              className="w-5 h-5 text-indigo-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
              />
            </svg>
            <span className="text-base">Quản Lý Đơn Hàng</span>
          </Link>
          <div className="flex items-center space-x-2">
            <Link
              to="/"
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                location.pathname === '/'
                  ? 'bg-slate-800 text-white border border-slate-700'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              Danh sách đơn hàng
            </Link>
            <Link
              to="/create"
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                location.pathname === '/create'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-indigo-600/90 text-white hover:bg-indigo-500'
              }`}
            >
              + Thêm mới đơn hàng
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
};
