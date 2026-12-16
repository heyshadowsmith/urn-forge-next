Feature: parse-rule-in-core-check
  True when no file of the set breaks the rule parse-rule-in-core.

  Scenario: A rule with no check outside the core breaks parse-rule-in-core
    When I run "urn:urn-smith:contract-checking:operation:parse-rule-in-core-check" with:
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
          rules:
            settled:
              description: The bill is settled
              intent: Gives the scenario a rule to check
              applies-to: none
              check: none
              failure-message: Must be settled
              fix: Settle the bill
              severity: error
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A rule with a check keeps parse-rule-in-core
    When I run "urn:urn-smith:contract-checking:operation:parse-rule-in-core-check" with:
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
          rules:
            settled:
              description: The bill is settled
              intent: Gives the scenario a rule to check
              applies-to: 
                - map
              check: urn:acme:billing:operation:settled-check
              failure-message: Must be settled
              fix: Settle the bill
              severity: error
          operations: none
      """
    Then the output is "result":
      """
      true
      """
