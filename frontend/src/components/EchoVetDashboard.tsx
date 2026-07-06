import {
  Activity,
  ArrowRight,
  BadgeCheck,
  CalendarDays,
  ClipboardList,
  FileText,
  HeartPulse,
  LockKeyhole,
  Search,
  ShieldCheck,
  Sparkles,
  Syringe,
} from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { OpenVpmSnapshot } from "@/lib/openvpmClient";
import {
  boundaryStatus,
  complianceWatchlist,
  phaseProgress,
  roleCards,
  whiteboardLanes,
} from "@/lib/dashboardData";

const laneTone: Record<string, string> = {
  blue: "rail-blue channel-today",
  amber: "rail-gold channel-pipeline",
  violet: "rail-violet channel-inbox",
  green: "rail-green channel-financial",
};

const complianceVariant = {
  ready: "default",
  pending: "warning",
  blocked: "danger",
} as const;

const roleAccent: Record<string, string> = {
  teal: "border-[#118f7a]/20 bg-[#e8f4ef] text-[#0d6d61]",
  gold: "border-[#f3c24d]/45 bg-[#fff4cf] text-[#8a6500]",
  blue: "border-[#3b82f6]/20 bg-[#eff6ff] text-[#1d4ed8]",
  rose: "border-[#f43f5e]/25 bg-[#fff1f4] text-[#be123c]",
  slate: "border-[#64748b]/25 bg-[#f8fafc] text-[#334155]",
};

const snapshotVariant = {
  ready: "default",
  unconfigured: "warning",
  unavailable: "danger",
} as const;

function TopNav() {
  const links = ["Dashboard", "Clients", "Patients", "Schedule", "Records", "Inventory", "Compliance"];

  return (
    <header className="sticky top-0 z-20 border-b border-[#dedbd0] bg-[#fbfaf5]/92 backdrop-blur">
      <div className="mx-auto flex min-h-16 max-w-7xl items-center gap-4 px-4 sm:px-6">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#0b0f0d] text-white">
          <HeartPulse className="h-5 w-5" aria-hidden="true" />
        </div>
        <div className="mr-2">
          <p className="text-sm font-black uppercase leading-none">EchoVetEHR</p>
          <p className="text-xs text-[#66736d]">OpenVPM command layer</p>
        </div>
        <nav className="hidden flex-1 items-center gap-1 lg:flex" aria-label="Primary">
          {links.map((link, index) => (
            <a
              key={link}
              href="#"
              className={[
                "rounded-full px-3 py-2 text-[13px] font-semibold text-[#66736d] transition-colors hover:bg-[#e8f4ef] hover:text-[#0b0f0d]",
                index === 0 ? "bg-[#0b0f0d] text-white hover:bg-[#0b0f0d] hover:text-white" : "",
              ].join(" ")}
            >
              {link}
            </a>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <Badge variant="warning">Phase 0</Badge>
          <Badge variant="default">US baseline</Badge>
        </div>
      </div>
    </header>
  );
}

export function EchoVetDashboard({ snapshot }: { snapshot: OpenVpmSnapshot }) {
  return (
    <main className="min-h-screen">
      <TopNav />
      <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        <div className="mb-6 grid gap-4 lg:grid-cols-[1.25fr_0.75fr]">
          <div className="rounded-lg border border-[#dedbd0] bg-[#fffef9] p-5 shadow-[0_12px_40px_rgba(11,15,13,0.06)]">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <Badge variant="dark">Managed layer, stock OpenVPM</Badge>
                <h1 className="mt-4 max-w-3xl text-3xl font-black leading-tight text-[#0b0f0d] sm:text-4xl">
                  EchoVetEHR
                </h1>
                <p className="mt-3 max-w-2xl text-sm leading-6 text-[#66736d]">
                  A veterinary command center with EchoEHR aesthetics: dense workflows,
                  visible compliance gates, AI drafts that require review, and OpenVPM kept
                  clean as the system of record.
                </p>
              </div>
              <div className="min-w-64 rounded-lg border border-[#118f7a]/20 bg-[#e8f4ef] p-3">
                <div className="flex items-center gap-2 text-sm font-semibold text-[#0d6d61]">
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  {boundaryStatus.title}
                </div>
                <p className="mt-2 text-xs leading-5 text-[#335c52]">{boundaryStatus.description}</p>
              </div>
            </div>

            <div className="mt-6 grid gap-3 md:grid-cols-3">
              <CommandTile
                icon={<Search className="h-4 w-4" />}
                title="Find Client Or Patient"
                text={`${snapshot.clients.total} clients and ${snapshot.patients.total} patients available from OpenVPM.`}
              />
              <CommandTile
                icon={<Sparkles className="h-4 w-4" />}
                title="AI Drafts Stay Gated"
                text="Scribe, discharge, and dosing drafts wait for veterinary acceptance."
              />
              <CommandTile
                icon={<LockKeyhole className="h-4 w-4" />}
                title="State Overlay First"
                text="VCPR, record release, and controlled-substance actions fail closed."
              />
            </div>
          </div>

          <Card className="rail-slate channel-admin">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BadgeCheck className="h-4 w-4 text-[#118f7a]" aria-hidden="true" />
                Boundary Detail
              </CardTitle>
              <CardDescription>{boundaryStatus.detail}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="mb-4 rounded-lg border border-[#dedbd0] bg-white p-3">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-semibold">OpenVPM API</p>
                  <Badge variant={snapshotVariant[snapshot.status]}>{snapshot.status}</Badge>
                </div>
                <p className="mt-2 text-xs leading-5 text-[#66736d]">
                  Source: {snapshot.baseUrl}
                </p>
                {snapshot.error ? (
                  <p className="mt-2 text-xs leading-5 text-[#be123c]">{snapshot.error}</p>
                ) : null}
              </div>
              <div className="space-y-3">
                {phaseProgress.map((phase) => (
                  <div key={phase.phase}>
                    <div className="flex items-center justify-between gap-3 text-xs">
                      <span className="font-semibold text-[#0b0f0d]">Phase {phase.phase}</span>
                      <span className="text-[#66736d]">{phase.percent}%</span>
                    </div>
                    <div className="mt-1 h-2 rounded-full bg-[#dedbd0]">
                      <div
                        className="h-2 rounded-full bg-[#118f7a]"
                        style={{ width: `${phase.percent}%` }}
                      />
                    </div>
                    <p className="mt-1 text-xs leading-5 text-[#66736d]">{phase.work}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-4 xl:grid-cols-[1fr_360px]">
          <section className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              {whiteboardLanes.map((lane) => (
                <Card key={lane.id} className={laneTone[lane.tone]}>
                  <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                      <span>{lane.label}</span>
                      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-lg font-black text-[#0b0f0d]">
                        {lane.count ?? "-"}
                      </span>
                    </CardTitle>
                    <CardDescription>{lane.summary}</CardDescription>
                  </CardHeader>
                </Card>
              ))}
            </div>

            <div className="grid gap-4 lg:grid-cols-2">
              <OpenVpmListCard
                icon={<Search className="h-5 w-5" />}
                title="OpenVPM Clients"
                rail="rail-blue"
                emptyText="No clients returned by OpenVPM."
                rows={snapshot.clients.data.map((client) => ({
                  status: client.state ?? "Client",
                  label: client.displayName,
                  detail: [client.phone, client.email].filter(Boolean).join(" · ") || "No contact details returned",
                }))}
              />
              <OpenVpmListCard
                icon={<HeartPulse className="h-5 w-5" />}
                title="OpenVPM Patients"
                rail="rail-teal"
                emptyText="No patients returned by OpenVPM."
                rows={snapshot.patients.data.map((patient) => ({
                  status: patient.speciesLabel,
                  label: patient.name,
                  detail: [patient.breed, patient.microchip_number ? `Microchip ${patient.microchip_number}` : null]
                    .filter(Boolean)
                    .join(" · ") || "No breed or microchip returned",
                }))}
              />
              <UnavailableWorkflowCard
                icon={<CalendarDays className="h-5 w-5" />}
                title="Today’s Clinic Flow"
                rail="rail-blue"
                message="No public OpenVPM v1 appointment read endpoint mapped yet."
              />
              <UnavailableWorkflowCard
                icon={<FileText className="h-5 w-5" />}
                title="Inventory Watch"
                rail="rail-gold"
                message="No public OpenVPM v1 inventory read endpoint mapped yet."
              />
            </div>
          </section>

          <aside className="space-y-4">
            <Card className="rail-teal">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Activity className="h-4 w-4 text-[#118f7a]" aria-hidden="true" />
                  Role Command Surfaces
                </CardTitle>
                <CardDescription>Same compact role framing as EchoEHR, tailored to clinic operations.</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {roleCards.map((role) => (
                    <a
                      key={role.role}
                      href={role.href}
                      className="focus-ring flex items-center justify-between rounded-lg border border-[#dedbd0] bg-white px-3 py-2 transition-colors hover:border-[#118f7a]/35 hover:bg-[#e8f4ef]"
                    >
                      <div>
                        <p className="text-sm font-semibold">{role.label}</p>
                        <p className="text-xs leading-5 text-[#66736d]">{role.focus}</p>
                      </div>
                      <span className={`rounded-full border px-2 py-1 text-xs font-semibold ${roleAccent[role.accent]}`}>
                        Open
                      </span>
                    </a>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card className="rail-rose channel-now">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Syringe className="h-4 w-4 text-[#be123c]" aria-hidden="true" />
                  Compliance Watchlist
                </CardTitle>
                <CardDescription>High-risk actions stay visible before we wire writes.</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {complianceWatchlist.map((item) => (
                    <div key={item.label} className="rounded-lg border border-white/70 bg-white/75 p-3">
                      <div className="flex items-center justify-between gap-3">
                        <p className="text-sm font-semibold">{item.label}</p>
                        <Badge variant={complianceVariant[item.status]}>{item.status}</Badge>
                      </div>
                      <p className="mt-2 text-xs leading-5 text-[#66736d]">{item.description}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card className="rail-violet channel-inbox">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <ClipboardList className="h-4 w-4 text-[#7c3aed]" aria-hidden="true" />
                  Next Build Slice
                </CardTitle>
                <CardDescription>Map OpenVPM APIs, then replace seeded shell data with real calls.</CardDescription>
              </CardHeader>
              <CardContent>
                <Link
                  className="focus-ring inline-flex w-full items-center justify-between rounded-lg bg-[#0b0f0d] px-3 py-2 text-sm font-semibold text-white"
                  href="/"
                >
                  Phase 0 API map
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </CardContent>
            </Card>
          </aside>
        </div>
      </section>
    </main>
  );
}

function CommandTile({
  icon,
  title,
  text,
}: {
  icon: React.ReactNode;
  title: string;
  text: string;
}) {
  return (
    <div className="rounded-lg border border-[#dedbd0] bg-white p-3">
      <div className="flex items-center gap-2 text-sm font-semibold">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#e8f4ef] text-[#0d6d61]">
          {icon}
        </span>
        {title}
      </div>
      <p className="mt-2 text-xs leading-5 text-[#66736d]">{text}</p>
    </div>
  );
}

function OpenVpmListCard({
  icon,
  title,
  rail,
  emptyText,
  rows,
}: {
  icon: React.ReactNode;
  title: string;
  rail: string;
  emptyText: string;
  rows: Array<{ status: string; label: string; detail: string }>;
}) {
  return (
    <Card className={rail}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#e8f4ef] text-[#0d6d61]">
            {icon}
          </span>
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent>
        {rows.length === 0 ? (
          <div className="rounded-lg border border-dashed border-[#dedbd0] bg-[#f8fafc] px-3 py-4 text-sm text-[#66736d]">
            {emptyText}
          </div>
        ) : (
          <div className="space-y-2">
            {rows.map(({ status, label, detail }) => (
            <div key={`${status}-${label}`} className="grid grid-cols-[64px_1fr] gap-3 rounded-lg bg-[#f8fafc] px-3 py-2">
              <Badge variant="neutral">{status}</Badge>
              <div>
                <p className="text-sm font-semibold">{label}</p>
                <p className="text-xs leading-5 text-[#66736d]">{detail}</p>
              </div>
            </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function UnavailableWorkflowCard({
  icon,
  title,
  rail,
  message,
}: {
  icon: React.ReactNode;
  title: string;
  rail: string;
  message: string;
}) {
  return (
    <Card className={rail}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#e8f4ef] text-[#0d6d61]">
            {icon}
          </span>
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="rounded-lg border border-dashed border-[#dedbd0] bg-[#f8fafc] px-3 py-4">
          <Badge variant="warning">API map gap</Badge>
          <p className="mt-2 text-sm leading-6 text-[#66736d]">{message}</p>
        </div>
      </CardContent>
    </Card>
  );
}
