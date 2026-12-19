// src/app/(dashboard)/buyer/page.tsx
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { ShoppingBasket, Wallet, PackageCheck, Clock } from "lucide-react";

const stats = [
  { label: "Active Orders", value: "3", icon: ShoppingBasket },
  { label: "Delivered", value: "12", icon: PackageCheck },
  { label: "Total Spent", value: "৳8,450", icon: Wallet },
  { label: "Payment Pending", value: "1", icon: Clock },
];

export default function BuyerDashboardPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Welcome back</h1>
        <p className="text-muted-foreground">
          Here what happening with your pre-orders
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => (
          <Card key={s.label}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardDescription>{s.label}</CardDescription>
              <s.icon className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <CardTitle className="text-2xl">{s.value}</CardTitle>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
