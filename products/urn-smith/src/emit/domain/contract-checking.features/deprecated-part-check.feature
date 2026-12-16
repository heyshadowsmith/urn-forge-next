Feature: deprecated-part-check
  True when no file of the set breaks the rule deprecated-part.

  Scenario: A definition that names a deprecated part of another contract breaks deprecated-part
    When I run "urn:urn-smith:contract-checking:operation:deprecated-part-check" with:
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
            urn:acme:catalog: 1.0.0
          definitions:
            line:
              description: The line of the scenario
              intent: Gives the scenario a line
              type-parameters: none
              type: urn:acme:catalog:definition:sku
              rules: none
          rules: none
          operations: none
        catalog.contract.yaml: |
          contract:
            namespace: acme
            domain: catalog
            version: 1.0.0
            description: The catalog of a customer
            intent: Gives the scenario a contract to check
            compatibility:
              callers: refuse-unknown
          uses: none
          definitions:
            sku:
              description: The sku of the scenario
              intent: Gives the scenario a sku
              type-parameters: none
              type: string
              deprecated: true
              rules: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A definition that names a part of another contract in use keeps deprecated-part
    When I run "urn:urn-smith:contract-checking:operation:deprecated-part-check" with:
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
            urn:acme:catalog: 1.0.0
          definitions:
            line:
              description: The line of the scenario
              intent: Gives the scenario a line
              type-parameters: none
              type: urn:acme:catalog:definition:sku
              rules: none
          rules: none
          operations: none
        catalog.contract.yaml: |
          contract:
            namespace: acme
            domain: catalog
            version: 1.0.0
            description: The catalog of a customer
            intent: Gives the scenario a contract to check
            compatibility:
              callers: refuse-unknown
          uses: none
          definitions:
            sku:
              description: The sku of the scenario
              intent: Gives the scenario a sku
              type-parameters: none
              type: string
              rules: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A definition that names a deprecated part of its own contract keeps deprecated-part
    When I run "urn:urn-smith:contract-checking:operation:deprecated-part-check" with:
      """
      value:
        billing.contract.yaml: |
          contract:
            namespace: acme
            domain: billing
            version: 1.0.0
            description: A domain of the test
            intent: Gives the test a contract
            compatibility:
              callers: refuse-unknown
          uses: none
          definitions:
            old:
              description: The old of the test
              intent: Gives the test a definition
              type: string
              type-parameters: none
              rules: none
              deprecated: true
            line:
              description: The line of the test
              intent: Gives the test a definition
              type: urn:acme:billing:definition:old
              type-parameters: none
              rules: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      true
      """
