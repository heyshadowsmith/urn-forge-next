Feature: type-with-structure-check
  True when no file of the set breaks the rule type-with-structure.

  Scenario: A property of the type object breaks type-with-structure
    When I run "urn:urn-smith:contract-checking:operation:type-with-structure-check" with:
      """
      value:
        billing.contract.yaml: |
          contract:
            namespace: acme
            domain: billing
            version: 1.0.0
            description: The billing of a customer
            intent: Gives the scenario a contract to check
          uses: none
          definitions:
            order:
              description: A part of the scenario
              intent: Gives the scenario a definition
              type: object
              type-parameters: none
              properties:
                lines: object
              rules: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: Items of the type union break type-with-structure
    When I run "urn:urn-smith:contract-checking:operation:type-with-structure-check" with:
      """
      value:
        billing.contract.yaml: |
          contract:
            namespace: acme
            domain: billing
            version: 1.0.0
            description: The billing of a customer
            intent: Gives the scenario a contract to check
          uses: none
          definitions:
            orders:
              description: A part of the scenario
              intent: Gives the scenario a definition
              type: array
              type-parameters: none
              items: union
              rules: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A definition of the type object with a string property keeps the rule
    When I run "urn:urn-smith:contract-checking:operation:type-with-structure-check" with:
      """
      value:
        billing.contract.yaml: |
          contract:
            namespace: acme
            domain: billing
            version: 1.0.0
            description: The billing of a customer
            intent: Gives the scenario a contract to check
          uses: none
          definitions:
            order:
              description: A part of the scenario
              intent: Gives the scenario a definition
              type: object
              type-parameters: none
              properties:
                code: string
              rules: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      true
      """
