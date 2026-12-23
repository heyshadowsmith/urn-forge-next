Feature: weighed-past-manifest-check
  A shipment past manifested has a weight
  Keeps a shipment that nobody weighed from moving

  Scenario: A shipment in transit with no weight
    When I check a "urn:acme:shipment-management:definition:shipment" with:
      """
      id: 00000000-0000-0000-0000-000000000000
      order-id: 00000000-0000-0000-0000-000000000000
      shipping-status: in-transit
      origin-postal-code: "00000"
      destination-postal-code: "00000"
      """
    Then the value is refused by "urn:acme:shipment-management:rule:weighed-past-manifest"

  Scenario: A manifested shipment with no weight
    When I run "urn:acme:shipment-management:operation:weighed-past-manifest-check" with:
      """
      value:
        id: 00000000-0000-0000-0000-000000000000
        order-id: 00000000-0000-0000-0000-000000000000
        shipping-status: manifested
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A delivered shipment with a weight
    When I run "urn:acme:shipment-management:operation:weighed-past-manifest-check" with:
      """
      value:
        id: 00000000-0000-0000-0000-000000000000
        order-id: 00000000-0000-0000-0000-000000000000
        shipping-status: delivered
        weight-kg: 2.5
      """
    Then the output is "result":
      """
      true
      """
