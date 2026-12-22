Feature: deactivate-account
  Closes an account for good. The caller sets the status to deactivated
  Honors a request to close an account, which never becomes active again

  Scenario: A suspended account
    When I run "urn:acme:account-management:operation:deactivate-account" with:
      """
      id: 3f2a1b4c-5d6e-4f70-8a9b-0c1d2e3f4a5b
      email: ada@example.com
      account-status: suspended
      email-verified: true
      mfa-enabled: false
      failed-login-attempts: 0
      """
    Then the output is "done"

  Scenario: An account that is deactivated already
    When I run "urn:acme:account-management:operation:deactivate-account" with:
      """
      id: 3f2a1b4c-5d6e-4f70-8a9b-0c1d2e3f4a5b
      email: ada@example.com
      account-status: deactivated
      email-verified: true
      mfa-enabled: false
      failed-login-attempts: 0
      """
    Then the output is "refused"
