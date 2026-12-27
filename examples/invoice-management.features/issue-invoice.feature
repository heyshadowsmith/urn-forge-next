Feature: issue-invoice
  Makes a draft with line items and a tax rate an issued invoice. Gives the invoice issued
  Turns an editable draft into a binding receivable

  Scenario: A draft with a line item and a tax rate
    When I run "urn:acme:invoice-management:operation:issue-invoice" with:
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

  Scenario: A draft with no line items
    When I run "urn:acme:invoice-management:operation:issue-invoice" with:
      """
      id: 1b9d6bcd-bbfd-4b2d-9b5d-ab8dfbbd4bed
      order-id: 7c9e6679-7425-40de-944b-e07fc1f90ae7
      customer-id: 3f2a1b4c-5d6e-4f70-8a9b-0c1d2e3f4a5b
      status: draft
      currency: USD
      subtotal-cents: 0
      line-items: []
      tax-rate-percent: 8.25
      """
    Then the output is "refused"

  Scenario: A draft with no tax rate
    When I run "urn:acme:invoice-management:operation:issue-invoice" with:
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
      """
    Then the output is "refused"

  Scenario: An invoice that is issued already
    When I run "urn:acme:invoice-management:operation:issue-invoice" with:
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
    Then the output is "refused"
