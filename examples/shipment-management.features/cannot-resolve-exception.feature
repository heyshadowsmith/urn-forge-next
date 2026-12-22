Feature: cannot-resolve-exception
  True when the status of the shipment is not exception
  Tells a caller why resolve-exception refuses a shipment

  Scenario: A shipment with an exception
    When I run "urn:acme:shipment-management:operation:cannot-resolve-exception" with:
      """
      id: 1b9d6bcd-bbfd-4b2d-9b5d-ab8dfbbd4bed
      order-id: 7c9e6679-7425-40de-944b-e07fc1f90ae7
      shipping-status: exception
      weight-kg: 2.5
      origin-postal-code: "10001"
      destination-postal-code: "94105"
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A shipment in transit
    When I run "urn:acme:shipment-management:operation:cannot-resolve-exception" with:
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
      true
      """
