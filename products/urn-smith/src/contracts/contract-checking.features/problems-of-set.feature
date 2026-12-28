Feature: problems-of-set
  The problems that check finds in a set of contract files, each with its message and its fix.

  Scenario: A correct contract has no problems
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses: none
          definitions:
            a:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              rules: none
              type: string
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A name with an underscore gets the nearest name
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses: none
          definitions:
            my_pair:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              rules: none
              type: string
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/my_pair
        rule: urn:urn-smith:core:rule:matches-pattern
        message: 'Key "my_pair": Must be lowercase words joined by hyphens, such as my-pair'
        fix: Use my-pair
        severity: error
        line: 9
      """

  Scenario: A name with capitals gets the nearest name
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses: none
          definitions:
            readXMLFile:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              rules: none
              type: string
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/readXMLFile
        rule: urn:urn-smith:core:rule:matches-pattern
        message: 'Key "readXMLFile": Must be lowercase words joined by hyphens, such as read-xml-file'
        fix: Use read-xml-file
        severity: error
        line: 9
      """

  Scenario: A name that holds no letter gets an example
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses: none
          definitions:
            _:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              rules: none
              type: string
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/_
        rule: urn:urn-smith:core:rule:matches-pattern
        message: 'Key "_": Must be lowercase words joined by hyphens, such as order-line'
        fix: Write lowercase words joined by hyphens, such as order-line
        severity: error
        line: 9
      """

  Scenario: A name whose nearest form is a reserved word gets an example
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses: none
          definitions:
            Object:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              rules: none
              type: string
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/Object
        rule: urn:urn-smith:core:rule:matches-pattern
        message: 'Key "Object": Must be lowercase words joined by hyphens, such as order-line'
        fix: Write lowercase words joined by hyphens, such as order-line
        severity: error
        line: 9
      """

  Scenario: A namespace with a capital gets the nearest name
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |
          contract:
            namespace: Acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses: none
          definitions:
            a:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              rules: none
              type: string
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /contract/namespace
        rule: urn:urn-smith:core:rule:matches-pattern
        message: Must be lowercase words joined by hyphens, such as acme
        fix: Use acme
        severity: error
        line: 2
        found: Acme
      """

  Scenario: A property with the form of a JSON key tells how to read the key
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses: none
          definitions:
            a:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              rules: none
              type: object
              properties:
                firstName: string
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/a/properties/firstName
        rule: urn:urn-smith:core:rule:matches-pattern
        message: 'Key "firstName": Must be lowercase words joined by hyphens, such as first-name'
        fix: Use first-name; when firstName is a key in JSON, change it to first-name where your code reads the JSON
        severity: error
        line: 16
      """

  Scenario: An identifier with a capital gets the nearest name
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses: none
          definitions:
            a:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              rules: none
              type: object
              properties:
                b: string
              identifier: firstName
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/a/identifier
        rule: urn:urn-smith:core:rule:matches-pattern
        message: Must be lowercase words joined by hyphens, such as first-name
        fix: Use first-name
        severity: error
        line: 17
        found: firstName
      """

  Scenario: A definition that narrows an object cannot have properties and an identifier
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses: none
          definitions:
            base:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              rules: none
              type: object
              properties:
                a: string
            n:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              rules: none
              type: urn:acme:shop:definition:base
              properties:
                c: string
              identifier: c
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/n
        rule: urn:urn-smith:contract-checking:rule:structure-of-an-object
        message: Must not have properties and identifier, because it narrows urn:acme:shop:definition:base and keeps the structure of that definition
        fix: Remove properties and identifier, or make a new definition with the type object
        severity: error
        line: 17
      """

  Scenario: A definition that narrows a list of the core cannot have items
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            n:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              rules: none
              type:
                urn:urn-smith:core:definition:list-of:
                  t: string
              items: string
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/n
        rule: urn:urn-smith:contract-checking:rule:structure-of-an-array
        message: Must not have items, because it narrows urn:urn-smith:core:definition:list-of and keeps the structure of that definition
        fix: Remove items, or make a new definition with the type array
        severity: error
        line: 10
      """

  Scenario: A definition that narrows an object cannot have keys, values and variants
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses: none
          definitions:
            base:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              rules: none
              type: object
              properties:
                a: string
            n:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              rules: none
              type: urn:acme:shop:definition:base
              keys: string
              values: string
              variants:
                a: string
                b: string
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/n
        rule: urn:urn-smith:contract-checking:rule:structure-of-a-map
        message: Must not have keys and values, because it narrows urn:acme:shop:definition:base and keeps the structure of that definition
        fix: Remove keys and values, or make a new definition with the type map
        severity: error
        line: 17
      - file: shop.contract.yaml
        path: /definitions/n
        rule: urn:urn-smith:contract-checking:rule:structure-of-a-union
        message: Must not have variants, because it narrows urn:acme:shop:definition:base and keeps the structure of that definition
        fix: Remove variants, or make a new definition with the type union
        severity: error
        line: 17
      """

  Scenario: A decimal with properties keeps the message of the rule
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses: none
          definitions:
            n:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              rules: none
              type: decimal
              properties:
                c: string
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/n
        rule: urn:urn-smith:contract-checking:rule:structure-of-an-object
        message: Must have the type object, because it has properties
        fix: 'Write type: object in place of type: decimal'
        severity: error
        line: 9
        found: 'type: decimal'
      """

  Scenario: An object with properties none needs a property
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses: none
          definitions:
            a:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              rules: none
              type: object
              properties: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/a/properties
        rule: urn:urn-smith:core:rule:value-fits-type
        message: Must be a map from the name of each property to its type
        fix: Write each property as the example does, or use urn:urn-smith:core:definition:map-of for a value whose keys are not known
        severity: error
        line: 15
        found: none
        example: |-
          properties:
            code: string
            total: decimal
      """

  Scenario: A union with variants none needs variants
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses: none
          definitions:
            a:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              rules: none
              type: union
              variants: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/a/variants
        rule: urn:urn-smith:core:rule:value-fits-type
        message: Must be a map from the name of each variant to an object definition
        fix: Write it in the form of the example
        severity: error
        line: 15
        found: none
        example: |-
          variants:
            card: urn:acme:shop:definition:card-payment
            cash: urn:acme:shop:definition:cash-payment
      """

  Scenario: An object whose properties are a text gets the message of a map
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses: none
          definitions:
            a:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              rules: none
              type: object
              properties: all
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/a/properties
        rule: urn:urn-smith:core:rule:value-fits-type
        message: Must be a map from the name of each property to its type
        fix: Write each property as the example does, or use urn:urn-smith:core:definition:map-of for a value whose keys are not known
        severity: error
        line: 15
        found: all
        example: |-
          properties:
            code: string
            total: decimal
      """

  Scenario: An array with items none keeps the message of its rule
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses: none
          definitions:
            a:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              rules: none
              type: array
              items: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/a/items
        rule: urn:urn-smith:contract-checking:rule:known-part
        message: Must be a type, and none is not one
        fix: Write the type of items, as the example does
        severity: error
        line: 15
        found: none
        example: 'items: string'
      """

  Scenario: A uses that is neither none nor a map is told both
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses: all
          definitions:
            a:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              rules: none
              type: string
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /uses
        rule: urn:urn-smith:core:rule:value-fits-type
        message: Must be none, or a map from the URN of each contract to its version
        fix: Write it in the form of the example
        severity: error
        line: 7
        found: all
        example: |-
          uses:
            urn:urn-smith:core: 0.1.0
      """

  Scenario: An operation with a body learns where the logic goes
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses: none
          definitions: none
          rules: none
          operations:
            size:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              input: string
              rules: none
              outputs:
                - result:
                    value: string
                    rules: none
                    when: always
              body: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /operations/size/body
        rule: urn:urn-smith:core:rule:known-key
        message: Must not have a body, because a contract holds no implementation
        fix: Remove body, and write the logic of the operation in the implementation
        severity: error
        line: 22
      """

  Scenario: A guard that is not the URN of an operation learns what a guard is
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses: none
          definitions: none
          rules: none
          operations:
            size:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              input: string
              rules: none
              outputs:
                - result:
                    value: string
                    rules: none
                    when: size > 1
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /operations/size/outputs/0/result/when
        rule: urn:urn-smith:core:rule:matches-pattern
        message: Must be always, otherwise or the URN of an operation that exists
        fix: Declare an operation with the input of size and one output, a boolean, then write its URN here
        severity: error
        line: 21
        found: size > 1
        example: 'when: urn:acme:shop:operation:is-refused'
      """

  Scenario: An operation with a wrong rule list is told what the place takes
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses: none
          definitions: none
          rules: none
          operations:
            size:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              input: string
              rules: all
              outputs:
                - result:
                    value: string
                    rules: none
                    when: always
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /operations/size/rules
        rule: urn:urn-smith:core:rule:value-fits-type
        message: Must be none, or a list of rule uses, each with a dash
        fix: Write it in the form of the example
        severity: error
        line: 16
        found: all
        example: |-
          rules:
            - urn:urn-smith:core:rule:at-most-characters:
                count: 200
      """

  Scenario: An output with a wrong rule list is told what the place takes
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses: none
          definitions: none
          rules: none
          operations:
            size:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              input: string
              rules: none
              outputs:
                - result:
                    value: string
                    rules: all
                    when: always
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /operations/size/outputs/0/result/rules
        rule: urn:urn-smith:core:rule:value-fits-type
        message: Must be none, or a list of rule uses, each with a dash
        fix: Write it in the form of the example
        severity: error
        line: 20
        found: all
        example: |-
          rules:
            - urn:urn-smith:core:rule:at-most-characters:
                count: 200
      """

  Scenario: A parameter that the rule does not take is named
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            n:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-least-bound:
                    bound: 1
                    limit: 2
              type: decimal
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/n/rules/0/urn:urn-smith:core:rule:at-least-bound/limit
        rule: urn:urn-smith:contract-checking:rule:rule-arguments
        message: Must not give limit, because the rule takes only bound
        fix: Remove limit
        severity: error
        line: 17
        found: '2'
      """

  Scenario: A parameter of a rule that takes none is named
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            n:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:distinct-items:
                    count: 1
              type: array
              items: string
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/n/rules/0/urn:urn-smith:core:rule:distinct-items/count
        rule: urn:urn-smith:contract-checking:rule:rule-arguments
        message: Must not give count, because the rule takes no parameters
        fix: Write none in place of the arguments, as the example does
        severity: error
        line: 16
        found: '1'
        example: |-
          rules:
            - urn:urn-smith:core:rule:distinct-items: none
      """

  Scenario: A parameter that is missing is named
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            n:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-least-characters: none
              type: string
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/n/rules/0/urn:urn-smith:core:rule:at-least-characters
        rule: urn:urn-smith:contract-checking:rule:rule-arguments
        message: Must give count, which the rule needs
        fix: Add count with a value
        severity: error
        line: 15
        example: |-
          rules:
            - urn:urn-smith:core:rule:at-least-characters:
                count: 10
      """

  Scenario: An argument that must be a decimal is named
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            n:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-least-bound:
                    bound: high
              type: decimal
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/n/rules/0/urn:urn-smith:core:rule:at-least-bound/bound
        rule: urn:urn-smith:contract-checking:rule:rule-arguments
        message: Must be a decimal for the parameter bound
        fix: Write a number for bound
        severity: error
        line: 16
        found: high
        example: |-
          rules:
            - urn:urn-smith:core:rule:at-least-bound:
                bound: 10
      """

  Scenario: An item that must be a string is named
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            n:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:one-of-choices:
                    choices:
                      - a
                      - 2
              type: string
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/n/rules/0/urn:urn-smith:core:rule:one-of-choices/choices/1
        rule: urn:urn-smith:contract-checking:rule:rule-arguments
        message: Must be a string for the parameter choices
        fix: Write "2", with quotes
        severity: error
        line: 18
        found: '2'
      """

  Scenario: An object argument with an unknown property and a missing one is told both
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            limit:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - low
                      - high
              type: object
              properties:
                low: decimal
                high: boolean
            input:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - value
                      - limit
              type: object
              properties:
                value: decimal
                limit: urn:acme:shop:definition:limit
            n:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              rules:
                - urn:acme:shop:rule:fits:
                    limit:
                      low: 1
                      top: 2
              type: decimal
          rules:
            fits:
              description: A part of the shop
              intent: Gives the scenario a part
              applies-to:
                - decimal
              check: urn:acme:shop:operation:fits-check
              failure-message: Must fit
              fix: Change the value
              severity: error
          operations:
            fits-check:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:shop:definition:input
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: always
              rules: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/n/rules/0/urn:acme:shop:rule:fits/limit/top
        rule: urn:urn-smith:contract-checking:rule:rule-arguments
        message: Must be a property that limit has
        fix: Rename top to a property that limit has, or remove it
        severity: error
        line: 44
        found: top
        allowed: low, high
      - file: shop.contract.yaml
        path: /definitions/n/rules/0/urn:acme:shop:rule:fits/limit
        rule: urn:urn-smith:contract-checking:rule:rule-arguments
        message: Must have high for the parameter limit
        fix: Add high with a value to limit
        severity: error
        line: 42
      """

  Scenario: An object argument that is a text is told what it must be
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            limit:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - low
              type: object
              properties:
                low: decimal
                high: boolean
            input:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - value
                      - limit
              type: object
              properties:
                value: decimal
                limit: urn:acme:shop:definition:limit
            n:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              rules:
                - urn:acme:shop:rule:fits:
                    limit: low
              type: decimal
          rules:
            fits:
              description: A part of the shop
              intent: Gives the scenario a part
              applies-to:
                - decimal
              check: urn:acme:shop:operation:fits-check
              failure-message: Must fit
              fix: Change the value
              severity: error
          operations:
            fits-check:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:shop:definition:input
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: always
              rules: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/n/rules/0/urn:acme:shop:rule:fits/limit
        rule: urn:urn-smith:contract-checking:rule:rule-arguments
        message: Must be a map with the properties of an object for the parameter limit
        fix: Write limit as a map, with one entry on each line
        severity: error
        line: 41
        found: low
        example: |-
          limit:
            <name>: low
      """

  Scenario: An object argument with a text for a boolean is told so
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            limit:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - low
                      - high
              type: object
              properties:
                low: decimal
                high: boolean
            input:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - value
                      - limit
              type: object
              properties:
                value: decimal
                limit: urn:acme:shop:definition:limit
            n:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              rules:
                - urn:acme:shop:rule:fits:
                    limit:
                      low: 1
                      high: yes
              type: decimal
          rules:
            fits:
              description: A part of the shop
              intent: Gives the scenario a part
              applies-to:
                - decimal
              check: urn:acme:shop:operation:fits-check
              failure-message: Must fit
              fix: Change the value
              severity: error
          operations:
            fits-check:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:shop:definition:input
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: always
              rules: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/n/rules/0/urn:acme:shop:rule:fits/limit/high
        rule: urn:urn-smith:contract-checking:rule:rule-arguments
        message: Must be true or false for the parameter limit
        fix: Write true or false in place of yes
        severity: error
        line: 44
        found: yes
      """

  Scenario: A generic definition with no type argument is told which one it needs
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            u:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties: none
              type: object
              properties:
                x: urn:urn-smith:core:definition:list-of
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/u/properties/x
        rule: urn:urn-smith:contract-checking:rule:type-arguments-match
        message: Must give a type for t, because urn:urn-smith:core:definition:list-of takes t
        fix: Give a type for t
        severity: error
        line: 19
        found: urn:urn-smith:core:definition:list-of
        example: |-
          x:
            urn:urn-smith:core:definition:list-of:
              t: string
      """

  Scenario: A generic definition with another type argument is told what to add and remove
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            u:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties: none
              type: object
              properties:
                x:
                  urn:urn-smith:core:definition:list-of:
                    u: string
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/u/properties/x/urn:urn-smith:core:definition:list-of
        rule: urn:urn-smith:contract-checking:rule:type-arguments-match
        message: Must give a type for t and not give u, because urn:urn-smith:core:definition:list-of takes only t
        fix: Rename u to t
        severity: error
        line: 20
        example: |-
          x:
            urn:urn-smith:core:definition:list-of:
              t: string
      """

  Scenario: A generic definition with one type argument too many is told what to remove
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            u:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties: none
              type: object
              properties:
                x:
                  urn:urn-smith:core:definition:list-of:
                    t: string
                    u: string
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/u/properties/x/urn:urn-smith:core:definition:list-of
        rule: urn:urn-smith:contract-checking:rule:type-arguments-match
        message: Must not give u, because urn:urn-smith:core:definition:list-of takes only t
        fix: Remove u
        severity: error
        line: 20
        example: |-
          x:
            urn:urn-smith:core:definition:list-of:
              t: string
      """

  Scenario: A kind with a type argument is told that it takes none
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            u:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties: none
              type: object
              properties:
                x:
                  decimal:
                    t: string
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/u/properties/x/decimal
        rule: urn:urn-smith:contract-checking:rule:type-arguments-match
        message: Must not give t, because decimal takes no type parameters
        fix: Write only decimal, with no type arguments
        severity: error
        line: 20
      """

  Scenario: A type parameter cannot be a variant
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            a:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties: none
              type: object
              properties:
                a: string
            u:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters:
                t:
                  - object
              rules: none
              type: union
              variants:
                a: urn:acme:shop:definition:a
                b: t
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/u/variants/b
        rule: urn:urn-smith:contract-checking:rule:tagged-variants
        message: Must not be the type parameter t, because its type can have a property kind, and the union writes the name of the variant there
        fix: Name an object definition in place of t
        severity: error
        line: 30
        found: t
      """

  Scenario: A decimal cannot be a variant
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            a:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties: none
              type: object
              properties:
                a: string
            u:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              rules: none
              type: union
              variants:
                a: urn:acme:shop:definition:a
                b: decimal
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/u/variants/b
        rule: urn:urn-smith:contract-checking:rule:tagged-variants
        message: Must be an object definition, and the type of this is decimal
        fix: Declare an object definition with a property that holds the decimal, and write its URN here
        severity: error
        line: 28
        found: decimal
      """

  Scenario: Two contracts with one domain are told which contract has it
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        a/shop.contract.yaml: |
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses: none
          definitions:
            a:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              rules: none
              type: string
          rules: none
          operations: none
        b/shop.contract.yaml: |
          contract:
            namespace: other
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses: none
          definitions:
            a:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              rules: none
              type: string
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: b/shop.contract.yaml
        path: /contract/domain
        rule: urn:urn-smith:contract-checking:rule:unique-domain
        message: Must be a domain that no other contract of the set has, because the domain names the generated files, and urn:acme:shop has this one
        fix: Rename the domain of this contract or of urn:acme:shop
        severity: error
        line: 3
        found: shop
      """

  Scenario: A contract with the domain of the core must rename it
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        core.contract.yaml: |
          contract:
            namespace: acme
            domain: core
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses: none
          definitions:
            a:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              rules: none
              type: string
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: core.contract.yaml
        path: /contract/domain
        rule: urn:urn-smith:contract-checking:rule:unique-domain
        message: Must be a domain that no other contract of the set has, because the domain names the generated files, and urn:urn-smith:core has this one
        fix: Rename the domain of this contract
        severity: error
        line: 3
        found: core
      - file: core.contract.yaml
        path: /contract/domain
        rule: urn:urn-smith:contract-checking:rule:free-domain-name
        message: Must not be the name of a file that URN Smith ships, such as core
        fix: Write acme-core in place of core, and rename the file to acme-core.contract.yaml
        severity: error
        line: 3
        found: core
      """

  Scenario: A contract with the domain of a shipped file must rename it
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        case-folding.contract.yaml: |
          contract:
            namespace: acme
            domain: case-folding
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses: none
          definitions:
            a:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              rules: none
              type: string
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: case-folding.contract.yaml
        path: /contract/domain
        rule: urn:urn-smith:contract-checking:rule:free-domain-name
        message: Must not be the name of a file that URN Smith ships, such as case-folding
        fix: Write acme-case-folding in place of case-folding, and rename the file to acme-case-folding.contract.yaml
        severity: error
        line: 3
        found: case-folding
      """

  Scenario: A contract in a file with another name must have the name of the file
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        store.contract.yaml: |
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses: none
          definitions:
            a:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              rules: none
              type: string
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: store.contract.yaml
        path: /contract/domain
        rule: urn:urn-smith:contract-checking:rule:domain-matches-file
        message: Must be store, the name of the file
        fix: Write store in place of shop, or rename the file to shop.contract.yaml
        severity: error
        line: 3
        found: shop
      """

  Scenario: Two files with one contract are told which contract they hold
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        a/shop.contract.yaml: |
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses: none
          definitions:
            a:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              rules: none
              type: string
          rules: none
          operations: none
        b/shop.contract.yaml: |
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses: none
          definitions:
            a:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              rules: none
              type: string
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: b/shop.contract.yaml
        path: /contract
        rule: urn:urn-smith:contract-checking:rule:one-file-per-contract
        message: Must be the only file of urn:acme:shop in the set
        fix: Remove one of the two files, or change the domain of one of them
        severity: error
        line: 1
        found: b/shop.contract.yaml and a/shop.contract.yaml
      """

  Scenario: A set of contracts that use each other in a line has no problems
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:acme:stock: 1.0.0
          definitions:
            item:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              rules: none
              type: string
            stock-item:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              rules: none
              type: urn:acme:stock:definition:item
          rules: none
          operations: none
        stock.contract.yaml: |
          contract:
            namespace: acme
            domain: stock
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:acme:paint: 1.0.0
          definitions:
            item:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              rules: none
              type: string
            paint-item:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              rules: none
              type: urn:acme:paint:definition:item
          rules: none
          operations: none
        paint.contract.yaml: |
          contract:
            namespace: acme
            domain: paint
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses: none
          definitions:
            item:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              rules: none
              type: string
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      []
      """

  Scenario: Two contracts that use each other are told which one closes the circle
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:acme:stock: 1.0.0
          definitions:
            item:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              rules: none
              type: string
            stock-item:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              rules: none
              type: urn:acme:stock:definition:item
          rules: none
          operations: none
        stock.contract.yaml: |
          contract:
            namespace: acme
            domain: stock
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:acme:shop: 1.0.0
          definitions:
            item:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              rules: none
              type: string
            shop-item:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              rules: none
              type: urn:acme:shop:definition:item
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /uses/urn:acme:stock
        rule: urn:urn-smith:contract-checking:rule:acyclic-uses
        message: Must not use urn:acme:stock, which uses this contract in turn
        fix: Remove urn:acme:stock from uses, and move the parts that both contracts need to a third contract
        severity: error
        line: 8
      - file: stock.contract.yaml
        path: /uses/urn:acme:shop
        rule: urn:urn-smith:contract-checking:rule:acyclic-uses
        message: Must not use urn:acme:shop, which uses this contract in turn
        fix: Remove urn:acme:shop from uses, and move the parts that both contracts need to a third contract
        severity: error
        line: 8
      """

  Scenario: A contract that uses a circle of others has no problem of its own
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:acme:stock: 1.0.0
          definitions:
            item:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              rules: none
              type: string
            stock-item:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              rules: none
              type: urn:acme:stock:definition:item
          rules: none
          operations: none
        stock.contract.yaml: |
          contract:
            namespace: acme
            domain: stock
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:acme:paint: 1.0.0
          definitions:
            item:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              rules: none
              type: string
            paint-item:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              rules: none
              type: urn:acme:paint:definition:item
          rules: none
          operations: none
        paint.contract.yaml: |
          contract:
            namespace: acme
            domain: paint
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:acme:stock: 1.0.0
          definitions:
            item:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              rules: none
              type: string
            stock-item:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              rules: none
              type: urn:acme:stock:definition:item
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: stock.contract.yaml
        path: /uses/urn:acme:paint
        rule: urn:urn-smith:contract-checking:rule:acyclic-uses
        message: Must not use urn:acme:paint, which uses this contract in turn
        fix: Remove urn:acme:paint from uses, and move the parts that both contracts need to a third contract
        severity: error
        line: 8
      - file: paint.contract.yaml
        path: /uses/urn:acme:stock
        rule: urn:urn-smith:contract-checking:rule:acyclic-uses
        message: Must not use urn:acme:stock, which uses this contract in turn
        fix: Remove urn:acme:stock from uses, and move the parts that both contracts need to a third contract
        severity: error
        line: 8
      """

  Scenario: A contract in uses with no file is named
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:acme:stock: 1.0.0
          definitions:
            item:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              rules: none
              type: string
            stock-item:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              rules: none
              type: urn:acme:stock:definition:item
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /uses/urn:acme:stock
        rule: urn:urn-smith:contract-checking:rule:loaded-contract
        message: Must give the file of urn:acme:stock with the contract
        fix: Add the file stock.contract.yaml, which holds urn:acme:stock, to the paths of the command
        severity: error
        line: 8
      """

  Scenario: A contract in uses with another version is told the version of the set
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:acme:stock: 1.1.0
          definitions:
            a:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              rules: none
              type: urn:acme:stock:definition:item
          rules: none
          operations: none
        stock.contract.yaml: |
          contract:
            namespace: acme
            domain: stock
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses: none
          definitions:
            item:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              rules: none
              type: string
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /uses/urn:acme:stock
        rule: urn:urn-smith:contract-checking:rule:pinned-version
        message: Must be the version of urn:acme:stock that is given
        fix: Write 1.0.0 in place of 1.1.0
        severity: error
        line: 8
        found: 1.1.0
      """

  Scenario: A contract that uses itself is told to remove the entry
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:acme:shop: 1.0.0
          definitions:
            item:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              rules: none
              type: string
            shop-item:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              rules: none
              type: urn:acme:shop:definition:item
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /uses/urn:acme:shop
        rule: urn:urn-smith:contract-checking:rule:named-contract
        message: Must be another contract whose parts this contract names
        fix: Remove urn:acme:shop from uses
        severity: error
        line: 8
        found: urn:acme:shop
      """

  Scenario: A contract that uses one with a wrong shape gets no problem of its own
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:acme:stock: 1.0.0
          definitions:
            a:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              rules: none
              type: urn:acme:stock:definition:item
          rules: none
          operations: none
        stock.contract.yaml: |
          contract:
            namespace: acme
            domain: stock
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses: none
          definitions:
            item:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              rules: none
              type: string
              size: big
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: stock.contract.yaml
        path: /definitions/item/size
        rule: urn:urn-smith:core:rule:known-key
        message: Must not be here, because a definition has no key size
        fix: Remove size
        severity: error
        line: 15
        allowed: description, intent, type, type-parameters, properties, items, keys, values, variants, identifier, identifies, deprecated, rules
      """

  Scenario: A contract with no domain gets only the problem of the header
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |
          contract:
            namespace: acme
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses: none
          definitions:
            a:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              rules: none
              type: string
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /contract/domain
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have domain, because the header of a contract needs it
        fix: Add domain, as the example does
        severity: error
        line: 1
        example: 'domain: shop'
      """

  Scenario: A contract with no namespace gets only the problem of the header
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |
          contract:
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses: none
          definitions:
            a:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              rules: none
              type: string
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /contract/namespace
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have namespace, because the header of a contract needs it
        fix: Add namespace, as the example does
        severity: error
        line: 1
        example: 'namespace: acme'
      """

  Scenario: A file that holds a text is not a contract
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |
          shop
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: ''
        rule: urn:urn-smith:core:rule:value-fits-type
        message: Must be a map of the sections contract, uses, definitions, rules and operations, and lifecycles when the contract has one
        fix: Write it in the form of the example
        severity: error
        line: 1
        found: shop
        example: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: The orders of a shop
            intent: Prices each order in the same way
          uses: none
          definitions: none
          rules: none
          operations: none
      """

  Scenario: A copy of the core contract is told that the core has its URN
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        core.contract.yaml: |
          contract:
            namespace: urn-smith
            domain: core
            version: 0.1.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses: none
          definitions:
            zone:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              rules: none
              type: string
            zone-schema:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              rules: none
              type: string
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: core.contract.yaml
        path: /contract
        rule: urn:urn-smith:contract-checking:rule:one-file-per-contract
        message: Must be the only file of urn:urn-smith:core in the set
        fix: Remove one of the two files, or change the domain of one of them
        severity: error
        line: 1
        found: core.contract.yaml and core.contract.yaml
      """

  Scenario: Two files with no domain get only the problem of each header
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        a/shop.contract.yaml: |
          contract:
            namespace: acme
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses: none
          definitions:
            a:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              rules: none
              type: string
          rules: none
          operations: none
        b/shop.contract.yaml: |
          contract:
            namespace: acme
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses: none
          definitions:
            a:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              rules: none
              type: string
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: a/shop.contract.yaml
        path: /contract/domain
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have domain, because the header of a contract needs it
        fix: Add domain, as the example does
        severity: error
        line: 1
        example: 'domain: shop'
      - file: b/shop.contract.yaml
        path: /contract/domain
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have domain, because the header of a contract needs it
        fix: Add domain, as the example does
        severity: error
        line: 1
        example: 'domain: shop'
      """

  Scenario: A variant with an underscore gets no advice about JSON
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses: none
          definitions:
            a:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              rules: none
              type: object
              properties:
                a: string
            u:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              rules: none
              type: union
              variants:
                my_a: urn:acme:shop:definition:a
                b: urn:acme:shop:definition:a
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/u/variants/my_a
        rule: urn:urn-smith:core:rule:matches-pattern
        message: 'Key "my_a": Must be lowercase words joined by hyphens, such as my-a'
        fix: Use my-a
        severity: error
        line: 24
      """

  Scenario: A definition whose type is an empty map keeps the message of the rule
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses: none
          definitions:
            n:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              rules: none
              type: {}
              properties:
                c: string
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/n/type
        rule: urn:urn-smith:contract-checking:rule:block-style
        message: Must not be empty, because type needs a value
        fix: Write a value for type, as the example does
        severity: error
        line: 14
        found: '{}'
        example: 'type: string'
      """

  Scenario: A rule with a body is told only to remove the key
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses: none
          definitions: none
          rules:
            fits:
              description: A part of the shop
              intent: Gives the scenario a part
              applies-to:
                - decimal
              check: urn:acme:shop:operation:fits-check
              failure-message: Must fit
              fix: Change the value
              severity: error
              body: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /rules/fits/body
        rule: urn:urn-smith:core:rule:known-key
        message: Must not have a body, because a contract holds no implementation
        fix: Remove body, and write the logic of the operation in the implementation
        severity: error
        line: 19
      """

  Scenario: A property whose type is none is told what a type is
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            a:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties: none
              type: object
              properties:
                b: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/a/properties/b
        rule: urn:urn-smith:contract-checking:rule:known-part
        message: Must be a type, and none is not one
        fix: Write the type of b, as the example does
        severity: error
        line: 19
        found: none
        example: 'b: string'
      """

  Scenario: A property with the name properties and no type is told what a type is
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            a:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties: none
              type: object
              properties:
                properties: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/a/properties/properties
        rule: urn:urn-smith:contract-checking:rule:known-part
        message: Must be a type, and none is not one
        fix: Write the type of properties, as the example does
        severity: error
        line: 19
        found: none
        example: 'properties: string'
      """

  Scenario: An operation with another unknown key is told only to remove it
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses: none
          definitions: none
          rules: none
          operations:
            size:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              input: string
              rules: none
              outputs:
                - result:
                    value: string
                    rules: none
                    when: always
              when: always
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /operations/size/when
        rule: urn:urn-smith:core:rule:known-key
        message: Must not be here, because an operation has no key when
        fix: Remove when
        severity: error
        line: 22
        allowed: description, intent, type-parameters, input, outputs, rules, deprecated
      """

  Scenario: A deprecated part of another contract gives a warning
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:acme:stock: 1.0.0
          definitions:
            a:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              rules: none
              type: urn:acme:stock:definition:item
          rules: none
          operations: none
        stock.contract.yaml: |
          contract:
            namespace: acme
            domain: stock
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses: none
          definitions:
            item:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              rules: none
              type: string
              deprecated: true
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/a/type
        rule: urn:urn-smith:contract-checking:rule:deprecated-part
        message: Must not name urn:acme:stock:definition:item, which its contract marks deprecated
        fix: Write the part that replaces urn:acme:stock:definition:item, which the description of the parts tells
        severity: warning
        line: 15
        found: urn:acme:stock:definition:item
        allowed: ''
      """

  Scenario: A type that is not a type is told what a type is
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            a:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              rules: none
              type: 5
            b:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              rules: none
              type: object
              properties:
                x:
                  urn:urn-smith:core:definition:list-of:
                    t: true
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/a/type
        rule: urn:urn-smith:core:rule:value-fits-type
        message: Must be the name of a type, or a definition with its type arguments
        fix: Write a kind such as string, or the URN of a definition
        severity: error
        line: 15
        found: '5'
        example: 'type: string'
      - file: shop.contract.yaml
        path: /definitions/b/properties/x/urn:urn-smith:core:definition:list-of/t
        rule: urn:urn-smith:core:rule:value-fits-type
        message: Must be the name of a type, or a definition with its type arguments
        fix: Write a kind such as string, or the URN of a definition
        severity: error
        line: 25
        found: 'true'
        example: 't: string'
      """

  Scenario: Type arguments that are not a map are told what they give
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            a:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              rules: none
              type:
                urn:urn-smith:core:definition:list-of: string
            b:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              rules: none
              type:
                decimal: string
            c:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              rules: none
              type:
                urn:urn-smith:core:definition:list-of:
                  t:
                    urn:urn-smith:core:definition:list-of: string
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/a/type/urn:urn-smith:core:definition:list-of
        rule: urn:urn-smith:core:rule:value-fits-type
        message: Must be a map that gives each type parameter its type
        fix: 'Write each type parameter with its type, such as t: string'
        severity: error
        line: 16
        found: string
        example: |-
          type:
            urn:urn-smith:core:definition:list-of:
              t: string
      - file: shop.contract.yaml
        path: /definitions/b/type/decimal
        rule: urn:urn-smith:core:rule:value-fits-type
        message: Must be one type, and not a map with other names
        fix: 'Write type: decimal, on one line, in place of the map'
        severity: error
        line: 23
        found: a map with decimal
      - file: shop.contract.yaml
        path: /definitions/c/type/urn:urn-smith:core:definition:list-of/t/urn:urn-smith:core:definition:list-of
        rule: urn:urn-smith:core:rule:value-fits-type
        message: Must be a map that gives each type parameter its type
        fix: 'Write each type parameter with its type, such as t: string'
        severity: error
        line: 32
        found: string
        example: |-
          t:
            urn:urn-smith:core:definition:list-of:
              t: string
      """

  Scenario: A type argument with an unknown name is told at the name
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            a:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              rules: none
              type:
                urn:urn-smith:core:definition:list-of:
                  t:
                    urn:urn-smith:core:definition:list-of:
                      t: money
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/a/type/urn:urn-smith:core:definition:list-of/t/urn:urn-smith:core:definition:list-of/t
        rule: urn:urn-smith:contract-checking:rule:known-part
        message: Must be a type that exists
        fix: Write decimal in place of money
        severity: error
        line: 19
        found: money
      """

  Scenario: A type parameter that takes neither any nor a list of kinds is told both
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses: none
          definitions:
            a:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters:
                t: all
                u:
                  x: any
              rules: none
              type: object
              properties:
                x: t
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/a/type-parameters/t
        rule: urn:urn-smith:core:rule:value-fits-type
        message: Must be any, or a list of kinds
        fix: Write it in the form of the example
        severity: error
        line: 13
        found: all
        example: |-
          type-parameters:
            t: any
      - file: shop.contract.yaml
        path: /definitions/a/type-parameters/u
        rule: urn:urn-smith:core:rule:value-fits-type
        message: Must be any, or a list of kinds
        fix: Write it in the form of the example
        severity: error
        line: 14
        found: a map with x
        example: |-
          type-parameters:
            t: any
      """

  Scenario: A type parameter that takes a kind twice is told at the kind
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses: none
          definitions:
            a:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters:
                t:
                  - string
                  - string
              rules: none
              type: object
              properties:
                x: t
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/a/type-parameters/t/1
        rule: urn:urn-smith:core:rule:distinct-items
        message: 'Must not have an item two times: this item is also at index 0'
        fix: Remove one string from the list
        severity: error
        line: 15
        found: string
      """

  Scenario: Rules, places and arguments of the wrong form are told what each place takes
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            a:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              rules:
                x: y
              type: decimal
            b:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-least-bound: 5
              type: decimal
            c:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:one-of-choices:
                    choices:
                      - x
                      - null
              type: string
          rules:
            r:
              description: A part of the shop
              intent: Gives the scenario a part
              applies-to: all
              check: urn:acme:shop:operation:size
              failure-message: Wrong
              fix: Change it
              severity: error
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/a/rules
        rule: urn:urn-smith:core:rule:value-fits-type
        message: Must be none, or a list of rule uses, each with a dash
        fix: Write it in the form of the example
        severity: error
        line: 14
        found: a map with x
        example: |-
          rules:
            - urn:urn-smith:core:rule:at-most-characters:
                count: 200
      - file: shop.contract.yaml
        path: /definitions/b/rules/0/urn:urn-smith:core:rule:at-least-bound
        rule: urn:urn-smith:core:rule:value-fits-type
        message: Must be none, or a map from the name of each parameter of the rule to its value
        fix: Give a value for bound
        severity: error
        line: 22
        found: '5'
        example: |-
          rules:
            - urn:urn-smith:core:rule:at-least-bound:
                bound: 5
      - file: shop.contract.yaml
        path: /definitions/c/rules/0/urn:urn-smith:core:rule:one-of-choices/choices/1
        rule: urn:urn-smith:core:rule:value-fits-type
        message: Must be a text, a number, a boolean, a list or a map
        fix: Write a text, a number, true, false, a list or a map
        severity: error
        line: 32
        found: nothing
        example: |-
          rules:
            - urn:urn-smith:core:rule:one-of-choices:
                choices:
                  - open
                  - paid
      - file: shop.contract.yaml
        path: /rules/r/applies-to
        rule: urn:urn-smith:core:rule:value-fits-type
        message: Must be a list of the kinds that the rule applies to
        fix: Write it in the form of the example
        severity: error
        line: 38
        found: all
        example: |-
          applies-to:
            - object
      """

  Scenario: A rule that is not in a map is told, and its wrong key keeps its own message
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses: none
          definitions:
            a:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              rules:
                - bound: all
              type: decimal
            b:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              rules:
                - all
              type: decimal
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/a/rules/0/bound
        rule: urn:urn-smith:core:rule:matches-pattern
        message: Must be the URN of a rule that exists
        fix: Write one of the allowed URNs, or declare a rule under rules
        severity: error
        line: 14
        found: bound
        allowed: urn:urn-smith:core:rule:one-of-choices, urn:urn-smith:core:rule:at-least-bound, urn:urn-smith:core:rule:more-than-bound, urn:urn-smith:core:rule:at-most-bound, urn:urn-smith:core:rule:less-than-bound, urn:urn-smith:core:rule:at-most-fraction-digits, urn:urn-smith:core:rule:multiple-of-factor
      - file: shop.contract.yaml
        path: /definitions/a/rules/0/bound
        rule: urn:urn-smith:core:rule:value-fits-type
        message: Must be none, or a map from the name of each parameter of the rule to its value
        fix: Write it in the form of the example
        severity: error
        line: 14
        found: all
        example: |-
          rules:
            - urn:urn-smith:core:rule:at-most-characters:
                count: 200
      - file: shop.contract.yaml
        path: /definitions/b/rules/0
        rule: urn:urn-smith:core:rule:value-fits-type
        message: 'Must be one rule use: the URN of a rule with a colon, then its arguments or none'
        fix: Write it in the form of the example
        severity: error
        line: 21
        found: all
        example: |-
          rules:
            - urn:urn-smith:core:rule:at-most-characters:
                count: 200
            - urn:urn-smith:core:rule:distinct-items: none
      """

  Scenario: A definition, its properties and the outputs of an operation that are texts are told their form
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses: none
          definitions:
            a: string
            b:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              rules: none
              type: object
              properties: all
          rules: none
          operations:
            size:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              input: string
              outputs: all
              rules: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/a
        rule: urn:urn-smith:core:rule:value-fits-type
        message: Must be a map of the fields of a definition
        fix: Write it in the form of the example
        severity: error
        line: 9
        found: string
        example: |-
          a:
            description: The code of an order
            intent: Names one order
            type: string
            type-parameters: none
            rules: none
      - file: shop.contract.yaml
        path: /definitions/b/properties
        rule: urn:urn-smith:core:rule:value-fits-type
        message: Must be a map from the name of each property to its type
        fix: Write each property as the example does, or use urn:urn-smith:core:definition:map-of for a value whose keys are not known
        severity: error
        line: 16
        found: all
        example: |-
          properties:
            code: string
            total: decimal
      - file: shop.contract.yaml
        path: /operations/size/outputs
        rule: urn:urn-smith:core:rule:value-fits-type
        message: Must be a list of outputs, each with a dash and its name
        fix: Write it in the form of the example
        severity: error
        line: 24
        found: all
        example: |-
          outputs:
            - result:
                value: decimal
                rules: none
                when: always
      """

  Scenario: An argument in a map in a list is told at its place
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            a:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:one-of-choices:
                    choices:
                      - x: null
              type: string
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/a/rules/0/urn:urn-smith:core:rule:one-of-choices/choices/0/x
        rule: urn:urn-smith:core:rule:value-fits-type
        message: Must be a text, a number, a boolean, a list or a map
        fix: Write a text, a number, true, false, a list or a map
        severity: error
        line: 17
        found: nothing
        example: |-
          rules:
            - urn:urn-smith:core:rule:one-of-choices:
                choices:
                  - open
                  - paid
      """

  Scenario: A contract with no domain is told only that the domain is missing
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |
          contract:
            namespace: acme
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses: none
          definitions:
            a:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              rules: none
              type: string
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /contract/domain
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have domain, because the header of a contract needs it
        fix: Add domain, as the example does
        severity: error
        line: 1
        example: 'domain: shop'
      """

  Scenario: A type parameter cannot be a variant
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            a:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties: none
              type: object
              properties:
                x: string
            b:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters:
                t: any
              rules: none
              type: union
              variants:
                one: urn:acme:shop:definition:a
                two: t
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/b/variants/two
        rule: urn:urn-smith:contract-checking:rule:tagged-variants
        message: Must not be the type parameter t, because its type can have a property kind, and the union writes the name of the variant there
        fix: Name an object definition in place of t
        severity: error
        line: 29
        found: t
      """

  Scenario: A type parameter with the name constructor is told that no contract can use the name
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: A part of the shop
            intent: Gives the scenario a part
          uses: none
          definitions:
            a:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters:
                constructor:
                  - string
                prototype: 5
              rules: none
              type: string
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/a/type-parameters/constructor
        rule: urn:urn-smith:core:rule:value-fits-type
        message: Must not use the key constructor, prototype or __proto__
        fix: Write another key in place of constructor, such as builder
        severity: error
        line: 13
      - file: shop.contract.yaml
        path: /definitions/a/type-parameters/prototype
        rule: urn:urn-smith:core:rule:value-fits-type
        message: Must not use the key constructor, prototype or __proto__
        fix: Write another key in place of prototype, such as builder
        severity: error
        line: 15
      """

  Scenario: An object that does not say which properties are required gets a warning with an example of three
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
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
                owner: string
                size: string
                note: string
              rules: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: kennel.contract.yaml
        path: /definitions/dog
        rule: urn:urn-smith:contract-checking:rule:stated-required-properties
        message: Must say which properties are required, because a property is optional until required-properties names it
        fix: Add required-properties with each property that dog always has, or with none when each one can be missing
        severity: warning
        line: 9
        example: |-
          rules:
            - urn:urn-smith:core:rule:required-properties:
                properties:
                  - name
                  - owner
                  - size
      """

  Scenario: A version of two numbers gets a version of three
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0
            description: The orders of a shop
            intent: Prices each order in the same way
          uses:
            urn:urn-smith:core: 0.1.0
          definitions: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /contract/version
        rule: urn:urn-smith:core:rule:matches-pattern
        message: Must be a version of three numbers joined by points
        fix: Write 1.0.0
        severity: error
        line: 4
        found: '1.0'
        example: 'version: 1.0.0'
      """

  Scenario: A version of one number after a v gets a version of three
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: v2
            description: The orders of a shop
            intent: Prices each order in the same way
          uses:
            urn:urn-smith:core: 0.1.0
          definitions: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /contract/version
        rule: urn:urn-smith:core:rule:matches-pattern
        message: Must be a version of three numbers joined by points
        fix: Write 2.0.0
        severity: error
        line: 4
        found: v2
        example: 'version: 2.0.0'
      """

  Scenario: A version with a word gets a version to copy
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.beta
            description: The orders of a shop
            intent: Prices each order in the same way
          uses:
            urn:urn-smith:core: 0.1.0
          definitions: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /contract/version
        rule: urn:urn-smith:core:rule:matches-pattern
        message: Must be a version of three numbers joined by points
        fix: Write a version such as 1.0.0
        severity: error
        line: 4
        found: 1.beta
        example: 'version: 1.0.0'
      """

  Scenario: A version of four numbers gets a version to copy
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.2.3.4
            description: The orders of a shop
            intent: Prices each order in the same way
          uses:
            urn:urn-smith:core: 0.1.0
          definitions: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /contract/version
        rule: urn:urn-smith:core:rule:matches-pattern
        message: Must be a version of three numbers joined by points
        fix: Write a version such as 1.0.0
        severity: error
        line: 4
        found: 1.2.3.4
        example: 'version: 1.0.0'
      """

  Scenario: A used version of two numbers gets its version
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: The orders of a shop
            intent: Prices each order in the same way
          uses:
            urn:urn-smith:core: 0.1
          definitions: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /uses/urn:urn-smith:core
        rule: urn:urn-smith:core:rule:matches-pattern
        message: Must be the version of urn:urn-smith:core that is given
        fix: Write 0.1.0 in place of 0.1
        severity: error
        line: 8
        found: '0.1'
      """

  Scenario: A type integer gets the rule for whole numbers
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: The orders of a shop
            intent: Prices each order in the same way
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            size:
              description: The size of a box
              intent: Names each size once
              type-parameters: none
              type: integer
              rules: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/size/type
        rule: urn:urn-smith:contract-checking:rule:known-part
        message: Must be a type that exists
        fix: Write decimal in place of integer, and add the rule at-most-fraction-digits
        severity: error
        line: 14
        found: integer
        example: |-
          rules:
            - urn:urn-smith:core:rule:at-most-fraction-digits:
                digits: 0
      """

  Scenario: A type date gets the rule for a format
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: The orders of a shop
            intent: Prices each order in the same way
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            size:
              description: The size of a box
              intent: Names each size once
              type-parameters: none
              type: date
              rules: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/size/type
        rule: urn:urn-smith:contract-checking:rule:known-part
        message: Must be a type that exists
        fix: Write string in place of date, and add the rule standard-format
        severity: error
        line: 14
        found: date
        example: |-
          rules:
            - urn:urn-smith:core:rule:standard-format:
                format: date
      """

  Scenario: A property of the type integer gets a definition to declare
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: The orders of a shop
            intent: Prices each order in the same way
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            sale:
              description: One sale
              intent: Holds what was sold
              type-parameters: none
              type: object
              properties:
                count: integer
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/sale/properties/count
        rule: urn:urn-smith:contract-checking:rule:known-part
        message: Must be a type that exists
        fix: 'Declare a definition with type: decimal and the rule at-most-fraction-digits, and write its URN in place of integer'
        severity: error
        line: 16
        found: integer
        example: |-
          type: decimal
          rules:
            - urn:urn-smith:core:rule:at-most-fraction-digits:
                digits: 0
      """

  Scenario: A property of the type date gets a definition to declare
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: The orders of a shop
            intent: Prices each order in the same way
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            sale:
              description: One sale
              intent: Holds what was sold
              type-parameters: none
              type: object
              properties:
                on: date
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/sale/properties/on
        rule: urn:urn-smith:contract-checking:rule:known-part
        message: Must be a type that exists
        fix: 'Declare a definition with type: string and the rule standard-format, and write its URN in place of date'
        severity: error
        line: 16
        found: date
        example: |-
          type: string
          rules:
            - urn:urn-smith:core:rule:standard-format:
                format: date
      """

  Scenario: A type any is not a typo of another short name
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: The orders of a shop
            intent: Prices each order in the same way
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            day:
              description: The size of a box
              intent: Names each size once
              type-parameters: none
              type: any
              rules: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/day/type
        rule: urn:urn-smith:contract-checking:rule:known-part
        message: Must be a type that exists
        fix: Write one of the allowed types, or declare a definition and write its URN
        severity: error
        line: 14
        found: any
        allowed: string, decimal, boolean, object, array, map, union
      """

  Scenario: A list in flow style hides no other problem
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0
            description: The orders of a shop
            intent: Prices each order in the same way
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            size:
              description: The size of a box
              intent: Names each size once
              type-parameters: none
              type: enum
              values: [small, large]
              rules: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /contract/version
        rule: urn:urn-smith:core:rule:matches-pattern
        message: Must be a version of three numbers joined by points
        fix: Write 1.0.0
        severity: error
        line: 4
        found: '1.0'
        example: 'version: 1.0.0'
      - file: shop.contract.yaml
        path: /definitions/size/values
        rule: urn:urn-smith:core:rule:value-fits-type
        message: Must be the type of the values of a map, and not a list of choices
        fix: 'Write type: string in place of type: enum. Remove values, and list the choices in the rule one-of-choices'
        severity: error
        line: 15
        found: a list
        example: |-
          rules:
            - urn:urn-smith:core:rule:one-of-choices:
                choices:
                  - small
                  - large
      """

  Scenario: Choices under values of a string get the rule for choices
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: The orders of a shop
            intent: Prices each order in the same way
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            size:
              description: The size of a box
              intent: Names each size once
              type-parameters: none
              type: string
              values:
                - small
                - large
              rules: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/size/values
        rule: urn:urn-smith:core:rule:value-fits-type
        message: Must be the type of the values of a map, and not a list of choices
        fix: Remove values, and list the choices in the rule one-of-choices
        severity: error
        line: 15
        found: a list
        example: |-
          rules:
            - urn:urn-smith:core:rule:one-of-choices:
                choices:
                  - small
                  - large
      """

  Scenario: Values that hold a map are not choices
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: The orders of a shop
            intent: Prices each order in the same way
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            size:
              description: The size of a box
              intent: Names each size once
              type-parameters: none
              type: map
              keys: string
              values:
                - small
                - a: b
              rules: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/size/values
        rule: urn:urn-smith:core:rule:value-fits-type
        message: Must be the name of a type, or a definition with its type arguments
        fix: Write a kind such as string, or the URN of a definition
        severity: error
        line: 16
        found: a list
        example: 'values: string'
      """

  Scenario: A rule that does not exist gets an example with rules that do
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: The orders of a shop
            intent: Prices each order in the same way
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            size:
              description: The size of a box
              intent: Names each size once
              type-parameters: none
              type: string
              rules:
                - whole-number
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/size/rules/0
        rule: urn:urn-smith:core:rule:value-fits-type
        message: 'Must be one rule use: the URN of a rule with a colon, then its arguments or none'
        fix: Write it in the form of the example
        severity: error
        line: 16
        found: whole-number
        example: |-
          rules:
            - urn:urn-smith:core:rule:at-most-characters:
                count: 200
            - urn:urn-smith:core:rule:distinct-items: none
      """

  Scenario: A rule named after a whole number gets the rule for fraction digits
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: The orders of a shop
            intent: Prices each order in the same way
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            size:
              description: The size of a box
              intent: Names each size once
              type-parameters: none
              type: decimal
              rules:
                - urn:urn-smith:core:rule:integer: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/size/rules/0/urn:urn-smith:core:rule:integer
        rule: urn:urn-smith:contract-checking:rule:known-part
        message: Must be the URN of a rule that exists
        fix: Write urn:urn-smith:core:rule:at-most-fraction-digits in place of urn:urn-smith:core:rule:integer, as the example does
        severity: error
        line: 16
        found: urn:urn-smith:core:rule:integer
        example: |-
          rules:
            - urn:urn-smith:core:rule:at-most-fraction-digits:
                digits: 0
      """

  Scenario: A rule named after a format gets the rule for formats
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: The orders of a shop
            intent: Prices each order in the same way
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            size:
              description: The size of a box
              intent: Names each size once
              type-parameters: none
              type: string
              rules:
                - urn:urn-smith:core:rule:is-email: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/size/rules/0/urn:urn-smith:core:rule:is-email
        rule: urn:urn-smith:contract-checking:rule:known-part
        message: Must be the URN of a rule that exists
        fix: Write urn:urn-smith:core:rule:standard-format in place of urn:urn-smith:core:rule:is-email, as the example does
        severity: error
        line: 16
        found: urn:urn-smith:core:rule:is-email
        example: |-
          rules:
            - urn:urn-smith:core:rule:standard-format:
                format: email
      """

  Scenario: A rule text with no colon that is nearly a rule gets that rule
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: The orders of a shop
            intent: Prices each order in the same way
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            size:
              description: The size of a box
              intent: Names each size once
              type-parameters: none
              type: string
              rules:
                - urn:urn-smith:core:rule:at-most-character
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/size/rules/0
        rule: urn:urn-smith:core:rule:value-fits-type
        message: Must be the URN of a rule that exists
        fix: Write urn:urn-smith:core:rule:at-most-characters in place of urn:urn-smith:core:rule:at-most-character, as the example does
        severity: error
        line: 16
        found: urn:urn-smith:core:rule:at-most-character
        example: |-
          rules:
            - urn:urn-smith:core:rule:at-most-characters:
                count: 10
      """

  Scenario: A rule text named after a limit gets the rule for it
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: The orders of a shop
            intent: Prices each order in the same way
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            size:
              description: The size of a box
              intent: Names each size once
              type-parameters: none
              type: decimal
              rules:
                - urn:urn-smith:core:rule:max-value
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/size/rules/0
        rule: urn:urn-smith:core:rule:value-fits-type
        message: Must be the URN of a rule that exists
        fix: Write urn:urn-smith:core:rule:at-most-bound in place of urn:urn-smith:core:rule:max-value, as the example does
        severity: error
        line: 16
        found: urn:urn-smith:core:rule:max-value
        example: |-
          rules:
            - urn:urn-smith:core:rule:at-most-bound:
                bound: 10
      """

  Scenario: A rule text named after a whole number gets the rule for fraction digits
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: The orders of a shop
            intent: Prices each order in the same way
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            size:
              description: The size of a box
              intent: Names each size once
              type-parameters: none
              type: decimal
              rules:
                - urn:urn-smith:core:rule:integer
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/size/rules/0
        rule: urn:urn-smith:core:rule:value-fits-type
        message: Must be the URN of a rule that exists
        fix: Write urn:urn-smith:core:rule:at-most-fraction-digits in place of urn:urn-smith:core:rule:integer, as the example does
        severity: error
        line: 16
        found: urn:urn-smith:core:rule:integer
        example: |-
          rules:
            - urn:urn-smith:core:rule:at-most-fraction-digits:
                digits: 0
      """

  Scenario: A rule text that names no rule gets the allowed rules
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: The orders of a shop
            intent: Prices each order in the same way
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            size:
              description: The size of a box
              intent: Names each size once
              type-parameters: none
              type: string
              rules:
                - urn:acme:shop:rule:zebra
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/size/rules/0
        rule: urn:urn-smith:core:rule:value-fits-type
        message: Must be the URN of a rule that exists
        fix: Write one of the allowed URNs, or declare a rule under rules
        severity: error
        line: 16
        found: urn:acme:shop:rule:zebra
        allowed: urn:urn-smith:core:rule:one-of-choices, urn:urn-smith:core:rule:at-least-characters, urn:urn-smith:core:rule:at-most-characters, urn:urn-smith:core:rule:matches-pattern, urn:urn-smith:core:rule:standard-format
      """

  Scenario: A rule for lists on a list gets the kind array
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: The orders of a shop
            intent: Prices each order in the same way
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            size:
              description: The size of a box
              intent: Names each size once
              type-parameters: none
              type: string
              rules: none
          rules:
            is-long:
              description: The list is long
              intent: Refuses a short list
              applies-to:
                - list
              check: none
              failure-message: Must be long
              fix: Add an item
              severity: error
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /rules/is-long/applies-to/0
        rule: urn:urn-smith:core:rule:one-of-choices
        message: Must be one of the allowed values
        fix: Write array in place of list
        severity: error
        line: 21
        found: list
        allowed: boolean, decimal, string, object, array, map, union, operation, output
      """

  Scenario: A version of three numbers after a v gets the numbers
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: v1.2.3
            description: The orders of a shop
            intent: Prices each order in the same way
          uses:
            urn:urn-smith:core: 0.1.0
          definitions: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /contract/version
        rule: urn:urn-smith:core:rule:matches-pattern
        message: Must be a version of three numbers joined by points
        fix: Write 1.2.3
        severity: error
        line: 4
        found: v1.2.3
        example: 'version: 1.2.3'
      """

  Scenario: An empty text stays a problem next to a list in flow style
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: The orders of a shop
            intent: Prices each order in the same way
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            size:
              description:
              intent: Names each size once
              type-parameters: none
              type: string
              rules: []
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/size/rules
        rule: urn:urn-smith:contract-checking:rule:block-style
        message: Must be none when it is empty
        fix: 'Write rules: none'
        severity: error
        line: 15
        found: '[]'
      - file: shop.contract.yaml
        path: /definitions/size/description
        rule: urn:urn-smith:core:rule:value-fits-type
        message: Must not be empty, because description needs a value
        fix: Write what this part is or does, in one line
        severity: error
        line: 11
        found: nothing
        example: 'description: The code of an order'
      """

  Scenario: A rule text that names a rule of a contract that is not in the set gets a colon
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: The orders of a shop
            intent: Prices each order in the same way
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            size:
              description: The size of a box
              intent: Names each size once
              type-parameters: none
              type: string
              rules:
                - urn:acme:other:rule:zebra
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/size/rules/0
        rule: urn:urn-smith:core:rule:value-fits-type
        message: 'Must be one rule use: the URN of a rule with a colon, then its arguments or none'
        fix: Write a colon after the URN, then none
        severity: error
        line: 16
        found: urn:acme:other:rule:zebra
        example: |-
          rules:
            - urn:acme:other:rule:zebra: none
      """

  Scenario: A rule text with no section gets the form of a rule use
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: The orders of a shop
            intent: Prices each order in the same way
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            size:
              description: The size of a box
              intent: Names each size once
              type-parameters: none
              type: string
              rules:
                - urn:acme:shop:small
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/size/rules/0
        rule: urn:urn-smith:core:rule:value-fits-type
        message: 'Must be one rule use: the URN of a rule with a colon, then its arguments or none'
        fix: Write it in the form of the example
        severity: error
        line: 16
        found: urn:acme:shop:small
        example: |-
          rules:
            - urn:urn-smith:core:rule:at-most-characters:
                count: 200
            - urn:urn-smith:core:rule:distinct-items: none
      """

  Scenario: A rule text that is nearly a rule of the contract gets that rule, and not the rule for whole numbers
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: The orders of a shop
            intent: Prices each order in the same way
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            size:
              description: The size of a box
              intent: Names each size once
              type-parameters: none
              type: decimal
              rules:
                - urn:acme:shop:rule:whole-number
          rules:
            whole-numbers:
              description: The number is whole
              intent: Refuses a part of a number
              applies-to:
                - decimal
              check: urn:acme:shop:operation:whole-numbers-check
              failure-message: Must be whole
              fix: Write a whole number
              severity: error
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/size/rules/0
        rule: urn:urn-smith:core:rule:value-fits-type
        message: Must be the URN of a rule that exists
        fix: Write urn:acme:shop:rule:whole-numbers in place of urn:acme:shop:rule:whole-number, as the example does
        severity: error
        line: 16
        found: urn:acme:shop:rule:whole-number
        example: |-
          rules:
            - urn:acme:shop:rule:whole-numbers: none
      """

  Scenario: Choices under values of a decimal get the rule for choices
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: The orders of a shop
            intent: Prices each order in the same way
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            size:
              description: The size of a box
              intent: Names each size once
              type-parameters: none
              type: decimal
              values:
                - 1
                - 2
              rules: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/size/values
        rule: urn:urn-smith:core:rule:value-fits-type
        message: Must be the type of the values of a map, and not a list of choices
        fix: Remove values, and list the choices in the rule one-of-choices
        severity: error
        line: 15
        found: a list
        example: |-
          rules:
            - urn:urn-smith:core:rule:one-of-choices:
                choices:
                  - 1
                  - 2
      """

  Scenario: Values with nothing after the colon get the name of a type
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: The orders of a shop
            intent: Prices each order in the same way
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            size:
              description: The size of a box
              intent: Names each size once
              type-parameters: none
              type: map
              keys: string
              values:
              rules: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/size/values
        rule: urn:urn-smith:core:rule:value-fits-type
        message: Must be the name of a type, or a definition with its type arguments
        fix: Write a kind such as string, or the URN of a definition
        severity: error
        line: 16
        found: nothing
        example: 'values: string'
      """

  Scenario: A short type is a typo of a longer name with another first letter
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: The orders of a shop
            intent: Prices each order in the same way
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            sale:
              description: One sale
              intent: Holds what was sold
              type-parameters: none
              type: object
              properties:
                count: any
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties: none
            many:
              description: A count
              intent: Counts the boxes
              type-parameters: none
              type: decimal
              rules: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/sale/properties/count
        rule: urn:urn-smith:contract-checking:rule:known-part
        message: Must be a type that exists
        fix: Write urn:acme:shop:definition:many in place of any
        severity: error
        line: 16
        found: any
      """

  Scenario: A longer type is a typo of a short name with another first letter
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: The orders of a shop
            intent: Prices each order in the same way
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            day:
              description: The size of a box
              intent: Names each size once
              type-parameters: none
              type: xday
              rules: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/day/type
        rule: urn:urn-smith:contract-checking:rule:known-part
        message: Must be a type that exists
        fix: Write urn:urn-smith:core:definition:day in place of xday
        severity: error
        line: 14
        found: xday
      """

  Scenario: A rule in a list of flow style gets the problem of the rule
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
      """
      value:
        shop.contract.yaml: |-
          contract:
            namespace: acme
            domain: shop
            version: 1.0.0
            description: The orders of a shop
            intent: Prices each order in the same way
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            size:
              description: The size of a box
              intent: Names each size once
              type-parameters: none
              type: string
              rules:
                - [whole-number]
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      - file: shop.contract.yaml
        path: /definitions/size/rules/0
        rule: urn:urn-smith:core:rule:value-fits-type
        message: 'Must be one rule use: the URN of a rule with a colon, then its arguments or none'
        fix: Write it in the form of the example
        severity: error
        line: 16
        found: a list
        example: |-
          rules:
            - urn:urn-smith:core:rule:at-most-characters:
                count: 200
            - urn:urn-smith:core:rule:distinct-items: none
      """
