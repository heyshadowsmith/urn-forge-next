Feature: domain-matches-file-check
  True when no file of the set breaks the rule domain-matches-file.

  Scenario: A file named after another domain breaks domain-matches-file
    When I run "urn:urn-smith:contract-checking:operation:domain-matches-file-check" with:
      """
      value:
        invoice.contract.yaml: |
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
      false
      """

  Scenario: A file named after its domain keeps domain-matches-file
    When I run "urn:urn-smith:contract-checking:operation:domain-matches-file-check" with:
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
