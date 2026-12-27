Feature: resolve-exception
  Returns a shipment to transit once its problem is resolved. Gives the shipment in-transit
  Lets a shipment with a problem that someone can fix go back to the normal steps

  Scenario: A shipment with an exception
    When I run "urn:acme:shipment-management:operation:resolve-exception" with:
      """
      id: 1b9d6bcd-bbfd-4b2d-9b5d-ab8dfbbd4bed
      order-id: 7c9e6679-7425-40de-944b-e07fc1f90ae7
      shipping-status: exception
      weight-kg: 2.5
      origin-postal-code: "10001"
      destination-postal-code: "94105"
      """
    Then the output is "done":
      """
      id: 1b9d6bcd-bbfd-4b2d-9b5d-ab8dfbbd4bed
      order-id: 7c9e6679-7425-40de-944b-e07fc1f90ae7
      shipping-status: in-transit
      weight-kg: 2.5
      origin-postal-code: "10001"
      destination-postal-code: "94105"
      """

  Scenario: A shipment in transit
    When I run "urn:acme:shipment-management:operation:resolve-exception" with:
      """
      id: 1b9d6bcd-bbfd-4b2d-9b5d-ab8dfbbd4bed
      order-id: 7c9e6679-7425-40de-944b-e07fc1f90ae7
      shipping-status: in-transit
      weight-kg: 2.5
      origin-postal-code: "10001"
      destination-postal-code: "94105"
      """
    Then the output is "refused"
