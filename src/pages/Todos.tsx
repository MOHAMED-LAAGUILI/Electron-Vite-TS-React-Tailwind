import { Edit2, Plus, Save, Trash2, X } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import Layout from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";

export interface Todo {
   id: string;
   title: string;
   description?: string;
   completed: boolean;
   createdAt: string;
   updatedAt: string;
}

export default function Todos() {
   const [todos, setTodos] = useState<Todo[]>([]);
   const [loading, setLoading] = useState(false);
   const [newTitle, setNewTitle] = useState("");
   const [newDescription, setNewDescription] = useState("");
   const [editingId, setEditingId] = useState<string | null>(null);
   const [editTitle, setEditTitle] = useState("");
   const [editDescription, setEditDescription] = useState("");

   const loadTodos = async () => {
      setLoading(true);
      try {
         const data = await window.todoAPI.getAll();
         setTodos(data);
      } catch (error) {
         console.error("Failed to load todos:", error);
         toast.error("Failed to load todos");
      } finally {
         setLoading(false);
      }
   };

   useEffect(() => {
      loadTodos();
   }, [loadTodos]);

   const handleAddTodo = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!newTitle.trim()) {
         toast.error("Please enter a title");
         return;
      }
      const newTodo: Todo = {
         completed: false,
         createdAt: new Date().toISOString(),
         description: newDescription,
         id: Date.now().toString(),
         title: newTitle,
         updatedAt: new Date().toISOString(),
      };
      try {
         await window.todoAPI.add(newTodo);
         await loadTodos();
         setNewTitle("");
         setNewDescription("");
         toast.success("Todo added successfully");
      } catch (error) {
         console.error("Failed to add todo:", error);
         toast.error("Failed to add todo");
      }
   };

   const handleUpdateTodo = async (id: string) => {
      if (!editTitle.trim()) {
         toast.error("Please enter a title");
         return;
      }
      try {
         await window.todoAPI.update(id, { description: editDescription, title: editTitle });
         await loadTodos();
         setEditingId(null);
         setEditTitle("");
         setEditDescription("");
         toast.success("Todo updated successfully");
      } catch (error) {
         console.error("Failed to update todo:", error);
         toast.error("Failed to update todo");
      }
   };

   const handleDeleteTodo = async (id: string) => {
      try {
         await window.todoAPI.delete(id);
         await loadTodos();
         toast.success("Todo deleted successfully");
      } catch (error) {
         console.error("Failed to delete todo:", error);
         toast.error("Failed to delete todo");
      }
   };

   const startEdit = (todo: Todo) => {
      setEditingId(todo.id);
      setEditTitle(todo.title);
      setEditDescription(todo.description || "");
   };

   const cancelEdit = () => {
      setEditingId(null);
      setEditTitle("");
      setEditDescription("");
   };

   const handleToggleTodo = async (id: string) => {
      try {
         await window.todoAPI.toggle(id);
         await loadTodos();
      } catch (error) {
         console.error("Failed to toggle todo:", error);
         toast.error("Failed to toggle todo");
      }
   };

   return (
      <Layout>
         <div className="p-6 max-w-4xl mx-auto">
            <h1 className="text-3xl font-bold mb-6">Todo List</h1>

            {loading && <p className="text-center text-muted-foreground mb-4">Loading todos...</p>}

            {/* Add Todo Form */}
            <form
               onSubmit={handleAddTodo}
               className="mb-8 bg-card p-6 rounded-lg shadow border border-border"
            >
               <div className="space-y-4">
                  <Input
                     placeholder="Todo title"
                     value={newTitle}
                     onChange={e => setNewTitle(e.target.value)}
                     className="text-lg"
                     disabled={loading}
                  />
                  <Input
                     placeholder="Description (optional)"
                     value={newDescription}
                     onChange={e => setNewDescription(e.target.value)}
                     disabled={loading}
                  />
                  <Button
                     type="submit"
                     className="w-full"
                     disabled={loading}
                  >
                     <Plus className="mr-2 h-4 w-4" />
                     Add Todo
                  </Button>
               </div>
            </form>

            {/* Todo List */}
            <div className="space-y-3">
               {loading ? (
                  <p className="text-center text-muted-foreground py-8">Loading...</p>
               ) : todos.length === 0 ? (
                  <p className="text-center text-muted-foreground py-8">No todos yet. Add one above!</p>
               ) : (
                  todos.map(todo => (
                     <div
                        key={todo.id}
                        className="bg-card p-4 rounded-lg shadow border border-border flex items-start gap-4"
                     >
                        <Checkbox
                           checked={todo.completed}
                           onCheckedChange={() => handleToggleTodo(todo.id)}
                           className="mt-1"
                        />

                        <div className="flex-1 min-w-0">
                           {editingId === todo.id ? (
                              <div className="space-y-2">
                                 <Input
                                    value={editTitle}
                                    onChange={e => setEditTitle(e.target.value)}
                                    className="font-medium"
                                 />
                                 <Input
                                    value={editDescription}
                                    onChange={e => setEditDescription(e.target.value)}
                                    placeholder="Description"
                                 />
                                 <div className="flex gap-2">
                                    <Button
                                       size="sm"
                                       onClick={() => handleUpdateTodo(todo.id)}
                                    >
                                       <Save className="h-4 w-4" />
                                    </Button>
                                    <Button
                                       size="sm"
                                       variant="outline"
                                       onClick={cancelEdit}
                                    >
                                       <X className="h-4 w-4" />
                                    </Button>
                                 </div>
                              </div>
                           ) : (
                              <div>
                                 <h3 className={`font-medium ${todo.completed ? "line-through text-muted-foreground" : "text-foreground"}`}>
                                    {todo.title}
                                 </h3>
                                 {todo.description && <p className="text-sm text-muted-foreground mt-1">{todo.description}</p>}
                                 <p className="text-xs text-muted-foreground mt-2">
                                    Created: {new Date(todo.createdAt).toLocaleDateString()}
                                 </p>
                              </div>
                           )}
                        </div>

                        {editingId !== todo.id && (
                           <div className="flex gap-2">
                              <Button
                                 size="sm"
                                 variant="outline"
                                 onClick={() => startEdit(todo)}
                              >
                                 <Edit2 className="h-4 w-4" />
                              </Button>
                              <Button
                                 size="sm"
                                 variant="destructive"
                                 onClick={() => handleDeleteTodo(todo.id)}
                              >
                                 <Trash2 className="h-4 w-4" />
                              </Button>
                           </div>
                        )}
                     </div>
                  ))
               )}
            </div>

            {/* Stats */}
            {todos.length > 0 && (
               <div className="mt-6 text-center text-sm text-muted-foreground">
                  {todos.filter(t => t.completed).length} of {todos.length} todos completed
               </div>
            )}
         </div>
      </Layout>
   );
}
