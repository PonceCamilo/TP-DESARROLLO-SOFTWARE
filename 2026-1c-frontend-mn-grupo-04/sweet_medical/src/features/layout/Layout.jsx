import { Outlet } from 'react-router-dom';
import Navbar from '../../components/navbar/Navbar.jsx';
import Sidebar from '../../components/sidebar/Sidebar.jsx';
import './Layout.css';

const Layout = ({ preseleccion }) => {
  return (
    <div className="layout-root">
      <Navbar preseleccion={preseleccion} />
      <div className="layout-body">
        <Sidebar />
        <main className="layout-main">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default Layout;
