import { useEffect, useRef, useState } from 'react';
import type { BoardAccess, BoardMeta, Workspace, UserProfile } from './types/board';
import { initialBoard } from './data/boardData';
import BoardsListPage from './components/BoardsListPage';
import KanbanBoard from './components/KanbanBoard';
import LoginPage from './components/LoginPage';
import GanttPage from './components/GanttPage';
import { loadPlannerState, savePlannerState } from './services/plannerApi';

const createId = (prefix: string) =>
  `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

const defaultWorkspace: Workspace = {
  id: 'ws-1',
  title: 'Ажил',
  icon: '💼',
  starred: false,
  createdAt: '2026-01-01T00:00:00',
  boards: [
    {
      id: initialBoard.id,
      title: initialBoard.title,
      color: '#5c3d8f',
      starred: false,
      createdAt: '2026-01-01T00:00:00',
      columns: initialBoard.columns,
    },
  ],
};

const defaultBoardAccessMap: Record<string, BoardAccess> = {
  [initialBoard.id]: {
    // 1001 is the default super admin account
    adminIds: ['1001'],
    memberIds: ['1002', '1003'],
  },
};

function App() {
  const [workspaces, setWorkspaces] = useState<Workspace[]>([defaultWorkspace]);
  const [activeBoardId, setActiveBoardId] = useState<string | null>(null);
  const [boardAccessMap, setBoardAccessMap] = useState<Record<string, BoardAccess>>(defaultBoardAccessMap);
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [showGantt, setShowGantt] = useState(false);
  const [backendLoaded, setBackendLoaded] = useState(false);
  const saveTimerRef = useRef<number | null>(null);

  useEffect(() => {
    let cancelled = false;

    loadPlannerState()
      .then((state) => {
        if (cancelled) return;
        setWorkspaces(state.workspaces.length > 0 ? state.workspaces : [defaultWorkspace]);
        setBoardAccessMap(state.boardAccessMap || defaultBoardAccessMap);
      })
      .catch((error) => {
        console.warn('Planner backend is unavailable, using in-memory data.', error);
      })
      .finally(() => {
        if (!cancelled) setBackendLoaded(true);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!backendLoaded) return;

    if (saveTimerRef.current) {
      window.clearTimeout(saveTimerRef.current);
    }

    saveTimerRef.current = window.setTimeout(() => {
      savePlannerState({ workspaces, boardAccessMap }).catch((error) => {
        console.warn('Planner state could not be saved to backend.', error);
      });
    }, 350);

    return () => {
      if (saveTimerRef.current) {
        window.clearTimeout(saveTimerRef.current);
      }
    };
  }, [boardAccessMap, backendLoaded, workspaces]);

  const handleUpdateProfile = (updated: UserProfile) => {
    setCurrentUser(updated);
  };

  if (!currentUser) {
    return <LoginPage onLogin={setCurrentUser} />;
  }

  // Find active board across all workspaces
  const activeBoard = workspaces
    .flatMap((ws) => ws.boards)
    .find((b) => b.id === activeBoardId) || null;

  const handleCreateWorkspace = (title: string, icon: string) => {
    const newWs: Workspace = {
      id: createId('ws'),
      title,
      icon,
      starred: false,
      createdAt: new Date().toISOString(),
      boards: [],
    };
    setWorkspaces((prev) => [...prev, newWs]);
  };

  const handleDeleteWorkspace = (workspaceId: string) => {
    setWorkspaces((prev) => prev.filter((ws) => ws.id !== workspaceId));
  };

  const handleRenameWorkspace = (workspaceId: string, newTitle: string, newIcon?: string) => {
    setWorkspaces((prev) =>
      prev.map((ws) => {
        if (ws.id !== workspaceId) return ws;
        const updated = { ...ws, title: newTitle };
        if (newIcon !== undefined) updated.icon = newIcon;
        return updated;
      })
    );
  };

  const handleCreateBoard = (workspaceId: string, title: string, color: string, icon?: string) => {
    const boardId = createId('board');
    const newBoard: BoardMeta = {
      id: boardId,
      title,
      color,
      icon,
      starred: false,
      createdAt: new Date().toISOString(),
      columns: [
        { id: createId('col'), title: 'Хийх зүйлс', cards: [] },
        { id: createId('col'), title: 'Хийж байгаа', cards: [] },
        { id: createId('col'), title: 'Дууссан', cards: [] },
      ],
    };
    setWorkspaces((prev) =>
      prev.map((ws) =>
        ws.id === workspaceId ? { ...ws, boards: [...ws.boards, newBoard] } : ws
      )
    );
    setBoardAccessMap((prev) => ({
      ...prev,
      [boardId]: { adminIds: [], memberIds: [] },
    }));
  };

  const handleDeleteBoard = (workspaceId: string, boardId: string) => {
    setWorkspaces((prev) =>
      prev.map((ws) =>
        ws.id === workspaceId
          ? { ...ws, boards: ws.boards.filter((b) => b.id !== boardId) }
          : ws
      )
    );
    if (activeBoardId === boardId) setActiveBoardId(null);
    setBoardAccessMap((prev) => {
      const next = { ...prev };
      delete next[boardId];
      return next;
    });
  };

  const handleUpdateBoardAccess = (boardId: string, access: BoardAccess) => {
    setBoardAccessMap((prev) => ({
      ...prev,
      [boardId]: access,
    }));
  };

  const handleToggleStar = (boardId: string) => {
    setWorkspaces((prev) =>
      prev.map((ws) => ({
        ...ws,
        boards: ws.boards.map((b) =>
          b.id === boardId ? { ...b, starred: !b.starred } : b
        ),
      }))
    );
  };

  const handleToggleWorkspaceStar = (workspaceId: string) => {
    setWorkspaces((prev) =>
      prev.map((ws) => (ws.id === workspaceId ? { ...ws, starred: !ws.starred } : ws))
    );
  };

  const handleBoardChange = (updated: BoardMeta) => {
    setWorkspaces((prev) =>
      prev.map((ws) => ({
        ...ws,
        boards: ws.boards.map((b) => (b.id === updated.id ? updated : b)),
      }))
    );
  };

  if (showGantt) {
    return (
      <GanttPage
        onBack={() => setShowGantt(false)}
        currentUser={currentUser!}
      />
    );
  }

  if (activeBoard) {
    return (
      <KanbanBoard
        key={activeBoard.id}
        board={activeBoard}
        onBack={() => setActiveBoardId(null)}
        onBoardChange={handleBoardChange}
        currentUser={currentUser!}
        onUpdateProfile={handleUpdateProfile}
        onOpenGantt={() => setShowGantt(true)}
      />
    );
  }

  return (
    <BoardsListPage
      workspaces={workspaces}
      boardAccessMap={boardAccessMap}
      onOpenBoard={setActiveBoardId}
      onCreateBoard={handleCreateBoard}
      onDeleteBoard={handleDeleteBoard}
      onToggleStar={handleToggleStar}
      onCreateWorkspace={handleCreateWorkspace}
      onDeleteWorkspace={handleDeleteWorkspace}
      onRenameWorkspace={handleRenameWorkspace}
      onToggleWorkspaceStar={handleToggleWorkspaceStar}
      onUpdateBoardAccess={handleUpdateBoardAccess}
      currentUser={currentUser!}
      onUpdateProfile={handleUpdateProfile}
      onOpenGantt={() => setShowGantt(true)}
    />
  );
}

export default App
