Feature: unique-domain-check
  True when no file of the set breaks the rule unique-domain.

  Scenario: Two contracts with one domain break unique-domain
    When I run "urn:urn-smith:contract-checking:operation:unique-domain-check" with:
      """
      value:
        a/ledger.contract.yaml: |
          contract:
            namespace: acme
            domain: ledger
            version: 1.0.0
            description: The ledger of a customer
            intent: Gives the scenario a contract to check
            compatibility:
              callers: refuse-unknown
          uses: none
          definitions: none
          rules: none
          operations: none
        b/ledger.contract.yaml: |
          contract:
            namespace: other
            domain: ledger
            version: 1.0.0
            description: The ledger of a customer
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

  Scenario: Two contracts with two domains keep unique-domain
    When I run "urn:urn-smith:contract-checking:operation:unique-domain-check" with:
      """
      value:
        ledger.contract.yaml: |
          contract:
            namespace: acme
            domain: ledger
            version: 1.0.0
            description: The ledger of a customer
            intent: Gives the scenario a contract to check
            compatibility:
              callers: refuse-unknown
          uses: none
          definitions: none
          rules: none
          operations: none
        billing.contract.yaml: |
          contract:
            namespace: acme
            domain: billing
            version: 1.0.0
            description: The ledger of a customer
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
