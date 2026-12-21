---
description: Automatically commit changes after completing any feature or function prompt.
---

# Auto-Commit Rule

After completing any prompt that implements, modifies, or fixes a feature, function, or file in this repository:

1. Verify that the changes are complete and pass any relevant checks or tests.
2. Check `git status` to confirm there are uncommitted changes.
3. Stage all changes (`git add -A`) and create a clear, descriptive commit (`git commit -m "<concise summary>"`) before concluding your response.
4. Do not run `git commit` if no files were changed (for example, pure Q&A or read-only inspection).
5. Only push to `origin` when explicitly requested by the user.
