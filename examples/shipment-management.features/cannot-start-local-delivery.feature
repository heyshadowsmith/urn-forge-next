Feature: cannot-start-local-delivery
  True when the shipment is not in transit
  Tells a caller why start-local-delivery refuses a shipment

  Scenario: A shipment in transit
    When I run "urn:acme:shipment-management:operation:cannot-start-local-delivery" with:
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

  Scenario: A manifested shipment
    When I run "urn:acme:shipment-management:operation:cannot-start-local-delivery" with:
      """
      id: 1b9d6bcd-bbfd-4b2d-9b5d-ab8dfbbd4bed
      order-id: 7c9e6679-7425-40de-944b-e07fc1f90ae7
      shipping-status: manifested
      weight-kg: 2.5
      origin-postal-code: "10001"
      destination-postal-code: "94105"
      """
    Then the output is "result":
      """
      true
      """
