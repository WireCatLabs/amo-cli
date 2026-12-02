### Fixed

- **The skill sends "find a deal by what its notes say" to `wcat search all`.** It said wcat matches CRM records by
  title only; wcat finds a deal by the words of its activities too, and by their meaning once
  `amo <profile> sync --embed` has built their vectors. `amo`'s own `search all` stays the fallback without wcat, and
  the CRM's custom fields are searched only by `amo`.
