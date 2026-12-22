Feature: cannot-report-exception
  True when the shipment is neither in transit nor out for delivery
  Tells a caller why report-exception refuses a shipment

  Scenario: A shipment in transit
    When I run "urn:acme:shipment-management:operation:cannot-report-exception" with:
      """
      id: 1b9d6bcd-bbfd-4b2d-9b5d-ab8dfbbd4bed
      order-id: 7c9e6679-7425-40de-944b-e07fc1f90ae7
      shipping-status: in-transit
      weight-kg: 2.5
      origin-postal-code: "10001"
      destination-postal-code: "94105"
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A shipment out for delivery
    When I run "urn:acme:shipment-management:operation:cannot-report-exception" with:
      """
      id: 1b9d6bcd-bbfd-4b2d-9b5d-ab8dfbbd4bed
      order-id: 7c9e6679-7425-40de-944b-e07fc1f90ae7
      shipping-status: out-for-delivery
      weight-kg: 2.5
      origin-postal-code: "10001"
      destination-postal-code: "94105"
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A delivered shipment
    When I run "urn:acme:shipment-management:operation:cannot-report-exception" with:
      """
      id: 1b9d6bcd-bbfd-4b2d-9b5d-ab8dfbbd4bed
      order-id: 7c9e6679-7425-40de-944b-e07fc1f90ae7
      shipping-status: delivered
      weight-kg: 2.5
      origin-postal-code: "10001"
      destination-postal-code: "94105"
      """
    Then the output is "result":
      """
      true
      """
