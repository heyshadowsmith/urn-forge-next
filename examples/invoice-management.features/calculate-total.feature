Feature: calculate-total
  The subtotal plus the tax, where the tax is the subtotal times the rate divided by 100, rounded half away from zero to a whole cent.

  Scenario: No tax
    When I run "urn:acme:invoice-management:operation:calculate-total" with:
      """
      subtotal-cents: 1000
      tax-rate-percent: 0
      """
    Then the output is "result":
      """
      1000
      """

  Scenario: A tax of half a cent rounds up
    When I run "urn:acme:invoice-management:operation:calculate-total" with:
      """
      subtotal-cents: 50
      tax-rate-percent: 1
      """
    Then the output is "result":
      """
      51
      """

  Scenario: A rate with a fraction
    When I run "urn:acme:invoice-management:operation:calculate-total" with:
      """
      subtotal-cents: 1000
      tax-rate-percent: 8.25
      """
    Then the output is "result":
      """
      1083
      """

  Scenario: A tax of 10 percent on a large subtotal
    When I run "urn:acme:invoice-management:operation:calculate-total" with:
      """
      subtotal-cents: 10000
      tax-rate-percent: 10
      """
    Then the output is "result":
      """
      11000
      """

  Scenario: The highest tax rate doubles the subtotal
    When I run "urn:acme:invoice-management:operation:calculate-total" with:
      """
      subtotal-cents: 1000
      tax-rate-percent: 100
      """
    Then the output is "result":
      """
      2000
      """
