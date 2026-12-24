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
      - file: shop.contract.yaml
        path: /definitions/n
        rule: urn:urn-smith:contract-checking:rule:structure-of-a-union
        message: Must not have variants, because it narrows urn:acme:shop:definition:base and keeps the structure of that definition
        fix: Remove variants, or make a new definition with the type union
        severity: error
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
        message: An object needs properties, and only an object has properties or an identifier
        fix: Give an object properties, and remove properties and identifier from any other kind
        severity: error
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
        message: Must have 1 or more properties
        fix: Add a property, or use urn:urn-smith:core:definition:map-of for a value whose keys are not known
        severity: error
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
        message: Must have 2 or more variants
        fix: Add variants, or use another kind
        severity: error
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
        message: Must be a map
        fix: Use an object
        severity: error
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
        message: Must name a kind, a type parameter of this part, or a part of this contract that exists
        fix: Name a kind, a type parameter or a part that exists
        severity: error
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
        message: Must be none or a map
        fix: Write none, or a map
        severity: error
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
        message: Must be always, otherwise or the URN of an operation
        fix: Move the logic to an operation that takes the same input and gives one boolean, and write the URN of that operation here
        severity: error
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
        message: Must be none or a list
        fix: Write none, or a list
        severity: error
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
        message: Must be none or a list
        fix: Write none, or a list
        severity: error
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
        fix: Remove count
        severity: error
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
        fix: Change the value of bound
        severity: error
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
        fix: Change the value of choices
        severity: error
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
        message: Must be one of the properties low, high for the parameter limit
        fix: Change the value of limit
        severity: error
      - file: shop.contract.yaml
        path: /definitions/n/rules/0/urn:acme:shop:rule:fits/limit
        rule: urn:urn-smith:contract-checking:rule:rule-arguments
        message: Must have high for the parameter limit
        fix: Change the value of limit
        severity: error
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
        fix: Change the value of limit
        severity: error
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
        fix: Change the value of limit
        severity: error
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
              rules: none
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
              rules: none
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
        fix: Give a type for t, and remove u
        severity: error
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
              rules: none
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
          uses: none
          definitions:
            u:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              rules: none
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
        fix: Remove t
        severity: error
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
        message: Must be an object with no property kind, because the union writes the name of the variant there
        fix: Name an object definition with no property kind, and put a value of another kind in one of its properties
        severity: error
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
      - file: core.contract.yaml
        path: /contract/domain
        rule: urn:urn-smith:contract-checking:rule:free-domain-name
        message: Must not be the name of a file that build ships, such as core
        fix: Rename the domain
        severity: error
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
        message: Must not be the name of a file that build ships, such as case-folding
        fix: Rename the domain
        severity: error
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
        fix: Rename the domain or the file so that they match
        severity: error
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
        fix: Remove the other file of the contract
        severity: error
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
        fix: Remove one entry of uses from the chain
        severity: error
      - file: stock.contract.yaml
        path: /uses/urn:acme:shop
        rule: urn:urn-smith:contract-checking:rule:acyclic-uses
        message: Must not use urn:acme:shop, which uses this contract in turn
        fix: Remove one entry of uses from the chain
        severity: error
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
        fix: Remove one entry of uses from the chain
        severity: error
      - file: paint.contract.yaml
        path: /uses/urn:acme:stock
        rule: urn:urn-smith:contract-checking:rule:acyclic-uses
        message: Must not use urn:acme:stock, which uses this contract in turn
        fix: Remove one entry of uses from the chain
        severity: error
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
        fix: Give the file of the contract with the set
        severity: error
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
        message: Must pin the version of urn:acme:stock that is given, 1.0.0
        fix: Pin the version of the contract in the set
        severity: error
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
        fix: Remove the entry from uses
        severity: error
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
        message: Must not be here
        fix: Remove the key
        severity: error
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
        message: Must have domain
        fix: Add each property of domain
        severity: error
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
        message: Must have namespace
        fix: Add each property of namespace
        severity: error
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
        path: ""
        rule: urn:urn-smith:core:rule:value-fits-type
        message: Must be an object
        fix: Use an object
        severity: error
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
        fix: Remove the other file of the contract
        severity: error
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
        message: Must have domain
        fix: Add each property of domain
        severity: error
      - file: b/shop.contract.yaml
        path: /contract/domain
        rule: urn:urn-smith:core:rule:required-properties
        message: Must have domain
        fix: Add each property of domain
        severity: error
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
        message: Must be written in block style, one entry on each line, and none when empty
        fix: Write one entry on each line, and none for an empty map or list
        severity: error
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
        message: Must not be here
        fix: Remove the key
        severity: error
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
          uses: none
          definitions:
            a:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              rules: none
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
        message: Must name a kind, a type parameter of this part, or a part of this contract that exists
        fix: Name a kind, a type parameter or a part that exists
        severity: error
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
          uses: none
          definitions:
            a:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              rules: none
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
        message: Must name a kind, a type parameter of this part, or a part of this contract that exists
        fix: Name a kind, a type parameter or a part that exists
        severity: error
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
        message: Must not be here
        fix: Remove the key
        severity: error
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
        fix: Name the part that replaces it
        severity: warning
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
      - file: shop.contract.yaml
        path: /definitions/b/properties/x/urn:urn-smith:core:definition:list-of/t
        rule: urn:urn-smith:core:rule:value-fits-type
        message: Must be the name of a type, or a definition with its type arguments
        fix: Write a kind such as string, or the URN of a definition
        severity: error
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
      - file: shop.contract.yaml
        path: /definitions/b/type/decimal
        rule: urn:urn-smith:core:rule:value-fits-type
        message: Must not have type arguments, because only a definition takes them
        fix: Write only the name, or the URN of a definition
        severity: error
      - file: shop.contract.yaml
        path: /definitions/c/type/urn:urn-smith:core:definition:list-of/t/urn:urn-smith:core:definition:list-of
        rule: urn:urn-smith:core:rule:value-fits-type
        message: Must be a map that gives each type parameter its type
        fix: 'Write each type parameter with its type, such as t: string'
        severity: error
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
        message: Must name a kind, a type parameter of this part, or a part of this contract that exists
        fix: Name a kind, a type parameter or a part that exists
        severity: error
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
        message: Must be any or a list of kinds
        fix: Write any, or a list of kinds
        severity: error
      - file: shop.contract.yaml
        path: /definitions/a/type-parameters/u
        rule: urn:urn-smith:core:rule:value-fits-type
        message: Must be any or a list of kinds
        fix: Write any, or a list of kinds
        severity: error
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
        fix: Remove each item that repeats another
        severity: error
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
        message: Must be none or a list
        fix: Write none, or a list
        severity: error
      - file: shop.contract.yaml
        path: /definitions/b/rules/0/urn:urn-smith:core:rule:at-least-bound
        rule: urn:urn-smith:core:rule:value-fits-type
        message: Must be none or a map
        fix: Write none, or a map
        severity: error
      - file: shop.contract.yaml
        path: /definitions/c/rules/0/urn:urn-smith:core:rule:one-of-choices/choices/1
        rule: urn:urn-smith:core:rule:value-fits-type
        message: Must be a text, a number, a boolean, a list or a map
        fix: Write a value
        severity: error
      - file: shop.contract.yaml
        path: /rules/r/applies-to
        rule: urn:urn-smith:core:rule:value-fits-type
        message: Must be none or a list
        fix: Write none, or a list
        severity: error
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
        message: 'Key "bound": Must match urn:[a-z][a-z0-9]*(-[a-z][a-z0-9]*)*:[a-z][a-z0-9]*(-[a-z][a-z0-9]*)*:(definition|rule|operation):[a-z][a-z0-9]*(-[a-z][a-z0-9]*)*'
        fix: Change the text so that all of it matches urn:[a-z][a-z0-9]*(-[a-z][a-z0-9]*)*:[a-z][a-z0-9]*(-[a-z][a-z0-9]*)*:(definition|rule|operation):[a-z][a-z0-9]*(-[a-z][a-z0-9]*)*
        severity: error
      - file: shop.contract.yaml
        path: /definitions/a/rules/0/bound
        rule: urn:urn-smith:core:rule:value-fits-type
        message: Must be none or a map
        fix: Write none, or a map
        severity: error
      - file: shop.contract.yaml
        path: /definitions/b/rules/0
        rule: urn:urn-smith:core:rule:value-fits-type
        message: Must be a map
        fix: Use an object
        severity: error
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
        message: Must be an object
        fix: Use an object
        severity: error
      - file: shop.contract.yaml
        path: /definitions/b/properties
        rule: urn:urn-smith:core:rule:value-fits-type
        message: Must be a map
        fix: Use an object
        severity: error
      - file: shop.contract.yaml
        path: /operations/size/outputs
        rule: urn:urn-smith:core:rule:value-fits-type
        message: Must be a list
        fix: Use a list
        severity: error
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
        fix: Write a value
        severity: error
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
        message: Must have domain
        fix: Add each property of domain
        severity: error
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
          uses: none
          definitions:
            a:
              description: A part of the shop
              intent: Gives the scenario a part
              type-parameters: none
              rules: none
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
        fix: Use another key
        severity: error
      - file: shop.contract.yaml
        path: /definitions/a/type-parameters/prototype
        rule: urn:urn-smith:core:rule:value-fits-type
        message: Must not use the key constructor, prototype or __proto__
        fix: Use another key
        severity: error
      """
