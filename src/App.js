import React, { useState, useEffect } from "react";
import { db } from "./firebase";
import {
  collection,
  addDoc,
  query,
  orderBy,
  onSnapshot,
  serverTimestamp,
  deleteDoc,
  updateDoc,
  doc,
} from "firebase/firestore";

function App() {
  const [text, setText] = useState("");
  const [messages, setMessages] = useState([]);

  useEffect(() => {
    const q = query(
      collection(db, "guestbook"),
      orderBy("createdAt", "desc")
    );

    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const data = querySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));

      setMessages(data);
    });

    return () => unsubscribe();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
  
    if (text.trim() === "") return;
  
    await addDoc(collection(db, "guestbook"), {
      content: text,
      createdAt: serverTimestamp(),
    });
  
    setText("");
  };
  
  const handleDelete = async (id) => {
    if (window.confirm("정말 삭제하시겠습니까?")) {
      await deleteDoc(doc(db, "guestbook", id));
    }
  };
  
  const handleEdit = async (id, currentText) => {
    const newText = window.prompt("수정할 내용을 입력하세요", currentText);
  
    if (newText && newText.trim() !== "" && newText !== currentText) {
      await updateDoc(doc(db, "guestbook", id), {
        content: newText,
      });
    }
  };

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>한 줄 방명록</h1>

      <form onSubmit={handleSubmit} style={styles.form}>
        <input
          style={styles.input}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="따뜻한 한마디를 남겨주세요"
        />
        <button type="submit" style={styles.button}>
          등록
        </button>
      </form>

      <ul style={styles.list}>
        {messages.map((msg) => (
          <li key={msg.id} style={styles.listItem}>
          <div style={styles.contentBox}>
            <span>{msg.content}</span>
            <small style={styles.date}>
              {msg.createdAt?.toDate().toLocaleString()}
            </small>
          </div>
        
          <div style={styles.btnGroup}>
            <button
              type="button"
              style={styles.editButton}
              onClick={() => handleEdit(msg.id, msg.content)}
            >
              수정
            </button>
        
            <button
              type="button"
              style={styles.deleteButton}
              onClick={() => handleDelete(msg.id)}
            >
              삭제
            </button>
          </div>
        </li>
        ))}
      </ul>
    </div>
  );
}

const styles = {
  container: {
    padding: "40px 20px",
    maxWidth: "600px",
    margin: "0 auto",
    fontFamily: "'Pretendard', sans-serif",
  },
  title: {
    textAlign: "center",
    marginBottom: "30px",
    color: "#2c3e50",
  },
  form: {
    display: "flex",
    gap: "10px",
    marginBottom: "30px",
  },
  input: {
    flex: 1,
    padding: "12px",
    borderRadius: "8px",
    border: "1px solid #ddd",
    fontSize: "1rem",
  },
  button: {
    padding: "12px 24px",
    backgroundColor: "#3498db",
    color: "white",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "bold",
  },
  list: {
    listStyle: "none",
    padding: 0,
  },
  listItem: {
    padding: "15px 20px",
    backgroundColor: "white",
    border: "1px solid #eee",
    marginBottom: "12px",
    borderRadius: "12px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    boxShadow: "0 2px 4px rgba(0,0,0,0.05)",
  },
  date: {
    color: "#95a5a6",
    fontSize: "0.75rem",
  },
  contentBox: {
    display: "flex",
    flexDirection: "column",
    gap: "6px",
  },
  
  btnGroup: {
    display: "flex",
    gap: "6px",
  },
  
  editButton: {
    padding: "6px 10px",
    backgroundColor: "#f1c40f",
    color: "white",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer",
  },
  
  deleteButton: {
    padding: "6px 10px",
    backgroundColor: "#e74c3c",
    color: "white",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer",
  },
};

export default App;