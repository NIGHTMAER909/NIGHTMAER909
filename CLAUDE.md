# NIGHTMAER909

## Remote Control

This project is configured for Claude Code remote-control server mode, which lets you continue local Claude Code sessions from any device (phone, tablet, browser) via [claude.ai/code](https://claude.ai/code).

### Start the server

```bash
./start-remote.sh            # uses default session name "NIGHTMAER909"
./start-remote.sh "My Work"  # custom session name
```

Or from inside an existing Claude Code session:

```
/remote-control
```

### Requirements

- Claude Code v2.1.51+
- Pro, Max, Team, or Enterprise plan
- Authenticated: `claude auth login`

### How it works

- Execution stays on this machine — nothing moves to the cloud
- Remote interface syncs conversation state in real time
- Full access to filesystem, MCP servers, and project config
- Sessions auto-reconnect on network drops
