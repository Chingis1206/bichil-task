import { useState, useRef, useEffect } from 'react';
import {
  Plus,
  Star,
  LayoutGrid,
  Trash2,
  X,
  FolderOpen,
  ChevronRight,
  ArrowLeft,
  Pencil,
  Clock,
  Link,
  Image,
  Shield,
  UserPlus,
  Filter,
  Search,
  Users,
  BarChart3,
  ClipboardList,
  CheckCircle2,
  Archive,
  AlertTriangle,
  Activity,
  Tag,
  Paperclip,
  CalendarDays,
  UserCheck,
  ListChecks,
  TimerOff,
} from 'lucide-react';
import type { BoardMeta, Workspace, UserProfile } from '../types/board';
import { ALL_SYSTEM_MEMBERS } from '../data/boardData';
import ProfileModal from './ProfileModal';
import './ProfileModal.css';
import './BoardsListPage.css';

const BOARD_COLORS = [
  '#5c3d8f',
  '#0079bf',
  '#d29034',
  '#519839',
  '#b04632',
  '#89609e',
  '#cd5a91',
  '#4bbf6b',
  '#00aecc',
  '#838c91',
];

const BOARD_GRADIENTS = [
  'linear-gradient(135deg, #5c3d8f 0%, #7b5ea7 100%)',
  'linear-gradient(135deg, #0079bf 0%, #5ba4cf 100%)',
  'linear-gradient(135deg, #d29034 0%, #e6c069 100%)',
  'linear-gradient(135deg, #519839 0%, #7bc86c 100%)',
  'linear-gradient(135deg, #b04632 0%, #ef7564 100%)',
  'linear-gradient(135deg, #89609e 0%, #b5a0c9 100%)',
  'linear-gradient(135deg, #cd5a91 0%, #e89cba 100%)',
  'linear-gradient(135deg, #4bbf6b 0%, #8fdfab 100%)',
  'linear-gradient(135deg, #00aecc 0%, #5dd4e8 100%)',
  'linear-gradient(135deg, #838c91 0%, #b3bac0 100%)',
];

const BOARD_ICONS = [
  '📋', '🎯', '🚀', '💡', '📊', '🗂️', '📝', '⚡',
  '🎨', '🔧', '📦', '🏗️', '🎮', '🛒', '📱', '💻',
  '🌐', '📈', '🧩', '🏆', '❤️', '🔥', '✨', '🌟',
];

const WORKSPACE_ICONS = ['💼', '🏠', '📚', '🎯', '�', '🎨', '⚡', '📋', '🗂️', '🌟', '🏢', '📊', '📈', '💻', '🖥️', '📝', '📅', '👥', '🤝', '📌', '🏗️', '⏰'];

const parseDate = (value?: string) => {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
};

const isOverdueDate = (value?: string) => {
  const date = parseDate(value);
  if (!date) return false;
  const endOfDueDay = new Date(date);
  endOfDueDay.setHours(23, 59, 59, 999);
  return endOfDueDay.getTime() < Date.now();
};

const isDueSoonDate = (value?: string) => {
  const date = parseDate(value);
  if (!date || isOverdueDate(value)) return false;
  const weekAhead = new Date();
  weekAhead.setDate(weekAhead.getDate() + 7);
  weekAhead.setHours(23, 59, 59, 999);
  return date.getTime() <= weekAhead.getTime();
};

const formatPercent = (value: number, total: number) => {
  if (total <= 0) return '0%';
  return `${Math.round((value / total) * 100)}%`;
};

interface Props {
  workspaces: Workspace[];
  boardAccessMap: Record<string, { adminIds: string[]; memberIds: string[] }>;
  onOpenBoard: (boardId: string) => void;
  onCreateBoard: (workspaceId: string, title: string, color: string, icon?: string) => void;
  onDeleteBoard: (workspaceId: string, boardId: string) => void;
  onToggleStar: (boardId: string) => void;
  onCreateWorkspace: (title: string, icon: string) => void;
  onDeleteWorkspace: (workspaceId: string) => void;
  onRenameWorkspace: (workspaceId: string, newTitle: string, newIcon?: string) => void;
  onToggleWorkspaceStar: (workspaceId: string) => void;
  onUpdateBoardAccess: (boardId: string, access: { adminIds: string[]; memberIds: string[] }) => void;
  currentUser: UserProfile;
  onUpdateProfile: (updated: UserProfile) => void;
  onOpenGantt: () => void;
}

export default function BoardsListPage({
  workspaces,
  boardAccessMap,
  onOpenBoard,
  onCreateBoard,
  onDeleteBoard,
  onToggleStar,
  onCreateWorkspace,
  onDeleteWorkspace,
  onRenameWorkspace,
  onToggleWorkspaceStar,
  onUpdateBoardAccess,
  currentUser,
  onUpdateProfile,
}: Props) {
  const [openWorkspaceId, setOpenWorkspaceId] = useState<string | null>(null);
  const [showCreateBoard, setShowCreateBoard] = useState(false);
  const [showCreateWorkspace, setShowCreateWorkspace] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [selectedColor, setSelectedColor] = useState(BOARD_COLORS[0]);
  const [selectedIcon, setSelectedIcon] = useState(WORKSPACE_ICONS[0]);
  const [confirmDelete, setConfirmDelete] = useState<{ type: 'board' | 'workspace'; id: string } | null>(null);
  const [editingWorkspace, setEditingWorkspace] = useState<Workspace | null>(null);
  const [editWsTitle, setEditWsTitle] = useState('');
  const [editWsIcon, setEditWsIcon] = useState('');
  const [editWsIconMode, setEditWsIconMode] = useState<'preset' | 'url'>('preset');
  const [editWsIconUrl, setEditWsIconUrl] = useState('');
  const [selectedBoardIcon, setSelectedBoardIcon] = useState<string>('');
  const [boardIconUrl, setBoardIconUrl] = useState('');
  const [iconMode, setIconMode] = useState<'preset' | 'url'>('preset');
  const [wsIconMode, setWsIconMode] = useState<'preset' | 'url'>('preset');
  const [wsIconUrl, setWsIconUrl] = useState('');
  const [accessBoardId, setAccessBoardId] = useState<string | null>(null);
  const [newAdminId, setNewAdminId] = useState('');
  const [actingAdminId, setActingAdminId] = useState('');
  const [newMemberId, setNewMemberId] = useState('');
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showHomeMembers, setShowHomeMembers] = useState(false);
  const [showHomeFilter, setShowHomeFilter] = useState(false);
  const [showStarredOnly, setShowStarredOnly] = useState(false);
  const [homeFilterQuery, setHomeFilterQuery] = useState('');
  const [showStatsDashboard, setShowStatsDashboard] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const renameRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if ((showCreateBoard || showCreateWorkspace) && inputRef.current) {
      inputRef.current.focus();
    }
  }, [showCreateBoard, showCreateWorkspace]);

  useEffect(() => {
    if (editingWorkspace && renameRef.current) {
      renameRef.current.focus();
      renameRef.current.select();
    }
  }, [editingWorkspace]);

  const openWorkspace = workspaces.find((w) => w.id === openWorkspaceId) || null;

  const allBoards = workspaces.flatMap((w) => w.boards);
  const starredBoards = allBoards.filter((b) => b.starred);
  const starredWorkspaces = workspaces.filter((w) => w.starred);
  const totalBoards = allBoards.length;
  const allCards = allBoards.flatMap((board) =>
    board.columns.flatMap((column) => column.cards.map((card) => ({ board, column, card })))
  );
  const visibleCards = allCards.filter(({ card }) => !card.archived);
  const activeCards = visibleCards.filter(({ card }) => !card.completed);
  const completedCards = visibleCards.filter(({ card }) => card.completed);
  const archivedCards = allCards.filter(({ card }) => card.archived);
  const overdueCards = activeCards.filter(({ card }) => isOverdueDate(card.dueDate));
  const dueSoonCards = activeCards.filter(({ card }) => isDueSoonDate(card.dueDate));
  const inactiveCards = activeCards.filter(({ card }) => (card.activities || []).length === 0 && !card.dueDate);
  const checklistItems = allCards.flatMap(({ card }) =>
    (card.checklists || []).flatMap((checklist) =>
      checklist.items.map((item) => ({ item, checklist, card }))
    )
  );
  const doneChecklistItems = checklistItems.filter(({ item }) => item.done);
  const overdueChecklistItems = checklistItems.filter(({ item }) => !item.done && isOverdueDate(item.dueDate));
  const labelAssignments = allCards.reduce(
    (sum, { card }) => sum + (card.labels?.length || 0) + (card.label ? 1 : 0),
    0
  );
  const attachmentCount = allCards.reduce(
    (sum, { card }) => sum + (card.attachmentFiles?.length ?? card.attachments ?? 0),
    0
  );
  const memberAssignments = allCards.reduce((sum, { card }) => sum + (card.members?.length || 0), 0);
  const activityEntries = allCards.flatMap(({ card }) => card.activities || []);
  const recentActivityCount = activityEntries.filter((entry) => {
    const date = parseDate(entry.createdAt);
    return date ? Date.now() - date.getTime() <= 24 * 60 * 60 * 1000 : false;
  }).length;
  const emptyWorkspaces = workspaces.filter((workspace) => workspace.boards.length === 0);
  const emptyBoards = allBoards.filter((board) =>
    board.columns.every((column) => column.cards.filter((card) => !card.archived).length === 0)
  );
  const totalColumns = allBoards.reduce((sum, board) => sum + board.columns.length, 0);
  const workspaceStats = workspaces.map((workspace) => {
    const workspaceBoards = workspace.boards;
    const workspaceCards = workspaceBoards.flatMap((board) =>
      board.columns.flatMap((column) => column.cards.filter((card) => !card.archived))
    );
    const workspaceOverdue = workspaceCards.filter((card) => !card.completed && isOverdueDate(card.dueDate)).length;
    return {
      id: workspace.id,
      title: workspace.title,
      boards: workspaceBoards.length,
      cards: workspaceCards.length,
      overdue: workspaceOverdue,
    };
  });
  const maxWorkspaceCards = Math.max(1, ...workspaceStats.map((workspace) => workspace.cards));
  const boardStats = allBoards
    .map((board) => {
      const boardCards = board.columns.flatMap((column) => column.cards.filter((card) => !card.archived));
      const done = boardCards.filter((card) => card.completed).length;
      return {
        id: board.id,
        title: board.title,
        cards: boardCards.length,
        done,
        overdue: boardCards.filter((card) => !card.completed && isOverdueDate(card.dueDate)).length,
      };
    })
    .sort((a, b) => b.cards - a.cards)
    .slice(0, 5);
  const dashboardPrimaryStats = [
    { label: 'Ангилалууд', value: workspaces.length, icon: <FolderOpen size={18} />, tone: 'blue' },
    { label: 'Самбарууд', value: totalBoards, icon: <LayoutGrid size={18} />, tone: 'teal' },
    { label: 'Таскууд', value: visibleCards.length, icon: <ClipboardList size={18} />, tone: 'violet' },
    { label: 'Ажлууд', value: checklistItems.length, icon: <ListChecks size={18} />, tone: 'green' },
    { label: 'Идэвхтэй', value: activeCards.length, icon: <Activity size={18} />, tone: 'cyan' },
    { label: 'Дууссан', value: completedCards.length, icon: <CheckCircle2 size={18} />, tone: 'emerald' },
    { label: 'Идэвхгүй', value: inactiveCards.length, icon: <TimerOff size={18} />, tone: 'slate' },
    { label: 'Хугацаа алдсан', value: overdueCards.length, icon: <AlertTriangle size={18} />, tone: 'red' },
  ];
  const dashboardSecondaryStats = [
    { label: 'Архивласан карт', value: archivedCards.length, icon: <Archive size={16} /> },
    { label: 'Дуртай ангилал', value: starredWorkspaces.length, icon: <Star size={16} /> },
    { label: 'Дуртай самбар', value: starredBoards.length, icon: <Star size={16} /> },
    { label: 'Багананууд', value: totalColumns, icon: <LayoutGrid size={16} /> },
    { label: 'Шошго', value: labelAssignments, icon: <Tag size={16} /> },
    { label: 'Хавсралт', value: attachmentCount, icon: <Paperclip size={16} /> },
    { label: 'Гишүүн оноолт', value: memberAssignments, icon: <UserCheck size={16} /> },
    { label: '24 цагийн үйлдэл', value: recentActivityCount, icon: <Activity size={16} /> },
  ];

  const handleCreateBoard = () => {
    const trimmed = newTitle.trim();
    if (!trimmed || !openWorkspaceId) return;
    const icon = iconMode === 'url' ? boardIconUrl.trim() : selectedBoardIcon;
    onCreateBoard(openWorkspaceId, trimmed, selectedColor, icon || undefined);
    setNewTitle('');
    setShowCreateBoard(false);
    setSelectedColor(BOARD_COLORS[0]);
    setSelectedBoardIcon('');
    setBoardIconUrl('');
    setIconMode('preset');
  };

  const handleCreateWorkspace = () => {
    const trimmed = newTitle.trim();
    if (!trimmed) return;
    const icon = wsIconMode === 'url' ? wsIconUrl.trim() : selectedIcon;
    onCreateWorkspace(trimmed, icon || WORKSPACE_ICONS[0]);
    setNewTitle('');
    setShowCreateWorkspace(false);
    setSelectedIcon(WORKSPACE_ICONS[0]);
    setWsIconMode('preset');
    setWsIconUrl('');
  };

  const handleEditWorkspace = () => {
    if (!editingWorkspace) return;
    const trimmed = editWsTitle.trim();
    if (!trimmed) return;
    const icon = editWsIconMode === 'url' ? editWsIconUrl.trim() : editWsIcon;
    onRenameWorkspace(editingWorkspace.id, trimmed, icon || undefined);
    setEditingWorkspace(null);
  };

  const openEditModal = (ws: Workspace) => {
    setEditingWorkspace(ws);
    setEditWsTitle(ws.title);
    const isUrl = ws.icon.startsWith('http://') || ws.icon.startsWith('https://');
    if (isUrl) {
      setEditWsIconMode('url');
      setEditWsIconUrl(ws.icon);
      setEditWsIcon(WORKSPACE_ICONS[0]);
    } else {
      setEditWsIconMode('preset');
      setEditWsIcon(ws.icon);
      setEditWsIconUrl('');
    }
  };

  const findWorkspaceForBoard = (boardId: string) =>
    workspaces.find((w) => w.boards.some((b) => b.id === boardId));

  const findBoardById = (boardId: string) =>
    workspaces.flatMap((w) => w.boards).find((b) => b.id === boardId) || null;

  const accessBoard = accessBoardId ? findBoardById(accessBoardId) : null;
  const access = accessBoard ? (boardAccessMap[accessBoard.id] || { adminIds: [], memberIds: [] }) : null;

  const getMemberById = (id: string) => ALL_SYSTEM_MEMBERS.find((m) => m.id === id);
  const homeMembers = ALL_SYSTEM_MEMBERS.slice(0, 3);

  const closeHomeDropdowns = () => {
    setShowHomeMembers(false);
    setShowHomeFilter(false);
  };

  const openAccessModal = (boardId: string) => {
    setAccessBoardId(boardId);
    setNewAdminId('');
    setNewMemberId('');
    const current = boardAccessMap[boardId] || { adminIds: [], memberIds: [] };
    setActingAdminId(current.adminIds[0] || '');
  };

  const closeAccessModal = () => {
    setAccessBoardId(null);
    setNewAdminId('');
    setNewMemberId('');
    setActingAdminId('');
  };

  const handleAddAdminToBoard = () => {
    if (!accessBoard || !access) return;
    const id = newAdminId.trim();
    const exists = getMemberById(id);
    if (!id || !exists) return;
    if (access.adminIds.includes(id)) return;

    onUpdateBoardAccess(accessBoard.id, {
      ...access,
      adminIds: [...access.adminIds, id],
    });
    if (!actingAdminId) setActingAdminId(id);
    setNewAdminId('');
  };

  const handleRemoveAdminFromBoard = (adminId: string) => {
    if (!accessBoard || !access) return;
    const nextAdmins = access.adminIds.filter((id) => id !== adminId);
    onUpdateBoardAccess(accessBoard.id, {
      ...access,
      adminIds: nextAdmins,
    });
    if (actingAdminId === adminId) setActingAdminId(nextAdmins[0] || '');
  };

  const handleAddMemberToBoard = () => {
    if (!accessBoard || !access || !actingAdminId) return;
    const id = newMemberId.trim();
    const exists = getMemberById(id);
    if (!id || !exists) return;
    if (access.memberIds.includes(id)) return;

    onUpdateBoardAccess(accessBoard.id, {
      ...access,
      memberIds: [...access.memberIds, id],
    });
    setNewMemberId('');
  };

  const handleRemoveMemberFromBoard = (memberId: string) => {
    if (!accessBoard || !access) return;
    onUpdateBoardAccess(accessBoard.id, {
      ...access,
      memberIds: access.memberIds.filter((id) => id !== memberId),
    });
  };

  const normalizedHomeFilter = homeFilterQuery.trim().toLowerCase();
  const hasWorkspaceFilter = showStarredOnly || normalizedHomeFilter.length > 0;
  const filteredWorkspaces = workspaces.filter((ws) => {
    if (showStarredOnly && !ws.starred) return false;
    if (normalizedHomeFilter && !ws.title.toLowerCase().includes(normalizedHomeFilter)) return false;
    return true;
  });

  // ============ Inside a workspace ============
  if (openWorkspace) {
    return (
      <div className="boards-page boards-page-workspace-light">
        <div className="bg-glow bg-glow-1" />
        <div className="bg-glow bg-glow-2" />

        {showHomeMembers && (
          <div className="home-header-backdrop" onClick={closeHomeDropdowns} />
        )}

        <header className="boards-page-header home-board-header">
          <div className="boards-page-header-inner home-board-header-inner">
            <div className="home-header-left">
              <button
                className="home-topbar-btn"
                aria-label="Буцах"
                title="Буцах"
                onClick={() => {
                  closeHomeDropdowns();
                  setOpenWorkspaceId(null);
                }}
              >
              <ArrowLeft size={16} />
              </button>
              <span className="workspace-header-icon workspace-header-icon-light">
                {openWorkspace.icon.startsWith('http://') || openWorkspace.icon.startsWith('https://') ? (
                  <img src={openWorkspace.icon} alt="" className="workspace-header-icon-img" onError={(e) => { (e.target as HTMLImageElement).replaceWith(document.createTextNode('📁')); }} />
                ) : (
                  openWorkspace.icon
                )}
              </span>
              <h1 className="home-board-name">{openWorkspace.title}</h1>
              <span className="workspace-topbar-count">{openWorkspace.boards.length} самбар</span>
              <button
                className={`home-topbar-btn ${openWorkspace.starred ? 'active' : ''}`}
                title={openWorkspace.starred ? 'Дуртайгаас хасах' : 'Дуртай болгох'}
                onClick={() => onToggleWorkspaceStar(openWorkspace.id)}
              >
                <Star size={16} fill={openWorkspace.starred ? 'currentColor' : 'none'} />
              </button>
              <div className="home-header-dropdown-wrapper">
                <button
                  className={`home-topbar-btn ${showHomeMembers ? 'active' : ''}`}
                  aria-label="Гишүүд"
                  title="Гишүүд"
                  onClick={() => {
                    setShowHomeMembers((value) => !value);
                    setShowHomeFilter(false);
                  }}
                >
                  <Users size={16} />
                  <span className="home-notify-dot" aria-hidden="true">1</span>
                </button>
                {showHomeMembers && (
                  <div className="home-topbar-dropdown home-members-dropdown">
                    <div className="home-dropdown-header">
                      <span>Гишүүд</span>
                      <button onClick={() => setShowHomeMembers(false)} title="Хаах">
                        <X size={14} />
                      </button>
                    </div>
                    <div className="home-dropdown-body">
                      {homeMembers.map((member) => (
                        <div key={member.id} className="home-member-row">
                          <span className="home-member-avatar" style={{ background: member.color }}>
                            {member.initials}
                          </span>
                          <div>
                            <strong>{member.name}</strong>
                            <span>ID: {member.id}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
            <div className="header-spacer" />
            <div className="home-header-right">
              <div className="home-avatar-group" title="Гишүүд">
                {homeMembers.map((member) => (
                  <span
                    key={member.id}
                    className="home-avatar"
                    style={{ background: member.color }}
                    title={member.name}
                  >
                    {member.initials}
                  </span>
                ))}
              </div>
            <button
                className="home-topbar-btn"
                aria-label="Шинэ самбар"
                title="Шинэ самбар"
              onClick={() => { setShowCreateBoard(true); setNewTitle(''); setSelectedBoardIcon(''); setBoardIconUrl(''); setIconMode('preset'); }}
            >
                <Plus size={18} />
            </button>
              <button
                className="profile-trigger-btn"
                title="Профайл"
                onClick={() => setShowProfileModal(true)}
              >
                <div className="profile-trigger-avatar" style={{ background: currentUser.color }}>
                  {currentUser.avatarUrl ? (
                    <img src={currentUser.avatarUrl} alt={currentUser.name} />
                  ) : (
                    currentUser.initials
                  )}
                </div>
              </button>
            </div>
          </div>
        </header>

        <div className="boards-page-content">
          {/* Starred in this workspace */}
          {openWorkspace.boards.some((b) => b.starred) && (
            <section className="boards-section">
              <div className="section-header">
                <Star size={15} className="section-icon star" />
                <h2>Дуртай</h2>
              </div>
              <div className="boards-grid">
                {openWorkspace.boards.filter((b) => b.starred).map((board) => (
                  <BoardTile
                    key={board.id}
                    board={board}
                    onOpen={() => onOpenBoard(board.id)}
                    onToggleStar={() => onToggleStar(board.id)}
                    onManageAccess={() => openAccessModal(board.id)}
                    onDelete={() => setConfirmDelete({ type: 'board', id: board.id })}
                  />
                ))}
              </div>
            </section>
          )}

          <section className="boards-section">
            <div className="section-header">
              <LayoutGrid size={15} className="section-icon" />
              <h2>Бүх самбарууд</h2>
              <span className="section-count">{openWorkspace.boards.length}</span>
            </div>
            <div className="boards-grid">
              {openWorkspace.boards.map((board) => (
                <BoardTile
                  key={board.id}
                  board={board}
                  onOpen={() => onOpenBoard(board.id)}
                  onToggleStar={() => onToggleStar(board.id)}
                  onManageAccess={() => openAccessModal(board.id)}
                  onDelete={() => setConfirmDelete({ type: 'board', id: board.id })}
                />
              ))}
              <button
                className="board-tile board-tile-create"
                onClick={() => { setShowCreateBoard(true); setNewTitle(''); setSelectedBoardIcon(''); setBoardIconUrl(''); setIconMode('preset'); }}
              >
                <div className="create-tile-icon">
                  <Plus size={20} />
                </div>
                <span>Шинэ самбар үүсгэх</span>
              </button>
            </div>
          </section>

          {openWorkspace.boards.length === 0 && (
            <div className="empty-state">
              <div className="empty-state-icon">📋</div>
              <h3>Самбар байхгүй байна</h3>
              <p>Энэ ангилалд самбар нэмэхийн тулд "Шинэ самбар" дарна уу</p>
            </div>
          )}
        </div>

        {showCreateBoard && (
          <CreateModal title="Шинэ самбар үүсгэх" onClose={() => setShowCreateBoard(false)}>
            <div
              className="create-board-preview"
              style={{ background: BOARD_GRADIENTS[BOARD_COLORS.indexOf(selectedColor)] || selectedColor }}
            >
              {(selectedBoardIcon || boardIconUrl) && (
                <span className="create-board-preview-icon">
                  {iconMode === 'url' && boardIconUrl ? (
                    <img src={boardIconUrl} alt="" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
                  ) : (
                    selectedBoardIcon
                  )}
                </span>
              )}
              <span className="create-board-preview-title">{newTitle || 'Самбарын нэр'}</span>
            </div>
            <div className="create-board-body">
              <label className="create-board-label">Самбарын нэр <span className="required">*</span></label>
              <input
                ref={inputRef}
                className="create-board-input"
                placeholder="Жишээ нь: Q2 зорилтууд"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleCreateBoard();
                  if (e.key === 'Escape') setShowCreateBoard(false);
                }}
              />
              <label className="create-board-label">Арын өнгө</label>
              <div className="create-board-colors">
                {BOARD_COLORS.map((color, i) => (
                  <button
                    key={color}
                    className={`color-option ${selectedColor === color ? 'selected' : ''}`}
                    style={{ background: BOARD_GRADIENTS[i] }}
                    onClick={() => setSelectedColor(color)}
                  />
                ))}
              </div>
              <label className="create-board-label">Дүрс (icon)</label>
              <div className="board-icon-mode-tabs">
                <button
                  className={`board-icon-tab ${iconMode === 'preset' ? 'active' : ''}`}
                  onClick={() => setIconMode('preset')}
                >
                  <Image size={13} /> Бэлэн
                </button>
                <button
                  className={`board-icon-tab ${iconMode === 'url' ? 'active' : ''}`}
                  onClick={() => setIconMode('url')}
                >
                  <Link size={13} /> Линкээр
                </button>
              </div>
              {iconMode === 'preset' ? (
                <div className="board-icon-picker">
                  <button
                    className={`board-icon-option ${selectedBoardIcon === '' ? 'selected' : ''}`}
                    onClick={() => setSelectedBoardIcon('')}
                    title="Дүрсгүй"
                  >
                    <X size={14} />
                  </button>
                  {BOARD_ICONS.map((icon) => (
                    <button
                      key={icon}
                      className={`board-icon-option ${selectedBoardIcon === icon ? 'selected' : ''}`}
                      onClick={() => setSelectedBoardIcon(icon)}
                    >
                      {icon}
                    </button>
                  ))}
                </div>
              ) : (
                <div className="board-icon-url-input">
                  <input
                    className="create-board-input"
                    placeholder="https://example.com/icon.png"
                    value={boardIconUrl}
                    onChange={(e) => setBoardIconUrl(e.target.value)}
                  />
                  {boardIconUrl && (
                    <div className="board-icon-url-preview">
                      <img
                        src={boardIconUrl}
                        alt="preview"
                        onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                      />
                    </div>
                  )}
                </div>
              )}
              <button className="create-board-submit" disabled={!newTitle.trim()} onClick={handleCreateBoard}>
                Үүсгэх
              </button>
            </div>
          </CreateModal>
        )}

        {confirmDelete?.type === 'board' && (
          <ConfirmModal
            message="Энэ самбарыг устгахдаа итгэлтэй байна уу?"
            onCancel={() => setConfirmDelete(null)}
            onConfirm={() => {
              onDeleteBoard(openWorkspace.id, confirmDelete.id);
              setConfirmDelete(null);
            }}
          />
        )}

        {showProfileModal && (
          <ProfileModal
            profile={currentUser}
            onSave={onUpdateProfile}
            onClose={() => setShowProfileModal(false)}
          />
        )}
      </div>
    );
  }

  // ============ Main: Workspace list ============
  return (
    <div className="boards-page boards-page-home-light">
      <div className="bg-glow bg-glow-1" />
      <div className="bg-glow bg-glow-2" />

      {(showHomeMembers || showHomeFilter) && (
        <div className="home-header-backdrop" onClick={closeHomeDropdowns} />
      )}

      <header className="boards-page-header home-board-header">
        <div className="boards-page-header-inner home-board-header-inner">
          <div className="home-header-left">
            <h1 className="home-board-name">Ажлын орчин</h1>
            <button
              className={`home-topbar-btn ${showStarredOnly ? 'active' : ''}`}
              title="Дуртай ангилал"
              onClick={() => setShowStarredOnly((value) => !value)}
            >
              <Star size={16} />
            </button>
            <div className="home-header-dropdown-wrapper">
              <button
                className={`home-topbar-btn ${showHomeMembers ? 'active' : ''}`}
                aria-label="Гишүүд"
                title="Гишүүд"
                onClick={() => {
                  setShowHomeMembers((value) => !value);
                  setShowHomeFilter(false);
                }}
              >
                <Users size={16} />
                <span className="home-notify-dot" aria-hidden="true">1</span>
              </button>
              {showHomeMembers && (
                <div className="home-topbar-dropdown home-members-dropdown">
                  <div className="home-dropdown-header">
                    <span>Гишүүд</span>
                    <button onClick={() => setShowHomeMembers(false)} title="Хаах">
                      <X size={14} />
                    </button>
                  </div>
                  <div className="home-dropdown-body">
                    {homeMembers.map((member) => (
                      <div key={member.id} className="home-member-row">
                        <span className="home-member-avatar" style={{ background: member.color }}>
                          {member.initials}
                        </span>
                        <div>
                          <strong>{member.name}</strong>
                          <span>ID: {member.id}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
          <div className="header-spacer" />
          <div className="home-header-right">
            <div className="home-avatar-group" title="Гишүүд">
              {homeMembers.map((member) => (
                <span
                  key={member.id}
                  className="home-avatar"
                  style={{ background: member.color }}
                  title={member.name}
                >
                  {member.initials}
                </span>
              ))}
            </div>
            <button
              className={`home-topbar-btn ${showStatsDashboard ? 'active' : ''}`}
              aria-label="Хяналтын самбар"
              title="Хяналтын самбар"
              onClick={() => {
                closeHomeDropdowns();
                setShowStatsDashboard(true);
              }}
            >
              <BarChart3 size={17} />
            </button>
            <div className="home-header-dropdown-wrapper">
              <button
                className={`home-topbar-btn ${showHomeFilter || hasWorkspaceFilter ? 'active' : ''}`}
                title="Шүүлтүүр"
                onClick={() => {
                  setShowHomeFilter((value) => !value);
                  setShowHomeMembers(false);
                }}
              >
                <Filter size={16} />
                {hasWorkspaceFilter && <span className="home-filter-dot" aria-hidden="true" />}
              </button>
              {showHomeFilter && (
                <div className="home-topbar-dropdown home-filter-dropdown">
                  <div className="home-dropdown-header">
                    <span>Шүүлтүүр</span>
                    <button onClick={() => setShowHomeFilter(false)} title="Хаах">
                      <X size={14} />
                    </button>
                  </div>
                  <div className="home-filter-search">
                    <Search size={14} />
                    <input
                      placeholder="Ангиллын нэрээр хайх..."
                      value={homeFilterQuery}
                      onChange={(event) => setHomeFilterQuery(event.target.value)}
                    />
                    {homeFilterQuery && (
                      <button onClick={() => setHomeFilterQuery('')} title="Арилгах">
                        <X size={13} />
                      </button>
                    )}
                  </div>
                  <div className="home-filter-options">
                    <button
                      className={`home-filter-option ${!showStarredOnly ? 'selected' : ''}`}
                      onClick={() => {
                        setShowStarredOnly(false);
                      }}
                    >
                      Бүх ангилал
                    </button>
                    <button
                      className={`home-filter-option ${showStarredOnly ? 'selected' : ''}`}
                      onClick={() => {
                        setShowStarredOnly(true);
                      }}
                    >
                      Дуртай ангилал
                    </button>
                  </div>
                </div>
              )}
            </div>
            <button
              className="home-topbar-btn"
              aria-label="Шинэ ангилал"
              title="Шинэ ангилал"
              onClick={() => {
                setShowCreateWorkspace(true);
                setNewTitle('');
                setWsIconMode('preset');
                setWsIconUrl('');
                setSelectedIcon(WORKSPACE_ICONS[0]);
                closeHomeDropdowns();
              }}
            >
              <Plus size={18} />
            </button>
            <button
              className="profile-trigger-btn"
              title="Профайл"
              onClick={() => setShowProfileModal(true)}
            >
              <div className="profile-trigger-avatar" style={{ background: currentUser.color }}>
                {currentUser.avatarUrl ? (
                  <img src={currentUser.avatarUrl} alt={currentUser.name} />
                ) : (
                  currentUser.initials
                )}
              </div>
            </button>
          </div>
        </div>
      </header>

      <div className="boards-page-content">
        {/* Quick stats */}
        <div className="stats-row">
          <div className="stat-card">
            <div className="stat-card-icon" style={{ background: 'rgba(102, 126, 234, 0.15)', color: '#8b9cf7' }}>
              <FolderOpen size={18} />
            </div>
            <div className="stat-card-info">
              <span className="stat-card-number">{workspaces.length}</span>
              <span className="stat-card-label">Ангилал</span>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-card-icon" style={{ background: 'rgba(78, 205, 196, 0.15)', color: '#4ecdc4' }}>
              <LayoutGrid size={18} />
            </div>
            <div className="stat-card-info">
              <span className="stat-card-number">{totalBoards}</span>
              <span className="stat-card-label">Самбар</span>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-card-icon" style={{ background: 'rgba(255, 214, 0, 0.12)', color: '#ffd600' }}>
              <Star size={18} />
            </div>
            <div className="stat-card-info">
              <span className="stat-card-number">{starredWorkspaces.length}</span>
              <span className="stat-card-label">Дуртай</span>
            </div>
          </div>
        </div>

        {/* Starred boards */}
        {starredBoards.length > 0 && (
          <section className="boards-section">
            <div className="section-header">
              <Star size={15} className="section-icon star" />
              <h2>Дуртай самбарууд</h2>
              <span className="section-count">{starredBoards.length}</span>
            </div>
            <div className="boards-grid">
              {starredBoards.map((board) => (
                <BoardTile
                  key={board.id}
                  board={board}
                  onOpen={() => onOpenBoard(board.id)}
                  onToggleStar={() => onToggleStar(board.id)}
                  onManageAccess={() => openAccessModal(board.id)}
                  onDelete={() => {
                    const ws = findWorkspaceForBoard(board.id);
                    if (ws) setConfirmDelete({ type: 'board', id: board.id });
                  }}
                />
              ))}
            </div>
          </section>
        )}

        {/* Workspaces */}
        <section className="boards-section">
          <div className="section-header">
            <FolderOpen size={15} className="section-icon" />
            <h2>Ангилалууд</h2>
            <span className="section-count">{filteredWorkspaces.length}</span>
          </div>
          <div className="workspaces-grid">
            {filteredWorkspaces.map((ws) => (
              <div key={ws.id} className="workspace-card" onClick={() => setOpenWorkspaceId(ws.id)}>
                <div className="workspace-card-top">
                  <div className="workspace-icon-wrap">
                    {ws.icon.startsWith('http://') || ws.icon.startsWith('https://') ? (
                      <img src={ws.icon} alt="" className="workspace-icon-img" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
                    ) : (
                      <span className="workspace-icon">{ws.icon}</span>
                    )}
                  </div>
                  <div className="workspace-card-top-actions" onClick={(e) => e.stopPropagation()}>
                    <div className="workspace-card-actions">
                      <button
                        className="ws-action-btn"
                        title="Засах"
                        onClick={() => openEditModal(ws)}
                      >
                        <Pencil size={13} />
                      </button>
                      <button
                        className="ws-action-btn danger"
                        title="Устгах"
                        onClick={() => setConfirmDelete({ type: 'workspace', id: ws.id })}
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                    <button
                      className={`workspace-favorite-btn ${ws.starred ? 'active' : ''}`}
                      title={ws.starred ? 'Дуртайгаас хасах' : 'Дуртай болгох'}
                      onClick={() => onToggleWorkspaceStar(ws.id)}
                    >
                      <Star size={14} fill={ws.starred ? 'currentColor' : 'none'} />
                    </button>
                  </div>
                </div>
                <div className="workspace-card-body">
                  <span className="workspace-title">{ws.title}</span>
                  <span className="workspace-meta">
                    <Clock size={11} />
                    {ws.boards.length} самбар
                  </span>
                </div>
                <div className="workspace-card-footer">
                  {ws.boards.length > 0 ? (
                    <div className="board-mini-tiles">
                      {ws.boards.slice(0, 4).map((b) => {
                        const gradient = BOARD_GRADIENTS[BOARD_COLORS.indexOf(b.color)] || b.color;
                        return (
                          <div
                            key={b.id}
                            className="board-mini-tile"
                            style={{ background: gradient }}
                            title={b.title}
                          >
                            <span>{b.title}</span>
                          </div>
                        );
                      })}
                      {ws.boards.length > 4 && (
                        <div className="board-mini-more">+{ws.boards.length - 4}</div>
                      )}
                    </div>
                  ) : (
                    <span className="workspace-empty-hint">Самбар нэмэх</span>
                  )}
                  <div className="workspace-open-btn">
                    <span>Нээх</span>
                    <ChevronRight size={14} />
                  </div>
                </div>
              </div>
            ))}
          </div>

          {filteredWorkspaces.length === 0 && hasWorkspaceFilter && (
            <div className="empty-state">
              <div className="empty-state-icon">★</div>
              <h3>{normalizedHomeFilter ? 'Ангилал олдсонгүй' : 'Дуртай ангилал алга'}</h3>
              <p>
                {normalizedHomeFilter
                  ? `"${homeFilterQuery}" нэртэй ангилал олдсонгүй`
                  : 'Ангиллын од дээр дарахад энд харагдана'}
              </p>
            </div>
          )}
        </section>
      </div>

      {showStatsDashboard && (
        <div className="dashboard-overlay" onClick={() => setShowStatsDashboard(false)}>
          <div className="dashboard-modal" onClick={(event) => event.stopPropagation()}>
            <div className="dashboard-header">
              <div className="dashboard-title-wrap">
                <span className="dashboard-title-icon">
                  <BarChart3 size={20} />
                </span>
                <div>
                  <p>Сайтын бүх статистик</p>
                  <h2>Хяналтын самбар</h2>
                </div>
              </div>
              <button className="dashboard-close-btn" onClick={() => setShowStatsDashboard(false)} title="Хаах">
                <X size={18} />
              </button>
            </div>

            <div className="dashboard-hero">
              <div>
                <span>Нийт төлөв</span>
                <strong>{visibleCards.length} таск / {checklistItems.length} ажил</strong>
                <p>
                  {overdueCards.length + overdueChecklistItems.length > 0
                    ? `${overdueCards.length + overdueChecklistItems.length} хугацаа алдсан зүйл байна`
                    : 'Хугацаа алдсан зүйл одоогоор алга'}
                </p>
              </div>
              <div className="dashboard-hero-metric">
                <strong>{formatPercent(completedCards.length, visibleCards.length)}</strong>
                <span>таск биелэлт</span>
              </div>
            </div>

            <div className="dashboard-stat-grid">
              {dashboardPrimaryStats.map((stat) => (
                <div key={stat.label} className={`dashboard-stat-card tone-${stat.tone}`}>
                  <span>{stat.icon}</span>
                  <div>
                    <strong>{stat.value}</strong>
                    <p>{stat.label}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="dashboard-panels">
              <section className="dashboard-panel">
                <div className="dashboard-panel-title">
                  <CheckCircle2 size={16} />
                  <span>Биелэлт</span>
                </div>
                <div className="dashboard-progress-row">
                  <span>Таск</span>
                  <strong>{formatPercent(completedCards.length, visibleCards.length)}</strong>
                </div>
                <div className="dashboard-progress-track">
                  <span style={{ width: formatPercent(completedCards.length, visibleCards.length) }} />
                </div>
                <div className="dashboard-progress-row">
                  <span>Checklist ажил</span>
                  <strong>{formatPercent(doneChecklistItems.length, checklistItems.length)}</strong>
                </div>
                <div className="dashboard-progress-track">
                  <span style={{ width: formatPercent(doneChecklistItems.length, checklistItems.length) }} />
                </div>
              </section>

              <section className="dashboard-panel">
                <div className="dashboard-panel-title">
                  <AlertTriangle size={16} />
                  <span>Анхаарах зүйлс</span>
                </div>
                <div className="dashboard-alert-list">
                  <div>
                    <strong>{overdueCards.length}</strong>
                    <span>хугацаа алдсан таск</span>
                  </div>
                  <div>
                    <strong>{overdueChecklistItems.length}</strong>
                    <span>хугацаа алдсан ажил</span>
                  </div>
                  <div>
                    <strong>{dueSoonCards.length}</strong>
                    <span>7 хоногт дуусах</span>
                  </div>
                  <div>
                    <strong>{emptyBoards.length}</strong>
                    <span>хоосон самбар</span>
                  </div>
                </div>
              </section>
            </div>

            <div className="dashboard-secondary-grid">
              {dashboardSecondaryStats.map((stat) => (
                <div key={stat.label} className="dashboard-mini-stat">
                  <span>{stat.icon}</span>
                  <div>
                    <strong>{stat.value}</strong>
                    <p>{stat.label}</p>
                  </div>
                </div>
              ))}
              <div className="dashboard-mini-stat">
                <span><CalendarDays size={16} /></span>
                <div>
                  <strong>{dueSoonCards.length}</strong>
                  <p>Ойрын хугацаатай</p>
                </div>
              </div>
            </div>

            <div className="dashboard-panels dashboard-panels-wide">
              <section className="dashboard-panel">
                <div className="dashboard-panel-title">
                  <FolderOpen size={16} />
                  <span>Ангиллын ачаалал</span>
                </div>
                <div className="dashboard-bars">
                  {workspaceStats.length === 0 ? (
                    <p className="dashboard-empty">Ангилал алга</p>
                  ) : (
                    workspaceStats.map((workspace) => (
                      <div key={workspace.id} className="dashboard-bar-row">
                        <div className="dashboard-bar-label">
                          <strong>{workspace.title}</strong>
                          <span>{workspace.boards} самбар / {workspace.cards} таск</span>
                        </div>
                        <div className="dashboard-bar-track">
                          <span style={{ width: `${Math.max(6, (workspace.cards / maxWorkspaceCards) * 100)}%` }} />
                        </div>
                        <em>{workspace.overdue}</em>
                      </div>
                    ))
                  )}
                </div>
              </section>

              <section className="dashboard-panel">
                <div className="dashboard-panel-title">
                  <LayoutGrid size={16} />
                  <span>Самбарын идэвх</span>
                </div>
                <div className="dashboard-board-list">
                  {boardStats.length === 0 ? (
                    <p className="dashboard-empty">Самбар алга</p>
                  ) : (
                    boardStats.map((board) => (
                      <div key={board.id} className="dashboard-board-row">
                        <div>
                          <strong>{board.title}</strong>
                          <span>{board.cards} таск</span>
                        </div>
                        <div>
                          <span>{board.done} дууссан</span>
                          <em>{board.overdue} overdue</em>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </section>
            </div>

            <div className="dashboard-footer-note">
              <span>{emptyWorkspaces.length} хоосон ангилал</span>
              <span>{activityEntries.length} нийт үйл ажиллагаа</span>
            </div>
          </div>
        </div>
      )}

      {showCreateWorkspace && (
        <CreateModal title="Шинэ ангилал үүсгэх" onClose={() => setShowCreateWorkspace(false)}>
          <div className="create-workspace-preview">
            <span className="create-workspace-preview-icon">
              {wsIconMode === 'url' && wsIconUrl ? (
                <img src={wsIconUrl} alt="" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
              ) : (
                selectedIcon
              )}
            </span>
            <span className="create-workspace-preview-title">{newTitle || 'Ангилалын нэр'}</span>
          </div>
          <div className="create-board-body">
            <label className="create-board-label">Ангилалын нэр <span className="required">*</span></label>
            <input
              ref={inputRef}
              className="create-board-input"
              placeholder="Жишээ нь: Ажил, Хувийн, Сургууль..."
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleCreateWorkspace();
                if (e.key === 'Escape') setShowCreateWorkspace(false);
              }}
            />
            <label className="create-board-label">Дүрс сонгох</label>
            <div className="board-icon-mode-tabs">
              <button
                className={`board-icon-tab ${wsIconMode === 'preset' ? 'active' : ''}`}
                onClick={() => setWsIconMode('preset')}
              >
                <Image size={13} /> Бэлэн
              </button>
              <button
                className={`board-icon-tab ${wsIconMode === 'url' ? 'active' : ''}`}
                onClick={() => setWsIconMode('url')}
              >
                <Link size={13} /> Линкээр
              </button>
            </div>
            {wsIconMode === 'preset' ? (
              <div className="icon-picker">
                {WORKSPACE_ICONS.map((icon) => (
                  <button
                    key={icon}
                    className={`icon-option ${selectedIcon === icon ? 'selected' : ''}`}
                    onClick={() => setSelectedIcon(icon)}
                  >
                    {icon}
                  </button>
                ))}
              </div>
            ) : (
              <div className="board-icon-url-input">
                <input
                  className="create-board-input"
                  placeholder="https://example.com/icon.png"
                  value={wsIconUrl}
                  onChange={(e) => setWsIconUrl(e.target.value)}
                />
                {wsIconUrl && (
                  <div className="board-icon-url-preview">
                    <img
                      src={wsIconUrl}
                      alt="preview"
                      onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                    />
                  </div>
                )}
              </div>
            )}
            <button className="create-board-submit" disabled={!newTitle.trim()} onClick={handleCreateWorkspace}>
              Үүсгэх
            </button>
          </div>
        </CreateModal>
      )}

      {editingWorkspace && (
        <CreateModal title="Ангилал засах" onClose={() => setEditingWorkspace(null)}>
          <div className="create-workspace-preview">
            <span className="create-workspace-preview-icon">
              {editWsIconMode === 'url' && editWsIconUrl ? (
                <img src={editWsIconUrl} alt="" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
              ) : (
                editWsIcon
              )}
            </span>
            <span className="create-workspace-preview-title">{editWsTitle || 'Ангилалын нэр'}</span>
          </div>
          <div className="create-board-body">
            <label className="create-board-label">Ангилалын нэр <span className="required">*</span></label>
            <input
              ref={renameRef}
              className="create-board-input"
              placeholder="Ангилалын нэр"
              value={editWsTitle}
              onChange={(e) => setEditWsTitle(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleEditWorkspace();
                if (e.key === 'Escape') setEditingWorkspace(null);
              }}
            />
            <label className="create-board-label">Дүрс сонгох</label>
            <div className="board-icon-mode-tabs">
              <button
                className={`board-icon-tab ${editWsIconMode === 'preset' ? 'active' : ''}`}
                onClick={() => setEditWsIconMode('preset')}
              >
                <Image size={13} /> Бэлэн
              </button>
              <button
                className={`board-icon-tab ${editWsIconMode === 'url' ? 'active' : ''}`}
                onClick={() => setEditWsIconMode('url')}
              >
                <Link size={13} /> Линкээр
              </button>
            </div>
            {editWsIconMode === 'preset' ? (
              <div className="icon-picker">
                {WORKSPACE_ICONS.map((icon) => (
                  <button
                    key={icon}
                    className={`icon-option ${editWsIcon === icon ? 'selected' : ''}`}
                    onClick={() => setEditWsIcon(icon)}
                  >
                    {icon}
                  </button>
                ))}
              </div>
            ) : (
              <div className="board-icon-url-input">
                <input
                  className="create-board-input"
                  placeholder="https://example.com/icon.png"
                  value={editWsIconUrl}
                  onChange={(e) => setEditWsIconUrl(e.target.value)}
                />
                {editWsIconUrl && (
                  <div className="board-icon-url-preview">
                    <img
                      src={editWsIconUrl}
                      alt="preview"
                      onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                    />
                  </div>
                )}
              </div>
            )}
            <button className="create-board-submit" disabled={!editWsTitle.trim()} onClick={handleEditWorkspace}>
              Хадгалах
            </button>
          </div>
        </CreateModal>
      )}

      {confirmDelete?.type === 'workspace' && (
        <ConfirmModal
          message="Энэ ангилалыг доторх бүх самбартай нь устгахдаа итгэлтэй байна уу?"
          onCancel={() => setConfirmDelete(null)}
          onConfirm={() => {
            onDeleteWorkspace(confirmDelete.id);
            setConfirmDelete(null);
          }}
        />
      )}
      {confirmDelete?.type === 'board' && (
        <ConfirmModal
          message="Энэ самбарыг устгахдаа итгэлтэй байна уу?"
          onCancel={() => setConfirmDelete(null)}
          onConfirm={() => {
            const ws = findWorkspaceForBoard(confirmDelete.id);
            if (ws) onDeleteBoard(ws.id, confirmDelete.id);
            setConfirmDelete(null);
          }}
        />
      )}

      {accessBoard && access && (
        <CreateModal title={`Эрхийн удирдлага - ${accessBoard.title}`} onClose={closeAccessModal}>
          <div className="create-board-body permissions-body">
            <div className="permissions-header-note">
              Super Admin: Энгийн админы эрх олгоно. Admin: тухайн самбар дотор гишүүн томилно.
            </div>

            <div className="permissions-section">
              <div className="permissions-section-title"><Shield size={14} /> Super Admin - Board Admin нэмэх</div>
              <div className="permissions-row">
                <input
                  className="create-board-input"
                  placeholder="Админы ID (жиш: 1002)"
                  value={newAdminId}
                  onChange={(e) => setNewAdminId(e.target.value)}
                />
                <button className="btn-secondary" onClick={handleAddAdminToBoard}>Нэмэх</button>
              </div>
              <div className="permissions-list">
                {access.adminIds.length === 0 ? (
                  <span className="permissions-empty">Энэ самбарт админ оноогоогүй байна.</span>
                ) : (
                  access.adminIds.map((id) => {
                    const m = getMemberById(id);
                    return (
                      <div key={id} className="permissions-item">
                        <span>{m ? `${m.name} (${id})` : id}</span>
                        <button className="ws-action-btn danger" onClick={() => handleRemoveAdminFromBoard(id)}>
                          <Trash2 size={12} />
                        </button>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            <div className="permissions-section">
              <div className="permissions-section-title"><UserPlus size={14} /> Admin - Board гишүүн томилох</div>
              <div className="permissions-row">
                <select
                  className="create-board-input permissions-select"
                  value={actingAdminId}
                  onChange={(e) => setActingAdminId(e.target.value)}
                >
                  <option value="">Админ сонгох</option>
                  {access.adminIds.map((id) => {
                    const m = getMemberById(id);
                    return <option key={id} value={id}>{m ? `${m.name} (${id})` : id}</option>;
                  })}
                </select>
              </div>

              <div className="permissions-row">
                <input
                  className="create-board-input"
                  placeholder="Гишүүний ID (жиш: 1004)"
                  value={newMemberId}
                  onChange={(e) => setNewMemberId(e.target.value)}
                  disabled={!actingAdminId}
                />
                <button className="btn-secondary" onClick={handleAddMemberToBoard} disabled={!actingAdminId}>Томилох</button>
              </div>

              <div className="permissions-list">
                {access.memberIds.length === 0 ? (
                  <span className="permissions-empty">Энэ самбарт гишүүн оноогоогүй байна.</span>
                ) : (
                  access.memberIds.map((id) => {
                    const m = getMemberById(id);
                    return (
                      <div key={id} className="permissions-item">
                        <span>{m ? `${m.name} (${id})` : id}</span>
                        <button className="ws-action-btn danger" onClick={() => handleRemoveMemberFromBoard(id)}>
                          <Trash2 size={12} />
                        </button>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </CreateModal>
      )}

      {showProfileModal && (
        <ProfileModal
          profile={currentUser}
          onSave={onUpdateProfile}
          onClose={() => setShowProfileModal(false)}
        />
      )}
    </div>
  );
}

// ============ Sub-components ============

function BoardTile({
  board,
  onOpen,
  onToggleStar,
  onManageAccess,
  onDelete,
}: {
  board: BoardMeta;
  onOpen: () => void;
  onToggleStar: () => void;
  onManageAccess: () => void;
  onDelete: () => void;
}) {
  const gradient = BOARD_GRADIENTS[BOARD_COLORS.indexOf(board.color)] || board.color;
  const isUrl = board.icon && (board.icon.startsWith('http://') || board.icon.startsWith('https://'));
  return (
    <div className="board-tile" style={{ background: gradient }} onClick={onOpen}>
      <div className="board-tile-overlay" />
      {board.icon && (
        <div className="board-tile-icon">
          {isUrl ? (
            <img src={board.icon} alt="" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
          ) : (
            <span>{board.icon}</span>
          )}
        </div>
      )}
      <div className="board-tile-content">
        <span className="board-tile-title">{board.title}</span>
      </div>
      <div className="board-tile-actions">
        <button
          className="board-tile-action"
          title={board.starred ? 'Дуртайгаас хасах' : 'Дуртайд нэмэх'}
          onClick={(e) => { e.stopPropagation(); onToggleStar(); }}
        >
          <Star size={13} fill={board.starred ? '#f2d600' : 'none'} color={board.starred ? '#f2d600' : '#fff'} />
        </button>
        <button
          className="board-tile-action"
          title="Эрх тохируулах"
          onClick={(e) => { e.stopPropagation(); onManageAccess(); }}
        >
          <Shield size={13} />
        </button>
        <button
          className="board-tile-action danger"
          title="Устгах"
          onClick={(e) => { e.stopPropagation(); onDelete(); }}
        >
          <Trash2 size={13} />
        </button>
      </div>
    </div>
  );
}

function CreateModal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-container" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>{title}</h3>
          <button className="modal-close" onClick={onClose}><X size={16} /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

function ConfirmModal({ message, onCancel, onConfirm }: { message: string; onCancel: () => void; onConfirm: () => void }) {
  return (
    <div className="modal-overlay" onClick={onCancel}>
      <div className="modal-container modal-sm" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>Баталгаажуулах</h3>
          <button className="modal-close" onClick={onCancel}><X size={16} /></button>
        </div>
        <div className="create-board-body">
          <p className="confirm-text">{message}</p>
          <div className="confirm-actions">
            <button className="btn-secondary" onClick={onCancel}>Цуцлах</button>
            <button className="btn-danger" onClick={onConfirm}><Trash2 size={13} /> Устгах</button>
          </div>
        </div>
      </div>
    </div>
  );
}
