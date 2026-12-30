Feature: problems-of-set
  The problems of definitions that reach themselves through a definition with a type parameter.

  Scenario: A union with a generic narrowing of itself
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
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
      - file: lab.contract.yaml
        path: /definitions/node/variants/branch
        rule: urn:urn-smith:contract-checking:rule:no-cycle-through-generic
        message: Must not lead back to node through named-box, because named-box has a type parameter and narrows box
        severity: error
        line: 52
        found: "urn:acme:lab:definition:named-box with t: urn:acme:lab:definition:node"
      """

  Scenario: A definition that narrows a generic list of itself with a rule
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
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
      - file: lab.contract.yaml
        path: /definitions/node/type
        rule: urn:urn-smith:contract-checking:rule:no-cycle-through-generic
        message: Must not lead back to node through few, because few has a type parameter and narrows list-of
        severity: error
        line: 26
        found: "urn:acme:lab:definition:few with t: urn:acme:lab:definition:node"
      """

  Scenario: A definition that narrows a generic union of itself
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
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
      - file: lab.contract.yaml
        path: /definitions/node/type
        rule: urn:urn-smith:contract-checking:rule:no-cycle-through-generic
        message: Must not lead back to node through either, because either has a type parameter and is a union
        severity: error
        line: 52
        found: "urn:acme:lab:definition:either with t: urn:acme:lab:definition:node"
      """

  Scenario: Two narrowings with rules, one inside the other
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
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
      - file: lab.contract.yaml
        path: /definitions/node/variants/branch
        rule: urn:urn-smith:contract-checking:rule:no-cycle-through-generic
        message: Must not lead back to node through full-box, because full-box has a type parameter and narrows named-box
        severity: error
        line: 69
        found: "urn:acme:lab:definition:full-box with t: urn:acme:lab:definition:node"
      """

  Scenario: A generic narrowing with a list in its type argument
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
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
      - file: lab.contract.yaml
        path: /definitions/node/variants/branch
        rule: urn:urn-smith:contract-checking:rule:no-cycle-through-generic
        message: Must not lead back to node through list-box, because list-box has a type parameter and narrows box
        severity: error
        line: 54
        found: "urn:acme:lab:definition:list-box with t: urn:acme:lab:definition:node"
      """

  Scenario: A generic narrowing with two type parameters
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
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
      - file: lab.contract.yaml
        path: /definitions/node/variants/branch
        rule: urn:urn-smith:contract-checking:rule:no-cycle-through-generic
        message: Must not lead back to node through named-pair, because named-pair has a type parameter and narrows pair
        severity: error
        line: 55
        found: "urn:acme:lab:definition:named-pair with a: string and b: urn:acme:lab:definition:node"
      """

  Scenario: A union that reaches itself through a definition that narrows a generic narrowing
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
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
      - file: lab.contract.yaml
        path: /definitions/branch/type
        rule: urn:urn-smith:contract-checking:rule:no-cycle-through-generic
        message: Must not lead back to branch through named-box, because named-box has a type parameter and narrows box
        severity: error
        line: 49
        found: "urn:acme:lab:definition:named-box with t: urn:acme:lab:definition:node"
      """

  Scenario: A generic narrowing inside the type argument of another one
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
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
      - file: lab.contract.yaml
        path: /definitions/node/variants/branch
        rule: urn:urn-smith:contract-checking:rule:no-cycle-through-generic
        message: Must not lead back to node through named-box, because named-box has a type parameter and narrows box
        severity: error
        line: 52
        found: "urn:acme:lab:definition:named-box with t: urn:acme:lab:definition:named-box with t: urn:acme:lab:definition:node"
      """

  Scenario: A generic narrowing from another contract
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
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
      - file: lab.contract.yaml
        path: /definitions/node/variants/branch
        rule: urn:urn-smith:contract-checking:rule:no-cycle-through-generic
        message: Must not lead back to node through named-box, because named-box has a type parameter and narrows box
        severity: error
        line: 30
        found: "urn:acme:boxes:definition:named-box with t: urn:acme:lab:definition:node"
      """

  Scenario: A definition that narrows a generic narrowing of an object with no type parameter
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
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
      - file: lab.contract.yaml
        path: /definitions/node/type
        rule: urn:urn-smith:contract-checking:rule:no-cycle-through-generic
        message: Must not lead back to node through mark, because mark has a type parameter and narrows leaf
        severity: error
        line: 33
        found: "urn:acme:lab:definition:mark with t: urn:acme:lab:definition:node"
      """

  Scenario: A definition that narrows a generic string
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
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
      - file: lab.contract.yaml
        path: /definitions/node/type
        rule: urn:urn-smith:contract-checking:rule:no-cycle-through-generic
        message: Must not lead back to node through code, because code has a type parameter and narrows string
        severity: error
        line: 22
        found: "urn:acme:lab:definition:code with t: urn:acme:lab:definition:node"
      """

  Scenario: A definition that narrows a generic narrowing of a union with no type parameter
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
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
      - file: lab.contract.yaml
        path: /definitions/node/type
        rule: urn:urn-smith:contract-checking:rule:no-cycle-through-generic
        message: Must not lead back to node through mark, because mark has a type parameter and narrows part
        severity: error
        line: 42
        found: "urn:acme:lab:definition:mark with t: urn:acme:lab:definition:node"
      """

  Scenario: A definition that narrows a generic narrowing of a union that reaches itself
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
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
      - file: lab.contract.yaml
        path: /definitions/tree/variants/branch
        rule: urn:urn-smith:contract-checking:rule:no-cycle-through-generic
        message: Must not lead back to tree through named-box, because named-box has a type parameter and narrows box
        severity: error
        line: 52
        found: "urn:acme:lab:definition:named-box with t: urn:acme:lab:definition:tree"
      """

  Scenario: Two generic narrowings of each other
    When I run "urn:urn-smith:contract-checking:operation:problems-of-set" with:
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
      - file: lab.contract.yaml
        path: /definitions/left
        rule: urn:urn-smith:contract-checking:rule:acyclic-parts
        message: Must not reach the definition itself through other parts
        severity: error
        line: 10
        found: urn:acme:lab:definition:left -> urn:acme:lab:definition:right -> urn:acme:lab:definition:left
      - file: lab.contract.yaml
        path: /definitions/right
        rule: urn:urn-smith:contract-checking:rule:acyclic-parts
        message: Must not reach the definition itself through other parts
        severity: error
        line: 19
        found: urn:acme:lab:definition:right -> urn:acme:lab:definition:left -> urn:acme:lab:definition:right
      - file: lab.contract.yaml
        path: /definitions/node
        rule: urn:urn-smith:contract-checking:rule:finite-definition
        message: "Must have a finite value: a list, a map, an optional property or another variant must end each chain back to it"
        severity: error
        line: 28
      """
