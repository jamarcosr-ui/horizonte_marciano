import React from 'react';
import { Outlet } from 'react-router-dom';

const AdminLayout = () => {
  return (
    <div className="min-h-screen w-full bg-gray-900 text-white selection:bg-orange-500/30">
      <main className="p-8">
        <Outlet />
      </main>
    </div>
  );
};

export default AdminLayout;