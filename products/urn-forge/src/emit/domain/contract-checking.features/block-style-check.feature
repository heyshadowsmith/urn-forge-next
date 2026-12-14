Feature: block-style-check
  True when no file of the set breaks the rule block-style.

  Scenario: A section in flow style breaks block-style
    When I run "urn:urn-forge:contract-checking:operation:block-style-check" with:
      """
      value:
        billing.contract.yaml: |
          contract:
            namespace: acme
            domain: billing
            version: 1.0.0
            description: The billing of a customer
            intent: Gives the scenario a contract to check
            compatibility:
              callers: refuse-unknown
          uses: {}
          definitions: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A section that is none keeps block-style
    When I run "urn:urn-forge:contract-checking:operation:block-style-check" with:
      """
      value:
        billing.contract.yaml: |
          contract:
            namespace: acme
            domain: billing
            version: 1.0.0
            description: The billing of a customer
            intent: Gives the scenario a contract to check
            compatibility:
              callers: refuse-unknown
          uses: none
          definitions: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      true
      """
