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

  Scenario: An identifier that names no property breaks identifier-property
    When I run "urn:urn-forge:contract-checking:operation:identifier-property-check" with:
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
            urn:urn-forge:core: 0.1.0
          definitions:
            invoice:
              description: The invoice of the test
              intent: Gives the test a definition
              type-parameters: none
              rules:
                - urn:urn-forge:core:rule:required:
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
                  urn:urn-forge:core:definition:list-of:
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
    When I run "urn:urn-forge:contract-checking:operation:identifier-property-check" with:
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
            urn:urn-forge:core: 0.1.0
          definitions:
            invoice:
              description: The invoice of the test
              intent: Gives the test a definition
              type-parameters: none
              rules:
                - urn:urn-forge:core:rule:required:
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
                  urn:urn-forge:core:definition:list-of:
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
    When I run "urn:urn-forge:contract-checking:operation:identifier-property-check" with:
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
            urn:urn-forge:core: 0.1.0
          definitions:
            invoice:
              description: The invoice of the test
              intent: Gives the test a definition
              type-parameters: none
              rules:
                - urn:urn-forge:core:rule:required:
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
                  urn:urn-forge:core:definition:list-of:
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
    When I run "urn:urn-forge:contract-checking:operation:identifier-property-check" with:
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
            urn:urn-forge:core: 0.1.0
          definitions:
            invoice:
              description: The invoice of the test
              intent: Gives the test a definition
              type-parameters: none
              rules:
                - urn:urn-forge:core:rule:required:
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
                  urn:urn-forge:core:definition:list-of:
                    t: decimal
              identifier: total
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      true
      """
