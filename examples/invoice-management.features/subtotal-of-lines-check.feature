Feature: subtotal-of-lines-check
  The subtotal of an invoice is the exact sum of quantity times unit price over its line items
  Stops rounding drift between the itemized lines and the subtotal

  Scenario: A subtotal of 1 cent with no line items
    When I check a "urn:acme:invoice-management:definition:invoice" with:
      """
      id: 00000000-0000-0000-0000-000000000000
      order-id: 00000000-0000-0000-0000-000000000000
      customer-id: 00000000-0000-0000-0000-000000000000
      status: draft
      currency: USD
      subtotal-cents: 1
      line-items: []
      tax-rate-percent: 0
      """
    Then the value is refused by "urn:acme:invoice-management:rule:subtotal-of-lines"

  Scenario: A subtotal that is the sum of the line items
    When I run "urn:acme:invoice-management:operation:subtotal-of-lines-check" with:
      """
      value:
        id: 00000000-0000-0000-0000-000000000000
        order-id: 00000000-0000-0000-0000-000000000000
        customer-id: 00000000-0000-0000-0000-000000000000
        status: draft
        currency: USD
        subtotal-cents: 300
        line-items:
          - item-id: 00000000-0000-0000-0000-000000000000
            description: a
            quantity: 2
            unit-price-cents: 150
      """
    Then the output is "result":
      """
      true
      """
