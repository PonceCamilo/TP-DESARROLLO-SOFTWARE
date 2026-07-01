import React, {useState} from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from '../../components/navbar/Navbar.jsx';
import Sidebar from '../../components/sidebar/Sidebar.jsx';
import './Layout.css';

const Layout = ({ preseleccion }) => {
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  return (
    <div className="layout-root">
      <Navbar
          preseleccion={preseleccion}
          onMenuClick = {() => setIsSidebarOpen(true)}
      />
      <div className="layout-body">
        <Sidebar
            isOpen = {isSidebarOpen}
            onClose = {() => setIsSidebarOpen(false)}
        />
        <main className="layout-main">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
export default Layout;
