Feature: string-keys-check
  True when no file of the set breaks the rule string-keys.

  Scenario: A map with decimal keys breaks string-keys
    When I run "urn:urn-smith:contract-checking:operation:string-keys-check" with:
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
            prices:
              description: The prices of the scenario
              intent: Gives the scenario a map
              type: map
              type-parameters: none
              keys: decimal
              values: decimal
              rules: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A map with keys of a definition that narrows a decimal breaks string-keys
    When I run "urn:urn-smith:contract-checking:operation:string-keys-check" with:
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
            code:
              description: The code of the scenario
              intent: Gives the scenario a code
              type: decimal
              type-parameters: none
              rules: none
            prices:
              description: The prices of the scenario
              intent: Gives the scenario a map
              type: map
              type-parameters: none
              keys: urn:acme:billing:definition:code
              values: decimal
              rules: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A map with string keys keeps string-keys
    When I run "urn:urn-smith:contract-checking:operation:string-keys-check" with:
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
            prices:
              description: The prices of the scenario
              intent: Gives the scenario a map
              type: map
              type-parameters: none
              keys: string
              values: decimal
              rules: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A map with keys of a definition that narrows a string keeps string-keys
    When I run "urn:urn-smith:contract-checking:operation:string-keys-check" with:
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
            code:
              description: The code of the scenario
              intent: Gives the scenario a code
              type: string
              type-parameters: none
              rules: none
            prices:
              description: The prices of the scenario
              intent: Gives the scenario a map
              type: map
              type-parameters: none
              keys: urn:acme:billing:definition:code
              values: decimal
              rules: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      true
      """
