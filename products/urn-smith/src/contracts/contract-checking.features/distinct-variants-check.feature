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
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            circle:
              description: The circle of the test
              intent: Gives the test a definition
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:required-properties:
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
                - urn:urn-smith:core:rule:required-properties:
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
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            circle:
              description: The circle of the test
              intent: Gives the test a definition
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:required-properties:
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
                - urn:urn-smith:core:rule:required-properties:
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
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            circle:
              description: The circle of the test
              intent: Gives the test a definition
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:required-properties:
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
                - urn:urn-smith:core:rule:required-properties:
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

  Scenario: A union with no tag of two type parameters keeps distinct-variants
    When I run "urn:urn-smith:contract-checking:operation:distinct-variants-check" with:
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
            pick:
              description: A part of the lab
              intent: Gives the scenario a part
              type: union
              type-parameters:
                t: any
                u: any
              variants:
                left: t
                right: u
              rules: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A union with no tag that a variant of a variant names again breaks distinct-variants
    When I run "urn:urn-smith:contract-checking:operation:distinct-variants-check" with:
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
            value:
              description: A part of the lab
              intent: Gives the scenario a part
              type: union
              type-parameters: none
              variants:
                text: string
                more: urn:acme:lab:definition:more
              rules: none
            more:
              description: A part of the lab
              intent: Gives the scenario a part
              type: union
              type-parameters: none
              variants:
                number: decimal
                value: urn:acme:lab:definition:nested
              rules: none
            nested:
              description: A part of the lab
              intent: Gives the scenario a part
              type: union
              type-parameters: none
              variants:
                flag: boolean
                more: urn:acme:lab:definition:more
              rules: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A union with no tag of a text and a union that holds a text and a number breaks distinct-variants
    When I run "urn:urn-smith:contract-checking:operation:distinct-variants-check" with:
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
            value:
              description: A part of the lab
              intent: Gives the scenario a part
              type: union
              type-parameters: none
              variants:
                text: string
                more: urn:acme:lab:definition:more
              rules: none
            more:
              description: A part of the lab
              intent: Gives the scenario a part
              type: union
              type-parameters: none
              variants:
                text: string
                number: decimal
              rules: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A union with no tag of an object and a map breaks distinct-variants
    When I run "urn:urn-smith:contract-checking:operation:distinct-variants-check" with:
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
            line:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                label: string
              rules: none
            value:
              description: A part of the lab
              intent: Gives the scenario a part
              type: union
              type-parameters: none
              variants:
                line: urn:acme:lab:definition:line
                names:
                  urn:urn-smith:core:definition:map-of:
                    t: string
              rules: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A union with a tag of two objects keeps distinct-variants
    When I run "urn:urn-smith:contract-checking:operation:distinct-variants-check" with:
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
            line:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                label: string
              rules: none
            page:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                title: string
              rules: none
            value:
              description: A part of the lab
              intent: Gives the scenario a part
              type: union
              type-parameters: none
              variants:
                line: urn:acme:lab:definition:line
                page: urn:acme:lab:definition:page
              tag: kind
              rules: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      true
      """
