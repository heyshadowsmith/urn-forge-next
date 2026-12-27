import { Decimal } from "./runtime.ts";
import type { PostalCode, ShipmentManagementImplementation } from "./shipment-management.generated.ts";

const HEAVY_KG = Decimal.of("30");

const regionOf = (code: PostalCode): number => Number(code.charAt(0));

export const implementation: ShipmentManagementImplementation = {
  weighedPastManifestCheck: ({ value: { "shipping-status": status, "weight-kg": weight } }) => status === "manifested" || weight !== undefined,
  calculateEstimatedTransitDays: ({ "origin-postal-code": origin, "destination-postal-code": destination, "weight-kg": weight }) => {
    const regions = Math.abs(regionOf(origin) - regionOf(destination));
    const extra = weight.compare(HEAVY_KG) > 0 ? 1 : 0;
    return Decimal.of(String(1 + regions + extra));
  },
  cannotDispatchShipment: ({ "shipping-status": status, "weight-kg": weight, "origin-postal-code": origin, "destination-postal-code": destination }) =>
    status !== "manifested" || weight === undefined || origin === undefined || destination === undefined,
  cannotStartLocalDelivery: ({ "shipping-status": status }) => status !== "in-transit",
  cannotConfirmDelivery: ({ "shipping-status": status }) => status !== "out-for-delivery",
  cannotReportException: ({ "shipping-status": status }) => status !== "in-transit" && status !== "out-for-delivery",
  cannotResolveException: ({ "shipping-status": status }) => status !== "exception",
};
