import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  BedDouble,
  CalendarRange,
  History,
  Images as ImagesIcon,
  Inbox,
  UserRound,
} from "lucide-react";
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
  ["requests", "Requests", Requests, Inbox],
  ["rooms", "Rooms", Rooms, BedDouble],
  ["rates", "Rates", Rates, CalendarRange],
  ["images", "Website photos", Images, ImagesIcon],
  ["profile", "Profile", Profile, UserRound],
  ["activity", "Activity", Activity, History],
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
    <div className="min-h-screen bg-background" dir="ltr">
      <header className="bg-[var(--sea-deep)] text-[var(--on-photo)]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-5 md:px-8">
          <h1 className="text-2xl">Nahrawess staff dashboard</h1>
          <div className="flex gap-2">
            <Button asChild variant="ghost">
              <Link to="/">View website</Link>
            </Button>
            {userId && (
              <Button
                className="bg-[var(--brand-gold)] text-[var(--sea-deep)] hover:bg-[var(--brand-gold)]/90"
                onClick={() => void supabase.auth.signOut()}
              >
                Sign out
              </Button>
            )}
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-7xl p-4 md:p-8">
        {userId === undefined ? <p>Loading…</p> : userId ? <Dashboard /> : <SignIn />}
      </main>
      <Toaster />
    </div>
  );
}

function SignIn() {
  const [error, setError] = useState("");
  return (
    <section className="mx-auto mt-10 max-w-md space-y-4 rounded-xl border border-border border-t-4 border-t-[var(--turquoise)] bg-card p-8 text-center">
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
  const pending = (items: { status: string }[]) =>
    items.filter((item) => item.status === "pending").length;
  const summary = [
    ["Bookings waiting", pending(data.bookingRequests), "bg-[var(--accent)]"],
    ["Enquiries waiting", pending(data.contactSubmissions), "bg-[var(--secondary)]"],
    ["Rooms on website", data.rooms.filter((room) => room.active).length, "bg-card"],
    ["Published seasons", data.seasons.filter((season) => season.active).length, "bg-card"],
  ] as const;
  return (
    <div className="space-y-6">
      <dl className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {summary.map(([label, value, tone]) => (
          <div key={label} className={`rounded-xl border border-border p-5 ${tone}`}>
            <dt className="text-sm text-muted-foreground">{label}</dt>
            <dd className="mt-1 font-display text-4xl font-semibold">{value}</dd>
          </div>
        ))}
      </dl>
      <Tabs defaultValue="requests" className="gap-6 md:grid md:grid-cols-[13rem_minmax(0,1fr)]">
        <TabsList className="h-auto w-full flex-wrap justify-start gap-1 bg-card p-2 md:sticky md:top-4 md:flex-col md:items-stretch md:self-start">
          {tabs.map(([id, label, , Icon]) => (
            <TabsTrigger
              key={id}
              value={id}
              className="justify-start gap-2 px-3 py-2.5 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
            >
              <Icon size={16} />
              {label}
            </TabsTrigger>
          ))}
        </TabsList>
        <div className="min-w-0">
          {tabs.map(([id, , Panel]) => (
            <TabsContent key={id} value={id} className="mt-4 md:mt-0">
              <Panel data={data} />
            </TabsContent>
          ))}
        </div>
      </Tabs>
    </div>
  );
}
