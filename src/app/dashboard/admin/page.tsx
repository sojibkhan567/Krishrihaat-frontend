// // src/app/dashboard/admin/page.tsx
// "use client";
// import { useEffect, useState } from "react";
// import {
//   Card,
//   CardHeader,
//   CardTitle,
//   CardDescription,
//   CardContent,
// } from "@/components/ui/card";
// import { Skeleton } from "@/components/ui/skeleton";
// import { Users, UserCheck, ShoppingBasket, Wallet } from "lucide-react";
// import {
//   BarChart,
//   Bar,
//   XAxis,
//   YAxis,
//   Tooltip,
//   ResponsiveContainer,
//   CartesianGrid,
// } from "recharts";
// import { getAdminOverview, type AdminOverview } from "@/lib/api/dashboard";

// export default function AdminOverviewPage() {
//   const [stats, setStats] = useState<AdminOverview | null>(null);
//   useEffect(() => {
//     getAdminOverview().then(setStats);
//   }, []);

//   const cards = [
//     { label: "Total Users", value: stats?.totalUsers, icon: Users },
//     {
//       label: "Operators Pending Verification",
//       value: stats?.pendingOperators,
//       icon: UserCheck,
//     },
//     {
//       label: "Total Batches",
//       value: stats?.totalBatches,
//       icon: ShoppingBasket,
//     },
//     {
//       label: "Total Revenue",
//       value: stats ? `৳${stats.totalRevenue.toLocaleString()}` : undefined,
//       icon: Wallet,
//     },
//   ];

//   return (
//     <div className="space-y-6">
//       <div>
//         <h1 className="font-heading text-2xl font-bold tracking-tight">
//           Platform Overview
//         </h1>
//         <p className="text-muted-foreground">Monitor KrishiHaat at a glance</p>
//       </div>

//       <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
//         {cards.map((c) => (
//           <Card key={c.label}>
//             <CardHeader className="flex flex-row items-center justify-between pb-2">
//               <CardDescription>{c.label}</CardDescription>
//               <c.icon className="h-4 w-4 text-primary" />
//             </CardHeader>
//             <CardContent>
//               {c.value === undefined ? (
//                 <Skeleton className="h-8 w-20" />
//               ) : (
//                 <CardTitle className="text-2xl">{c.value}</CardTitle>
//               )}
//             </CardContent>
//           </Card>
//         ))}
//       </div>

//       <Card>
//         <CardHeader>
//           <CardTitle className="font-heading text-base">
//             Revenue by Crop Category
//           </CardTitle>
//           <CardDescription>
//             From validated payments, grouped via aggregation
//           </CardDescription>
//         </CardHeader>
//         <CardContent className="h-80">
//           {!stats ? (
//             <Skeleton className="h-full w-full" />
//           ) : (
//             <ResponsiveContainer width="100%" height="100%">
//               <BarChart data={stats.revenueByCategory}>
//                 <CartesianGrid
//                   strokeDasharray="3 3"
//                   className="stroke-border"
//                 />
//                 <XAxis dataKey="category" tick={{ fontSize: 12 }} />
//                 <YAxis tick={{ fontSize: 12 }} />
//                 <Tooltip
//                   formatter={(v: number) => [
//                     `৳${v.toLocaleString()}`,
//                     "Revenue",
//                   ]}
//                 />
//                 <Bar
//                   dataKey="revenue"
//                   fill="oklch(0.47 0.13 152)"
//                   radius={[4, 4, 0, 0]}
//                 />
//               </BarChart>
//             </ResponsiveContainer>
//           )}
//         </CardContent>
//       </Card>
//     </div>
//   );
// }
import React from "react";

const AdminOverview = () => {
  return <div>admin page</div>;
};

export default AdminOverview;
