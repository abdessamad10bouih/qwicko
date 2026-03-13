import { BarChart3, Gavel, Ticket, Users } from "lucide-react";
import { Card, CardContent } from "../../ui/card";
import { IoShieldCheckmarkSharp } from "react-icons/io5";
import Link from "next/link";

function QuickActions() {
  const actions = [
    {
      icon: Users,
      title: "Gérer les utilisateurs",
      href: "/admin/users",
      bgcolor: "bg-blue-500/20",
      textColor: "text-blue-500",
    },
    {
      icon: Gavel,
      title: "Modérer les enchères",
      href: "/admin/auctions/moderate",
      bgcolor: "bg-purple-500/20",
      textColor: "text-purple-500",
    },
    {
      icon: BarChart3,
      title: "Voir les rapports",
      href: "/admin/reports",
      bgcolor: "bg-green-500/20",
      textColor: "text-green-500",
    },
    {
      icon: Ticket,
      title: "Tickets de support",
      href: "/admin/support",
      bgcolor: "bg-orange-500/20",
      textColor: "text-orange-500",
    },
  ];

  return (
    <div className="w-full flex flex-col gap-3">
      <h1 className="text-xl font-bold md:text-2xl">Actions rapides</h1>
      <div className="w-full grid grid-cols-2 gap-3">
        {actions.map((action, index) => (
          <Link href={action.href} key={index}>
            <Card  className="rounded-4xl">
              <CardContent>
                <div className="w-full flex flex-col gap-3 items-center">
                  <div
                    className={`w-20 h-20 rounded-full flex items-center justify-center ${action.bgcolor}`}
                  >
                    <action.icon size={30} className={`${action.textColor}`} />
                  </div>
                  <h1 className="font-bold">{action.title}</h1>
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      <div className="w-full flex items-center p-3 rounded-4xl border border-primary bg-primary/20 gap-2">
        <IoShieldCheckmarkSharp className="text-primary" size={45} />
        <div className="w-full flex flex-col">
          <h1 className="font-bold">Sécurité du système</h1>
          <h4 className="text-sm">
            Tous les services fonctionnent normalement sans menace détectée.
          </h4>
        </div>
      </div>
    </div>
  );
}

export default QuickActions;
