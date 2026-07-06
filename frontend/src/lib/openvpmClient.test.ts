import { describe, expect, it, vi } from "vitest";
import { fetchOpenVpmSnapshot } from "./openvpmClient";

const clientsResponse = {
  data: [
    {
      id: "11111111-1111-1111-1111-111111111111",
      first_name: "Maria",
      last_name: "Gonzalez",
      email: "maria.gonzalez@example.com",
      phone: "(555) 010-1002",
      address: "45 Kingsley Rd",
      city: "Maplewood",
      state: "NJ",
      zip: "07040",
      preferred_contact_method: "phone",
      notes: null,
      created_at: "2026-07-06T12:00:00.000Z",
      updated_at: "2026-07-06T12:00:00.000Z",
    },
  ],
  pagination: { limit: 10, offset: 0, total: 25 },
};

const patientsResponse = {
  data: [
    {
      id: "22222222-2222-2222-2222-222222222222",
      client_id: "11111111-1111-1111-1111-111111111111",
      name: "Luna",
      species: "dog",
      breed: "Labrador Retriever",
      sex: "female",
      neutered: true,
      date_of_birth: "2021-04-10",
      color: "Yellow",
      microchip_number: "985141000000001",
      status: "active",
      created_at: "2026-07-06T12:00:00.000Z",
      updated_at: "2026-07-06T12:00:00.000Z",
    },
  ],
  pagination: { limit: 10, offset: 0, total: 40 },
};

describe("fetchOpenVpmSnapshot", () => {
  it("returns an unconfigured empty state when no API key is present", async () => {
    const snapshot = await fetchOpenVpmSnapshot({
      baseUrl: "http://localhost:3000",
      apiKey: "",
    });

    expect(snapshot.status).toBe("unconfigured");
    expect(snapshot.clients.data).toEqual([]);
    expect(snapshot.patients.data).toEqual([]);
  });

  it("maps OpenVPM clients and patients from public v1 responses", async () => {
    const fetcher = vi
      .fn()
      .mockResolvedValueOnce(
        new Response(JSON.stringify(clientsResponse), {
          status: 200,
          headers: { "content-type": "application/json" },
        }),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify(patientsResponse), {
          status: 200,
          headers: { "content-type": "application/json" },
        }),
      );

    const snapshot = await fetchOpenVpmSnapshot({
      baseUrl: "http://openvpm.test",
      apiKey: "ovpm_test",
      fetcher,
    });

    expect(fetcher).toHaveBeenNthCalledWith(
      1,
      "http://openvpm.test/api/v1/clients?limit=10&offset=0",
      expect.objectContaining({
        headers: expect.objectContaining({ Authorization: "Bearer ovpm_test" }),
      }),
    );
    expect(snapshot.status).toBe("ready");
    expect(snapshot.clients.total).toBe(25);
    expect(snapshot.clients.data[0]?.displayName).toBe("Maria Gonzalez");
    expect(snapshot.patients.total).toBe(40);
    expect(snapshot.patients.data[0]?.name).toBe("Luna");
  });

  it("sends an optional OpenVPM session cookie for the local middleware workaround", async () => {
    const fetcher = vi
      .fn()
      .mockResolvedValueOnce(
        new Response(JSON.stringify(clientsResponse), {
          status: 200,
          headers: { "content-type": "application/json" },
        }),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify(patientsResponse), {
          status: 200,
          headers: { "content-type": "application/json" },
        }),
      );

    await fetchOpenVpmSnapshot({
      baseUrl: "http://openvpm.test",
      apiKey: "ovpm_test",
      sessionCookie: "next-auth.session-token=local-session",
      fetcher,
    });

    expect(fetcher).toHaveBeenNthCalledWith(
      1,
      "http://openvpm.test/api/v1/clients?limit=10&offset=0",
      expect.objectContaining({
        headers: expect.objectContaining({
          Authorization: "Bearer ovpm_test",
          Cookie: "next-auth.session-token=local-session",
        }),
      }),
    );
  });

  it("does not fabricate fallback data when OpenVPM returns an error", async () => {
    const fetcher = vi.fn().mockResolvedValue(new Response("Unauthorized", { status: 401 }));

    const snapshot = await fetchOpenVpmSnapshot({
      baseUrl: "http://openvpm.test",
      apiKey: "ovpm_bad",
      fetcher,
    });

    expect(snapshot.status).toBe("unavailable");
    expect(snapshot.clients.data).toEqual([]);
    expect(snapshot.patients.data).toEqual([]);
    expect(snapshot.error).toContain("OpenVPM clients request failed");
  });

  it("reports middleware redirects as unavailable instead of parsing login HTML", async () => {
    const fetcher = vi.fn().mockResolvedValue(
      new Response("", {
        status: 307,
        headers: { Location: "/login" },
      }),
    );

    const snapshot = await fetchOpenVpmSnapshot({
      baseUrl: "http://openvpm.test",
      apiKey: "ovpm_test",
      fetcher,
    });

    expect(snapshot.status).toBe("unavailable");
    expect(snapshot.clients.data).toEqual([]);
    expect(snapshot.error).toContain("redirected to /login");
  });
});
