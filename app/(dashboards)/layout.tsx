import AdminNav from "@/components/AdminNav";
import React from "react";

function layout({ children }: { children: React.ReactNode }) {
  return (
    <section className="w-full flex flex-col">
      <AdminNav />
      <main>{children}</main>
    </section>
  );
}

export default layout;
