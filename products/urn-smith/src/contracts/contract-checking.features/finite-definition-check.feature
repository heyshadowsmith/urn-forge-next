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
                leaf: urn:acme:billing:definition:leaf
            leaf:
              description: The leaf of the test
              intent: Gives the test a part
              type-parameters: none
              rules: none
              type: object
              properties:
                label: string
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A union whose variants all need the union breaks finite-definition
    When I run "urn:urn-smith:contract-checking:operation:finite-definition-check" with:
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
            urn:urn-smith:core: 0.1.0
          definitions:
            tree:
              description: A part of the lab
              intent: Gives the scenario a part
              type: union
              type-parameters: none
              variants:
                left: urn:acme:lab:definition:left
                right: urn:acme:lab:definition:right
              rules: none
            left:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                child: urn:acme:lab:definition:tree
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - child
            right:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                child: urn:acme:lab:definition:tree
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - child
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: An object that needs a text and itself breaks finite-definition
    When I run "urn:urn-smith:contract-checking:operation:finite-definition-check" with:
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
            urn:urn-smith:core: 0.1.0
          definitions:
            node:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                label: string
                next: urn:acme:lab:definition:node
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - label
                      - next
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A definition that narrows a generic object that needs its type argument breaks finite-definition
    When I run "urn:urn-smith:contract-checking:operation:finite-definition-check" with:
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
            urn:urn-smith:core: 0.1.0
          definitions:
            box:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters:
                t: any
              properties:
                item: t
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - item
            loop:
              description: A part of the lab
              intent: Gives the scenario a part
              type:
                urn:acme:lab:definition:box:
                  t: urn:acme:lab:definition:loop
              type-parameters: none
              rules: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: Two definitions that narrow each other keeps finite-definition
    When I run "urn:urn-smith:contract-checking:operation:finite-definition-check" with:
      """
      value:
        lab.contract.yaml: |
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The lab of a customer
            intent: Gives the scenario a contract to check
          uses: none
          definitions:
            left:
              description: A part of the lab
              intent: Gives the scenario a part
              type: urn:acme:lab:definition:right
              type-parameters: none
              rules: none
            right:
              description: A part of the lab
              intent: Gives the scenario a part
              type: urn:acme:lab:definition:left
              type-parameters: none
              rules: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      true
      """
