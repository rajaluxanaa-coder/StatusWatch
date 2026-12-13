
import { useEffect, useState } from "react";
import "./App.css";
import AdminLogin from "./AdminLogin";
import AdminDashboard from "./AdminDashboard";

const API_URL = "http://localhost:5000/api";

function App() {
  const [services, setServices] = useState([]);
  const [incidents, setIncidents] = useState([]);
  const [stats, setStats] = useState(null);
  const [incidentUpdates, setIncidentUpdates] = useState({});
  const [serviceUptime, setServiceUptime] = useState({});
  const [serviceHistory, setServiceHistory] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showAdminLogin, setShowAdminLogin] = useState(false);
  const [showAdminDashboard, setShowAdminDashboard] = useState(false);
  const [adminUser, setAdminUser] = useState(null);

  const fetchDashboardData = async () => {
    try {
      setError("");

      const [servicesResponse, incidentsResponse, statsResponse] =
        await Promise.all([
          fetch(`${API_URL}/services`),
          fetch(`${API_URL}/incidents`),
          fetch(`${API_URL}/dashboard/stats`)
        ]);

      if (
        !servicesResponse.ok ||
        !incidentsResponse.ok ||
        !statsResponse.ok
      ) {
        throw new Error("Unable to load dashboard data.");
      }

      const servicesData = await servicesResponse.json();
      const incidentsData = await incidentsResponse.json();
      const statsData = await statsResponse.json();

      setServices(servicesData.services || []);

      setIncidents(
        (incidentsData.incidents || []).filter(
          (incident) => incident.status !== "Resolved"
        )
      );

      setStats(statsData.stats || statsData);
    } catch (err) {
      setError(
        "Unable to connect to StatusWatch. Please make sure the backend server is running."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  useEffect(() => {
    const fetchIncidentUpdates = async () => {
      try {
        const results = await Promise.all(
          incidents.map(async (incident) => {
            const response = await fetch(
              `${API_URL}/incident-updates/${incident._id}`
            );

            if (!response.ok) {
              throw new Error("Unable to retrieve incident updates.");
            }

            const data = await response.json();

            return {
              incidentId: incident._id,
              updates: data.updates || []
            };
          })
        );

        const updatesMap = {};

        results.forEach((result) => {
          updatesMap[result.incidentId] = result.updates;
        });

        setIncidentUpdates(updatesMap);
      } catch (err) {
        console.error("Incident timeline error:", err.message);
      }
    };

    if (incidents.length > 0) {
      fetchIncidentUpdates();
    } else {
      setIncidentUpdates({});
    }
  }, [incidents]);

  useEffect(() => {
    const fetchServiceData = async () => {
      const uptimeResults = await Promise.all(
        services.map(async (service) => {
          try {
            const response = await fetch(
              `${API_URL}/uptime/${service._id}`
            );

            if (!response.ok) {
              return { serviceId: service._id, uptime: null };
            }

            const data = await response.json();

            return {
              serviceId: service._id,
              uptime: data.uptimePercentage ?? null
            };
          } catch {
            return { serviceId: service._id, uptime: null };
          }
        })
      );

      const uptimeMap = {};

      uptimeResults.forEach((result) => {
        uptimeMap[result.serviceId] = result.uptime;
      });

      setServiceUptime(uptimeMap);

      const historyResults = await Promise.all(
        services.map(async (service) => {
          try {
            const response = await fetch(
              `${API_URL}/service-history/${service._id}`
            );

            if (!response.ok) {
              return { serviceId: service._id, history: [] };
            }

            const data = await response.json();

            return {
              serviceId: service._id,
              history: data.history || []
            };
          } catch {
            return { serviceId: service._id, history: [] };
          }
        })
      );

      const historyMap = {};

      historyResults.forEach((result) => {
        historyMap[result.serviceId] = result.history;
      });

      setServiceHistory(historyMap);
    };

    if (services.length > 0) {
      fetchServiceData();
    } else {
      setServiceUptime({});
      setServiceHistory({});
    }
  }, [services]);

  const getOverallStatus = () => {
    if (services.length === 0) return "Unknown";

    if (services.some((s) => s.status === "Major Outage")) {
      return "Major System Outage";
    }

    if (services.some((s) => s.status === "Partial Outage")) {
      return "Partial System Outage";
    }

    if (services.some((s) => s.status === "Degraded Performance")) {
      return "Degraded Performance";
    }

    return "All Systems Operational";
  };

  const getStatusClass = (status) => {
    if (status === "Operational") return "operational";
    if (status === "Degraded Performance") return "degraded";
    if (status === "Partial Outage") return "partial";
    if (status === "Major Outage") return "major";
    return "unknown";
  };

  const formatDate = (date) => {
    if (!date) return "Date unavailable";
    return new Date(date).toLocaleString();
  };

  const handleAdminLogin = (user) => {
    setAdminUser(user);
    setShowAdminLogin(false);
    setShowAdminDashboard(true);
  };

  const handleLogout = () => {
    sessionStorage.removeItem("statuswatchToken");
    setAdminUser(null);
    setShowAdminDashboard(false);
    setShowAdminLogin(false);
    fetchDashboardData();
  };

  if (showAdminLogin) {
    return (
      <AdminLogin
        onLogin={handleAdminLogin}
        onBack={() => setShowAdminLogin(false)}
      />
    );
  }

  if (showAdminDashboard && adminUser) {
    return (
      <AdminDashboard
        onBack={() => {
          setShowAdminDashboard(false);
          fetchDashboardData();
        }}
        onLogout={handleLogout}
        onRefresh={fetchDashboardData}
      />
    );
  }

  return (
    <div className="app">
      <header className="navbar">
        <div className="brand">
          <div className="brand-icon">S</div>
          <span>StatusWatch</span>
        </div>

        <nav className="nav-links">
          <a href="#services">Services</a>
          <a href="#incidents">Incidents</a>
          <a href="#history">About</a>
        </nav>

        {adminUser ? (
          <button
            className="refresh-button"
            onClick={() => setShowAdminDashboard(true)}
          >
            Admin Panel
          </button>
        ) : (
          <button
            className="refresh-button"
            onClick={() => setShowAdminLogin(true)}
          >
            Admin Login
          </button>
        )}
      </header>

      <main className="container">
        {adminUser && (
          <div className="admin-success-message">
            Signed in successfully as {adminUser.name || adminUser.email}.
            You can now manage StatusWatch.
          </div>
        )}

        <section className="hero-section">
          <div className="hero-label">
            <span className="live-dot"></span>
            LIVE SYSTEM STATUS
          </div>

          <h1>Service Status Dashboard</h1>

          <p>
            Monitor the availability and performance of our services
            in real time.
          </p>

          <div className="overall-status">
            <span className="status-indicator"></span>
            <span>{getOverallStatus()}</span>
          </div>

          <p className="last-updated">
            Status information is retrieved from the StatusWatch API.
          </p>
        </section>

        {error && (
          <div className="error-message">
            {error}
            <button onClick={fetchDashboardData}>Try again</button>
          </div>
        )}

        {loading ? (
          <div className="loading-message">
            Loading StatusWatch dashboard...
          </div>
        ) : (
          <>
            <section className="stats-grid">
              <div className="stat-card">
                <span className="stat-icon">◈</span>
                <p>Total Services</p>
                <h2>{stats?.totalServices ?? services.length}</h2>
              </div>

              <div className="stat-card">
                <span className="stat-icon green-icon">✓</span>
                <p>Operational Services</p>
                <h2>{stats?.operationalServices ?? 0}</h2>
              </div>

              <div className="stat-card">
                <span className="stat-icon orange-icon">!</span>
                <p>Active Incidents</p>
                <h2>{stats?.activeIncidents ?? incidents.length}</h2>
              </div>

              <div className="stat-card">
                <span className="stat-icon blue-icon">↗</span>
                <p>Resolved Incidents</p>
                <h2>{stats?.resolvedIncidents ?? 0}</h2>
              </div>
            </section>

            <section className="content-section" id="services">
              <div className="section-heading">
                <div>
                  <h2>Our Services</h2>
                  <p>Current operational status of each service.</p>
                </div>

                <span className="item-count">
                  {services.length} services
                </span>
              </div>

              {services.length === 0 ? (
                <div className="empty-state">
                  No services have been added yet.
                </div>
              ) : (
                <div className="services-grid">
                  {services.map((service) => (
                    <article className="service-card" key={service._id}>
                      <div className="service-top">
                        <div className="service-icon">▣</div>

                        <span
                          className={`status-badge ${getStatusClass(
                            service.status
                          )}`}
                        >
                          {service.status}
                        </span>
                      </div>

                      <h3>{service.name}</h3>

                      <p className="service-description">
                        {service.description}
                      </p>

                      <div className="service-footer">
                        <span>{service.category}</span>
                        <span className="service-check">●</span>
                      </div>

                      <div className="uptime-section">
                        <span>Tracked uptime</span>
                        <strong>
                          {serviceUptime[service._id] !== undefined
                            ? serviceUptime[service._id] !== null
                              ? `${serviceUptime[service._id]}%`
                              : "Not available"
                            : "Loading..."}
                        </strong>
                      </div>

                      <div className="service-history">
                        <h4>Status History</h4>

                        {serviceHistory[service._id] ? (
                          serviceHistory[service._id].length > 0 ? (
                            <div className="history-list">
                              {serviceHistory[service._id].map((record) => (
                                <div
                                  className="history-item"
                                  key={record._id}
                                >
                                  <span
                                    className={`history-dot ${getStatusClass(
                                      record.status
                                    )}`}
                                  ></span>

                                  <div>
                                    <strong>{record.status}</strong>
                                    <span>
                                      {formatDate(record.recordedAt)}
                                    </span>
                                  </div>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <p className="history-empty">
                              No status history available.
                            </p>
                          )
                        ) : (
                          <p className="history-empty">
                            Loading status history...
                          </p>
                        )}
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>

            <section className="content-section" id="incidents">
              <div className="section-heading">
                <div>
                  <h2>Active Incidents</h2>
                  <p>Current incidents being monitored by our team.</p>
                </div>

                <span className="item-count">
                  {incidents.length} active
                </span>
              </div>

              {incidents.length === 0 ? (
                <div className="empty-state">
                  <span className="empty-check">✓</span>
                  <h3>No active incidents</h3>
                  <p>All services are currently running normally.</p>
                </div>
              ) : (
                <div className="incidents-list">
                  {incidents.map((incident) => (
                    <article className="incident-card" key={incident._id}>
                      <div className="incident-heading">
                        <h3>{incident.title}</h3>

                        <span
                          className={`severity-badge ${incident.severity.toLowerCase()}`}
                        >
                          {incident.severity}
                        </span>
                      </div>

                      <p>{incident.description}</p>

                      <div className="incident-details">
                        <span>
                          Status: <strong>{incident.status}</strong>
                        </span>

                        <span>
                          Created: {formatDate(incident.createdAt)}
                        </span>
                      </div>

                      <div className="affected-services">
                        Affected services:{" "}
                        {Array.isArray(incident.affectedServices)
                          ? incident.affectedServices
                              .map((service) =>
                                typeof service === "object"
                                  ? service.name
                                  : "Service"
                              )
                              .join(", ")
                          : "Not specified"}
                      </div>

                      <div className="timeline-section">
                        <h4>Incident Update Timeline</h4>

                        {incidentUpdates[incident._id] ? (
                          incidentUpdates[incident._id].length > 0 ? (
                            <div className="timeline-list">
                              {incidentUpdates[incident._id].map(
                                (update) => (
                                  <div
                                    className="timeline-item"
                                    key={update._id}
                                  >
                                    <span className="timeline-dot"></span>

                                    <div className="timeline-content">
                                      <p>{update.message}</p>

                                      {update.status && (
                                        <span className="timeline-status">
                                          Status: {update.status}
                                        </span>
                                      )}

                                      <span className="timeline-date">
                                        {formatDate(update.createdAt)}
                                      </span>
                                    </div>
                                  </div>
                                )
                              )}
                            </div>
                          ) : (
                            <p className="timeline-empty">
                              No updates available for this incident.
                            </p>
                          )
                        ) : (
                          <p className="timeline-empty">
                            Loading incident updates...
                          </p>
                        )}
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>

            <section className="about-section" id="history">
              <h2>About StatusWatch</h2>
              <p>
                StatusWatch provides a centralized view of service
                availability, system incidents, and operational
                updates to keep everyone informed.
              </p>
            </section>
          </>
        )}
      </main>

      <footer className="footer">
        <div className="brand footer-brand">
          <div className="brand-icon">S</div>
          <span>StatusWatch</span>
        </div>

        <p>Reliable service monitoring and incident transparency.</p>
        <span>© 2026 StatusWatch</span>
      </footer>
    </div>
  );
}

export default App;
