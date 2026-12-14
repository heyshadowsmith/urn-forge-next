Feature: identifier-property-check
  True when no file of the set breaks the rule identifier-property.

  Scenario: An identifier that is not a required property breaks identifier-property
    When I run "urn:urn-forge:contract-checking:operation:identifier-property-check" with:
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
          definitions:
            line:
              description: The line of the scenario
              intent: Gives the scenario a line
              type-parameters: none
              type: object
              properties:
                sku: string
              identifier: sku
              rules: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: An identifier that is a required string keeps identifier-property
    When I run "urn:urn-forge:contract-checking:operation:identifier-property-check" with:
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
          uses:
            urn:urn-forge:core: 0.1.0
          definitions:
            line:
              description: The line of the scenario
              intent: Gives the scenario a line
              type-parameters: none
              type: object
              properties:
                sku: string
              identifier: sku
              rules:
                - urn:urn-forge:core:rule:required:
                    properties:
                      - sku
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      true
      """
