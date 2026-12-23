# Shipment Management Features

This directory contains one feature file for each operation of `urn:acme:shipment-management` that is not the check of a rule, and one for each rule.

## Contents

- [`calculate-estimated-transit-days.feature`](calculate-estimated-transit-days.feature) runs `calculate-estimated-transit-days` on a light parcel in the same region, and on a heavy and a light parcel to a far region.
- [`cannot-confirm-delivery.feature`](cannot-confirm-delivery.feature) runs `cannot-confirm-delivery` on the inputs of `confirm-delivery`, and expects true for each one that `confirm-delivery` refuses.
- [`cannot-dispatch-shipment.feature`](cannot-dispatch-shipment.feature) runs `cannot-dispatch-shipment` on the inputs of `dispatch-shipment`, and expects true for each one that `dispatch-shipment` refuses.
- [`cannot-report-exception.feature`](cannot-report-exception.feature) runs `cannot-report-exception` on the inputs of `report-exception`, and expects true for each one that `report-exception` refuses.
- [`cannot-resolve-exception.feature`](cannot-resolve-exception.feature) runs `cannot-resolve-exception` on the inputs of `resolve-exception`, and expects true for each one that `resolve-exception` refuses.
- [`cannot-start-local-delivery.feature`](cannot-start-local-delivery.feature) runs `cannot-start-local-delivery` on the inputs of `start-local-delivery`, and expects true for each one that `start-local-delivery` refuses.
- [`confirm-delivery.feature`](confirm-delivery.feature) runs `confirm-delivery` on a shipment out for delivery, and on a shipment in transit, which it refuses.
- [`dispatch-shipment.feature`](dispatch-shipment.feature) runs `dispatch-shipment` on a manifested shipment with a weight and both postal codes, and on one that lacks one of these and a shipment that is in transit already, which it refuses.
- [`report-exception.feature`](report-exception.feature) runs `report-exception` on a shipment in transit and one out for delivery, and on a delivered shipment, which it refuses.
- [`resolve-exception.feature`](resolve-exception.feature) runs `resolve-exception` on a shipment with an exception, and on a shipment in transit, which it refuses.
- [`start-local-delivery.feature`](start-local-delivery.feature) runs `start-local-delivery` on a shipment in transit, and on a manifested shipment, which it refuses.
- [`weighed-past-manifest-check.feature`](weighed-past-manifest-check.feature) checks that the rule `weighed-past-manifest` refuses a shipment in transit with no weight, and that its check accepts a manifested one with no weight and a delivered one with a weight.
