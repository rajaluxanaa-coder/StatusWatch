
import { useEffect, useState } from "react";
import "./AdminDashboard.css";

const API_URL = "http://localhost:5000/api";

const emptyServiceForm = {
  name: "",
  description: "",
  category: "",
  status: "Operational"
};

const emptyIncidentForm = {
  title: "",
  description: "",
  severity: "Medium",
  status: "Investigating",
  affectedServices: []
};

function AdminDashboard({ onBack, onLogout, onRefresh }) {
  const [services, setServices] = useState([]);
  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [editingId, setEditingId] = useState(null);
  const [editingIncidentId, setEditingIncidentId] = useState(null);

  const [form, setForm] = useState(emptyServiceForm);
  const [incidentForm, setIncidentForm] = useState(emptyIncidentForm);
  const [updateForms, setUpdateForms] = useState({});

  const getHeaders = () => ({
    "Content-Type": "application/json",
    Authorization: `Bearer ${sessionStorage.getItem("statuswatchToken")}`
  });

  const loadData = async () => {
    try {
      setError("");

      const [servicesResponse, incidentsResponse] = await Promise.all([
        fetch(`${API_URL}/services`),
        fetch(`${API_URL}/incidents`)
      ]);

      const servicesData = await servicesResponse.json();
      const incidentsData = await incidentsResponse.json();

      if (!servicesResponse.ok || !incidentsResponse.ok) {
        throw new Error("Unable to load management data.");
      }

      setServices(servicesData.services || []);
      setIncidents(incidentsData.incidents || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // SERVICE MANAGEMENT

  const handleChange = (event) => {
    setForm({
      ...form,
      [event.target.name]: event.target.value
    });
  };

  const resetForm = () => {
    setForm(emptyServiceForm);
    setEditingId(null);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");

    try {
      setSaving(true);

      const response = await fetch(
        editingId
          ? `${API_URL}/services/${editingId}`
          : `${API_URL}/services`,
        {
          method: editingId ? "PUT" : "POST",
          headers: getHeaders(),
          body: JSON.stringify(form)
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to save service.");
      }

      setMessage(
        editingId
          ? "Service updated successfully!"
          : "Service created successfully!"
      );

      resetForm();
      await loadData();
      if (onRefresh) onRefresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (service) => {
    setEditingId(service._id);
    setForm({
      name: service.name || "",
      description: service.description || "",
      category: service.category || "",
      status: service.status || "Operational"
    });

    setMessage("");
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (serviceId) => {
    if (!window.confirm("Are you sure you want to delete this service?")) {
      return;
    }

    try {
      setError("");
      setMessage("");

      const response = await fetch(`${API_URL}/services/${serviceId}`, {
        method: "DELETE",
        headers: getHeaders()
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to delete service.");
      }

      setMessage("Service deleted successfully!");
      await loadData();
      if (onRefresh) onRefresh();
    } catch (err) {
      setError(err.message);
    }
  };

  // INCIDENT MANAGEMENT

  const handleIncidentChange = (event) => {
    setIncidentForm({
      ...incidentForm,
      [event.target.name]: event.target.value
    });
  };

  const handleAffectedServiceChange = (serviceId) => {
    const selected = incidentForm.affectedServices;

    setIncidentForm({
      ...incidentForm,
      affectedServices: selected.includes(serviceId)
        ? selected.filter((id) => id !== serviceId)
        : [...selected, serviceId]
    });
  };

  const resetIncidentForm = () => {
    setIncidentForm(emptyIncidentForm);
    setEditingIncidentId(null);
  };

  const handleIncidentSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");

    if (incidentForm.affectedServices.length === 0) {
      setError("Please select at least one affected service.");
      return;
    }

    try {
      setSaving(true);

      const response = await fetch(
        editingIncidentId
          ? `${API_URL}/incidents/${editingIncidentId}`
          : `${API_URL}/incidents`,
        {
          method: editingIncidentId ? "PUT" : "POST",
          headers: getHeaders(),
          body: JSON.stringify(incidentForm)
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to save incident.");
      }

      setMessage(
        editingIncidentId
          ? "Incident updated successfully!"
          : "Incident created successfully!"
      );

      resetIncidentForm();
      await loadData();
      if (onRefresh) onRefresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleIncidentEdit = (incident) => {
    setEditingIncidentId(incident._id);

    setIncidentForm({
      title: incident.title || "",
      description: incident.description || "",
      severity: incident.severity || "Medium",
      status: incident.status || "Investigating",
      affectedServices: (incident.affectedServices || []).map((service) =>
        typeof service === "object" ? service._id : service
      )
    });

    setError("");
    setMessage("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleIncidentDelete = async (incidentId) => {
    if (!window.confirm("Are you sure you want to delete this incident?")) {
      return;
    }

    try {
      setError("");
      setMessage("");

      const response = await fetch(`${API_URL}/incidents/${incidentId}`, {
        method: "DELETE",
        headers: getHeaders()
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to delete incident.");
      }

      setMessage("Incident deleted successfully!");
      await loadData();
      if (onRefresh) onRefresh();
    } catch (err) {
      setError(err.message);
    }
  };

  // INCIDENT TIMELINE UPDATES

  const handleUpdateFormChange = (incidentId, field, value) => {
    setUpdateForms((previous) => ({
      ...previous,
      [incidentId]: {
        message: previous[incidentId]?.message || "",
        status: previous[incidentId]?.status || "Investigating",
        [field]: value
      }
    }));
  };

  const handlePostUpdate = async (event, incidentId) => {
    event.preventDefault();

    const update = updateForms[incidentId];

    if (!update?.message?.trim()) {
      setError("Please enter an incident update message.");
      return;
    }

    try {
      setError("");
      setMessage("");

      const response = await fetch(
        `${API_URL}/incident-updates/${incidentId}`,
        {
          method: "POST",
          headers: getHeaders(),
          body: JSON.stringify({
            message: update.message.trim(),
            status: update.status
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to post incident update.");
      }

      setMessage("Incident timeline update posted successfully!");

      setUpdateForms((previous) => ({
        ...previous,
        [incidentId]: {
          message: "",
          status: "Investigating"
        }
      }));

      await loadData();
      if (onRefresh) onRefresh();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <main className="admin-dashboard">
      <header className="admin-header">
        <div>
          <div className="admin-heading-logo">S</div>
          <h1>Admin Management Panel</h1>
          <p>Manage StatusWatch services and system operations.</p>
        </div>

        <div className="admin-header-actions">
          <button onClick={onBack}>Public Dashboard</button>
          <button className="admin-logout" onClick={onLogout}>
            Logout
          </button>
        </div>
      </header>

      {error && <p className="admin-error">{error}</p>}
      {message && <p className="admin-message">{message}</p>}

      {/* SERVICE MANAGEMENT */}

      <section className="admin-section">
        <h2>Service Management</h2>
        <p>Add, update, and remove monitored services.</p>

        <form className="service-form" onSubmit={handleSubmit}>
          <h3>{editingId ? "Edit Service" : "Add New Service"}</h3>

          <label htmlFor="service-name">Service Name</label>
          <input
            id="service-name"
            name="name"
            value={form.name}
            onChange={handleChange}
            placeholder="Example: Payment Gateway"
            required
          />

          <label htmlFor="service-description">Description</label>
          <textarea
            id="service-description"
            name="description"
            value={form.description}
            onChange={handleChange}
            placeholder="Describe this service"
            required
          />

          <label htmlFor="service-category">Category</label>
          <input
            id="service-category"
            name="category"
            value={form.category}
            onChange={handleChange}
            placeholder="Example: Web Application"
            required
          />

          <label htmlFor="service-status">Current Status</label>
          <select
            id="service-status"
            name="status"
            value={form.status}
            onChange={handleChange}
          >
            <option>Operational</option>
            <option>Degraded Performance</option>
            <option>Partial Outage</option>
            <option>Major Outage</option>
          </select>

          <div className="service-form-actions">
            <button type="submit" disabled={saving}>
              {saving
                ? "Saving..."
                : editingId
                  ? "Update Service"
                  : "Add Service"}
            </button>

            {editingId && (
              <button
                type="button"
                className="cancel-edit"
                onClick={resetForm}
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="admin-section">
        <h2>Existing Services</h2>

        {loading ? (
          <p>Loading services...</p>
        ) : services.length === 0 ? (
          <p>No services found.</p>
        ) : (
          <div className="admin-service-list">
            {services.map((service) => (
              <article className="admin-service-card" key={service._id}>
                <div>
                  <h3>{service.name}</h3>
                  <p>{service.description}</p>
                  <span>{service.category}</span>
                  <p>
                    Status: <strong>{service.status}</strong>
                  </p>
                </div>

                <div className="admin-service-actions">
                  <button onClick={() => handleEdit(service)}>Edit</button>
                  <button
                    className="delete-service"
                    onClick={() => handleDelete(service._id)}
                  >
                    Delete
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* INCIDENT MANAGEMENT */}

      <section className="admin-section">
        <h2>Incident Management</h2>
        <p>Create and manage service incidents.</p>

        <form className="service-form" onSubmit={handleIncidentSubmit}>
          <h3>
            {editingIncidentId ? "Edit Incident" : "Create New Incident"}
          </h3>

          <label htmlFor="incident-title">Incident Title</label>
          <input
            id="incident-title"
            name="title"
            value={incidentForm.title}
            onChange={handleIncidentChange}
            placeholder="Example: Website loading slowly"
            required
          />

          <label htmlFor="incident-description">Description</label>
          <textarea
            id="incident-description"
            name="description"
            value={incidentForm.description}
            onChange={handleIncidentChange}
            placeholder="Describe the incident"
            required
          />

          <label htmlFor="incident-severity">Severity</label>
          <select
            id="incident-severity"
            name="severity"
            value={incidentForm.severity}
            onChange={handleIncidentChange}
          >
            <option>Low</option>
            <option>Medium</option>
            <option>High</option>
            <option>Critical</option>
          </select>

          <label htmlFor="incident-status">Incident Status</label>
          <select
            id="incident-status"
            name="status"
            value={incidentForm.status}
            onChange={handleIncidentChange}
          >
            <option>Investigating</option>
            <option>Identified</option>
            <option>Monitoring</option>
            <option>Resolved</option>
          </select>

          <label>Affected Services</label>

          <div className="incident-service-options">
            {services.length === 0 ? (
              <p>Add a service before creating an incident.</p>
            ) : (
              services.map((service) => (
                <label key={service._id} className="incident-service-option">
                  <input
                    type="checkbox"
                    checked={incidentForm.affectedServices.includes(
                      service._id
                    )}
                    onChange={() =>
                      handleAffectedServiceChange(service._id)
                    }
                  />
                  {service.name}
                </label>
              ))
            )}
          </div>

          <div className="service-form-actions">
            <button type="submit" disabled={saving || services.length === 0}>
              {saving
                ? "Saving..."
                : editingIncidentId
                  ? "Update Incident"
                  : "Create Incident"}
            </button>

            {editingIncidentId && (
              <button
                type="button"
                className="cancel-edit"
                onClick={resetIncidentForm}
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="admin-section">
        <h2>Existing Incidents</h2>

        {loading ? (
          <p>Loading incidents...</p>
        ) : incidents.length === 0 ? (
          <p>No incidents found.</p>
        ) : (
          <div className="admin-service-list">
            {incidents.map((incident) => {
              const updateForm = updateForms[incident._id] || {
                message: "",
                status: incident.status || "Investigating"
              };

              return (
                <article className="admin-service-card" key={incident._id}>
                  <h3>{incident.title}</h3>
                  <p>{incident.description}</p>

                  <p>
                    Severity: <strong>{incident.severity}</strong>
                  </p>
                  <p>
                    Status: <strong>{incident.status}</strong>
                  </p>

                  <p>
                    Affected services:{" "}
                    {(incident.affectedServices || [])
                      .map((service) =>
                        typeof service === "object"
                          ? service.name
                          : services.find((item) => item._id === service)?.name
                      )
                      .filter(Boolean)
                      .join(", ")}
                  </p>

                  <div className="admin-service-actions">
                    <button onClick={() => handleIncidentEdit(incident)}>
                      Edit
                    </button>

                    <button
                      className="delete-service"
                      onClick={() => handleIncidentDelete(incident._id)}
                    >
                      Delete
                    </button>
                  </div>

                  <form
                    className="incident-update-form"
                    onSubmit={(event) =>
                      handlePostUpdate(event, incident._id)
                    }
                  >
                    <h4>Post Timeline Update</h4>

                    <label>Update Message</label>
                    <textarea
                      value={updateForm.message}
                      onChange={(event) =>
                        handleUpdateFormChange(
                          incident._id,
                          "message",
                          event.target.value
                        )
                      }
                      placeholder="Example: Our team is investigating the issue."
                      required
                    />

                    <label>New Incident Status</label>
                    <select
                      value={updateForm.status}
                      onChange={(event) =>
                        handleUpdateFormChange(
                          incident._id,
                          "status",
                          event.target.value
                        )
                      }
                    >
                      <option>Investigating</option>
                      <option>Identified</option>
                      <option>Monitoring</option>
                      <option>Resolved</option>
                    </select>

                    <button type="submit">Post Update</button>
                  </form>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}

export default AdminDashboard;
