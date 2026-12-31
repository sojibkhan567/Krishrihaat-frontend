import Sidebar from "./Sidebar";
import Topbar from "./Topbar";

export default function DashboardLayout({ role, user, children }) {
  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar role={role} />
      <div className="flex-1 flex flex-col">
        <Topbar role={role} user={user} />
        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}
