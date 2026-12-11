"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import {
  FiArrowDown,
  FiArrowUpRight,
  FiBriefcase,
  FiCalendar,
  FiCode,
  FiExternalLink,
  FiGlobe,
  FiMapPin,
  FiSearch,
  FiStar,
  FiUsers,
} from "react-icons/fi";
import { FaGithub } from "react-icons/fa";

const RECENT_SEARCHES_KEY = "rehan-github-finder-recent-searches";

const formatNumber = (value = 0) => new Intl.NumberFormat("en").format(value);

const formatDate = (value) =>
  new Intl.DateTimeFormat("en", { month: "short", year: "numeric" }).format(
    new Date(value),
  );

const languageColors = {
  JavaScript: "#f1e05a",
  TypeScript: "#3178c6",
  Python: "#3572a5",
  HTML: "#e34c26",
  CSS: "#663399",
  Go: "#00add8",
  Rust: "#dea584",
  Java: "#b07219",
  Ruby: "#701516",
  PHP: "#4f5d95",
  Swift: "#f05138",
  Kotlin: "#a97bff",
};

function getApiError(response) {
  if (response.status === 404) return "We couldn’t find that GitHub account.";
  if (response.status === 403 || response.status === 429) {
    return "GitHub’s public API rate limit has been reached. Please try again in a little while.";
  }
  return "GitHub couldn’t complete that request. Please try again.";
}

export default function Home() {
  const [username, setUsername] = useState("");
  const [userData, setUserData] = useState(null);
  const [repositories, setRepositories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [repositoryError, setRepositoryError] = useState("");
  const [recentSearches, setRecentSearches] = useState([]);
  const [repositoryQuery, setRepositoryQuery] = useState("");
  const [sortBy, setSortBy] = useState("stars");
  const [activeTab, setActiveTab] = useState("overview");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    try {
      const savedSearches = JSON.parse(
        window.localStorage.getItem(RECENT_SEARCHES_KEY) || "[]",
      );
      if (Array.isArray(savedSearches)) setRecentSearches(savedSearches);
    } catch {
      setRecentSearches([]);
    }
  }, []);

  const filteredRepositories = useMemo(() => {
    const query = repositoryQuery.trim().toLowerCase();
    return repositories
      .filter((repository) => {
        const matchesQuery =
          !query ||
          repository.name.toLowerCase().includes(query) ||
          (repository.description || "").toLowerCase().includes(query) ||
          (repository.language || "").toLowerCase().includes(query);
        return matchesQuery;
      })
      .sort((first, second) =>
        sortBy === "updated"
          ? new Date(second.pushed_at || second.updated_at) -
            new Date(first.pushed_at || first.updated_at)
          : second.stargazers_count - first.stargazers_count,
      );
  }, [repositories, repositoryQuery, sortBy]);

  const fetchUserData = async (value) => {
    const cleanUsername = value.trim();
    if (!cleanUsername) {
      setError("Enter a GitHub username to get started.");
      return;
    }

    setLoading(true);
    setError("");
    setRepositoryError("");
    setUserData(null);
    setRepositories([]);
    setActiveTab("overview");
    setRepositoryQuery("");

    try {
      const response = await fetch(
        `https://api.github.com/users/${encodeURIComponent(cleanUsername)}`,
      );
      if (!response.ok) throw new Error(getApiError(response));

      const profile = await response.json();
      setUserData(profile);
      setUsername(profile.login);

      const updatedSearches = [
        profile.login,
        ...recentSearches.filter(
          (search) => search.toLowerCase() !== profile.login.toLowerCase(),
        ),
      ].slice(0, 5);
      setRecentSearches(updatedSearches);
      try {
        window.localStorage.setItem(
          RECENT_SEARCHES_KEY,
          JSON.stringify(updatedSearches),
        );
      } catch {
        // The search result remains available when browser storage is disabled.
      }

      try {
        const repositoryResponse = await fetch(
          `https://api.github.com/users/${encodeURIComponent(profile.login)}/repos?per_page=100&sort=updated`,
        );
        if (!repositoryResponse.ok) {
          setRepositoryError(getApiError(repositoryResponse));
        } else {
          setRepositories(await repositoryResponse.json());
        }
      } catch {
        setRepositoryError(
          "We couldn’t load repositories right now. The profile details are still available.",
        );
      }
    } catch (requestError) {
      setError(
        requestError.message ||
          "Something went wrong while connecting to GitHub. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    fetchUserData(username);
  };

  const copyProfile = async () => {
    if (!userData) return;
    try {
      await navigator.clipboard.writeText(userData.html_url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setError("Couldn’t copy the profile link. You can open it with the GitHub button.");
    }
  };

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="/" aria-label="Rehan Parsani home">
          <span className="brand-mark"><FaGithub /></span>
          <span className="brand-copy">
            <strong>Rehan Parsani</strong>
            <span>GITHUB PROFILE FINDER</span>
          </span>
        </a>
        <a
          className="topbar-link"
          href="https://github.com"
          target="_blank"
          rel="noreferrer"
        >
          Explore GitHub <FiArrowUpRight />
        </a>
      </header>

      <section className="hero">
        <div className="hero-eyebrow"><span /> THE DEVELOPER DIRECTORY</div>
        <h1>Find your next<br /><span>favorite developer.</span></h1>
        <p className="hero-copy">
          A closer look at the people building the open-source web.
          Search a GitHub username to explore their work.
        </p>

        <form className="search-form" onSubmit={handleSubmit}>
          <FiSearch className="search-icon" aria-hidden="true" />
          <span className="search-prefix">github.com/</span>
          <input
            aria-label="GitHub username"
            autoComplete="off"
            maxLength={39}
            onChange={(event) => setUsername(event.target.value)}
            placeholder="username"
            value={username}
          />
          <button disabled={loading} type="submit">
            {loading ? <span className="button-spinner" /> : "Find profile"}
            {!loading && <FiArrowUpRight />}
          </button>
        </form>

        {error && <p className="error-message" role="alert">{error}</p>}

        {recentSearches.length > 0 && (
          <div className="recent-searches">
            <span>RECENT</span>
            {recentSearches.map((search) => (
              <button
                key={search}
                onClick={() => {
                  setUsername(search);
                  fetchUserData(search);
                }}
                type="button"
              >
                {search}
              </button>
            ))}
          </div>
        )}
      </section>

      {loading && (
        <section className="profile-card loading-card" aria-label="Loading profile">
          <div className="loading-avatar" />
          <div className="loading-lines"><i /><i /><i /></div>
        </section>
      )}

      {!loading && userData && (
        <section className="profile-card">
          <div className="profile-top">
            <div className="avatar-wrap">
              <Image
                alt={`${userData.login}'s avatar`}
                className="profile-avatar"
                height={96}
                src={userData.avatar_url}
                unoptimized
                width={96}
              />
              <span className="online-dot" title="GitHub profile" />
            </div>
            <div className="profile-heading">
              <span className="profile-label">GITHUB PROFILE</span>
              <h2>{userData.name || userData.login}</h2>
              <a
                className="username-link"
                href={userData.html_url}
                rel="noreferrer"
                target="_blank"
              >
                @{userData.login} <FiArrowUpRight />
              </a>
            </div>
            <div className="profile-actions">
              <button className="copy-button" onClick={copyProfile} type="button">
                {copied ? "Copied!" : "Copy link"}
              </button>
              <a
                className="github-button"
                href={userData.html_url}
                rel="noreferrer"
                target="_blank"
              >
                <FaGithub /> View on GitHub <FiArrowUpRight />
              </a>
            </div>
          </div>

          {userData.bio && <p className="profile-bio">{userData.bio}</p>}

          <div className="profile-meta">
            {userData.location && <span><FiMapPin />{userData.location}</span>}
            {userData.company && <span><FiBriefcase />{userData.company}</span>}
            {userData.blog && (
              <a
                href={userData.blog.startsWith("http") ? userData.blog : `https://${userData.blog}`}
                rel="noreferrer"
                target="_blank"
              >
                <FiGlobe />{userData.blog.replace(/^https?:\/\//, "")}<FiExternalLink />
              </a>
            )}
            {userData.created_at && <span><FiCalendar />Joined {formatDate(userData.created_at)}</span>}
          </div>

          <div className="stats-row">
            <div className="stat-item"><strong>{formatNumber(userData.public_repos)}</strong><span>Repositories</span></div>
            <div className="stat-item"><strong>{formatNumber(userData.followers)}</strong><span>Followers</span></div>
            <div className="stat-item"><strong>{formatNumber(userData.following)}</strong><span>Following</span></div>
            <div className="stat-item"><strong>{formatNumber(userData.public_gists)}</strong><span>Public gists</span></div>
          </div>

          <div className="content-tabs">
            <button
              className={activeTab === "overview" ? "active" : ""}
              onClick={() => setActiveTab("overview")}
              type="button"
            >
              Overview
            </button>
            <button
              className={activeTab === "repositories" ? "active" : ""}
              onClick={() => setActiveTab("repositories")}
              type="button"
            >
              Repositories <span className="tab-count">{formatNumber(userData.public_repos)}</span>
            </button>
          </div>

          {activeTab === "overview" ? (
            <div className="overview-panel">
              <div className="section-heading">
                <div><span className="section-kicker">A FEW HIGHLIGHTS</span><h3>Popular repositories</h3></div>
                <button className="text-button" onClick={() => setActiveTab("repositories")} type="button">
                  Browse all <FiArrowUpRight />
                </button>
              </div>
              {repositoryError && <p className="inline-error" role="status">{repositoryError}</p>}
              <RepositoryGrid repositories={filteredRepositories.slice(0, 4)} />
            </div>
          ) : (
            <div className="overview-panel">
              <div className="section-heading">
                <div><span className="section-kicker">OPEN SOURCE WORK</span><h3>Repositories</h3></div>
              </div>
              <div className="repository-tools">
                <label className="repo-search">
                  <FiSearch />
                  <input
                    aria-label="Filter repositories"
                    onChange={(event) => setRepositoryQuery(event.target.value)}
                    placeholder="Filter by name or language"
                    value={repositoryQuery}
                  />
                </label>
                <button
                  className="sort-button"
                  onClick={() => setSortBy(sortBy === "stars" ? "updated" : "stars")}
                  type="button"
                >
                  {sortBy === "stars" ? <FiStar /> : <FiArrowDown />}
                  {sortBy === "stars" ? "Most stars" : "Recently updated"}
                </button>
              </div>
              {repositoryError && <p className="inline-error" role="status">{repositoryError}</p>}
              <RepositoryGrid repositories={filteredRepositories} />
            </div>
          )}
        </section>
      )}

      {!loading && !userData && !error && (
        <section className="empty-state">
          <div className="empty-icon"><FiCode /></div>
          <p className="section-kicker">BUILT FOR CURIOSITY</p>
          <h2>There’s a whole world<br />behind every profile.</h2>
          <p>Discover projects, communities, and the people shaping what comes next.</p>
          <span className="empty-hint"><FiUsers /> Try searching for <button onClick={() => { setUsername("torvalds"); fetchUserData("torvalds"); }} type="button">torvalds</button></span>
        </section>
      )}

      <footer className="footer">
        <span><FaGithub /> Made for the open-source community</span>
        <span>Built by <strong>Rehan Parsani</strong></span>
      </footer>
    </main>
  );
}

function RepositoryGrid({ repositories }) {
  if (!repositories.length) {
    return <p className="no-repositories">No repositories match this search.</p>;
  }

  return (
    <div className="repository-grid">
      {repositories.map((repository) => (
        <a
          className="repository-card"
          href={repository.html_url}
          key={repository.id}
          rel="noreferrer"
          target="_blank"
        >
          <div className="repository-title">
            <span className="repo-icon"><FiCode /></span>
            <strong>{repository.name}</strong>
            <FiArrowUpRight className="repo-arrow" />
          </div>
          <p>{repository.description || "No description provided."}</p>
          <div className="repository-meta">
            {repository.language && (
              <span className="language-tag">
                <i style={{ backgroundColor: languageColors[repository.language] || "#8b949e" }} />
                {repository.language}
              </span>
            )}
            <span><FiStar /> {formatNumber(repository.stargazers_count)}</span>
            <span><FiArrowDown /> {formatNumber(repository.forks_count)}</span>
          </div>
        </a>
      ))}
    </div>
  );
}
