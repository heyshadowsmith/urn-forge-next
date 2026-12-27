Feature: report-exception
  Flags a problem with a shipment in transit or out for delivery, such as a failed attempt or damage. Gives the shipment with the status exception
  Stops the normal steps until someone resolves the problem

  Scenario: A shipment in transit
    When I run "urn:acme:shipment-management:operation:report-exception" with:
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
      shipping-status: exception
      weight-kg: 2.5
      origin-postal-code: "10001"
      destination-postal-code: "94105"
      """

  Scenario: A shipment out for delivery
    When I run "urn:acme:shipment-management:operation:report-exception" with:
      """
      id: 1b9d6bcd-bbfd-4b2d-9b5d-ab8dfbbd4bed
      order-id: 7c9e6679-7425-40de-944b-e07fc1f90ae7
      shipping-status: out-for-delivery
      weight-kg: 2.5
      origin-postal-code: "10001"
      destination-postal-code: "94105"
      """
    Then the output is "done":
      """
      id: 1b9d6bcd-bbfd-4b2d-9b5d-ab8dfbbd4bed
      order-id: 7c9e6679-7425-40de-944b-e07fc1f90ae7
      shipping-status: exception
      weight-kg: 2.5
      origin-postal-code: "10001"
      destination-postal-code: "94105"
      """

  Scenario: A delivered shipment
    When I run "urn:acme:shipment-management:operation:report-exception" with:
      """
      id: 1b9d6bcd-bbfd-4b2d-9b5d-ab8dfbbd4bed
      order-id: 7c9e6679-7425-40de-944b-e07fc1f90ae7
      shipping-status: delivered
      weight-kg: 2.5
      origin-postal-code: "10001"
      destination-postal-code: "94105"
      """
    Then the output is "refused"
