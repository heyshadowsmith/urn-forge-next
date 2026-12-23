Feature: check-vercel
  A required result that passes when the vercel.json file of the site sets framework, installCommand, outputDirectory and ignoreCommand, and that names each one that it does not set
  Finds a site that Vercel would build with the wrong settings

  Scenario: A file that sets the four settings passes
    When I run "urn:urn-smith-tools:doctor:operation:check-vercel" with:
      """
      site: "docs"
      state: "read"
      settings:
        - "framework"
        - "installCommand"
        - "outputDirectory"
        - "ignoreCommand"
        - "buildCommand"
      """
    Then the output is "result":
      """
      name: "docs/vercel.json"
      ok: true
      required: true
      detail: "sets framework, installCommand, outputDirectory, ignoreCommand"
      """

  Scenario: A file that does not exist fails
    When I run "urn:urn-smith-tools:doctor:operation:check-vercel" with:
      """
      site: "docs"
      state: "missing"
      settings: []
      """
    Then the output is "result":
      """
      name: "docs/vercel.json"
      ok: false
      required: true
      detail: "the file does not exist"
      fix: "Add docs/vercel.json. See knowledge/deployment.md."
      """

  Scenario: A file that is not valid JSON fails
    When I run "urn:urn-smith-tools:doctor:operation:check-vercel" with:
      """
      site: "docs"
      state: "broken"
      settings: []
      """
    Then the output is "result":
      """
      name: "docs/vercel.json"
      ok: false
      required: true
      detail: "the file is not valid JSON"
      fix: "Correct the JSON in docs/vercel.json."
      """

  Scenario: A file that does not set framework fails
    When I run "urn:urn-smith-tools:doctor:operation:check-vercel" with:
      """
      site: "docs"
      state: "read"
      settings:
        - "installCommand"
        - "outputDirectory"
        - "ignoreCommand"
      """
    Then the output is "result":
      """
      name: "docs/vercel.json"
      ok: false
      required: true
      detail: "does not set framework"
      fix: "Set framework in docs/vercel.json. See knowledge/deployment.md."
      """

  Scenario: A file that does not set installCommand fails
    When I run "urn:urn-smith-tools:doctor:operation:check-vercel" with:
      """
      site: "docs"
      state: "read"
      settings:
        - "framework"
        - "outputDirectory"
        - "ignoreCommand"
      """
    Then the output is "result":
      """
      name: "docs/vercel.json"
      ok: false
      required: true
      detail: "does not set installCommand"
      fix: "Set installCommand in docs/vercel.json. See knowledge/deployment.md."
      """

  Scenario: A file that does not set outputDirectory fails
    When I run "urn:urn-smith-tools:doctor:operation:check-vercel" with:
      """
      site: "docs"
      state: "read"
      settings:
        - "framework"
        - "installCommand"
        - "ignoreCommand"
      """
    Then the output is "result":
      """
      name: "docs/vercel.json"
      ok: false
      required: true
      detail: "does not set outputDirectory"
      fix: "Set outputDirectory in docs/vercel.json. See knowledge/deployment.md."
      """

  Scenario: A file that does not set ignoreCommand fails
    When I run "urn:urn-smith-tools:doctor:operation:check-vercel" with:
      """
      site: "docs"
      state: "read"
      settings:
        - "framework"
        - "installCommand"
        - "outputDirectory"
      """
    Then the output is "result":
      """
      name: "docs/vercel.json"
      ok: false
      required: true
      detail: "does not set ignoreCommand"
      fix: "Set ignoreCommand in docs/vercel.json. See knowledge/deployment.md."
      """

  Scenario: Each setting that is not there is named
    When I run "urn:urn-smith-tools:doctor:operation:check-vercel" with:
      """
      site: "docs"
      state: "read"
      settings:
        - "installCommand"
        - "outputDirectory"
      """
    Then the output is "result":
      """
      name: "docs/vercel.json"
      ok: false
      required: true
      detail: "does not set framework, ignoreCommand"
      fix: "Set framework, ignoreCommand in docs/vercel.json. See knowledge/deployment.md."
      """
