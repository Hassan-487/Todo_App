import React, { useState,useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import "./todo.css";

function Home() {
  const [title, setTitle] = useState("");
  const [prior, setPrior] = useState("");
  const [editingTasks, setEditingTasks] = useState({});
  const [deleteId, setDeleteId] = useState(null);
  const [completeConfirmTask, setCompleteConfirmTask] = useState(null); 
  const [completeActionLoading, setCompleteActionLoading] = useState(false); 
  const [showCompleted, setShowCompleted] = useState(false);
  const [titleError, setTitleError] = useState("");
  const [priorError, setPriorError] = useState("");
  const [page, setPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
const [debouncedSearch, setDebouncedSearch] = useState("");
const [limit, setLimit] = useState(4);

  //const limit = 4;


  const token = localStorage.getItem("token");

  const fetchTodos = async ({ queryKey }) => {
    const [_key, page,limit, showCompleted, debouncedSearch] = queryKey;///

    const endpoint = showCompleted ? "completed" : "active";
    const res = await axios.get(
      `http://localhost:5000/todos/${endpoint}?page=${page}&limit=${limit}&search=${debouncedSearch}`,
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );
    console.log("Fetching todos with:", {
  page,
  limit,
  showCompleted,
  debouncedSearch
});
    return res.data;
  };

  const {
    data = {},
    isLoading,
    isError,
    refetch,
    isFetching,
  } = useQuery({
    queryKey: ["todos", page, limit, showCompleted, debouncedSearch],

    queryFn: fetchTodos,
    keepPreviousData: true,
    staleTime: 5000
  });

  const tasks = data.todos || [];
  const totalTodos = data.total || 0;

  
  useEffect(() => {
  const handler = setTimeout(() => {
    setDebouncedSearch(searchTerm.trim());
    setPage(1);
  }, 700); 

  return () => clearTimeout(handler);
}, [searchTerm]);


  const handleAddTodo = async () => {
    setTitleError("");
    setPriorError("");

    if (!title && !prior) {
      setTitleError("Title is required");
      setPriorError("Priority is required");
      return;
    }

    if (!title.trim()) {
      setTitleError("Title is required");
      return;
    }

    if (!prior) {
      setPriorError("Priority is required");
      return;
    }

    try {
      await axios.post(
        "http://localhost:5000/todos",
        { title, priority: prior },
        {
          headers: {
            Authorization: `Bearer ${token}` },
      });

      setTitle("");
      setPrior("");
      refetch();
    } catch (err) {
      console.error("Error adding todo:", err);
    }
  };

  const handleDelete = async () => {
    try {
      await axios.delete(`http://localhost:5000/todos/${deleteId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setDeleteId(null);

     refetch();
    } catch (err) {
      console.error("Delete failed:", err);
    }
  };

  const handleToggleComplete = async (todo) => {
  try {
    await axios.put(
      `http://localhost:5000/todos/${todo._id}`,
      { completed: !todo.completed },
      { headers: { Authorization: `Bearer ${token}` } }
    );

    refetch(); 

  } catch (err) {
    console.error("Toggle failed:", err);
  }
};


  const startEdit = (todo) => {
    setEditingTasks((prev) => ({
      ...prev,
      [todo._id]: { title: todo.title, priority: todo.priority },
    }));
  };

  const cancelEdit = (id) => {
    setEditingTasks((prev) => {
      const newEdits = { ...prev };
      delete newEdits[id];
      return newEdits;
    });
  };

  const saveEdit = async (id) => {
    try {
      const { title, priority } = editingTasks[id];
      await axios.put(
        `http://localhost:5000/todos/${id}`,
        { title, priority },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      cancelEdit(id);
      refetch();
    } catch (err) {
      console.error("Edit save failed:", err);
    }
  };

  if (isLoading) return <div>Loading...</div>;
  if (isError) return <div>Error fetching todos.</div>;

  return (
    <div className="todo-container">
      <h2>Todo Manager</h2>
      <div className="search-bar">
        <p>Search</p>
  <input
    type="text"
    value={searchTerm}
    onChange={(e) => setSearchTerm(e.target.value)}
    placeholder={`Search ${showCompleted ? "completed" : "active"} todos`}
    className="input-f"
    disabled={false}
  />
</div>
    <div className="titles">
    <p>Title</p>
    <p style={{ marginRight: "223px" }}>Priority</p>
    </div>
      <div className="form-row">
        
        <input
          type="text"
          placeholder="Enter title"
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            if (e.target.value.trim().length > 0) {
              setTitleError("");
            }
          }}
          className={`input-f ${titleError ? "error-border" : ""}`}
        />
        
        <select
          value={prior}
          onChange={(e) => {
            setPrior(e.target.value);
            if (e.target.value.trim()) {
              setPriorError("");
            }
          }}
          className={priorError ? "error-border" : ""}
        >
          <option value="">Select</option>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>
        <button onClick={handleAddTodo}>Add</button>
      </div>

      <div className="error">
        <div className="er">{titleError}</div>
        <div className="err">{priorError}</div>
      </div>

      <div className="toggle-bar">
        <button
          className={!showCompleted ? "active" : ""}
          onClick={() =>{ setShowCompleted(false)
            setPage(1); 
          }}
          
        >
          Active
        </button>
        <button
          className={showCompleted ? "active" : ""}
          onClick={() =>{ setShowCompleted(true)
            setPage(1);
          }}
        >
          Completed
        </button>
        <div className={`slider ${showCompleted ? "completedtask" : ""}`}></div>
      </div>

      {/* Todo List */}
      <ul>
         {tasks.length === 0 ? (
    <p style={{ textAlign: "center", marginTop: "1rem" }}>
      {showCompleted ? "No completed tasks. Complete a task to see it here." : "No active tasks. Add a task to get started!"}
    </p>
  ) :(
        tasks.map((todo) => (
          <li className="task-item" key={todo._id}>
            <div className="task-left">
              <input
                type="checkbox"
                checked={todo.completed}
                onChange={() => {
            
            setCompleteConfirmTask(todo);
          }}
              />
              <div className="task-content">
                {editingTasks[todo._id] ? (
                  <>
                    <input
                      type="text"
                      value={editingTasks[todo._id].title}
                      onChange={(e) =>
                        setEditingTasks((prev) => ({
                          ...prev,
                          [todo._id]: {
                            ...prev[todo._id],
                            title: e.target.value,
                          },
                        }))
                      }
                    />
                    <select
                      value={editingTasks[todo._id].priority}
                      onChange={(e) =>
                        setEditingTasks((prev) => ({
                          ...prev,
                          [todo._id]: {
                            ...prev[todo._id],
                            priority: e.target.value,
                          },
                        }))
                      }
                    >
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                    </select>
                  </>
                ) : (
                  <>
                    <span>{todo.title}</span>
                    <span className={`priority-${todo.priority}`}>
                      {todo.priority}
                    </span>
                  </>
                )}
              </div>
            </div>

            <div className="task-right">
              {editingTasks[todo._id] ? (
                <div className="edit-buttons">
                  <button className="editbutton" onClick={() => saveEdit(todo._id)}>Save</button>
                  <button className="editbutton1" onClick={() => cancelEdit(todo._id)}>Cancel</button>
                </div>
              ) : (
                <>
                  {!todo.completed && (
                    <button onClick={() => startEdit(todo)}>✏️</button>
                  )}
                  <button
                    className="delete-button"
                    onClick={() => setDeleteId(todo._id)}
                  >
                    🗑️
                  </button>
                </>
              )}
            </div>
          </li>
        ))
      )}
      </ul>

      
      {deleteId && (
        <div className="modal-backdrop">
          <div className="modal">
            <p>Are you sure to delete this task?</p>
            <div className="modal-buttons">
              <button onClick={handleDelete}>Yes</button>
              <button onClick={() => setDeleteId(null)}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      
      {/* Confirmation Modal */}
{completeConfirmTask && (
  <div className="modal-backdrop">
    <div className="modal">
      <p>
        {completeConfirmTask.completed
          ? "Are you sure to mark active?"
          : "Are you sure to mark complete?"}
      </p>
      <div className="modal-buttons">
        <button
          disabled={completeActionLoading}
          onClick={async () => {
            setCompleteActionLoading(true);
            await handleToggleComplete(completeConfirmTask);
            setCompleteActionLoading(false);
            setCompleteConfirmTask(null);
          }}
        >
          Yes
        </button>
        <button
          onClick={() => setCompleteConfirmTask(null)}
          disabled={completeActionLoading}
        >
          Cancel
        </button>
      </div>
    </div>
  </div>
)}

      {/* Pagination */}
      <div className="pagination">
        <button
          onClick={() => setPage((old) => Math.max(old - 1, 1))}
          disabled={page === 1}
        >
          Previous
        </button>

        <span style={{ padding: "0 10px" }}>Page {page}</span>
        <div className="limit-selector">
  <label>Tasks per page:</label>
  <select value={limit} onChange={(e) => {
    setLimit(Number(e.target.value));
    setPage(1); 
  }}>
    <option value={4}>4</option>
    <option value={10}>10</option>
    <option value={15}>15</option>
    <option value={20}>20</option>
  </select>
</div>


        <button
          onClick={() => {
            const maxPages = Math.ceil(totalTodos / limit);
            if (page < maxPages) {
              setPage((old) => old + 1);
            }
          }}
          disabled={page >= Math.ceil(totalTodos / limit)}
        >
          Next
        </button>
      </div>

      {isFetching && <div>Loading next page...</div>}
    </div>
  );
}

export default Home;
