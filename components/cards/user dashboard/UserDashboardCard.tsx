interface UserDashboardCardProps {
  title: string;
  value: string;
  icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
  isLoading?: boolean;
}

function UserDashboardCard({ title, value, icon: Icon, isLoading }: UserDashboardCardProps) {
  return (
    <div className="w-full flex flex-col p-7 justify-center bg-card border border-border rounded-xl gap-5">
      <div className="w-16 h-16 rounded bg-muted flex items-center justify-center border border-primary/10">
        <Icon className="text-2xl" />
      </div>
      <div className="flex flex-col gap-1">
        <p className="text-xl text-muted-foreground">{title}</p>
        {isLoading ? (
          <div className="h-7 w-20 mt-1 rounded-md bg-muted animate-pulse" />
        ) : (
          <p className="text-4xl font-bold text-foreground tabular-nums mt-0.5 truncate">{value}</p>
        )}
      </div>
    </div>
  );
}

export default UserDashboardCard;
