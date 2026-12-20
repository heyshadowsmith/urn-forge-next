Feature: finite-definition-check
  True when no file of the set breaks the rule finite-definition.

  Scenario: An object that needs itself breaks finite-definition
    When I run "urn:urn-smith:contract-checking:operation:finite-definition-check" with:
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
            urn:urn-smith:core: 0.1.0
          definitions:
            node:
              description: The node of the scenario
              intent: Gives the scenario a node
              type-parameters: none
              type: object
              properties:
                next: urn:acme:billing:definition:node
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - next
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: An object that may end the chain keeps finite-definition
    When I run "urn:urn-smith:contract-checking:operation:finite-definition-check" with:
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
            urn:urn-smith:core: 0.1.0
          definitions:
            node:
              description: The node of the scenario
              intent: Gives the scenario a node
              type-parameters: none
              type: object
              properties:
                next: urn:acme:billing:definition:node
                label: string
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - label
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      true
      """

  Scenario: An object with a list of itself keeps finite-definition
    When I run "urn:urn-smith:contract-checking:operation:finite-definition-check" with:
      """
      value:
        billing.contract.yaml: |
          contract:
            namespace: acme
            domain: billing
            version: 1.0.0
            description: The invoices of a customer
            intent: Bills each customer once for each order
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            node:
              description: The node of the test
              intent: Gives the test a part
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - children
              type: object
              properties:
                children:
                  urn:urn-smith:core:definition:list-of:
                    t: urn:acme:billing:definition:node
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      true
      """

  Scenario: An object that needs a union with a leaf keeps finite-definition
    When I run "urn:urn-smith:contract-checking:operation:finite-definition-check" with:
      """
      value:
        billing.contract.yaml: |
          contract:
            namespace: acme
            domain: billing
            version: 1.0.0
            description: The invoices of a customer
            intent: Bills each customer once for each order
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            node:
              description: The node of the test
              intent: Gives the test a part
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - child
              type: object
              properties:
                child: urn:acme:billing:definition:tree
            tree:
              description: The tree of the test
              intent: Gives the test a part
              type-parameters: none
              rules: none
              type: union
              variants:
                node: urn:acme:billing:definition:node
                leaf: string
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      true
      """
