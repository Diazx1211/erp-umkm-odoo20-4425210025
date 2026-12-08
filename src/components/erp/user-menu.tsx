import { useNavigate, useRouteContext } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { LogOut } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";

export function UserMenu() {
  const { user } = useRouteContext({ from: "/_authenticated" });
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const signOut = async () => {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    void navigate({ to: "/auth", replace: true });
  };
  return (
    <div className="flex min-w-0 items-center gap-2">
      <span className="hidden truncate text-sm text-muted-foreground sm:inline">{user.email}</span>
      <Button variant="ghost" size="sm" onClick={signOut}><LogOut /> Keluar</Button>
    </div>
  );
}
