Feature: billed-past-draft-check
  An invoice past draft, other than a voided one, has at least one line item
  Keeps an empty document from becoming a receivable, while a draft may start empty

  Scenario: An issued invoice with no line items
    When I check a "urn:acme:invoice-management:definition:invoice" with:
      """
      id: 00000000-0000-0000-0000-000000000000
      order-id: 00000000-0000-0000-0000-000000000000
      customer-id: 00000000-0000-0000-0000-000000000000
      status: issued
      currency: USD
      subtotal-cents: 0
      line-items: []
      tax-rate-percent: 0
      """
    Then the value is refused by "urn:acme:invoice-management:rule:billed-past-draft"

  Scenario: An issued invoice with a line item
    When I run "urn:acme:invoice-management:operation:billed-past-draft-check" with:
      """
      value:
        id: 00000000-0000-0000-0000-000000000000
        order-id: 00000000-0000-0000-0000-000000000000
        customer-id: 00000000-0000-0000-0000-000000000000
        status: issued
        currency: USD
        subtotal-cents: 300
        line-items:
          - item-id: 00000000-0000-0000-0000-000000000000
            description: a
            quantity: 2
            unit-price-cents: 150
        tax-rate-percent: 0
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A draft with no line items
    When I run "urn:acme:invoice-management:operation:billed-past-draft-check" with:
      """
      value:
        id: 00000000-0000-0000-0000-000000000000
        order-id: 00000000-0000-0000-0000-000000000000
        customer-id: 00000000-0000-0000-0000-000000000000
        status: draft
        currency: USD
        subtotal-cents: 0
        line-items: []
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A voided invoice with no line items
    When I run "urn:acme:invoice-management:operation:billed-past-draft-check" with:
      """
      value:
        id: 00000000-0000-0000-0000-000000000000
        order-id: 00000000-0000-0000-0000-000000000000
        customer-id: 00000000-0000-0000-0000-000000000000
        status: voided
        currency: USD
        subtotal-cents: 0
        line-items: []
      """
    Then the output is "result":
      """
      true
      """
