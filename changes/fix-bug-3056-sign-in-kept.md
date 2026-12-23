### Fixed

- `session start --one-click` whose new sign-in cannot be saved (a locked keyring, an unreadable file) keeps the profile's earlier sign-in; before, it was removed first and the profile was left signed out.
