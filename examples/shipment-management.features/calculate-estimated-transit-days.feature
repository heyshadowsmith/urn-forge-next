Feature: calculate-estimated-transit-days
  1, plus the absolute difference between the first digits of the two postal codes, plus 1 more when the weight is over 30 kg.

  Scenario: The same region and a light parcel
    When I run "urn:acme:shipment-management:operation:calculate-estimated-transit-days" with:
      """
      origin-postal-code: "10001"
      destination-postal-code: "12345"
      weight-kg: 30
      """
    Then the output is "result":
      """
      1
      """

  Scenario: A far region and a heavy parcel
    When I run "urn:acme:shipment-management:operation:calculate-estimated-transit-days" with:
      """
      origin-postal-code: "90210"
      destination-postal-code: "10001"
      weight-kg: 30.5
      """
    Then the output is "result":
      """
      10
      """

  Scenario: A far region in the other direction and a light parcel
    When I run "urn:acme:shipment-management:operation:calculate-estimated-transit-days" with:
      """
      origin-postal-code: "10001"
      destination-postal-code: "90210"
      weight-kg: 1
      """
    Then the output is "result":
      """
      9
      """

  Scenario: The lightest parcel
    When I run "urn:acme:shipment-management:operation:calculate-estimated-transit-days" with:
      """
      origin-postal-code: "10001"
      destination-postal-code: "10001"
      weight-kg: 0.01
      """
    Then the output is "result":
      """
      1
      """
