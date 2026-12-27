Feature: dispatch-shipment
  Hands a manifested shipment with a weight and both postal codes to the carrier. Gives the shipment in-transit
  Gives the shipment to a carrier only after its weight and route are known

  Scenario: A manifested shipment with a weight and both postal codes
    When I run "urn:acme:shipment-management:operation:dispatch-shipment" with:
      """
      id: 1b9d6bcd-bbfd-4b2d-9b5d-ab8dfbbd4bed
      order-id: 7c9e6679-7425-40de-944b-e07fc1f90ae7
      shipping-status: manifested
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

  Scenario: A shipment with no weight
    When I run "urn:acme:shipment-management:operation:dispatch-shipment" with:
      """
      id: 1b9d6bcd-bbfd-4b2d-9b5d-ab8dfbbd4bed
      order-id: 7c9e6679-7425-40de-944b-e07fc1f90ae7
      shipping-status: manifested
      origin-postal-code: "10001"
      destination-postal-code: "94105"
      """
    Then the output is "refused"

  Scenario: A shipment with no origin postal code
    When I run "urn:acme:shipment-management:operation:dispatch-shipment" with:
      """
      id: 1b9d6bcd-bbfd-4b2d-9b5d-ab8dfbbd4bed
      order-id: 7c9e6679-7425-40de-944b-e07fc1f90ae7
      shipping-status: manifested
      weight-kg: 2.5
      destination-postal-code: "94105"
      """
    Then the output is "refused"

  Scenario: A shipment with no destination postal code
    When I run "urn:acme:shipment-management:operation:dispatch-shipment" with:
      """
      id: 1b9d6bcd-bbfd-4b2d-9b5d-ab8dfbbd4bed
      order-id: 7c9e6679-7425-40de-944b-e07fc1f90ae7
      shipping-status: manifested
      weight-kg: 2.5
      origin-postal-code: "10001"
      """
    Then the output is "refused"

  Scenario: A shipment that is in transit already
    When I run "urn:acme:shipment-management:operation:dispatch-shipment" with:
      """
      id: 1b9d6bcd-bbfd-4b2d-9b5d-ab8dfbbd4bed
      order-id: 7c9e6679-7425-40de-944b-e07fc1f90ae7
      shipping-status: in-transit
      weight-kg: 2.5
      origin-postal-code: "10001"
      destination-postal-code: "94105"
      """
    Then the output is "refused"
