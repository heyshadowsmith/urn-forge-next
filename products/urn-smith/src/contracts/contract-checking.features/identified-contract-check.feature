Feature: identified-contract-check
  True when no file of the set breaks the rule identified-contract.

  Scenario: A definition that identifies a contract with no identifier breaks identified-contract
    When I run "urn:urn-smith:contract-checking:operation:identified-contract-check" with:
      """
      value:
        billing.contract.yaml: |
          contract:
            namespace: acme
            domain: billing
            version: 1.0.0
            description: The billing of a customer
            intent: Gives the scenario a contract to check
          uses:
            urn:acme:catalog: 1.0.0
          definitions:
            line:
              description: The line of the scenario
              intent: Gives the scenario a line
              type-parameters: none
              type: urn:acme:catalog:definition:sku
              rules: none
            code:
              description: The code of the scenario
              intent: Gives the scenario a code
              type-parameters: none
              type: string
              identifies: urn:acme:catalog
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
      false
      """

  Scenario: A definition that identifies a contract with an identifier keeps identified-contract
    When I run "urn:urn-smith:contract-checking:operation:identified-contract-check" with:
      """
      value:
        billing.contract.yaml: |
          contract:
            namespace: acme
            domain: billing
            version: 1.0.0
            description: The billing of a customer
            intent: Gives the scenario a contract to check
          uses:
            urn:acme:catalog: 1.0.0
          definitions:
            line:
              description: The line of the scenario
              intent: Gives the scenario a line
              type-parameters: none
              type: urn:acme:catalog:definition:product
              rules: none
            code:
              description: The code of the scenario
              intent: Gives the scenario a code
              type-parameters: none
              type: string
              identifies: urn:acme:catalog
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
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            product:
              description: The product of the scenario
              intent: Gives the scenario a product
              type-parameters: none
              type: object
              properties:
                sku: string
              identifier: sku
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - sku
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A definition that identifies a contract that uses does not list breaks identified-contract
    When I run "urn:urn-smith:contract-checking:operation:identified-contract-check" with:
      """
      value:
        billing.contract.yaml: |
          contract:
            namespace: acme
            domain: billing
            version: 1.0.0
            description: A domain of the test
            intent: Gives the test a contract
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            invoice:
              description: The invoice of the test
              intent: Gives the test a definition
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - number
                      - total
                      - lines
              type: object
              properties:
                number: string
                total: decimal
                note: string
                lines:
                  urn:urn-smith:core:definition:list-of:
                    t: decimal
              identifier: number
            customer-id:
              description: The customer-id of the test
              intent: Gives the test a definition
              type-parameters: none
              rules: none
              type: string
              identifies: urn:acme:customers
          rules: none
          operations: none
        customers.contract.yaml: |
          contract:
            namespace: acme
            domain: customers
            version: 1.0.0
            description: A domain of the test
            intent: Gives the test a contract
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            customer:
              description: The customer of the test
              intent: Gives the test a definition
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - number
                      - tags
              type: object
              properties:
                number: string
                note: string
                tags:
                  urn:urn-smith:core:definition:list-of:
                    t: string
              identifier: number
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A definition that identifies this contract keeps identified-contract
    When I run "urn:urn-smith:contract-checking:operation:identified-contract-check" with:
      """
      value:
        billing.contract.yaml: |
          contract:
            namespace: acme
            domain: billing
            version: 1.0.0
            description: A domain of the test
            intent: Gives the test a contract
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            invoice:
              description: The invoice of the test
              intent: Gives the test a definition
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - number
                      - total
                      - lines
              type: object
              properties:
                number: string
                total: decimal
                note: string
                lines:
                  urn:urn-smith:core:definition:list-of:
                    t: decimal
              identifier: number
            invoice-id:
              description: The invoice-id of the test
              intent: Gives the test a definition
              type-parameters: none
              rules: none
              type: string
              identifies: urn:acme:billing
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A definition that identifies a contract in uses with no file keeps identified-contract
    When I run "urn:urn-smith:contract-checking:operation:identified-contract-check" with:
      """
      value:
        lab.contract.yaml: |
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The lab of a customer
            intent: Gives the scenario a contract to check
          uses:
            urn:acme:stock: 1.0.0
          definitions:
            line:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                label: string
              identifies: urn:acme:stock
              rules: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      true
      """
