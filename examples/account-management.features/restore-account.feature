Feature: restore-account
  Makes a suspended account active again after a review. Gives the account active, with failed-login-attempts 0
  Gives a locked account a controlled way back, which keeps the rule active-under-limit

  Scenario: A suspended account
    When I run "urn:acme:account-management:operation:restore-account" with:
      """
      id: 3f2a1b4c-5d6e-4f70-8a9b-0c1d2e3f4a5b
      email: ada@example.com
      account-status: suspended
      email-verified: true
      mfa-enabled: false
      failed-login-attempts: 3
      """
    Then the output is "done":
      """
      id: 3f2a1b4c-5d6e-4f70-8a9b-0c1d2e3f4a5b
      email: ada@example.com
      account-status: active
      email-verified: true
      mfa-enabled: false
      failed-login-attempts: 0
      """

  Scenario: A deactivated account
    When I run "urn:acme:account-management:operation:restore-account" with:
      """
      id: 3f2a1b4c-5d6e-4f70-8a9b-0c1d2e3f4a5b
      email: ada@example.com
      account-status: deactivated
      email-verified: true
      mfa-enabled: false
      failed-login-attempts: 0
      """
    Then the output is "refused"

  Scenario: A suspended account with an unverified email address
    When I run "urn:acme:account-management:operation:restore-account" with:
      """
      id: 3f2a1b4c-5d6e-4f70-8a9b-0c1d2e3f4a5b
      email: ada@example.com
      account-status: suspended
      email-verified: false
      mfa-enabled: false
      failed-login-attempts: 0
      """
    Then the output is "refused"
