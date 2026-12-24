Feature: definition
  A definition: its fields, its name, its type and its type parameters.

  Scenario: The name decimal is reserved
    When I check a "urn:urn-smith:contract-checking:definition:part-name" with:
      """
      decimal
      """
    Then the value is refused by "urn:urn-smith:contract-checking:rule:not-reserved"

  Scenario: The name map is reserved
    When I check a "urn:urn-smith:contract-checking:definition:part-name" with:
      """
      map
      """
    Then the value is refused by "urn:urn-smith:contract-checking:rule:not-reserved"

  Scenario: The name none is reserved
    When I check a "urn:urn-smith:contract-checking:definition:part-name" with:
      """
      none
      """
    Then the value is refused by "urn:urn-smith:contract-checking:rule:not-reserved"

  Scenario: The name always is reserved
    When I check a "urn:urn-smith:contract-checking:definition:part-name" with:
      """
      always
      """
    Then the value is refused by "urn:urn-smith:contract-checking:rule:not-reserved"

  Scenario: The name otherwise is reserved
    When I check a "urn:urn-smith:contract-checking:definition:part-name" with:
      """
      otherwise
      """
    Then the value is refused by "urn:urn-smith:contract-checking:rule:not-reserved"

  Scenario: The name any is reserved
    When I check a "urn:urn-smith:contract-checking:definition:part-name" with:
      """
      any
      """
    Then the value is refused by "urn:urn-smith:contract-checking:rule:not-reserved"

  Scenario: A definition with no fields but deprecated is refused
    When I check a "urn:urn-smith:contract-checking:definition:definition" with:
      """
      deprecated: false
      """
    Then the value is refused by "urn:urn-smith:core:rule:required-properties"

  Scenario: A definition name is not reserved
    When I check a "urn:urn-smith:contract-checking:definition:definitions" with:
      """
      decimal:
        description: A value
        intent: Names a value
        type-parameters: {}
        rules: []
        type:
          kind: named
          name: string
      """
    Then the value is refused by "urn:urn-smith:contract-checking:rule:not-reserved"

  Scenario: A definition name with a capital letter is refused
    When I check a "urn:urn-smith:contract-checking:definition:definitions" with:
      """
      Amount:
        description: A value
        intent: Names a value
        type-parameters: {}
        rules: []
        type:
          kind: named
          name: string
      """
    Then the value is refused by "urn:urn-smith:core:rule:matches-pattern"

  Scenario: An object with no properties is refused
    When I check a "urn:urn-smith:contract-checking:definition:definition" with:
      """
      description: A value
      intent: Names a value
      type-parameters: {}
      rules: []
      type:
        kind: named
        name: object
      """
    Then the value is refused by "urn:urn-smith:contract-checking:rule:structure-of-an-object"

  Scenario: A string with properties is refused
    When I check a "urn:urn-smith:contract-checking:definition:definition" with:
      """
      description: A value
      intent: Names a value
      type-parameters: {}
      rules: []
      type:
        kind: named
        name: string
      properties:
        x:
          kind: named
          name: string
      """
    Then the value is refused by "urn:urn-smith:contract-checking:rule:structure-of-an-object"

  Scenario: A string with an identifier is refused
    When I check a "urn:urn-smith:contract-checking:definition:definition" with:
      """
      description: A value
      intent: Names a value
      type-parameters: {}
      rules: []
      type:
        kind: named
        name: string
      identifier: x
      """
    Then the value is refused by "urn:urn-smith:contract-checking:rule:structure-of-an-object"

  Scenario: An array with no items is refused
    When I check a "urn:urn-smith:contract-checking:definition:definition" with:
      """
      description: A value
      intent: Names a value
      type-parameters: {}
      rules: []
      type:
        kind: named
        name: array
      """
    Then the value is refused by "urn:urn-smith:contract-checking:rule:structure-of-an-array"

  Scenario: A decimal with items is refused
    When I check a "urn:urn-smith:contract-checking:definition:definition" with:
      """
      description: A value
      intent: Names a value
      type-parameters: {}
      rules: []
      type:
        kind: named
        name: decimal
      items:
        kind: named
        name: string
      """
    Then the value is refused by "urn:urn-smith:contract-checking:rule:structure-of-an-array"

  Scenario: A generic definition with items is refused
    When I check a "urn:urn-smith:contract-checking:definition:definition" with:
      """
      description: A value
      intent: Names a value
      type-parameters: {}
      rules: []
      type:
        kind: applied
        application:
          list-of:
            t:
              kind: named
              name: string
      items:
        kind: named
        name: string
      """
    Then the value is refused by "urn:urn-smith:contract-checking:rule:structure-of-an-array"

  Scenario: A map with no keys is refused
    When I check a "urn:urn-smith:contract-checking:definition:definition" with:
      """
      description: A value
      intent: Names a value
      type-parameters: {}
      rules: []
      type:
        kind: named
        name: map
      values:
        kind: named
        name: string
      """
    Then the value is refused by "urn:urn-smith:contract-checking:rule:structure-of-a-map"

  Scenario: A map with no values is refused
    When I check a "urn:urn-smith:contract-checking:definition:definition" with:
      """
      description: A value
      intent: Names a value
      type-parameters: {}
      rules: []
      type:
        kind: named
        name: map
      keys:
        kind: named
        name: string
      """
    Then the value is refused by "urn:urn-smith:contract-checking:rule:structure-of-a-map"

  Scenario: A string with keys is refused
    When I check a "urn:urn-smith:contract-checking:definition:definition" with:
      """
      description: A value
      intent: Names a value
      type-parameters: {}
      rules: []
      type:
        kind: named
        name: string
      keys:
        kind: named
        name: string
      """
    Then the value is refused by "urn:urn-smith:contract-checking:rule:structure-of-a-map"

  Scenario: A string with values is refused
    When I check a "urn:urn-smith:contract-checking:definition:definition" with:
      """
      description: A value
      intent: Names a value
      type-parameters: {}
      rules: []
      type:
        kind: named
        name: string
      values:
        kind: named
        name: string
      """
    Then the value is refused by "urn:urn-smith:contract-checking:rule:structure-of-a-map"

  Scenario: A union with no variants is refused
    When I check a "urn:urn-smith:contract-checking:definition:definition" with:
      """
      description: A value
      intent: Names a value
      type-parameters: {}
      rules: []
      type:
        kind: named
        name: union
      """
    Then the value is refused by "urn:urn-smith:contract-checking:rule:structure-of-a-union"

  Scenario: A string with variants is refused
    When I check a "urn:urn-smith:contract-checking:definition:definition" with:
      """
      description: A value
      intent: Names a value
      type-parameters: {}
      rules: []
      type:
        kind: named
        name: string
      variants:
        card:
          kind: named
          name: string
        cash:
          kind: named
          name: string
      """
    Then the value is refused by "urn:urn-smith:contract-checking:rule:structure-of-a-union"

  Scenario: A union of one variant is refused
    When I check a "urn:urn-smith:contract-checking:definition:variants" with:
      """
      x:
        kind: named
        name: string
      """
    Then the value is refused by "urn:urn-smith:core:rule:at-least-entries"

  Scenario: A property name with a capital letter is refused
    When I check a "urn:urn-smith:contract-checking:definition:properties" with:
      """
      Bad:
        kind: named
        name: string
      """
    Then the value is refused by "urn:urn-smith:core:rule:matches-pattern"

  Scenario: A type of two generic definitions is refused
    When I check a "urn:urn-smith:contract-checking:definition:type-application" with:
      """
      list-of:
        t:
          kind: named
          name: string
      map-of:
        t:
          kind: named
          name: string
      """
    Then the value is refused by "urn:urn-smith:contract-checking:rule:one-entry"

  Scenario: A type parameter that takes all is refused
    When I check a "urn:urn-smith:contract-checking:definition:type-parameters" with:
      """
      t: all
      """
    Then the value is refused by "urn:urn-smith:core:rule:value-fits-type"

  Scenario: A type parameter that takes none is refused
    When I check a "urn:urn-smith:contract-checking:definition:type-parameters" with:
      """
      t: none
      """
    Then the value is refused by "urn:urn-smith:core:rule:value-fits-type"

  Scenario: A type parameter that takes one kind twice is refused
    When I check a "urn:urn-smith:contract-checking:definition:type-parameters" with:
      """
      t:
        - string
        - string
      """
    Then the value is refused by "urn:urn-smith:core:rule:distinct-items"

  Scenario: A type parameter that takes an unknown kind is refused
    When I check a "urn:urn-smith:contract-checking:definition:type-parameters" with:
      """
      t:
        - text
      """
    Then the value is refused by "urn:urn-smith:core:rule:one-of-choices"

  Scenario: A type parameter named any is refused
    When I check a "urn:urn-smith:contract-checking:definition:type-parameters" with:
      """
      any:
        - boolean
        - decimal
        - string
        - object
        - array
        - map
        - union
      """
    Then the value is refused by "urn:urn-smith:contract-checking:rule:not-reserved"

  Scenario: Identifies with no domain is refused
    When I check a "urn:urn-smith:contract-checking:definition:contract-urn" with:
      """
      urn:acme
      """
    Then the value is refused by "urn:urn-smith:core:rule:matches-pattern"

  Scenario: A name that is not reserved passes
    When I run "urn:urn-smith:contract-checking:operation:not-reserved-check" with:
      """
      value: amount
      """
    Then the output is "result":
      """
      true
      """

  Scenario: An object with properties passes
    When I run "urn:urn-smith:contract-checking:operation:structure-of-an-object-check" with:
      """
      value:
        description: A value
        intent: Names a value
        type-parameters: {}
        rules: []
        type:
          kind: named
          name: object
        properties:
          label:
            kind: named
            name: string
        identifier: label
      """
    Then the output is "result":
      """
      true
      """

  Scenario: An array with items passes
    When I run "urn:urn-smith:contract-checking:operation:structure-of-an-array-check" with:
      """
      value:
        description: A value
        intent: Names a value
        type-parameters: {}
        rules: []
        type:
          kind: named
          name: array
        items:
          kind: named
          name: string
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A map with keys and values passes
    When I run "urn:urn-smith:contract-checking:operation:structure-of-a-map-check" with:
      """
      value:
        description: A value
        intent: Names a value
        type-parameters: {}
        rules: []
        type:
          kind: named
          name: map
        keys:
          kind: named
          name: string
        values:
          kind: named
          name: decimal
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A string with no keys and no values passes
    When I run "urn:urn-smith:contract-checking:operation:structure-of-a-map-check" with:
      """
      value:
        description: A value
        intent: Names a value
        type-parameters: {}
        rules: []
        type:
          kind: named
          name: string
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A union with variants passes
    When I run "urn:urn-smith:contract-checking:operation:structure-of-a-union-check" with:
      """
      value:
        description: A value
        intent: Names a value
        type-parameters: {}
        rules: []
        type:
          kind: named
          name: union
        variants:
          card:
            kind: named
            name: string
          cash:
            kind: named
            name: string
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A string with no variants passes
    When I run "urn:urn-smith:contract-checking:operation:structure-of-a-union-check" with:
      """
      value:
        description: A value
        intent: Names a value
        type-parameters: {}
        rules: []
        type:
          kind: named
          name: string
      """
    Then the output is "result":
      """
      true
      """
