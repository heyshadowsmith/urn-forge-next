Feature: lint-footer
  A problem for each trailer whose key is not one of the trailers that the tools read
  Keeps trailers to the keys that the risk scan and the other tools know

  Scenario: An unknown trailer
    When I run "urn:urn-smith-tools:risk-scan:operation:lint-footer" with:
      """
      raw: "fix: x\n\nWhy.\n\nEffect: modify\nSigned-off-by: me"
      """
    Then the output is "result":
      """
      - rule: "trailer-known"
        message: "Signed-off-by: is not an allowed trailer (Effect, Flag, Reversible, Incident, Split-Of, Risk-Score, Risk-Band, Docs, Decision)"
      """

  Scenario: Each known trailer, in any case
    When I run "urn:urn-smith-tools:risk-scan:operation:lint-footer" with:
      """
      raw: "fix: x\n\nWhy.\n\neffect: modify\nFlag: a\nReversible: yes\nIncident: 1\nSplit-Of: 2\nRisk-Score: 3\nRisk-Band: auto\nDocs: unchanged\nDECISION: 0001"
      """
    Then the output is "result":
      """
      []
      """

  Scenario: Two unknown trailers
    When I run "urn:urn-smith-tools:risk-scan:operation:lint-footer" with:
      """
      raw: "fix: x\n\nWhy.\n\nCo-authored-by: a\nEffect: modify\nTicket: 9"
      """
    Then the output is "result":
      """
      - rule: "trailer-known"
        message: "Co-authored-by: is not an allowed trailer (Effect, Flag, Reversible, Incident, Split-Of, Risk-Score, Risk-Band, Docs, Decision)"
      - rule: "trailer-known"
        message: "Ticket: is not an allowed trailer (Effect, Flag, Reversible, Incident, Split-Of, Risk-Score, Risk-Band, Docs, Decision)"
      """
