import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Message } from "@/types";



interface FromUsersProps {
  messageUsers: Message[];
  onSelectUser: (user: Message) => void;
  selectedUser: Message | null;
}
function FromUsers({messageUsers, onSelectUser, selectedUser}: FromUsersProps) {
  return (
    <Card className="w-[25%] h-full px-0 gap-2 max-h-[87vh]">
      <CardHeader className="p-0">
        <div className="w-full flex items-center px-4 gap-2">
          <h1 className="text-2xl">Boîte de Réception</h1>
          <Badge>{messageUsers.length}</Badge>
        </div>
      </CardHeader>
      <CardContent className="p-0 overflow-y-auto space-y-1">
        {messageUsers.map((user, index) => (
          <div
            key={index}
            onClick={() => onSelectUser(user)}
            className={`w-full flex p-2 cursor-pointer ${!user.isRead ? "bg-muted border-l border-primary" : ""}`}
          >
            <div className="w-[20%] h-full flex items-center justify-center p-2">
              <div className="w-14 h-14 border rounded-full overflow-hidden">
                <img src={user.avatar} className="w-full h-full object-cover" alt="" />
              </div>
            </div>
            <div className="w-[70%] flex flex-col py-1">
              <h1 className="text-lg font-bold">{user.fullName}</h1>
              <p className="text-xs text-muted-foreground line-clamp-3">{user.message}</p>
            </div>
            <div className="w-[20%] py-2 h-full flex items-center justify-center">
              <h4 className="text-muted-foreground text-sm">{user.timeAgo}</h4>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

export default FromUsers;

// { avatar, fullName, isRead, message, timeAgo }: MessageInterface