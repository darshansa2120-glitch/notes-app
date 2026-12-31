import { useState, useEffect } from "react";
import axios from "axios";

const API = "http://localhost:5000/api";

function App() {
  const [user, setUser] = useState(JSON.parse(localStorage.getItem("user")));
  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [notes, setNotes] = useState([]);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [editId, setEditId] = useState(null);
  const [search, setSearch] = useState("");

  const headers = () => ({
    headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
  });

  const getNotes = async () => {
    const res = await axios.get(`${API}/notes`, headers());
    setNotes(res.data);
  };

  useEffect(() => {
    if (user) getNotes();
  }, [user]);

  const handleAuth = async (e) => {
    e.preventDefault();
    try {
      const url = isLogin ? `${API}/auth/login` : `${API}/auth/register`;
      const data = isLogin ? { email, password } : { name, email, password };
      const res = await axios.post(url, data);
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data.user));
      setUser(res.data.user);
    } catch (error) {
      setMessage(error.response?.data?.message || "Something went wrong");
    }
  };

  const handleNote = async (e) => {
    e.preventDefault();
    if (editId) {
      await axios.put(`${API}/notes/${editId}`, { title, content }, headers());
    } else {
      await axios.post(`${API}/notes`, { title, content }, headers());
    }
    setTitle(""); setContent(""); setEditId(null);
    getNotes();
  };

  const deleteNote = async (id) => {
    await axios.delete(`${API}/notes/${id}`, headers());
    getNotes();
  };

  const pinNote = async (note) => {
    await axios.put(`${API}/notes/${note._id}`, { isPinned: !note.isPinned }, headers());
    getNotes();
  };

  const logout = () => {
    localStorage.clear();
    setUser(null);
  };

  const filteredNotes = notes.filter((note) =>
    note.title.toLowerCase().includes(search.toLowerCase()) ||
    note.content.toLowerCase().includes(search.toLowerCase())
  );

  if (!user) {
    return (
      <div style={{ maxWidth: "350px", margin: "50px auto", fontFamily: "Arial" }}>
        <h1>My Notes App</h1>
        <h2>{isLogin ? "Login" : "Register"}</h2>
        <form onSubmit={handleAuth}>
          {!isLogin && <input placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} required style={{ display: "block", width: "100%", marginBottom: "10px", padding: "10px" }} />}
          <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required style={{ display: "block", width: "100%", marginBottom: "10px", padding: "10px" }} />
          <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required style={{ display: "block", width: "100%", marginBottom: "10px", padding: "10px" }} />
          <button style={{ width: "100%", padding: "10px" }}>{isLogin ? "Login" : "Register"}</button>
        </form>
        <p>{message}</p>
        <button onClick={() => setIsLogin(!isLogin)}>{isLogin ? "New user? Register" : "Already have account? Login"}</button>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: "600px", margin: "30px auto", fontFamily: "Arial" }}>
      <h1>My Notes</h1>
      <p>Welcome {user.name} <button onClick={logout}>Logout</button></p>

      <input
        placeholder="🔍 Search notes..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        style={{ display: "block", width: "100%", marginBottom: "15px", padding: "10px" }}
      />

      <form onSubmit={handleNote}>
        <input placeholder="Note Title" value={title} onChange={(e) => setTitle(e.target.value)} required style={{ display: "block", width: "100%", marginBottom: "10px", padding: "10px" }} />
        <textarea placeholder="Write your note..." value={content} onChange={(e) => setContent(e.target.value)} required style={{ display: "block", width: "100%", marginBottom: "10px", padding: "10px" }} />
        <button style={{ padding: "10px 20px" }}>{editId ? "Update Note" : "Add Note"}</button>
      </form>

      {filteredNotes.length === 0 && <p>No notes found macha 😅</p>}

      {filteredNotes.map((note) => (
        <div key={note._id} style={{ border: "1px solid #ccc", padding: "15px", marginTop: "15px", borderRadius: "8px" }}>
          <h3>{note.isPinned ? "📌 " : ""}{note.title}</h3>
          <p>{note.content}</p>
          <button onClick={() => pinNote(note)}>{note.isPinned ? "Unpin" : "Pin"}</button>{" "}
          <button onClick={() => { setEditId(note._id); setTitle(note.title); setContent(note.content); }}>Edit</button>{" "}
          <button onClick={() => deleteNote(note._id)}>Delete</button>
        </div>
      ))}
    </div>
  );
}

export default App;