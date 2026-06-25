# Bug Reporter Backend

Node.js backend service for Jira integration.

## Features
- Create Jira issues
- Attach screenshots to tickets
- Secure API integration using environment variables

## Setup

```bash
npm install
node server.js
```

## Environment Variables
Create .env:
```bash
JIRA_EMAIL=your-email
JIRA_TOKEN=your-token
```

## API
```bash
POST /create-jira
{
  payload,
  screenshot
}
```