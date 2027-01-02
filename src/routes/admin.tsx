import { Fragment, useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  BadgePercent,
  Ban,
  BedDouble,
  CalendarRange,
  Calculator,
  CalendarDays,
  Globe,
  History,
  LayoutDashboard,
  LogOut,
  Luggage,
  RefreshCw,
  Images as ImagesIcon,
  Inbox,
  UserRound,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Toaster } from "@/components/ui/sonner";
import { Arrivals, Departures } from "@/components/admin/movements";
import { Overview } from "@/components/admin/overview";
import { Schedule } from "@/components/admin/schedule";
import { displayStatus } from "@/lib/admin-insights";
import { Activity, Profile } from "@/components/admin/account";
import { Images } from "@/components/admin/images";
import { Rates } from "@/components/admin/rates";
import { Requests } from "@/components/admin/requests";
import { Rooms } from "@/components/admin/rooms";
import { Accounting } from "@/components/admin/accounting";
import { Offers } from "@/components/admin/offers";
import { StopSales } from "@/components/admin/stop-sales";
import { Website } from "@/components/admin/website";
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

const groups = [
  [
    "Daily operations",
    [
      ["schedule", "Schedule", Schedule, CalendarDays],
      ["requests", "Bookings", Requests, Inbox],
      ["arrivals", "Arrivals", Arrivals, Luggage],
      ["departures", "Departures", Departures, LogOut],
    ],
  ],
  [
    "Catalog",
    [
      ["rooms", "Rooms", Rooms, BedDouble],
      ["rates", "Rates", Rates, CalendarRange],
      ["stop-sales", "Stop sales", StopSales, Ban],
      ["offers", "Special offers", Offers, BadgePercent],
    ],
  ],
  ["Business", [["accounting", "Reports and accounts", Accounting, Calculator]]],
  [
    "Technical",
    [
      ["website", "Website", Website, Globe],
      ["images", "Website photos", Images, ImagesIcon],
      ["profile", "Profile", Profile, UserRound],
      ["activity", "Activity", Activity, History],
    ],
  ],
] as const;
const tabs = groups.flatMap(([, items]) => [...items]);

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
  const [tab, setTab] = useState("overview");
  const { data, error, refetch, isFetching } = useQuery({
    ...adminDataQueryOptions,
    retry: false,
    refetchInterval: 60_000,
  });
  const waiting = data?.bookingRequests.filter((b) => displayStatus(b) === "pending").length ?? 0;
  useEffect(() => {
    // New requests show in the browser tab even while staff work elsewhere.
    document.title = `${waiting ? `(${waiting}) ` : ""}Staff dashboard | Nahrawess Resort`;
  }, [waiting]);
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
  const trigger =
    "justify-start gap-2 px-3 py-2.5 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground";
  return (
    <Tabs
      value={tab}
      onValueChange={setTab}
      className="gap-6 md:grid md:grid-cols-[14rem_minmax(0,1fr)]"
    >
      <TabsList className="h-auto w-full flex-wrap justify-start gap-1 rounded-xl border border-border bg-card p-2 md:sticky md:top-4 md:flex-col md:flex-nowrap md:items-stretch md:self-start">
        <TabsTrigger value="overview" className={trigger}>
          <LayoutDashboard size={16} />
          Dashboard
        </TabsTrigger>
        {groups.map(([group, items]) => (
          <Fragment key={group}>
            <span className="hidden px-3 pt-3 text-xs text-muted-foreground md:block">{group}</span>
            {items.map(([id, label, , Icon]) => (
              <TabsTrigger key={id} value={id} className={trigger}>
                <Icon size={16} />
                {label}
                {id === "requests" && waiting > 0 && (
                  <span className="ms-auto rounded-full bg-[var(--brand-gold)] px-2 text-xs text-[var(--sea-deep)]">
                    {waiting}
                  </span>
                )}
              </TabsTrigger>
            ))}
          </Fragment>
        ))}
        <Button variant="ghost" disabled={isFetching} onClick={() => void refetch()}>
          <RefreshCw size={16} className={isFetching ? "animate-spin" : ""} />
          Refresh
        </Button>
      </TabsList>
      <div className="min-w-0">
        {error && (
          <p role="alert" className="mb-3 text-destructive">
            Could not refresh: {error.message}
          </p>
        )}
        <TabsContent value="overview" className="mt-4 md:mt-0">
          <Overview data={data} open={setTab} />
        </TabsContent>
        {tabs.map(([id, , Panel]) => (
          <TabsContent key={id} value={id} className="mt-4 md:mt-0">
            <Panel data={data} />
          </TabsContent>
        ))}
      </div>
    </Tabs>
  );
}
