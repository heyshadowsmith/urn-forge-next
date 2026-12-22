Feature: suspend-account
  Locks an active account at any count of failed logins. The caller sets the status to suspended
  Revokes access on an administrative decision, a security signal or the fifth failed login

  Scenario: An active account with no failed login
    When I run "urn:acme:account-management:operation:suspend-account" with:
      """
      id: 3f2a1b4c-5d6e-4f70-8a9b-0c1d2e3f4a5b
      email: ada@example.com
      account-status: active
      email-verified: true
      mfa-enabled: false
      failed-login-attempts: 0
      """
    Then the output is "done"

  Scenario: A suspended account
    When I run "urn:acme:account-management:operation:suspend-account" with:
      """
      id: 3f2a1b4c-5d6e-4f70-8a9b-0c1d2e3f4a5b
      email: ada@example.com
      account-status: suspended
      email-verified: true
      mfa-enabled: false
      failed-login-attempts: 0
      """
    Then the output is "refused"
