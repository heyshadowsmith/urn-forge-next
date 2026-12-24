Feature: known-property-check
  True when no file of the set breaks the rule known-property.

  Scenario: A required property that the object does not have breaks known-property
    When I run "urn:urn-smith:contract-checking:operation:known-property-check" with:
      """
      value:
        lab.contract.yaml: |
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The lab of a customer
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            box:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - height
              properties:
                width: decimal
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A required property that the narrowed object does not have breaks known-property
    When I run "urn:urn-smith:contract-checking:operation:known-property-check" with:
      """
      value:
        lab.contract.yaml: |
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The lab of a customer
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            box:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - width
              properties:
                width: decimal
                depth: decimal
            crate:
              description: A part of the lab
              intent: Gives the scenario a part
              type: urn:acme:lab:definition:box
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - depth
                      - height
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: The required properties of an object and of its narrowing keep known-property
    When I run "urn:urn-smith:contract-checking:operation:known-property-check" with:
      """
      value:
        lab.contract.yaml: |
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The lab of a customer
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            box:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - width
              properties:
                width: decimal
                depth: decimal
            crate:
              description: A part of the lab
              intent: Gives the scenario a part
              type: urn:acme:lab:definition:box
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - depth
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A required property of a string, which has none, keeps known-property
    When I run "urn:urn-smith:contract-checking:operation:known-property-check" with:
      """
      value:
        lab.contract.yaml: |
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The lab of a customer
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            name:
              description: A part of the lab
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - height
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      true
      """
