Feature: cannot-dispatch-shipment
  True when the shipment is not manifested, has no weight or lacks one of its two postal codes
  Tells a caller why dispatch-shipment refuses a shipment

  Scenario: A manifested shipment with a weight and both postal codes
    When I run "urn:acme:shipment-management:operation:cannot-dispatch-shipment" with:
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
      false
      """

  Scenario: A shipment with no weight
    When I run "urn:acme:shipment-management:operation:cannot-dispatch-shipment" with:
      """
      id: 1b9d6bcd-bbfd-4b2d-9b5d-ab8dfbbd4bed
      order-id: 7c9e6679-7425-40de-944b-e07fc1f90ae7
      shipping-status: manifested
      origin-postal-code: "10001"
      destination-postal-code: "94105"
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A shipment with no origin postal code
    When I run "urn:acme:shipment-management:operation:cannot-dispatch-shipment" with:
      """
      id: 1b9d6bcd-bbfd-4b2d-9b5d-ab8dfbbd4bed
      order-id: 7c9e6679-7425-40de-944b-e07fc1f90ae7
      shipping-status: manifested
      weight-kg: 2.5
      destination-postal-code: "94105"
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A shipment with no destination postal code
    When I run "urn:acme:shipment-management:operation:cannot-dispatch-shipment" with:
      """
      id: 1b9d6bcd-bbfd-4b2d-9b5d-ab8dfbbd4bed
      order-id: 7c9e6679-7425-40de-944b-e07fc1f90ae7
      shipping-status: manifested
      weight-kg: 2.5
      origin-postal-code: "10001"
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A shipment that is in transit already
    When I run "urn:acme:shipment-management:operation:cannot-dispatch-shipment" with:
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
