import React from "react";
import Sidebar from "./Sidebar";
import AnimatedBackground from "./AnimatedBackground";

const DashboardLayout = ({ children }) => {
  return (
    <div className="relative flex min-h-screen font-body text-white selection:bg-primary/20 selection:text-primary">
      <AnimatedBackground />
      <Sidebar />
      <main className="flex-1 ml-[260px] p-8 min-h-screen relative z-10 flex flex-col">
        <div className="w-full max-w-7xl mx-auto flex-1 animate-fade-in relative">
          {children}
        </div>
      </main>
    </div>
  );
};

export default DashboardLayout;