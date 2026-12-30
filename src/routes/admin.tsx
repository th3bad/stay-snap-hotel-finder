import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Toaster } from "@/components/ui/sonner";
import { Activity, Profile } from "@/components/admin/account";
import { Images } from "@/components/admin/images";
import { Rates } from "@/components/admin/rates";
import { Requests } from "@/components/admin/requests";
import { Rooms } from "@/components/admin/rooms";
import { lovable } from "@/integrations/lovable";
import { supabase } from "@/integrations/supabase/client";
import { adminDataQueryOptions } from "@/lib/admin.functions";

export const Route = createFileRoute("/admin")({
  // The session lives in the browser, so there is nothing to render on the server.
  ssr: false,
  head: () => ({
    meta: [
      { title: "Staff dashboard | Nahrawess Resort" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AdminPage,
});

const tabs = [
  ["requests", "Requests", Requests],
  ["rooms", "Rooms", Rooms],
  ["rates", "Rates", Rates],
  ["images", "Website photos", Images],
  ["profile", "Profile", Profile],
  ["activity", "Activity", Activity],
] as const;

function AdminPage() {
  // undefined: still checking; null: signed out.
  const [userId, setUserId] = useState<string | null | undefined>(undefined);
  const queryClient = useQueryClient();
  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_OUT") queryClient.removeQueries({ queryKey: ["admin-data"] });
      setUserId(session?.user.id ?? null);
    });
    return () => data.subscription.unsubscribe();
  }, [queryClient]);

  return (
    <main className="mx-auto max-w-6xl space-y-6 p-4 md:p-8" dir="ltr">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl">Nahrawess staff dashboard</h1>
        <div className="flex gap-2">
          <Button asChild variant="ghost">
            <Link to="/">View website</Link>
          </Button>
          {userId && (
            <Button variant="outline" onClick={() => void supabase.auth.signOut()}>
              Sign out
            </Button>
          )}
        </div>
      </header>
      {userId === undefined ? <p>Loading…</p> : userId ? <Dashboard /> : <SignIn />}
      <Toaster />
    </main>
  );
}

function SignIn() {
  const [error, setError] = useState("");
  return (
    <section className="space-y-3">
      <p>Sign in with the hotel’s administrator account.</p>
      <Button
        onClick={async () => {
          setError("");
          const result = await lovable.auth.signInWithOAuth("google", {
            redirect_uri: `${window.location.origin}/admin`,
          });
          if (result.error) setError(result.error.message);
        }}
      >
        Continue with Google
      </Button>
      {error && (
        <p role="alert" className="text-destructive">
          {error}
        </p>
      )}
    </section>
  );
}

function Dashboard() {
  const { data, error, refetch } = useQuery({ ...adminDataQueryOptions, retry: false });
  if (!data)
    return error ? (
      <div role="alert" className="space-y-3">
        <p>{error.message}</p>
        <Button variant="outline" onClick={() => void refetch()}>
          Try again
        </Button>
      </div>
    ) : (
      <p>Loading…</p>
    );
  return (
    <Tabs defaultValue="requests">
      <TabsList className="h-auto flex-wrap">
        {tabs.map(([id, label]) => (
          <TabsTrigger key={id} value={id}>
            {label}
          </TabsTrigger>
        ))}
      </TabsList>
      {tabs.map(([id, , Panel]) => (
        <TabsContent key={id} value={id}>
          <Panel data={data} />
        </TabsContent>
      ))}
    </Tabs>
  );
}
