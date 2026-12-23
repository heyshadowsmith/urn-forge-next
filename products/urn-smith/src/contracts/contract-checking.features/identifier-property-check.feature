Feature: identifier-property-check
  True when no file of the set breaks the rule identifier-property.

  Scenario: An identifier that is not a required property breaks identifier-property
    When I run "urn:urn-smith:contract-checking:operation:identifier-property-check" with:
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
    When I run "urn:urn-smith:contract-checking:operation:identifier-property-check" with:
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
            line:
              description: The line of the scenario
              intent: Gives the scenario a line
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

  Scenario: An identifier that names no property breaks identifier-property
    When I run "urn:urn-smith:contract-checking:operation:identifier-property-check" with:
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
              identifier: numbr
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: An identifier that is a list breaks identifier-property
    When I run "urn:urn-smith:contract-checking:operation:identifier-property-check" with:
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
              identifier: lines
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: An identifier that is not required breaks identifier-property
    When I run "urn:urn-smith:contract-checking:operation:identifier-property-check" with:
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
              identifier: note
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: An identifier that is a required decimal keeps identifier-property
    When I run "urn:urn-smith:contract-checking:operation:identifier-property-check" with:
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
              identifier: total
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A definition with no identifier keeps identifier-property
    When I run "urn:urn-smith:contract-checking:operation:identifier-property-check" with:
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
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      true
      """
