# 🔐 Security Best Practices for AgentPit

## Environment Variables & Secrets Management

### ⚠️ CRITICAL: Never Commit Secrets

**NEVER** commit the following files to version control:
- `.env` (contains your actual secrets)
- `backend/.env` (backend-specific secrets)
- Any files with API keys, tokens, or credentials

✅ **DO commit:**
- `.env.example` (template with placeholder values)
- `.gitignore` (ensures .env files are ignored)

### 🔑 Setting Up Your Environment

1. **Copy the example file:**
   ```bash
   cp .env.example .env
   ```

2. **Fill in your actual values:**
   - `GROQ_API_KEY`: Get from [console.groq.com/keys](https://console.groq.com/keys)
   - `ARCHESTRA_API_KEY`: Get from [archestra.ai/dashboard](https://archestra.ai)
   - `ARCHESTRA_AUTH_TOKEN`: Get from Archestra platform

3. **Verify .env is in .gitignore:**
   ```bash
   git check-ignore .env
   # Should output: .env
   ```

### 🛡️ API Key Security

#### Groq API Key
- **Free Tier:** 14,400 requests/day
- **Keep it secret:** Never share in code, screenshots, or logs
- **Rotate regularly:** Generate new keys every 90 days
- **Monitor usage:** Check [console.groq.com](https://console.groq.com) for unusual activity

#### Archestra Tokens
- **Scope:** Limit token permissions to minimum required
- **Expiration:** Set token expiration dates
- **Audit logs:** Review who accessed what through Archestra dashboard

### 🔒 Docker Security

The `docker-compose.yml` uses environment variable substitution:

```yaml
environment:
  - GROQ_API_KEY=${GROQ_API_KEY}
  - ARCHESTRA_AUTH_TOKEN=${ARCHESTRA_AUTH_TOKEN}
```

This ensures secrets are read from your local `.env` file, not hardcoded.

### 🚨 What to Do If You Accidentally Commit Secrets

If you accidentally commit a secret to GitHub:

1. **Immediately rotate the compromised key:**
   - Groq: Generate new API key at [console.groq.com/keys](https://console.groq.com/keys)
   - Archestra: Revoke and regenerate tokens

2. **Remove from Git history:**
   ```bash
   # WARNING: This rewrites history
   git filter-branch --force --index-filter \
     "git rm --cached --ignore-unmatch .env" \
     --prune-empty --tag-name-filter cat -- --all
   
   # Force push (use with caution)
   git push origin --force --all
   ```

3. **Alternative (easier):** Use [BFG Repo-Cleaner](https://rtyley.github.io/bfg-repo-cleaner/)
   ```bash
   bfg --replace-text passwords.txt
   git reflog expire --expire=now --all && git gc --prune=now --aggressive
   ```

### 📋 Pre-Commit Checklist

Before committing code:

- [ ] All secrets are in `.env` (not `.env.example`)
- [ ] `.env` is listed in `.gitignore`
- [ ] No hardcoded API keys in source code
- [ ] No tokens in docker-compose.yml (use `${VAR}` syntax)
- [ ] No credentials in README or documentation
- [ ] Run `git status` to verify .env is not staged

### 🔍 Scanning for Secrets

Use tools to detect accidentally committed secrets:

```bash
# Install gitleaks
brew install gitleaks  # macOS
# or download from https://github.com/gitleaks/gitleaks

# Scan repository
gitleaks detect --source . --verbose
```

### 🌐 Production Deployment

For production environments:

1. **Use secret management services:**
   - AWS Secrets Manager
   - Azure Key Vault
   - Google Secret Manager
   - HashiCorp Vault

2. **Environment-specific configs:**
   - `.env.production` (not committed)
   - `.env.staging` (not committed)
   - `.env.development` (not committed)

3. **Archestra Security Features:**
   - Enable Lethal Trifecta prevention
   - Set up audit logging
   - Configure rate limiting
   - Use OAuth 2.1 authentication

### 📚 Additional Resources

- [OWASP Secrets Management Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html)
- [GitHub Secret Scanning](https://docs.github.com/en/code-security/secret-scanning)
- [Archestra Security Documentation](https://archestra.ai/docs/security)

---

**Remember:** Security is not optional. Protect your keys like you protect your SSH keys or passwords!
