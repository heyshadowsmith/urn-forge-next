Feature: no-cycle-through-generic-check
  True when no file of the set breaks the rule no-cycle-through-generic.

  Scenario: A union with a generic narrowing of itself breaks no-cycle-through-generic
    When I run "urn:urn-smith:contract-checking:operation:no-cycle-through-generic-check" with:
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
            leaf:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - text
              type: object
              properties:
                text: string
            box:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters:
                t: any
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - nodes
              type: object
              properties:
                nodes:
                  urn:urn-smith:core:definition:list-of:
                    t: t
            named-box:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters:
                t: any
              rules: none
              type:
                urn:acme:lab:definition:box:
                  t: t
            node:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              rules: none
              type: union
              variants:
                leaf: urn:acme:lab:definition:leaf
                branch:
                  urn:acme:lab:definition:named-box:
                    t: urn:acme:lab:definition:node
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A definition that narrows a generic list of itself with a rule breaks no-cycle-through-generic
    When I run "urn:urn-smith:contract-checking:operation:no-cycle-through-generic-check" with:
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
            few:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters:
                t: any
              rules:
                - urn:urn-smith:core:rule:at-least-items:
                    count: 1
              type:
                urn:urn-smith:core:definition:list-of:
                  t: t
            node:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              rules: none
              type:
                urn:acme:lab:definition:few:
                  t: urn:acme:lab:definition:node
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A definition that narrows a generic union of itself breaks no-cycle-through-generic
    When I run "urn:urn-smith:contract-checking:operation:no-cycle-through-generic-check" with:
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
            leaf:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - text
              type: object
              properties:
                text: string
            box:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters:
                t: any
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - nodes
              type: object
              properties:
                nodes:
                  urn:urn-smith:core:definition:list-of:
                    t: t
            either:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters:
                t: any
              rules: none
              type: union
              variants:
                leaf: urn:acme:lab:definition:leaf
                other:
                  urn:acme:lab:definition:box:
                    t: t
            node:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              rules: none
              type:
                urn:acme:lab:definition:either:
                  t: urn:acme:lab:definition:node
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: Two narrowings with rules, one inside the other breaks no-cycle-through-generic
    When I run "urn:urn-smith:contract-checking:operation:no-cycle-through-generic-check" with:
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
            leaf:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - text
              type: object
              properties:
                text: string
            box:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters:
                t: any
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - name
              type: object
              properties:
                nodes:
                  urn:urn-smith:core:definition:list-of:
                    t: t
                one: t
                name: string
            named-box:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters:
                t: any
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - nodes
              type:
                urn:acme:lab:definition:box:
                  t: t
            full-box:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters:
                t: any
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - one
              type:
                urn:acme:lab:definition:named-box:
                  t: t
            node:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              rules: none
              type: union
              variants:
                leaf: urn:acme:lab:definition:leaf
                branch:
                  urn:acme:lab:definition:full-box:
                    t: urn:acme:lab:definition:node
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A generic narrowing with a list in its type argument breaks no-cycle-through-generic
    When I run "urn:urn-smith:contract-checking:operation:no-cycle-through-generic-check" with:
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
            leaf:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - text
              type: object
              properties:
                text: string
            box:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters:
                t: any
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - nodes
              type: object
              properties:
                nodes:
                  urn:urn-smith:core:definition:list-of:
                    t: t
            list-box:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters:
                t: any
              rules: none
              type:
                urn:acme:lab:definition:box:
                  t:
                    urn:urn-smith:core:definition:list-of:
                      t: t
            node:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              rules: none
              type: union
              variants:
                leaf: urn:acme:lab:definition:leaf
                branch:
                  urn:acme:lab:definition:list-box:
                    t: urn:acme:lab:definition:node
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A generic narrowing with two type parameters breaks no-cycle-through-generic
    When I run "urn:urn-smith:contract-checking:operation:no-cycle-through-generic-check" with:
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
            leaf:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - text
              type: object
              properties:
                text: string
            pair:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters:
                a: any
                b: any
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - name
              type: object
              properties:
                left: a
                right: b
                name: string
            named-pair:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters:
                a: any
                b: any
              rules: none
              type:
                urn:acme:lab:definition:pair:
                  a: a
                  b: b
            node:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              rules: none
              type: union
              variants:
                leaf: urn:acme:lab:definition:leaf
                branch:
                  urn:acme:lab:definition:named-pair:
                    a: string
                    b: urn:acme:lab:definition:node
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A union that reaches itself through a definition that narrows a generic narrowing breaks no-cycle-through-generic
    When I run "urn:urn-smith:contract-checking:operation:no-cycle-through-generic-check" with:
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
            leaf:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - text
              type: object
              properties:
                text: string
            box:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters:
                t: any
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - nodes
              type: object
              properties:
                nodes:
                  urn:urn-smith:core:definition:list-of:
                    t: t
            named-box:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters:
                t: any
              rules: none
              type:
                urn:acme:lab:definition:box:
                  t: t
            branch:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              rules: none
              type:
                urn:acme:lab:definition:named-box:
                  t: urn:acme:lab:definition:node
            node:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              rules: none
              type: union
              variants:
                leaf: urn:acme:lab:definition:leaf
                branch: urn:acme:lab:definition:branch
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A generic narrowing inside the type argument of another one breaks no-cycle-through-generic
    When I run "urn:urn-smith:contract-checking:operation:no-cycle-through-generic-check" with:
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
            leaf:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - text
              type: object
              properties:
                text: string
            box:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters:
                t: any
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - nodes
              type: object
              properties:
                nodes:
                  urn:urn-smith:core:definition:list-of:
                    t: t
            named-box:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters:
                t: any
              rules: none
              type:
                urn:acme:lab:definition:box:
                  t: t
            node:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              rules: none
              type: union
              variants:
                leaf: urn:acme:lab:definition:leaf
                branch:
                  urn:acme:lab:definition:named-box:
                    t:
                      urn:acme:lab:definition:named-box:
                        t: urn:acme:lab:definition:node
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A generic narrowing from another contract breaks no-cycle-through-generic
    When I run "urn:urn-smith:contract-checking:operation:no-cycle-through-generic-check" with:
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
            urn:acme:boxes: 1.0.0
          definitions:
            leaf:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - text
              type: object
              properties:
                text: string
            node:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              rules: none
              type: union
              variants:
                leaf: urn:acme:lab:definition:leaf
                branch:
                  urn:acme:boxes:definition:named-box:
                    t: urn:acme:lab:definition:node
          rules: none
          operations: none
        boxes.contract.yaml: |
          contract:
            namespace: acme
            domain: boxes
            version: 1.0.0
            description: The lab of a customer
            intent: Gives the scenario a contract to check
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            box:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters:
                t: any
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - nodes
              type: object
              properties:
                nodes:
                  urn:urn-smith:core:definition:list-of:
                    t: t
            named-box:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters:
                t: any
              rules: none
              type:
                urn:acme:boxes:definition:box:
                  t: t
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A definition that narrows a generic narrowing of an object with no type parameter breaks no-cycle-through-generic
    When I run "urn:urn-smith:contract-checking:operation:no-cycle-through-generic-check" with:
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
            leaf:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - text
              type: object
              properties:
                text: string
            mark:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters:
                t: any
              rules: none
              type: urn:acme:lab:definition:leaf
            node:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              rules: none
              type:
                urn:acme:lab:definition:mark:
                  t: urn:acme:lab:definition:node
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A definition that narrows a generic string breaks no-cycle-through-generic
    When I run "urn:urn-smith:contract-checking:operation:no-cycle-through-generic-check" with:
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
            code:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters:
                t: any
              rules: none
              type: string
            node:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              rules: none
              type:
                urn:acme:lab:definition:code:
                  t: urn:acme:lab:definition:node
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A definition that narrows a generic narrowing of a union with no type parameter breaks no-cycle-through-generic
    When I run "urn:urn-smith:contract-checking:operation:no-cycle-through-generic-check" with:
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
            leaf:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - text
              type: object
              properties:
                text: string
            part:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              rules: none
              type: union
              variants:
                leaf: urn:acme:lab:definition:leaf
                bud: urn:acme:lab:definition:leaf
            mark:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters:
                t: any
              rules: none
              type: urn:acme:lab:definition:part
            node:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              rules: none
              type:
                urn:acme:lab:definition:mark:
                  t: urn:acme:lab:definition:node
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A definition that narrows a generic narrowing of a union that reaches itself breaks no-cycle-through-generic
    When I run "urn:urn-smith:contract-checking:operation:no-cycle-through-generic-check" with:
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
            leaf:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - text
              type: object
              properties:
                text: string
            box:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters:
                t: any
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - nodes
              type: object
              properties:
                nodes:
                  urn:urn-smith:core:definition:list-of:
                    t: t
            named-box:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters:
                t: any
              rules: none
              type:
                urn:acme:lab:definition:box:
                  t: t
            tree:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              rules: none
              type: union
              variants:
                leaf: urn:acme:lab:definition:leaf
                branch:
                  urn:acme:lab:definition:named-box:
                    t: urn:acme:lab:definition:tree
            node:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              rules: none
              type:
                urn:acme:lab:definition:named-box:
                  t: urn:acme:lab:definition:tree
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: Two generic narrowings of each other keeps no-cycle-through-generic
    When I run "urn:urn-smith:contract-checking:operation:no-cycle-through-generic-check" with:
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
            left:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters:
                t: any
              rules: none
              type:
                urn:acme:lab:definition:right:
                  t: t
            right:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters:
                t: any
              rules: none
              type:
                urn:acme:lab:definition:left:
                  t: t
            node:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              rules: none
              type:
                urn:acme:lab:definition:left:
                  t: urn:acme:lab:definition:node
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A union with a generic object of itself keeps no-cycle-through-generic
    When I run "urn:urn-smith:contract-checking:operation:no-cycle-through-generic-check" with:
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
            leaf:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - text
              type: object
              properties:
                text: string
            box:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters:
                t: any
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - nodes
              type: object
              properties:
                nodes:
                  urn:urn-smith:core:definition:list-of:
                    t: t
            node:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              rules: none
              type: union
              variants:
                leaf: urn:acme:lab:definition:leaf
                branch:
                  urn:acme:lab:definition:box:
                    t: urn:acme:lab:definition:node
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      true
      """

  Scenario: An object with a generic narrowing of itself keeps no-cycle-through-generic
    When I run "urn:urn-smith:contract-checking:operation:no-cycle-through-generic-check" with:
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
              type-parameters:
                t: any
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - nodes
              type: object
              properties:
                nodes:
                  urn:urn-smith:core:definition:list-of:
                    t: t
            named-box:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters:
                t: any
              rules: none
              type:
                urn:acme:lab:definition:box:
                  t: t
            node:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - name
              type: object
              properties:
                part:
                  urn:acme:lab:definition:named-box:
                    t: urn:acme:lab:definition:node
                name: string
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A union with a generic object of a generic narrowing of itself keeps no-cycle-through-generic
    When I run "urn:urn-smith:contract-checking:operation:no-cycle-through-generic-check" with:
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
            leaf:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - text
              type: object
              properties:
                text: string
            box:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters:
                t: any
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - nodes
              type: object
              properties:
                nodes:
                  urn:urn-smith:core:definition:list-of:
                    t: t
            named-box:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters:
                t: any
              rules: none
              type:
                urn:acme:lab:definition:box:
                  t: t
            node:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              rules: none
              type: union
              variants:
                leaf: urn:acme:lab:definition:leaf
                branch:
                  urn:acme:lab:definition:box:
                    t:
                      urn:acme:lab:definition:named-box:
                        t: urn:acme:lab:definition:node
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A union with a generic narrowing of another definition keeps no-cycle-through-generic
    When I run "urn:urn-smith:contract-checking:operation:no-cycle-through-generic-check" with:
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
            leaf:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - text
              type: object
              properties:
                text: string
            box:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters:
                t: any
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - nodes
              type: object
              properties:
                nodes:
                  urn:urn-smith:core:definition:list-of:
                    t: t
            named-box:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters:
                t: any
              rules: none
              type:
                urn:acme:lab:definition:box:
                  t: t
            node:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              rules: none
              type: union
              variants:
                leaf: urn:acme:lab:definition:leaf
                branch:
                  urn:acme:lab:definition:named-box:
                    t: urn:acme:lab:definition:leaf
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A definition that narrows a generic narrowing of a union that reaches itself through an object keeps no-cycle-through-generic
    When I run "urn:urn-smith:contract-checking:operation:no-cycle-through-generic-check" with:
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
            leaf:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - text
              type: object
              properties:
                text: string
            box:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters:
                t: any
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - nodes
              type: object
              properties:
                nodes:
                  urn:urn-smith:core:definition:list-of:
                    t: t
            named-box:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters:
                t: any
              rules: none
              type:
                urn:acme:lab:definition:box:
                  t: t
            tree:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              rules: none
              type: union
              variants:
                leaf: urn:acme:lab:definition:leaf
                branch:
                  urn:acme:lab:definition:box:
                    t: urn:acme:lab:definition:tree
            node:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              rules: none
              type:
                urn:acme:lab:definition:named-box:
                  t: urn:acme:lab:definition:tree
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      true
      """
