# Shipment Management Features

This directory contains one feature file for each operation of `urn:acme:shipment-management` that is not the check of a rule.

## Contents

- [`calculate-estimated-transit-days.feature`](calculate-estimated-transit-days.feature) runs `calculate-estimated-transit-days` on a light parcel in the same region and a heavy parcel to a far region.
- [`confirm-delivery.feature`](confirm-delivery.feature) runs `confirm-delivery` on a shipment out for delivery, and on a shipment in transit, which it refuses.
- [`dispatch-shipment.feature`](dispatch-shipment.feature) runs `dispatch-shipment` on a manifested shipment with a weight and both postal codes, and on one that lacks one of these and a shipment that is in transit already, which it refuses.
- [`report-exception.feature`](report-exception.feature) runs `report-exception` on a shipment in transit and one out for delivery, and on a delivered shipment, which it refuses.
- [`resolve-exception.feature`](resolve-exception.feature) runs `resolve-exception` on a shipment with an exception, and on a shipment in transit, which it refuses.
- [`start-local-delivery.feature`](start-local-delivery.feature) runs `start-local-delivery` on a shipment in transit, and on a manifested shipment, which it refuses.
