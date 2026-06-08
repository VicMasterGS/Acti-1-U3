import { useState, useMemo } from "react";

const initialState = { nombre: "", apellido: "", cargo: "", email: "" };

function validate({ nombre, apellido, cargo, email }) {
  const errors = {};
  if (!nombre) errors.nombre = "El nombre es obligatorio.";
  else if (nombre.length < 2) errors.nombre = "Mínimo 2 letras.";

  if (!apellido) errors.apellido = "El apellido es obligatorio.";
  else if (apellido.length < 2) errors.apellido = "Mínimo 2 letras.";

  if (!cargo) errors.cargo = "El cargo es obligatorio.";
  else if (cargo.length < 2) errors.cargo = "Mínimo 2 letras.";

  if (!email) errors.email = "El correo es obligatorio.";
  else if (!email.includes("@") || !email.includes("."))
    errors.email = "Debe contener @ y un punto (ejemplo@correo.com).";

  return errors;
}

export default function ColaboradoresApp() {
  const [form, setForm] = useState(initialState);
  const [errors, setErrors] = useState({});
  const [colaboradores, setColaboradores] = useState([]);
  const [nextId, setNextId] = useState(1);
  const [buscar, setBuscar] = useState("");
  const [toast, setToast] = useState(null);

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = validate(form);
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    setColaboradores((prev) => [...prev, { id: nextId, ...form }]);
    setNextId((n) => n + 1);
    setForm(initialState);
    setErrors({});
    showToast("Colaborador registrado exitosamente.");
  };

  const handleEliminar = (id) => {
    if (!window.confirm("¿Está seguro de que desea eliminar este colaborador?")) return;
    setColaboradores((prev) => prev.filter((c) => c.id !== id));
    setBuscar("");
    showToast("Colaborador eliminado.", "error");
  };

  const filtrados = useMemo(() => {
    const q = buscar.toLowerCase();
    return q
      ? colaboradores.filter(
          (c) =>
            c.nombre.toLowerCase().includes(q) ||
            c.cargo.toLowerCase().includes(q)
        )
      : colaboradores;
  }, [colaboradores, buscar]);

  return (
    <div style={styles.page}>
      {/* Toast */}
      {toast && (
        <div style={{ ...styles.toast, background: toast.type === "error" ? "#e74c3c" : "#2ecc71" }}>
          {toast.msg}
        </div>
      )}

      {/* Header */}
      <header style={styles.header}>
        <h1 style={styles.headerTitle}>Registro de colaboradores región del BioBío</h1>
      </header>

      {/* Nav */}
      <nav style={styles.nav}>
        {["Inicio", "Registro", "Contacto"].map((item) => (
          <span key={item} style={styles.navItem}>{item}</span>
        ))}
      </nav>

      <main style={styles.main}>
        <p style={styles.intro}>Por favor complete los datos solicitados.</p>

        {/* Formulario */}
        <div style={styles.card}>
          <form onSubmit={handleSubmit} noValidate>
            {[
              { label: "Nombre", name: "nombre", type: "text" },
              { label: "Apellido", name: "apellido", type: "text" },
              { label: "Cargo", name: "cargo", type: "text" },
              { label: "Correo corporativo", name: "email", type: "email" },
            ].map(({ label, name, type }) => (
              <div key={name} style={styles.fieldGroup}>
                <label htmlFor={name} style={styles.label}>{label}:</label>
                <input
                  id={name}
                  name={name}
                  type={type}
                  value={form[name]}
                  onChange={handleChange}
                  style={{
                    ...styles.input,
                    borderColor: errors[name] ? "#e74c3c" : "#ccc",
                  }}
                />
                {errors[name] && (
                  <span style={styles.errorText}>{errors[name]}</span>
                )}
              </div>
            ))}
            <button type="submit" style={styles.btn}>Registrar</button>
          </form>
        </div>

        {/* Búsqueda */}
        <div style={styles.busqueda}>
          <label htmlFor="buscar" style={styles.label}>Buscar por nombre o cargo:</label>
          <input
            id="buscar"
            type="text"
            value={buscar}
            onChange={(e) => setBuscar(e.target.value)}
            placeholder="Escriba para buscar..."
            style={styles.input}
          />
        </div>

        {/* Tabla */}
        <div style={styles.tableWrapper}>
          <h2 style={styles.tableTitle}>Lista de colaboradores registrados</h2>
          <table style={styles.table}>
            <thead>
              <tr>
                {["Nombre", "Apellido", "Cargo", "Correo", "Acción"].map((h) => (
                  <th key={h} style={styles.th}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtrados.length === 0 ? (
                <tr>
                  <td colSpan={5} style={{ ...styles.td, color: "#999", fontStyle: "italic" }}>
                    {colaboradores.length === 0
                      ? "No hay colaboradores registrados."
                      : "Sin resultados para la búsqueda."}
                  </td>
                </tr>
              ) : (
                filtrados.map((c) => (
                  <tr key={c.id} style={styles.row}>
                    <td style={styles.td}>{c.nombre}</td>
                    <td style={styles.td}>{c.apellido}</td>
                    <td style={styles.td}>{c.cargo}</td>
                    <td style={styles.td}>{c.email}</td>
                    <td style={styles.td}>
                      <button
                        onClick={() => handleEliminar(c.id)}
                        style={styles.btnEliminar}
                        onMouseEnter={(e) => (e.target.style.background = "#c0392b")}
                        onMouseLeave={(e) => (e.target.style.background = "#e74c3c")}
                      >
                        Eliminar
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </main>

      <footer style={styles.footer}>
        <p>BioBío 2026 - Todos los derechos son reservados</p>
      </footer>
    </div>
  );
}

// ── Estilos ──────────────────────────────────────────────────────────────────
const BLUE = "rgb(81, 136, 255)";

const styles = {
  page: {
    background: "lightgray",
    fontFamily: "Arial, sans-serif",
    minHeight: "100vh",
    display: "flex",
    flexDirection: "column",
    margin: 0,
    padding: 0,
    textAlign: "center",
    position: "relative",
  },
  toast: {
    position: "fixed",
    top: 16,
    right: 16,
    color: "white",
    padding: "12px 20px",
    borderRadius: 8,
    fontWeight: "bold",
    boxShadow: "0 4px 12px rgba(0,0,0,.25)",
    zIndex: 9999,
    transition: "opacity .3s",
  },
  header: { background: BLUE, margin: 0 },
  headerTitle: { color: "white", padding: "20px", margin: 0, fontSize: 22 },
  nav: { background: "#515151", padding: "8px 0" },
  navItem: {
    color: "white",
    display: "inline-block",
    padding: "10px 20px",
    cursor: "pointer",
  },
  main: { flex: 1, padding: "0 16px 40px" },
  intro: { marginTop: 16 },
  card: {
    background: "white",
    width: 300,
    margin: "20px auto",
    padding: 20,
    border: `2px solid ${BLUE}`,
    borderRadius: 10,
    textAlign: "left",
  },
  fieldGroup: { marginBottom: 12 },
  label: { display: "block", fontWeight: "bold", marginBottom: 4, fontSize: 14 },
  input: {
    width: "100%",
    boxSizing: "border-box",
    padding: 8,
    border: "1px solid #ccc",
    borderRadius: 4,
    fontSize: 14,
    outline: "none",
  },
  errorText: { color: "#e74c3c", fontSize: 12, marginTop: 2, display: "block" },
  btn: {
    background: BLUE,
    color: "white",
    padding: "10px 20px",
    border: "none",
    cursor: "pointer",
    width: "100%",
    borderRadius: 4,
    fontSize: 15,
    marginTop: 4,
  },
  busqueda: { width: 300, margin: "20px auto", textAlign: "left" },
  tableWrapper: { margin: "20px auto", width: "80%", maxWidth: 800 },
  tableTitle: { fontSize: 18, marginBottom: 8 },
  table: {
    width: "100%",
    background: "white",
    borderCollapse: "collapse",
  },
  th: {
    background: BLUE,
    color: "white",
    padding: 10,
    border: "1px solid #ddd",
  },
  td: { padding: 10, border: "1px solid #ddd", textAlign: "center" },
  row: { transition: "background .15s" },
  btnEliminar: {
    background: "#e74c3c",
    color: "white",
    padding: "5px 10px",
    border: "none",
    borderRadius: 4,
    cursor: "pointer",
    transition: "background .2s",
  },
  footer: {
    background: "#515151",
    color: "white",
    padding: "12px 0",
    marginTop: "auto",
  },
};