Feature: calculate-subtotal
  The sum of quantity times unit-price-cents over the line items, and 0 for no line items.

  Scenario: No line items
    When I run "urn:acme:invoice-management:operation:calculate-subtotal" with:
      """
      line-items: []
      """
    Then the output is "result":
      """
      0
      """

  Scenario: Two line items
    When I run "urn:acme:invoice-management:operation:calculate-subtotal" with:
      """
      line-items:
        - item-id: "00000000-0000-4000-8000-000000000001"
          description: Pens
          quantity: 2
          unit-price-cents: 150
        - item-id: "00000000-0000-4000-8000-000000000002"
          description: Paper
          quantity: 1
          unit-price-cents: 25
      """
    Then the output is "result":
      """
      325
      """
