Feature: taxed-past-draft-check
  An invoice past draft, other than a voided one, has a tax rate
  Collects the tax that the law requires before the invoice goes out

  Scenario: An issued invoice with no tax rate
    When I check a "urn:acme:invoice-management:definition:invoice" with:
      """
      id: 00000000-0000-0000-0000-000000000000
      order-id: 00000000-0000-0000-0000-000000000000
      customer-id: 00000000-0000-0000-0000-000000000000
      status: issued
      currency: USD
      subtotal-cents: 0
      line-items:
        - item-id: 00000000-0000-0000-0000-000000000000
          description: a
          quantity: 1
          unit-price-cents: 0
      """
    Then the value is refused by "urn:acme:invoice-management:rule:taxed-past-draft"

  Scenario: An issued invoice with a tax rate of 0
    When I run "urn:acme:invoice-management:operation:taxed-past-draft-check" with:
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

  Scenario: A draft with no tax rate
    When I run "urn:acme:invoice-management:operation:taxed-past-draft-check" with:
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

  Scenario: A voided invoice with no tax rate
    When I run "urn:acme:invoice-management:operation:taxed-past-draft-check" with:
      """
      value:
        id: 00000000-0000-0000-0000-000000000000
        order-id: 00000000-0000-0000-0000-000000000000
        customer-id: 00000000-0000-0000-0000-000000000000
        status: voided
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
