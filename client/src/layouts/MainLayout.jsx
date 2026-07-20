import { Outlet } from "react-router-dom";

import Navbar from "../components/Navbar/Navbar";

const MainLayout = () => {
  return (
    <>
      <Navbar />

      <main
        style={{
          minHeight: "calc(100vh - 70px)",
          padding: "25px",
          background: "#f4f7fb",
        }}
      >
        <Outlet />
      </main>
    </>
  );
};

export default MainLayout;