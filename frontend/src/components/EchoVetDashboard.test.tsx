import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { EchoVetDashboard } from "./EchoVetDashboard";
import type { OpenVpmSnapshot } from "@/lib/openvpmClient";

const readySnapshot: OpenVpmSnapshot = {
  status: "ready",
  source: "openvpm-api",
  baseUrl: "http://openvpm.test",
  clients: {
    total: 25,
    data: [
      {
        id: "11111111-1111-1111-1111-111111111111",
        first_name: "Maria",
        last_name: "Gonzalez",
        displayName: "Maria Gonzalez",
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
  },
  patients: {
    total: 40,
    data: [
      {
        id: "22222222-2222-2222-2222-222222222222",
        client_id: "11111111-1111-1111-1111-111111111111",
        name: "Luna",
        species: "dog",
        speciesLabel: "Dog",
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
  },
};

describe("EchoVetDashboard", () => {
  it("renders the OpenVPM boundary and veterinary workflow surfaces", () => {
    render(<EchoVetDashboard snapshot={readySnapshot} />);

    expect(screen.getByRole("heading", { name: /EchoVetEHR/i })).toBeInTheDocument();
    expect(screen.getByText("OpenVPM stock boundary")).toBeInTheDocument();
    expect(screen.getByText("Checked In")).toBeInTheDocument();
    expect(screen.getAllByText("No public OpenVPM v1 appointment read endpoint mapped yet.").length).toBeGreaterThan(0);
    expect(screen.getByText("Maria Gonzalez")).toBeInTheDocument();
    expect(screen.getByText("Luna")).toBeInTheDocument();
    expect(screen.getByText("VCPR gate")).toBeInTheDocument();
    expect(screen.getByText("Controlled-substance log")).toBeInTheDocument();
  });
});
