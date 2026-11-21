import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { useFirebase } from '../context/FirebaseContext';
import {
  getTodayIsoDate,
  isDueToday,
  isUpcoming,
  sanitizeTaskTitle,
  TASK_CONSTRAINTS,
  validateTaskInput,
  type CategoryFilter,
  type PriorityFilter,
  type Task,
  type TaskCategory,
  type TaskInput,
  type TaskPriority,
  type TaskViewFilter,
} from '../types/task';

const PRIORITY_RANK: Record<TaskPriority, number> = {
  high: 0,
  medium: 1,
  low: 2,
};

function toMillis(value: unknown): number {
  if (value instanceof Timestamp) {
    return value.toMillis();
  }
  return Date.now();
}

function normalizeCategory(raw: unknown): TaskCategory {
  if (raw === 'work' || raw === 'finance' || raw === 'health' || raw === 'personal') {
    return raw;
  }
  return 'personal';
}

function normalizeDueTime(raw: unknown): string | null {
  if (typeof raw === 'string' && TASK_CONSTRAINTS.DUE_TIME_PATTERN.test(raw)) {
    return raw;
  }
  return null;
}

export function useTasks() {
  const { user, authReady } = useFirebase();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionError, setActionError] = useState<string | null>(null);
  const [fatalError, setFatalError] = useState<Error | null>(null);
  const [pendingIds, setPendingIds] = useState<Record<string, boolean>>({});

  if (fatalError) {
    throw fatalError;
  }

  useEffect(() => {
    if (!authReady) {
      return;
    }

    if (!user) {
      setTasks([]);
      setLoading(false);
      setActionError(null);
      return;
    }

    setLoading(true);
    setActionError(null);

    const tasksQuery = query(
      collection(db, 'tasks'),
      where('ownerId', '==', user.uid)
    );

    const unsubscribe = onSnapshot(
      tasksQuery,
      (snapshot) => {
        const nextTasks: Task[] = snapshot.docs.map((docSnap) => {
          const data = docSnap.data();
          const rawPriority = data.priority;
          const priority: TaskPriority =
            rawPriority === 'high' || rawPriority === 'medium' || rawPriority === 'low'
              ? rawPriority
              : 'medium';

          return {
            id: docSnap.id,
            ownerId: typeof data.ownerId === 'string' ? data.ownerId : user.uid,
            title: typeof data.title === 'string' ? data.title : '',
            completed: Boolean(data.completed),
            priority,
            dueDate: typeof data.dueDate === 'string' ? data.dueDate : null,
            dueTime: normalizeDueTime(data.dueTime),
            category: normalizeCategory(data.category),
            createdAtMs: toMillis(data.createdAt),
            updatedAtMs: toMillis(data.updatedAt),
          };
        });

        nextTasks.sort((a, b) => {
          if (a.completed !== b.completed) {
            return a.completed ? 1 : -1;
          }
          if (!a.completed) {
            const pDiff = PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority];
            if (pDiff !== 0) {
              return pDiff;
            }
            if (a.dueDate && b.dueDate && a.dueDate !== b.dueDate) {
              return a.dueDate.localeCompare(b.dueDate);
            }
            if (a.dueDate && !b.dueDate) {
              return -1;
            }
            if (!a.dueDate && b.dueDate) {
              return 1;
            }
            if (a.dueTime && b.dueTime && a.dueTime !== b.dueTime) {
              return a.dueTime.localeCompare(b.dueTime);
            }
            return b.createdAtMs - a.createdAtMs;
          }
          return b.updatedAtMs - a.updatedAtMs;
        });

        setTasks(nextTasks);
        setLoading(false);
      },
      (error) => {
        setLoading(false);
        try {
          handleFirestoreError(error, OperationType.LIST, 'tasks');
        } catch (wrapped) {
          setFatalError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
        }
      }
    );

    return () => unsubscribe();
  }, [authReady, user]);

  const setPending = (id: string, isPending: boolean) => {
    setPendingIds((prev) => {
      if (isPending) {
        return { ...prev, [id]: true };
      }
      const next = { ...prev };
      delete next[id];
      return next;
    });
  };

  const addTask = useCallback(
    async (input: TaskInput): Promise<boolean> => {
      if (!user) {
        setActionError('You must be signed in to add tasks.');
        return false;
      }
      if (!TASK_CONSTRAINTS.OWNER_ID_PATTERN.test(user.uid)) {
        setActionError('Invalid account identifier.');
        return false;
      }

      const validationError = validateTaskInput(input);
      if (validationError) {
        setActionError(validationError);
        return false;
      }

      setActionError(null);
      try {
        await addDoc(collection(db, 'tasks'), {
          ownerId: user.uid,
          title: sanitizeTaskTitle(input.title),
          completed: false,
          priority: input.priority,
          dueDate: input.dueDate ? input.dueDate : null,
          dueTime: input.dueTime ? input.dueTime : null,
          category: input.category,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        return true;
      } catch (error) {
        try {
          handleFirestoreError(error, OperationType.CREATE, 'tasks');
        } catch (wrapped) {
          setFatalError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
        }
        return false;
      }
    },
    [user]
  );

  const addTasksBatch = useCallback(
    async (inputs: TaskInput[]): Promise<boolean> => {
      if (!user) {
        setActionError('You must be signed in to add tasks.');
        return false;
      }
      if (!TASK_CONSTRAINTS.OWNER_ID_PATTERN.test(user.uid)) {
        setActionError('Invalid account identifier.');
        return false;
      }
      if (inputs.length === 0) {
        return false;
      }

      for (const item of inputs) {
        const err = validateTaskInput(item);
        if (err) {
          setActionError(err);
          return false;
        }
      }

      setActionError(null);
      try {
        const batch = writeBatch(db);
        const tasksCol = collection(db, 'tasks');
        for (const item of inputs) {
          const newRef = doc(tasksCol);
          batch.set(newRef, {
            ownerId: user.uid,
            title: sanitizeTaskTitle(item.title),
            completed: false,
            priority: item.priority,
            dueDate: item.dueDate ? item.dueDate : null,
            dueTime: item.dueTime ? item.dueTime : null,
            category: item.category,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
        await batch.commit();
        return true;
      } catch (error) {
        try {
          handleFirestoreError(error, OperationType.CREATE, 'tasks');
        } catch (wrapped) {
          setFatalError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
        }
        return false;
      }
    },
    [user]
  );

  const toggleTask = useCallback(
    async (task: Task): Promise<void> => {
      if (!user || task.ownerId !== user.uid) {
        return;
      }
      setActionError(null);
      setPending(task.id, true);
      const path = `tasks/${task.id}`;
      try {
        await updateDoc(doc(db, 'tasks', task.id), {
          completed: !task.completed,
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        try {
          handleFirestoreError(error, OperationType.UPDATE, path);
        } catch (wrapped) {
          setFatalError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
        }
      } finally {
        setPending(task.id, false);
      }
    },
    [user]
  );

  const updateTask = useCallback(
    async (task: Task, input: TaskInput): Promise<boolean> => {
      if (!user || task.ownerId !== user.uid) {
        return false;
      }
      const validationError = validateTaskInput(input);
      if (validationError) {
        setActionError(validationError);
        return false;
      }

      setActionError(null);
      setPending(task.id, true);
      const path = `tasks/${task.id}`;
      try {
        await updateDoc(doc(db, 'tasks', task.id), {
          title: sanitizeTaskTitle(input.title),
          priority: input.priority,
          dueDate: input.dueDate ? input.dueDate : null,
          dueTime: input.dueTime ? input.dueTime : null,
          category: input.category,
          updatedAt: serverTimestamp(),
        });
        return true;
      } catch (error) {
        try {
          handleFirestoreError(error, OperationType.UPDATE, path);
        } catch (wrapped) {
          setFatalError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
        }
        return false;
      } finally {
        setPending(task.id, false);
      }
    },
    [user]
  );

  const deleteTask = useCallback(
    async (task: Task): Promise<void> => {
      if (!user || task.ownerId !== user.uid) {
        return;
      }
      setActionError(null);
      setPending(task.id, true);
      const path = `tasks/${task.id}`;
      try {
        await deleteDoc(doc(db, 'tasks', task.id));
      } catch (error) {
        try {
          handleFirestoreError(error, OperationType.DELETE, path);
        } catch (wrapped) {
          setFatalError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
        }
      } finally {
        setPending(task.id, false);
      }
    },
    [user]
  );

  const counts = useMemo(() => {
    const todayIso = getTodayIsoDate();
    let active = 0;
    let today = 0;
    let upcoming = 0;
    let completed = 0;
    let high = 0;
    let medium = 0;
    let low = 0;
    let work = 0;
    let finance = 0;
    let health = 0;
    let personal = 0;

    for (const task of tasks) {
      if (task.completed) {
        completed += 1;
      } else {
        active += 1;
        if (isDueToday(task.dueDate, todayIso) || (task.dueDate !== null && task.dueDate < todayIso)) {
          today += 1;
        }
        if (isUpcoming(task.dueDate, todayIso)) {
          upcoming += 1;
        }
        if (task.priority === 'high') high += 1;
        if (task.priority === 'medium') medium += 1;
        if (task.priority === 'low') low += 1;
        if (task.category === 'work') work += 1;
        if (task.category === 'finance') finance += 1;
        if (task.category === 'health') health += 1;
        if (task.category === 'personal') personal += 1;
      }
    }

    return {
      all: tasks.length,
      active,
      today,
      upcoming,
      completed,
      priority: {
        high,
        medium,
        low,
      },
      category: {
        work,
        finance,
        health,
        personal,
      },
    };
  }, [tasks]);

  const filterTasks = useCallback(
    (
      view: TaskViewFilter,
      priorityFilter: PriorityFilter,
      categoryFilter: CategoryFilter,
      searchQuery: string
    ) => {
      const todayIso = getTodayIsoDate();
      const needle = searchQuery.trim().toLowerCase();

      return tasks.filter((task) => {
        if (view === 'today') {
          if (task.completed) return false;
          const dueTodayOrOverdue =
            isDueToday(task.dueDate, todayIso) || (task.dueDate !== null && task.dueDate < todayIso);
          if (!dueTodayOrOverdue) return false;
        } else if (view === 'upcoming') {
          if (task.completed || !isUpcoming(task.dueDate, todayIso)) return false;
        } else if (view === 'completed') {
          if (!task.completed) return false;
        }

        if (priorityFilter !== 'all' && task.priority !== priorityFilter) {
          return false;
        }

        if (categoryFilter !== 'all' && task.category !== categoryFilter) {
          return false;
        }

        if (needle.length > 0 && !task.title.toLowerCase().includes(needle)) {
          return false;
        }

        return true;
      });
    },
    [tasks]
  );

  const restoreTask = useCallback(
    async (task: Task): Promise<boolean> => {
      if (!user || task.ownerId !== user.uid) {
        return false;
      }
      setActionError(null);
      try {
        await addDoc(collection(db, 'tasks'), {
          ownerId: user.uid,
          title: sanitizeTaskTitle(task.title),
          completed: task.completed,
          priority: task.priority,
          dueDate: task.dueDate ?? null,
          dueTime: task.dueTime ?? null,
          category: task.category ?? 'personal',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        return true;
      } catch (error) {
        try {
          handleFirestoreError(error, OperationType.CREATE, 'tasks');
        } catch (wrapped) {
          setFatalError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
        }
        return false;
      }
    },
    [user]
  );

  return {
    tasks,
    loading,
    actionError,
    clearActionError: () => setActionError(null),
    pendingIds,
    counts,
    filterTasks,
    addTask,
    addTasksBatch,
    toggleTask,
    updateTask,
    deleteTask,
    restoreTask,
  };
}
