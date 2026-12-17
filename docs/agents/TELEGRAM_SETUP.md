# Telegram: private owner pairing and local runner

The owner reports that a friend created the Telegram bot. BotFather is Telegram's bot-creation interface: the friend must privately supply the bot token to the owner. Tokens must not go into Git, chat transcripts, command arguments or screenshots. Run setup from the repository root using a hidden terminal prompt that exports `TELEGRAM_BOT_TOKEN`, then invokes `node scripts/agents/setup-telegram.mjs` and unsets the variable. The owner-facing `Learnly-connect-Telegram.command` is generated locally outside the repository with the actual checkout path.

Setup verifies `getMe`, refuses to replace an existing webhook, prints a random 128-bit `/connect` challenge, waits at most five minutes, and accepts it only from a private chat. It writes mode-0600 `work/private-deploy/telegram.env`, the polling offset and connection status. It sends one pairing confirmation. Existing bot processes on the friend's laptop must be stopped before this runner can poll. No automatic webhook deletion, token rotation or production deployment occurs.

Start the local handler with:

```
node --env-file-if-exists=.env.local --env-file=work/private-deploy/telegram.env scripts/agents/telegram.mjs
```

Only the paired private chat can use `/status`, `/help` and `/feature description`. Status uses the public readiness check without an AI call. A feature request creates a labeled GitHub Issue and runs the existing bounded graph; output is a draft PR for review, never automatic production promotion. The Mac needs working `gh` authentication, dependencies and a configured Gemini key for feature work. No model call is made merely by connecting the bot or requesting status.

The local handler checks readiness every minute. Two failed checks cause one availability notice; recovery causes one notice. This is an external availability check, not Prometheus alert delivery or AI root-cause analysis. It works only while the handler, Mac and internet are running. The feature graph is bounded to 15 minutes; the wrapper stops it after 15.5 minutes. Intake is at most once: the offset is persisted before executing a request. A crash can lose that request, requiring explicit resubmission, but reconnecting cannot silently repeat it. A lock file rejects a second local runner. After an unclean crash, confirm no process is running before removing only the private `telegram-runner.lock` file.

Automated authorization/notification policy tests: `npm run test:telegram`. These synthetic tests do not prove a live Telegram connection. A live pairing, message delivery, actual phone-originated task and any dev deployment must be separately evidenced after the owner supplies the token privately.
