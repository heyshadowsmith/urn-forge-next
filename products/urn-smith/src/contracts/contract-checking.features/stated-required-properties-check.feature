Feature: stated-required-properties-check
  True when no file of the set breaks the rule stated-required-properties.

  Scenario: An object with no rule breaks stated-required-properties
    When I run "urn:urn-smith:contract-checking:operation:stated-required-properties-check" with:
      """
      value:
        kennel.contract.yaml: |
          contract:
            namespace: acme
            domain: kennel
            version: 1.0.0
            description: The dogs of a kennel
            intent: Gives the scenario a contract to check
          uses: none
          definitions:
            dog:
              description: A dog of the kennel
              intent: Gives the scenario an object
              type: object
              type-parameters: none
              properties:
                name: string
                size: string
              rules: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: An object with only another rule breaks stated-required-properties
    When I run "urn:urn-smith:contract-checking:operation:stated-required-properties-check" with:
      """
      value:
        kennel.contract.yaml: |
          contract:
            namespace: acme
            domain: kennel
            version: 1.0.0
            description: The dogs of a kennel
            intent: Gives the scenario a contract to check
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            dog:
              description: A dog of the kennel
              intent: Gives the scenario an object
              type: object
              type-parameters: none
              properties:
                name: string
                size: string
              rules:
                - urn:urn-smith:core:rule:at-least-entries:
                    count: 1
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: An object that names a required property keeps stated-required-properties
    When I run "urn:urn-smith:contract-checking:operation:stated-required-properties-check" with:
      """
      value:
        kennel.contract.yaml: |
          contract:
            namespace: acme
            domain: kennel
            version: 1.0.0
            description: The dogs of a kennel
            intent: Gives the scenario a contract to check
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            dog:
              description: A dog of the kennel
              intent: Gives the scenario an object
              type: object
              type-parameters: none
              properties:
                name: string
                size: string
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - name
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      true
      """

  Scenario: An object that says none of its properties is required keeps stated-required-properties
    When I run "urn:urn-smith:contract-checking:operation:stated-required-properties-check" with:
      """
      value:
        kennel.contract.yaml: |
          contract:
            namespace: acme
            domain: kennel
            version: 1.0.0
            description: The dogs of a kennel
            intent: Gives the scenario a contract to check
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            dog:
              description: A dog of the kennel
              intent: Gives the scenario an object
              type: object
              type-parameters: none
              properties:
                name: string
                size: string
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A definition that narrows another object keeps stated-required-properties
    When I run "urn:urn-smith:contract-checking:operation:stated-required-properties-check" with:
      """
      value:
        kennel.contract.yaml: |
          contract:
            namespace: acme
            domain: kennel
            version: 1.0.0
            description: The dogs of a kennel
            intent: Gives the scenario a contract to check
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            dog:
              description: A dog of the kennel
              intent: Gives the scenario an object
              type: object
              type-parameters: none
              properties:
                name: string
                size: string
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - name
            named-dog:
              description: A dog with a name
              intent: Gives the scenario a definition that narrows an object
              type: urn:acme:kennel:definition:dog
              type-parameters: none
              rules: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      true
      """
