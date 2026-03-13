import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { User } from "@/types";
import { UserIcon } from "lucide-react";

interface PersonalInformationsProps {
  user?: User;
}

function PersonalInformations({ user }: PersonalInformationsProps) {
  return (
    <Card className="w-full lg:w-[24.5%] p-0 gap-0">
      <CardHeader className="bg-background py-5 flex items-center gap-3 rounded-t-xl ">
        <UserIcon className="w-8 h-8" />
        <h1 className="text-xl">Personal informations</h1>
      </CardHeader>
      <CardContent className="w-full flex flex-col py-0">
        <div className="w-full flex flex-col gap-1 py-4">
          <label htmlFor="email" className="text-muted-foreground">
            Email
          </label>
          <h1 className="text-lg">{user?.email}</h1>
        </div>
        <Separator />
        <div className="w-full flex flex-col gap-1 py-4">
          <label htmlFor="email" className="text-muted-foreground">
            Phone
          </label>
          <h1 className="text-lg">{user?.profile?.phone}</h1>
        </div>
        <Separator />
        <div className="w-full flex flex-col gap-1 py-4">
          <label htmlFor="email" className="text-muted-foreground">
            Adresse
          </label>
          <h1 className="text-lg">
            {user?.profile?.address}, {user?.profile?.postalCode}, {user?.profile?.country?.label}
          </h1>
        </div>
      </CardContent>
    </Card>
  );
}

export default PersonalInformations;
