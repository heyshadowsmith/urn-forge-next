Feature: pure-implementation-check
  Checks the rule pure-implementation.

  Scenario: A run with nothing to report has no problem
    When I run "urn:urn-smith:scenario-checking:operation:pure-implementation-check" with:
      """
      value:
        folder:
          folder: shop
          contract: shop/shop.contract.yaml
          built: []
          loads: []
          unwritten: []
        uses: []
        scenarios: []
        properties: []
        mutation:
          waivers-file: shop/shop.waivers.yaml
          malformed: []
          waivers: []
          mutants: []
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A change that all scenarios pass with is a problem
    When I run "urn:urn-smith:scenario-checking:operation:pure-implementation-check" with:
      """
      value:
        folder:
          folder: shop
          contract: shop/shop.contract.yaml
          built: []
          loads: []
          unwritten: []
        uses: []
        scenarios: []
        properties: []
        mutation:
          waivers-file: shop/shop.waivers.yaml
          malformed: []
          waivers: []
          mutants:
            - path: shop/shop.implementation.ts
              shown: shop/shop.implementation.ts
              line: 7
              function: half
              from: '0'
              to: '1'
              occurrence: 1
              survived: true
            - path: shop/shop.implementation.ts
              shown: shop/shop.implementation.ts
              line: 9
              function: half
              from: a < b
              to: a <= b
              occurrence: 2
              survived: true
      """
    Then the output is "result":
      """
      true
      """

  Scenario: Other imports are impure
    When I run "urn:urn-smith:scenario-checking:operation:pure-implementation-check" with:
      """
      value:
        folder:
          folder: shop
          contract: shop/shop.contract.yaml
          built: []
          loads: []
          unwritten: []
        uses:
          - path: shop/shop.implementation.ts
            line: 1
            text: import { a } from "node:fs";
            use:
              kind: module
              beside: true
              follows: true
              known: true
          - path: shop/shop.implementation.ts
            line: 2
            text: import { a } from "other/runtime.ts";
            use:
              kind: module
              target: other/runtime.ts
              beside: false
              follows: true
              known: false
          - path: shop/shop.implementation.ts
            line: 3
            text: import { a } from "shop/rules.ts";
            use:
              kind: module
              target: shop/rules.ts
              beside: true
              follows: false
              known: true
          - path: shop/shop.implementation.ts
            line: 4
            text: import { a } from "shop/rules.ts";
            use:
              kind: module
              target: shop/rules.ts
              beside: true
              follows: true
              known: false
          - path: shop/shop.implementation.ts
            line: 5
            text: import { a } from "shop/rules.js";
            use:
              kind: module
              target: shop/rules.js
              beside: true
              follows: true
              known: true
        scenarios: []
        properties: []
        mutation:
          waivers-file: shop/shop.waivers.yaml
          malformed: []
          waivers: []
          mutants: []
      """
    Then the output is "result":
      """
      false
      """
