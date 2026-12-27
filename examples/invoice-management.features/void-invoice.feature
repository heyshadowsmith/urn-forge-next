Feature: void-invoice
  Cancels a draft or an issued invoice. Gives the invoice voided
  Cancels a billing error and keeps the record for the audit trail

  Scenario: A draft
    When I run "urn:acme:invoice-management:operation:void-invoice" with:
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
    Then the output is "done":
      """
      id: 1b9d6bcd-bbfd-4b2d-9b5d-ab8dfbbd4bed
      order-id: 7c9e6679-7425-40de-944b-e07fc1f90ae7
      customer-id: 3f2a1b4c-5d6e-4f70-8a9b-0c1d2e3f4a5b
      status: voided
      currency: USD
      subtotal-cents: 2500
      line-items:
        - item-id: 7c9e6679-7425-40de-944b-e07fc1f90ae7
          description: Mug
          quantity: 2
          unit-price-cents: 1250
      tax-rate-percent: 8.25
      """

  Scenario: An issued invoice
    When I run "urn:acme:invoice-management:operation:void-invoice" with:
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
    Then the output is "done":
      """
      id: 1b9d6bcd-bbfd-4b2d-9b5d-ab8dfbbd4bed
      order-id: 7c9e6679-7425-40de-944b-e07fc1f90ae7
      customer-id: 3f2a1b4c-5d6e-4f70-8a9b-0c1d2e3f4a5b
      status: voided
      currency: USD
      subtotal-cents: 2500
      line-items:
        - item-id: 7c9e6679-7425-40de-944b-e07fc1f90ae7
          description: Mug
          quantity: 2
          unit-price-cents: 1250
      tax-rate-percent: 8.25
      """

  Scenario: A paid invoice
    When I run "urn:acme:invoice-management:operation:void-invoice" with:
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
    Then the output is "refused"
