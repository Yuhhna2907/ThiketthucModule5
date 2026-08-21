import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import { Navbar } from './components/Navbar';
import { OrderList } from './components/OrderList';
import { OrderCreate } from './components/OrderCreate';
import { OrderEdit } from './components/OrderEdit';

export default function App() {
  return (
    <Router>
      <div className="min-vh-100 bg-light">
        <Navbar />
        <Routes>
          <Route path="/" element={<OrderList />} />
          <Route path="/create" element={<OrderCreate />} />
          <Route path="/edit/:id" element={<OrderEdit />} />
        </Routes>
        <ToastContainer position="top-right" autoClose={3000} />
      </div>
    </Router>
  );
}
