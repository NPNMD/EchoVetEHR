/**
 * OpenVPM interactions:
 *   READ  GET /api/v1/clients  -> real client list from stock OpenVPM
 *   READ  GET /api/v1/patients -> real patient list from stock OpenVPM
 *
 * Data ownership:
 *   [OPENVPM] Client/patient records remain canonical in OpenVPM.
 *   [ECHOVET] This module only shapes read results for the EchoVet dashboard.
 */

export type OpenVpmStatus = "ready" | "unconfigured" | "unavailable";

export type ApiClient = {
  id: string;
  first_name: string;
  last_name: string;
  email: string | null;
  phone: string | null;
  address: string | null;
  city: string | null;
  state: string | null;
  zip: string | null;
  preferred_contact_method: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
};

export type ApiPatient = {
  id: string;
  client_id: string;
  name: string;
  species: string;
  breed: string | null;
  sex: string;
  neutered: boolean | null;
  date_of_birth: string | null;
  color: string | null;
  microchip_number: string | null;
  status: string;
  created_at: string;
  updated_at: string;
};

type ApiListEnvelope<T> = {
  data: T[];
  pagination?: {
    limit: number;
    offset: number;
    total: number;
  };
};

export type DashboardClient = ApiClient & {
  displayName: string;
};

export type DashboardPatient = ApiPatient & {
  speciesLabel: string;
};

export type OpenVpmCollection<T> = {
  data: T[];
  total: number;
};

export type OpenVpmSnapshot = {
  status: OpenVpmStatus;
  source: "openvpm-api";
  baseUrl: string;
  clients: OpenVpmCollection<DashboardClient>;
  patients: OpenVpmCollection<DashboardPatient>;
  error?: string;
};

export type FetchOpenVpmSnapshotOptions = {
  baseUrl?: string;
  apiKey?: string;
  sessionCookie?: string;
  limit?: number;
  fetcher?: typeof fetch;
};

const emptyCollection = <T>(): OpenVpmCollection<T> => ({
  data: [],
  total: 0,
});

function normalizeBaseUrl(baseUrl?: string): string {
  return (baseUrl || "http://localhost:3000").replace(/\/+$/, "");
}

async function fetchList<T>({
  baseUrl,
  apiKey,
  sessionCookie,
  path,
  label,
  limit,
  fetcher,
}: {
  baseUrl: string;
  apiKey: string;
  sessionCookie?: string;
  path: string;
  label: string;
  limit: number;
  fetcher: typeof fetch;
}): Promise<ApiListEnvelope<T>> {
  const headers: HeadersInit = {
    Authorization: `Bearer ${apiKey}`,
    Accept: "application/json",
  };

  if (sessionCookie) {
    headers.Cookie = sessionCookie;
  }

  const response = await fetcher(`${baseUrl}${path}?limit=${limit}&offset=0`, {
    headers,
    cache: "no-store",
    redirect: "manual",
  });

  if (response.status >= 300 && response.status < 400) {
    const location = response.headers.get("location") || "another URL";
    throw new Error(`OpenVPM ${label} request redirected to ${location}`);
  }

  if (!response.ok) {
    throw new Error(`OpenVPM ${label} request failed with HTTP ${response.status}`);
  }

  const contentType = response.headers.get("content-type") || "";
  if (!contentType.includes("application/json")) {
    throw new Error(`OpenVPM ${label} request returned non-JSON content`);
  }

  return (await response.json()) as ApiListEnvelope<T>;
}

function mapClient(client: ApiClient): DashboardClient {
  return {
    ...client,
    displayName: `${client.first_name} ${client.last_name}`.trim(),
  };
}

function mapPatient(patient: ApiPatient): DashboardPatient {
  return {
    ...patient,
    speciesLabel: patient.species.charAt(0).toUpperCase() + patient.species.slice(1),
  };
}

export async function fetchOpenVpmSnapshot({
  baseUrl,
  apiKey,
  sessionCookie,
  limit = 10,
  fetcher = fetch,
}: FetchOpenVpmSnapshotOptions = {}): Promise<OpenVpmSnapshot> {
  const normalizedBaseUrl = normalizeBaseUrl(baseUrl);

  if (!apiKey) {
    return {
      status: "unconfigured",
      source: "openvpm-api",
      baseUrl: normalizedBaseUrl,
      clients: emptyCollection(),
      patients: emptyCollection(),
      error: "OPENVPM_API_KEY is not configured.",
    };
  }

  try {
    const [clients, patients] = await Promise.all([
      fetchList<ApiClient>({
        baseUrl: normalizedBaseUrl,
        apiKey,
        sessionCookie,
        path: "/api/v1/clients",
        label: "clients",
        limit,
        fetcher,
      }),
      fetchList<ApiPatient>({
        baseUrl: normalizedBaseUrl,
        apiKey,
        sessionCookie,
        path: "/api/v1/patients",
        label: "patients",
        limit,
        fetcher,
      }),
    ]);

    return {
      status: "ready",
      source: "openvpm-api",
      baseUrl: normalizedBaseUrl,
      clients: {
        data: clients.data.map(mapClient),
        total: clients.pagination?.total ?? clients.data.length,
      },
      patients: {
        data: patients.data.map(mapPatient),
        total: patients.pagination?.total ?? patients.data.length,
      },
    };
  } catch (error) {
    return {
      status: "unavailable",
      source: "openvpm-api",
      baseUrl: normalizedBaseUrl,
      clients: emptyCollection(),
      patients: emptyCollection(),
      error: error instanceof Error ? error.message : "OpenVPM request failed.",
    };
  }
}
