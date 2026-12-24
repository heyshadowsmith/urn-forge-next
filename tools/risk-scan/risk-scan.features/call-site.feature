Feature: call-site
  The failure of the first added line that calls a new module or a new name outside a flag check
  Keeps new code unreachable until its flag turns on

  Scenario: No new module and no new name
    When I run "urn:urn-smith-tools:risk-scan:operation:call-site" with:
      """
      path: "src/app.ts"
      status: "M"
      companion: false
      verified: false
      added: 
        - number: 1
          text: "import { a } from './a';"
      guarded: []
      new-modules: []
      new-names: []
      """
    Then the output is "result":
      """
      []
      """

  Scenario: An import of a new module
    When I run "urn:urn-smith-tools:risk-scan:operation:call-site" with:
      """
      path: "src/app.ts"
      status: "M"
      companion: false
      verified: false
      added: 
        - number: 1
          text: "const x = 1;"
        - number: 2
          text: "import { a } from \"./feature\";"
      guarded: []
      new-modules: 
        - "src/feature"
      new-names: []
      """
    Then the output is "result":
      """
      - check: "verify"
        rule: "effect-additive"
        message: "line 2 adds a call site for new code outside a flag check"
      """

  Scenario: An import of a module that is not new
    When I run "urn:urn-smith-tools:risk-scan:operation:call-site" with:
      """
      path: "src/app.ts"
      status: "M"
      companion: false
      verified: false
      added: 
        - number: 2
          text: "import { a } from './other';"
      guarded: []
      new-modules: 
        - "src/feature"
      new-names: []
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A require of a new module
    When I run "urn:urn-smith-tools:risk-scan:operation:call-site" with:
      """
      path: "src/app.ts"
      status: "M"
      companion: false
      verified: false
      added: 
        - number: 3
          text: "const a = require('./feature.js');"
      guarded: []
      new-modules: 
        - "src/feature"
      new-names: []
      """
    Then the output is "result":
      """
      - check: "verify"
        rule: "effect-additive"
        message: "line 3 adds a call site for new code outside a flag check"
      """

  Scenario: A dynamic import of a new module
    When I run "urn:urn-smith-tools:risk-scan:operation:call-site" with:
      """
      path: "src/app.ts"
      status: "M"
      companion: false
      verified: false
      added: 
        - number: 4
          text: "await import( './feature.ts')"
      guarded: []
      new-modules: 
        - "src/feature"
      new-names: []
      """
    Then the output is "result":
      """
      - check: "verify"
        rule: "effect-additive"
        message: "line 4 adds a call site for new code outside a flag check"
      """

  Scenario: A path up one folder
    When I run "urn:urn-smith-tools:risk-scan:operation:call-site" with:
      """
      path: "src/lib/app.ts"
      status: "M"
      companion: false
      verified: false
      added: 
        - number: 5
          text: "import a from '../feature';"
      guarded: []
      new-modules: 
        - "src/feature"
      new-names: []
      """
    Then the output is "result":
      """
      - check: "verify"
        rule: "effect-additive"
        message: "line 5 adds a call site for new code outside a flag check"
      """

  Scenario: A path at the root
    When I run "urn:urn-smith-tools:risk-scan:operation:call-site" with:
      """
      path: "app.ts"
      status: "M"
      companion: false
      verified: false
      added: 
        - number: 5
          text: "import a from './feature';"
      guarded: []
      new-modules: 
        - "feature"
      new-names: []
      """
    Then the output is "result":
      """
      - check: "verify"
        rule: "effect-additive"
        message: "line 5 adds a call site for new code outside a flag check"
      """

  Scenario: A package import is never a new module
    When I run "urn:urn-smith-tools:risk-scan:operation:call-site" with:
      """
      path: "src/app.ts"
      status: "M"
      companion: false
      verified: false
      added: 
        - number: 1
          text: "import a from 'feature';"
      guarded: []
      new-modules: 
        - "feature"
        - "src/feature"
      new-names: []
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A guarded line may call new code
    When I run "urn:urn-smith-tools:risk-scan:operation:call-site" with:
      """
      path: "src/app.ts"
      status: "M"
      companion: false
      verified: false
      added: 
        - number: 1
          text: "import a from './feature';"
        - number: 2
          text: "run(newThing);"
      guarded: 
        - 1
        - 2
      new-modules: 
        - "src/feature"
      new-names: 
        - "newThing"
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A call of a new name
    When I run "urn:urn-smith-tools:risk-scan:operation:call-site" with:
      """
      path: "src/app.ts"
      status: "M"
      companion: false
      verified: false
      added: 
        - number: 7
          text: "const y = newThing(1);"
      guarded: []
      new-modules: []
      new-names: 
        - "newThing"
      """
    Then the output is "result":
      """
      - check: "verify"
        rule: "effect-additive"
        message: "line 7 adds a call site for new code outside a flag check"
      """

  Scenario: A new name inside a longer word is no call
    When I run "urn:urn-smith-tools:risk-scan:operation:call-site" with:
      """
      path: "src/app.ts"
      status: "M"
      companion: false
      verified: false
      added: 
        - number: 7
          text: "const y = newThings(1);"
      guarded: []
      new-modules: []
      new-names: 
        - "newThing"
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A new name with a dollar sign
    When I run "urn:urn-smith-tools:risk-scan:operation:call-site" with:
      """
      path: "src/app.ts"
      status: "M"
      companion: false
      verified: false
      added: 
        - number: 7
          text: "use($store);"
      guarded: []
      new-modules: []
      new-names: 
        - "$store"
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A verified file may name new code
    When I run "urn:urn-smith-tools:risk-scan:operation:call-site" with:
      """
      path: "src/app.ts"
      status: "M"
      companion: false
      verified: true
      added: 
        - number: 7
          text: "const y = newThing(1);"
      guarded: []
      new-modules: []
      new-names: 
        - "newThing"
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A verified file may not import a new module
    When I run "urn:urn-smith-tools:risk-scan:operation:call-site" with:
      """
      path: "src/app.ts"
      status: "M"
      companion: false
      verified: true
      added: 
        - number: 7
          text: "import a from './feature';"
      guarded: []
      new-modules: 
        - "src/feature"
      new-names: []
      """
    Then the output is "result":
      """
      - check: "verify"
        rule: "effect-additive"
        message: "line 7 adds a call site for new code outside a flag check"
      """

  Scenario: Only the first call site fails
    When I run "urn:urn-smith-tools:risk-scan:operation:call-site" with:
      """
      path: "src/app.ts"
      status: "M"
      companion: false
      verified: false
      added: 
        - number: 1
          text: "a();"
        - number: 2
          text: "a();"
      guarded: []
      new-modules: []
      new-names: 
        - "a"
      """
    Then the output is "result":
      """
      - check: "verify"
        rule: "effect-additive"
        message: "line 1 adds a call site for new code outside a flag check"
      """

  Scenario: An added file is not checked
    When I run "urn:urn-smith-tools:risk-scan:operation:call-site" with:
      """
      path: "src/app.ts"
      status: "A"
      companion: false
      verified: false
      added: 
        - number: 1
          text: "a();"
      guarded: []
      new-modules: []
      new-names: 
        - "a"
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A renamed file is not checked
    When I run "urn:urn-smith-tools:risk-scan:operation:call-site" with:
      """
      path: "src/app.ts"
      status: "R"
      companion: false
      verified: false
      added: 
        - number: 1
          text: "a();"
      guarded: []
      new-modules: []
      new-names: 
        - "a"
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A file that only comes with a change is not checked
    When I run "urn:urn-smith-tools:risk-scan:operation:call-site" with:
      """
      path: "src/app.ts"
      status: "M"
      companion: true
      verified: false
      added: 
        - number: 1
          text: "a();"
      guarded: []
      new-modules: []
      new-names: 
        - "a"
      """
    Then the output is "result":
      """
      []
      """

  Scenario: The first of several names that a line holds
    When I run "urn:urn-smith-tools:risk-scan:operation:call-site" with:
      """
      path: "src/app.ts"
      status: "M"
      companion: false
      verified: false
      added: 
        - number: 1
          text: "b(a);"
      guarded: []
      new-modules: []
      new-names: 
        - "a"
        - "b"
      """
    Then the output is "result":
      """
      - check: "verify"
        rule: "effect-additive"
        message: "line 1 adds a call site for new code outside a flag check"
      """

  Scenario: A name is no pattern
    When I run "urn:urn-smith-tools:risk-scan:operation:call-site" with:
      """
      path: "src/app.ts"
      status: "M"
      companion: false
      verified: false
      added: 
        - number: 1
          text: "axb();"
      guarded: []
      new-modules: []
      new-names: 
        - "?"
        - "a.b"
      """
    Then the output is "result":
      """
      []
      """
