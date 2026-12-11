# Rehan Parsani — GitHub Profile Finder

A polished GitHub profile explorer built with Next.js. Search for a GitHub username to discover profile details and browse public repositories.

## Features

- Search public GitHub profiles by username
- View profile bio, location, company, website, join date, and account statistics
- Browse public repositories, filter by name, description, or language, and sort by stars or recent activity
- Revisit your five most recent searches, saved in your browser
- Copy a profile link and open profiles or repositories directly on GitHub
- Responsive layout with loading states and helpful API error messages

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## GitHub API

Public profile and repository data is retrieved from GitHub's unauthenticated REST API:

- `GET https://api.github.com/users/{username}`
- `GET https://api.github.com/users/{username}/repos`

Unauthenticated requests are subject to GitHub's public API rate limits.

## Built with

- Next.js 14
- React 18
- Tailwind CSS
- React Icons
