Feature: cannot-void-invoice
  True when the invoice is neither a draft nor issued
  Tells a caller why void-invoice refuses an invoice

  Scenario: A draft
    When I run "urn:acme:invoice-management:operation:cannot-void-invoice" with:
      """
      id: 1b9d6bcd-bbfd-4b2d-9b5d-ab8dfbbd4bed
      order-id: 7c9e6679-7425-40de-944b-e07fc1f90ae7
      customer-id: 3f2a1b4c-5d6e-4f70-8a9b-0c1d2e3f4a5b
      status: draft
      currency: USD
      subtotal-cents: 2500
      line-items:
        - item-id: 7c9e6679-7425-40de-944b-e07fc1f90ae7
          description: Mug
          quantity: 2
          unit-price-cents: 1250
      tax-rate-percent: 8.25
      """
    Then the output is "result":
      """
      false
      """

  Scenario: An issued invoice
    When I run "urn:acme:invoice-management:operation:cannot-void-invoice" with:
      """
      id: 1b9d6bcd-bbfd-4b2d-9b5d-ab8dfbbd4bed
      order-id: 7c9e6679-7425-40de-944b-e07fc1f90ae7
      customer-id: 3f2a1b4c-5d6e-4f70-8a9b-0c1d2e3f4a5b
      status: issued
      currency: USD
      subtotal-cents: 2500
      line-items:
        - item-id: 7c9e6679-7425-40de-944b-e07fc1f90ae7
          description: Mug
          quantity: 2
          unit-price-cents: 1250
      tax-rate-percent: 8.25
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A paid invoice
    When I run "urn:acme:invoice-management:operation:cannot-void-invoice" with:
      """
      id: 1b9d6bcd-bbfd-4b2d-9b5d-ab8dfbbd4bed
      order-id: 7c9e6679-7425-40de-944b-e07fc1f90ae7
      customer-id: 3f2a1b4c-5d6e-4f70-8a9b-0c1d2e3f4a5b
      status: paid
      currency: USD
      subtotal-cents: 2500
      line-items:
        - item-id: 7c9e6679-7425-40de-944b-e07fc1f90ae7
          description: Mug
          quantity: 2
          unit-price-cents: 1250
      tax-rate-percent: 8.25
      """
    Then the output is "result":
      """
      true
      """
