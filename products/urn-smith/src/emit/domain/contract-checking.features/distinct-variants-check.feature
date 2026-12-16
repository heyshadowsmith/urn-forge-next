Feature: distinct-variants-check
  True when no file of the set breaks the rule distinct-variants.

  Scenario: A union with no tag of two strings breaks distinct-variants
    When I run "urn:urn-smith:contract-checking:operation:distinct-variants-check" with:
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
            code:
              description: The code of the scenario
              intent: Gives the scenario a code
              type-parameters: none
              type: union
              variants:
                short: string
                long: string
              rules: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A union with no tag of a string and a decimal keeps distinct-variants
    When I run "urn:urn-smith:contract-checking:operation:distinct-variants-check" with:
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
            code:
              description: The code of the scenario
              intent: Gives the scenario a code
              type-parameters: none
              type: union
              variants:
                short: string
                long: decimal
              rules: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A union with no tag of two objects breaks distinct-variants
    When I run "urn:urn-smith:contract-checking:operation:distinct-variants-check" with:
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
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            circle:
              description: The circle of the test
              intent: Gives the test a definition
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:required:
                    properties:
                      - radius
              type: object
              properties:
                radius: decimal
            square:
              description: The square of the test
              intent: Gives the test a definition
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:required:
                    properties:
                      - side
              type: object
              properties:
                side: decimal
                kind: string
            shape:
              description: The shape of the test
              intent: Gives the test a definition
              type-parameters: none
              rules: none
              type: union
              variants:
                circle: urn:acme:billing:definition:circle
                square: urn:acme:billing:definition:square
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A union with no tag of two decimals breaks distinct-variants
    When I run "urn:urn-smith:contract-checking:operation:distinct-variants-check" with:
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
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            circle:
              description: The circle of the test
              intent: Gives the test a definition
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:required:
                    properties:
                      - radius
              type: object
              properties:
                radius: decimal
            square:
              description: The square of the test
              intent: Gives the test a definition
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:required:
                    properties:
                      - side
              type: object
              properties:
                side: decimal
                kind: string
            shape:
              description: The shape of the test
              intent: Gives the test a definition
              type-parameters: none
              rules: none
              type: union
              variants:
                exact: decimal
                rounded: decimal
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A union with no tag of an object, a string and a decimal keeps distinct-variants
    When I run "urn:urn-smith:contract-checking:operation:distinct-variants-check" with:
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
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            circle:
              description: The circle of the test
              intent: Gives the test a definition
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:required:
                    properties:
                      - radius
              type: object
              properties:
                radius: decimal
            square:
              description: The square of the test
              intent: Gives the test a definition
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:required:
                    properties:
                      - side
              type: object
              properties:
                side: decimal
                kind: string
            shape:
              description: The shape of the test
              intent: Gives the test a definition
              type-parameters: none
              rules: none
              type: union
              variants:
                circle: urn:acme:billing:definition:circle
                label: string
                size: decimal
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      true
      """
