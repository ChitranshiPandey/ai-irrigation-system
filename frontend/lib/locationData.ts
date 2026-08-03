import statesData from "@/data/indianStatesDistricts.json";

interface StateEntry {
  state: string;
  districts: string[];
}

const data: StateEntry[] = statesData.states;

export function getAllStates(): string[] {
  return data.map((entry) => entry.state).sort();
}

export function getDistrictsByState(stateName: string): string[] {
  const match = data.find((entry) => entry.state === stateName);
  return match ? [...match.districts].sort() : [];
}