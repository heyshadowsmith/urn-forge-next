Feature: start-local-delivery
  Gives a shipment in transit to the local courier. Gives the shipment out-for-delivery
  Marks the hand-off to the courier of the last mile

  Scenario: A shipment in transit
    When I run "urn:acme:shipment-management:operation:start-local-delivery" with:
      """
      id: 1b9d6bcd-bbfd-4b2d-9b5d-ab8dfbbd4bed
      order-id: 7c9e6679-7425-40de-944b-e07fc1f90ae7
      shipping-status: in-transit
      weight-kg: 2.5
      origin-postal-code: "10001"
      destination-postal-code: "94105"
      """
    Then the output is "done":
      """
      id: 1b9d6bcd-bbfd-4b2d-9b5d-ab8dfbbd4bed
      order-id: 7c9e6679-7425-40de-944b-e07fc1f90ae7
      shipping-status: out-for-delivery
      weight-kg: 2.5
      origin-postal-code: "10001"
      destination-postal-code: "94105"
      """

  Scenario: A manifested shipment
    When I run "urn:acme:shipment-management:operation:start-local-delivery" with:
      """
      id: 1b9d6bcd-bbfd-4b2d-9b5d-ab8dfbbd4bed
      order-id: 7c9e6679-7425-40de-944b-e07fc1f90ae7
      shipping-status: manifested
      weight-kg: 2.5
      origin-postal-code: "10001"
      destination-postal-code: "94105"
      """
    Then the output is "refused"
