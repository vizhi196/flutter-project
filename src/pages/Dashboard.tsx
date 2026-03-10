
import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { ref, onValue, push, update, remove } from 'firebase/database';
import { db } from '../firebase';
import { FiTrash2, FiEdit, FiLogOut } from 'react-icons/fi';
import { signOut } from 'firebase/auth';
import { auth } from '../firebase';
import { useNavigate } from 'react-router-dom';

interface Task {
  id: string;
  title: string;
  completed: boolean;
}

export default function Dashboard() {
  const { currentUser } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [newTask, setNewTask] = useState('');
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (currentUser) {
      const tasksRef = ref(db, `users/${currentUser.uid}/tasks`);
      onValue(tasksRef, (snapshot) => {
        const data = snapshot.val();
        if (data) {
          const tasksArray = Object.keys(data).map((key) => ({
            id: key,
            ...data[key],
          }));
          setTasks(tasksArray);
        } else {
          setTasks([]);
        }
      });
    }
  }, [currentUser]);

  const handleAddTask = () => {
    if (newTask.trim() === '') return;
    if (currentUser) {
      const tasksRef = ref(db, `users/${currentUser.uid}/tasks`);
      push(tasksRef, {
        title: newTask,
        completed: false,
      });
      setNewTask('');
    }
  };

  const handleUpdateTask = () => {
    if (editingTask && currentUser) {
      const taskRef = ref(db, `users/${currentUser.uid}/tasks/${editingTask.id}`);
      update(taskRef, {
        title: newTask,
        completed: editingTask.completed,
      });
      setEditingTask(null);
      setNewTask('');
    }
  };

  const handleDeleteTask = (id: string) => {
    if (currentUser) {
      const taskRef = ref(db, `users/${currentUser.uid}/tasks/${id}`);
      remove(taskRef);
    }
  };

  const handleToggleComplete = (task: Task) => {
    if (currentUser) {
      const taskRefRef = ref(db, `users/${currentUser.uid}/tasks/${task.id}`);
      }`);
      update(taskRef, {
        title: task.title,
        completed: !task.completed,
      });
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate('/login');
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold">Todo App</h1>
          <button
            onClick={Logout}
            className="flex items-center gap-2 bg-red-rose-500 text-white py-2 px-4 rounded hover:bg-rose-600 transition"
          >
            <FiLogOut /> Logout
          </button>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <div className="flex gap-4">
            <input
              type="text"
              value={newTask}
              onChange={(e) => setNewTask(e.target.value)}
              placeholder="Add a new task"
              className="flex-1 p-2 border border-gray-300 rounded"
            />
            <button
              onClick={editingTask ? handleUpdateTask : handleAddTask}
              className="bg-blue-500 text-white py-2 px-4 rounded hover:bg-blue-600 transition"
            >
              {editingTask ? 'Update' : 'Add'}
            </button>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold mb-4">Your Tasks</h2>
          {tasks.length === 0 ? (
            <p className="text-gray-500">No tasks yet. Add some!</p>
          ) : (
            <ul className="divide-y divide-gray-200">
              {tasks.map((task) => (
                <li key={task.id} className="py-4 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <input
                      type="checkbox"
                      checked={task.completed}
                      onChange={() => handleToggleComplete(task)}
                      className="h-5 w-5 text-blue-500 rounded"
                    />
                    <span className={`${task.completed ? 'line-through text-gray-400' : 'text-gray-800'}`}>
                      {task.title}
                    </span>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        setEditingTask(task);
                        setNewTask(task.title);
                      }}
                      className="text-blue-500 hover:text-blue-700 transition"
                    >
                      <FiEdit />
                    </button>
                    <button
                      onClick={() => handleDeleteTask(task.id)}
                      className="text-rose-500 hover:text-rose-700 transition"
                    >
                      <FiTrash2 />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
  