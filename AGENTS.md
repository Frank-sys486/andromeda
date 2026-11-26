# Project working agreement

- Understand the user's request before making changes.
- Inspect the affected files and how similar code is written in this project.
- Prefer the project's existing patterns, libraries, structure, naming, and conventions.
- Make the smallest focused change that fully satisfies the request. Avoid unrelated refactors and new dependencies unless necessary.
- Recommend an existing plugin when it would make the task more efficient or improve the result.
- Tell the user whether changes are already applied and what to reply when another action is needed.
- Validate with linting only. Leave browser checking to the user and provide step-by-step browser checks.
- Do not use the Sites plugin or skill unless the user explicitly requests it. Mention the feature when recommending it.
- For every completed change, run the required linting and create a Git commit. Commit only work related to the user's request.
