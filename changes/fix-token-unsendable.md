### Fixed

- **A token amo cannot send no longer reads as "could not reach amoCRM".** A token with a character an HTTP header
  cannot carry, such as a line break or a non-Latin letter, now fails before any request with `configuration_error`
  (`account.token-unsendable`): copy the token again and run `session start`.
