import { useEffect, useMemo, useState, type DragEvent } from 'react';
import {
  Bell,
  CalendarDays,
  Check,
  CheckSquare,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Copy,
  Gift,
  ListChecks,
  MapPin,
  Plus,
  Share2,
  Tag,
  Trash2,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import './TaskPage.css';

const STORAGE_KEY = 'task-page-teams';
const DEFAULT_DAY_INDEX = 5;

const dayOptions = [
  { dow: 'Mon', date: '9' },
  { dow: 'Tue', date: '10' },
  { dow: 'Wed', date: '11' },
  { dow: 'Fri', date: '12' },
  { dow: 'Thu', date: '13' },
  { dow: 'Fri', date: '14' },
  { dow: 'Sat', date: '15' },
  { dow: 'Sun', date: '16' },
  { dow: 'Mon', date: '17' },
  { dow: 'Tue', date: '18' },
  { dow: 'Wed', date: '19' },
  { dow: 'Thu', date: '20' },
  { dow: 'Fri', date: '21' },
  { dow: 'Sat', date: '22' },
];

const hours = ['10 AM', '11 AM', '12 PM', '1 PM', '2 PM', '3 PM', '4 PM', '5 PM'];

type Guest = {
  initials: string;
  name: string;
  role?: string;
  color: string;
};

type ChecklistItem = {
  id: string;
  text: string;
  done: boolean;
};

type TaskTone = 'orange' | 'blue' | 'purple' | 'green' | 'teal' | 'gray' | 'red';

type TaskEvent = {
  id: string;
  title: string;
  time: string;
  top: number;
  height: number;
  color: string;
  tone: TaskTone;
  icon: string;
  dayIndex: number;
  chips?: string[];
  done?: boolean;
  reminder?: boolean;
  yesCount?: number;
  description?: string;
  guests?: Guest[];
  checklist?: ChecklistItem[];
  createdAt?: string;
  updatedAt?: string;
};

type TeamColumn = {
  id: string;
  title: string;
  count: number;
  map: 'city' | 'park' | 'brick';
  events: TaskEvent[];
};

const toneOptions: { tone: TaskTone; label: string; color: string }[] = [
  { tone: 'purple', label: 'Purple', color: '#5e2f9d' },
  { tone: 'blue', label: 'Blue', color: '#2f5b9d' },
  { tone: 'orange', label: 'Orange', color: '#7c371f' },
  { tone: 'green', label: 'Green', color: '#345b39' },
  { tone: 'teal', label: 'Teal', color: '#235a60' },
  { tone: 'red', label: 'Red', color: '#8b3d2b' },
  { tone: 'gray', label: 'Gray', color: '#44474c' },
];

const baseGuests: Guest[] = [
  { initials: 'A', name: 'Anna Mira', role: 'Organizer', color: '#5a42c8' },
  { initials: 'K', name: 'Kristin Watson', color: '#c66a37' },
  { initials: 'E', name: 'Eleanor Pena', color: '#4d64c7' },
  { initials: 'D', name: 'Drake Raider', color: '#6a366d' },
  { initials: 'J', name: 'Jerome Bell', color: '#3a7d72' },
];

const extraGuests: Guest[] = [
  { initials: 'M', name: 'Maya Chen', color: '#8f5dd8' },
  { initials: 'R', name: 'Ralph Edwards', color: '#2b7a78' },
  { initials: 'S', name: 'Savannah Nguyen', color: '#b65f2a' },
  { initials: 'T', name: 'Tuvshinjargal Solongo', color: '#f28c28' },
];

const baseTeams: TeamColumn[] = [
  {
    id: 'tearraiders',
    title: 'Tearraiders',
    count: 24,
    map: 'city',
    events: [
      { id: 'team-meeting', title: 'Team Meeting', time: '10 PM > 11:40 PM', top: 68, height: 54, color: '#7c371f', tone: 'orange', icon: 'TM', dayIndex: DEFAULT_DAY_INDEX },
      { id: 'marketing-course', title: 'Marketing Course', time: '10:50 PM > 12:30 PM', top: 123, height: 77, color: '#2f5b9d', tone: 'blue', icon: 'MC', chips: ['Fekan 21', 'Going'], dayIndex: DEFAULT_DAY_INDEX },
      {
        id: 'anna-birthday',
        title: 'Anna Birthday (gift)',
        time: '12:15 PM > 1:40 PM',
        top: 215,
        height: 78,
        color: '#5e2f9d',
        tone: 'purple',
        icon: 'AB',
        dayIndex: DEFAULT_DAY_INDEX,
        chips: ['5', '1', 'Going'],
        yesCount: 3,
        guests: baseGuests,
        description: "Shh... It's a surprise! @Anna is turning 28! Join us for a birthday celebration guys!",
        checklist: [
          { id: 'speaker', text: 'Order the box speaker', done: true },
          { id: 'delivery', text: 'Get the delivery', done: true },
        ],
      },
      { id: 'upgrade-slack', title: 'Upgrade Slack & create...', time: '3 PM > 4:40 PM', top: 350, height: 92, color: '#813190', tone: 'purple', icon: 'US', chips: ['mark completing'], dayIndex: DEFAULT_DAY_INDEX },
      { id: 'time-block', title: '4:25 PM > 4 PM', time: '', top: 446, height: 38, color: '#393b40', tone: 'gray', icon: 'T', dayIndex: DEFAULT_DAY_INDEX },
    ],
  },
  {
    id: 'revionics',
    title: 'Revionics',
    count: 26,
    map: 'park',
    events: [
      { id: 'burger-lunch', title: 'Burger Lunch', time: '12:10 PM > 2:20 PM', top: 190, height: 98, color: '#345b39', tone: 'green', icon: 'BL', chips: ['Edgella Gill'], dayIndex: DEFAULT_DAY_INDEX },
      { id: 'hubstaff', title: 'Hubstaff broadcast', time: '3:10 PM > 4:40 PM', top: 398, height: 77, color: '#235a60', tone: 'teal', icon: 'HB', chips: ['T', 'M', 'Going'], dayIndex: DEFAULT_DAY_INDEX },
      { id: 'facebook', title: 'Facebook Campaign', time: '4:50 PM > 6 PM', top: 492, height: 60, color: '#285a9f', tone: 'blue', icon: 'FC', dayIndex: DEFAULT_DAY_INDEX },
    ],
  },
  {
    id: 'roboticots',
    title: 'Roboticots',
    count: 17,
    map: 'brick',
    events: [
      { id: 'english-course', title: 'English Course', time: '6:30 PM > 10 PM', top: 42, height: 56, color: '#8b2aa8', tone: 'purple', icon: 'EC', dayIndex: DEFAULT_DAY_INDEX },
      { id: 'macbook', title: 'Buy the new macbook', time: '12 PM > 1 PM', top: 132, height: 72, color: '#8b3d2b', tone: 'red', icon: 'BM', chips: ['Cedar', 'Going'], dayIndex: DEFAULT_DAY_INDEX },
      { id: 'new-project', title: 'New Project', time: '1:20 PM > 2 PM', top: 258, height: 42, color: '#44474c', tone: 'gray', icon: 'NP', dayIndex: DEFAULT_DAY_INDEX },
      { id: 'intern', title: 'Meet a new intern', time: '3:30 PM > 4:30 PM', top: 392, height: 72, color: '#49328c', tone: 'purple', icon: 'MI', chips: ['C', 'K', 'Going'], dayIndex: DEFAULT_DAY_INDEX },
    ],
  },
];

const makeId = (prefix: string) => `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

const clampDayIndex = (value: unknown) => {
  const numeric = typeof value === 'number' ? value : DEFAULT_DAY_INDEX;
  return Math.max(0, Math.min(dayOptions.length - 1, numeric));
};

const isTaskTone = (value: unknown): value is TaskTone =>
  toneOptions.some((option) => option.tone === value);

const makeInitials = (title: string) => {
  const words = title.trim().split(/\s+/).filter(Boolean);
  const source = words.length ? words : ['Task'];
  return source.slice(0, 2).map((word) => word[0]?.toUpperCase()).join('');
};

const cloneTeams = (teams: TeamColumn[]) => teams.map((team) => ({
  ...team,
  events: team.events.map((event) => ({
    ...event,
    guests: event.guests?.map((guest) => ({ ...guest })),
    checklist: event.checklist?.map((item) => ({ ...item })),
    chips: event.chips ? [...event.chips] : undefined,
  })),
}));

const normalizeEvent = (event: unknown, index: number): TaskEvent => {
  const raw = event as Partial<TaskEvent>;
  const tone = isTaskTone(raw.tone) ? raw.tone : 'purple';
  const toneColor = toneOptions.find((option) => option.tone === tone)?.color || '#5e2f9d';
  const title = raw.title || 'Untitled task';

  return {
    id: raw.id || makeId('task'),
    title,
    time: raw.time || '',
    top: typeof raw.top === 'number' ? raw.top : 72 + index * 74,
    height: typeof raw.height === 'number' ? raw.height : 72,
    color: raw.color || toneColor,
    tone,
    icon: raw.icon || makeInitials(title),
    dayIndex: clampDayIndex(raw.dayIndex),
    chips: Array.isArray(raw.chips) ? raw.chips.filter((chip): chip is string => typeof chip === 'string') : undefined,
    done: Boolean(raw.done),
    reminder: Boolean(raw.reminder),
    yesCount: typeof raw.yesCount === 'number' ? raw.yesCount : undefined,
    description: typeof raw.description === 'string' ? raw.description : undefined,
    guests: Array.isArray(raw.guests) ? raw.guests as Guest[] : undefined,
    checklist: Array.isArray(raw.checklist) ? raw.checklist as ChecklistItem[] : undefined,
    createdAt: raw.createdAt,
    updatedAt: raw.updatedAt,
  };
};

const normalizeTeams = (value: unknown): TeamColumn[] => {
  if (!Array.isArray(value)) return cloneTeams(baseTeams);

  const teams = value.map((team, teamIndex) => {
    const raw = team as Partial<TeamColumn>;
    const fallback = baseTeams[teamIndex] || baseTeams[0];
    const events = Array.isArray(raw.events) ? raw.events.map(normalizeEvent) : [];
    return {
      id: raw.id || fallback.id || makeId('team'),
      title: raw.title || fallback.title || 'Team',
      count: typeof raw.count === 'number' ? raw.count : fallback.count || events.length,
      map: raw.map || fallback.map || 'city',
      events,
    };
  });

  return teams.length ? teams : cloneTeams(baseTeams);
};

function getTaskDetails(task: TaskEvent) {
  const guests = task.guests?.length ? task.guests : baseGuests.slice(0, 2);
  return {
    guests,
    yesCount: Math.min(task.yesCount ?? Math.min(guests.length, 1), guests.length),
    description: task.description ?? `${task.title} details and notes are ready to review.`,
    checklist: task.checklist || [],
  };
}

function TaskCard({
  event,
  selected,
  isDragging,
  onOpen,
  onDragStart,
  onDragEnd,
}: {
  event: TaskEvent;
  selected: boolean;
  isDragging: boolean;
  onOpen: () => void;
  onDragStart: (event: DragEvent<HTMLButtonElement>) => void;
  onDragEnd: () => void;
}) {
  return (
    <button
      type="button"
      draggable
      className={`task-event-card ${event.tone} ${event.done ? 'checked' : ''} ${selected ? 'selected' : ''}`}
      style={{ top: event.top, height: event.height, background: event.color }}
      onClick={() => {
        if (!isDragging) onOpen();
      }}
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
    >
      <div className="task-event-head">
        <span className="task-event-icon">{event.icon}</span>
        <div>
          <strong>{event.title}</strong>
          {event.time && <small>{event.time}</small>}
        </div>
      </div>
      {(event.chips || event.reminder || event.done) && (
        <div className="task-event-chips">
          {event.done && <span>Done</span>}
          {event.reminder && <span>Reminder</span>}
          {event.chips?.map((chip) => (
            <span key={chip}>{chip}</span>
          ))}
        </div>
      )}
    </button>
  );
}

export default function TaskPage() {
  const [teams, setTeams] = useState<TeamColumn[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? normalizeTeams(JSON.parse(saved)) : cloneTeams(baseTeams);
    } catch {
      return cloneTeams(baseTeams);
    }
  });
  const [selectedTaskId, setSelectedTaskId] = useState('anna-birthday');
  const [detailOpen, setDetailOpen] = useState(false);
  const [selectedDayIndex, setSelectedDayIndex] = useState(DEFAULT_DAY_INDEX);
  const [showAllDays, setShowAllDays] = useState(false);
  const [addingChecklist, setAddingChecklist] = useState(false);
  const [newChecklistText, setNewChecklistText] = useState('');
  const [shareMessage, setShareMessage] = useState('');
  const [draggingTaskId, setDraggingTaskId] = useState<string | null>(null);
  const [dragOverTeamId, setDragOverTeamId] = useState<string | null>(null);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(teams));
  }, [teams]);

  const selectedTask = useMemo(
    () => teams.flatMap((team) => team.events).find((event) => event.id === selectedTaskId) || null,
    [selectedTaskId, teams]
  );

  const selectedTeam = useMemo(
    () => teams.find((team) => team.events.some((event) => event.id === selectedTaskId)) || null,
    [selectedTaskId, teams]
  );

  const selectedDetails = selectedTask ? getTaskDetails(selectedTask) : null;
  const visibleTeams = useMemo(
    () => teams.map((team) => ({
      ...team,
      events: showAllDays ? team.events : team.events.filter((event) => event.dayIndex === selectedDayIndex),
    })),
    [selectedDayIndex, showAllDays, teams]
  );
  const visibleTaskCount = visibleTeams.reduce((sum, team) => sum + team.events.length, 0);
  const dayCounts = useMemo(
    () => dayOptions.map((_, index) =>
      teams.reduce((sum, team) => sum + team.events.filter((event) => event.dayIndex === index).length, 0)
    ),
    [teams]
  );
  const currentTimeLabel = new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });

  const updateTask = (taskId: string, updater: (event: TaskEvent) => TaskEvent) => {
    setTeams((prev) =>
      prev.map((team) => ({
        ...team,
        events: team.events.map((event) =>
          event.id === taskId ? { ...updater(event), updatedAt: new Date().toISOString() } : event
        ),
      }))
    );
  };

  const patchSelectedTask = (patch: Partial<TaskEvent>) => {
    if (!selectedTask) return;
    updateTask(selectedTask.id, (event) => ({ ...event, ...patch }));
  };

  const findNextTop = (team: TeamColumn, dayIndex: number) => {
    const dayEvents = team.events.filter((event) => event.dayIndex === dayIndex);
    let top = 68 + (dayEvents.length % 6) * 72;
    while (dayEvents.some((event) => Math.abs(event.top - top) < 42) && top < 510) {
      top += 46;
    }
    return Math.min(top, 520);
  };

  const clampTaskTop = (top: number, height = 72) => Math.max(38, Math.min(548 - height, Math.round(top)));

  const openTask = (taskId: string) => {
    setSelectedTaskId(taskId);
    setDetailOpen(true);
    setAddingChecklist(false);
    setNewChecklistText('');
  };

  const changeDay = (nextIndex: number) => {
    setSelectedDayIndex(Math.max(0, Math.min(dayOptions.length - 1, nextIndex)));
    setShowAllDays(false);
  };

  const createTask = () => {
    const targetTeam = selectedTeam || teams[0];
    if (!targetTeam) return;
    const tone = toneOptions[0];
    const task: TaskEvent = {
      id: makeId('task'),
      title: 'New Task',
      time: '12:00 PM > 1:00 PM',
      top: findNextTop(targetTeam, selectedDayIndex),
      height: 72,
      color: tone.color,
      tone: tone.tone,
      icon: 'NT',
      dayIndex: selectedDayIndex,
      guests: [baseGuests[0]],
      yesCount: 1,
      description: '',
      checklist: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    setTeams((prev) =>
      prev.map((team) =>
        team.id === targetTeam.id ? { ...team, events: [...team.events, task] } : team
      )
    );
    setSelectedTaskId(task.id);
    setDetailOpen(true);
    setAddingChecklist(false);
    setNewChecklistText('');
  };

  const moveTaskToTeam = (teamId: string) => {
    if (!selectedTask || !selectedTeam || selectedTeam.id === teamId) return;

    setTeams((prev) => {
      let movingTask: TaskEvent | null = null;
      const withoutTask = prev.map((team) => {
        if (team.id !== selectedTeam.id) return team;
        movingTask = team.events.find((event) => event.id === selectedTask.id) || null;
        return { ...team, events: team.events.filter((event) => event.id !== selectedTask.id) };
      });

      if (!movingTask) return prev;
      return withoutTask.map((team) =>
        team.id === teamId ? { ...team, events: [...team.events, movingTask as TaskEvent] } : team
      );
    });
  };

  const changeTone = (tone: TaskTone) => {
    const option = toneOptions.find((item) => item.tone === tone);
    if (!option) return;
    patchSelectedTask({ tone: option.tone, color: option.color });
  };

  const changeTitle = (title: string) => {
    patchSelectedTask({ title, icon: makeInitials(title) });
  };

  const toggleDone = () => {
    if (!selectedTask) return;
    updateTask(selectedTask.id, (event) => ({ ...event, done: !event.done }));
  };

  const toggleReminder = () => {
    if (!selectedTask) return;
    updateTask(selectedTask.id, (event) => ({ ...event, reminder: !event.reminder }));
  };

  const toggleChecklist = (itemId: string) => {
    if (!selectedTask) return;
    updateTask(selectedTask.id, (event) => ({
      ...event,
      checklist: getTaskDetails(event).checklist.map((item) =>
        item.id === itemId ? { ...item, done: !item.done } : item
      ),
    }));
  };

  const updateChecklistText = (itemId: string, text: string) => {
    if (!selectedTask) return;
    updateTask(selectedTask.id, (event) => ({
      ...event,
      checklist: getTaskDetails(event).checklist.map((item) =>
        item.id === itemId ? { ...item, text } : item
      ),
    }));
  };

  const deleteChecklistItem = (itemId: string) => {
    if (!selectedTask) return;
    updateTask(selectedTask.id, (event) => ({
      ...event,
      checklist: getTaskDetails(event).checklist.filter((item) => item.id !== itemId),
    }));
  };

  const addChecklistItem = () => {
    if (!selectedTask) return;
    const text = newChecklistText.trim();
    if (!text) return;
    updateTask(selectedTask.id, (event) => ({
      ...event,
      checklist: [...getTaskDetails(event).checklist, { id: makeId('check'), text, done: false }],
    }));
    setNewChecklistText('');
    setAddingChecklist(false);
  };

  const addMember = () => {
    if (!selectedTask) return;
    updateTask(selectedTask.id, (event) => {
      const details = getTaskDetails(event);
      const nextGuest = extraGuests.find((guest) => !details.guests.some((existing) => existing.name === guest.name));
      if (!nextGuest) {
        setShareMessage('All members added');
        window.setTimeout(() => setShareMessage(''), 1600);
        return event;
      }
      const guests = [...details.guests, nextGuest];
      return {
        ...event,
        guests,
        yesCount: Math.min((event.yesCount ?? details.yesCount) + 1, guests.length),
        chips: Array.from(new Set([...(event.chips || []), String(guests.length)])),
      };
    });
  };

  const removeMember = (guestName: string) => {
    if (!selectedTask) return;
    updateTask(selectedTask.id, (event) => {
      const details = getTaskDetails(event);
      const guests = details.guests.filter((guest) => guest.name !== guestName);
      return {
        ...event,
        guests,
        yesCount: Math.min(event.yesCount ?? details.yesCount, guests.length),
      };
    });
  };

  const duplicateTask = () => {
    if (!selectedTask || !selectedTeam) return;
    const copy: TaskEvent = {
      ...selectedTask,
      id: makeId('task'),
      title: `${selectedTask.title} copy`,
      top: findNextTop(selectedTeam, selectedTask.dayIndex),
      done: false,
      checklist: selectedTask.checklist?.map((item) => ({ ...item, id: makeId('check') })),
      guests: selectedTask.guests?.map((guest) => ({ ...guest })),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    setTeams((prev) =>
      prev.map((team) =>
        team.id === selectedTeam.id ? { ...team, events: [...team.events, copy] } : team
      )
    );
    setSelectedTaskId(copy.id);
    setDetailOpen(true);
  };

  const deleteTask = () => {
    if (!selectedTask) return;
    const remainingTasks = teams.flatMap((team) => team.events).filter((event) => event.id !== selectedTask.id);
    setTeams((prev) =>
      prev.map((team) => ({
        ...team,
        events: team.events.filter((event) => event.id !== selectedTask.id),
      }))
    );
    setSelectedTaskId(remainingTasks[0]?.id || '');
    setDetailOpen(Boolean(remainingTasks[0]));
  };

  const resetTasks = () => {
    const fresh = cloneTeams(baseTeams);
    setTeams(fresh);
    setSelectedTaskId('anna-birthday');
    setSelectedDayIndex(DEFAULT_DAY_INDEX);
    setShowAllDays(false);
    setDetailOpen(false);
  };

  const shareTasks = async () => {
    const payload = JSON.stringify({ selectedDay: dayOptions[selectedDayIndex], teams }, null, 2);
    try {
      await navigator.clipboard?.writeText(payload);
      setShareMessage('Copied');
    } catch {
      setShareMessage('Ready');
    }
    window.setTimeout(() => setShareMessage(''), 1600);
  };

  const handleTaskDragStart = (task: TaskEvent, event: DragEvent<HTMLButtonElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    setDraggingTaskId(task.id);
    event.dataTransfer.effectAllowed = 'move';
    event.dataTransfer.setData('text/plain', task.id);
    event.dataTransfer.setData('application/x-task-id', task.id);
    event.dataTransfer.setData('application/x-task-offset-y', String(event.clientY - rect.top));
    event.dataTransfer.setData('application/x-task-height', String(rect.height));
  };

  const handleTaskDragEnd = () => {
    window.setTimeout(() => setDraggingTaskId(null), 80);
    setDragOverTeamId(null);
  };

  const handleTeamDragOver = (teamId: string, event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
    if (dragOverTeamId !== teamId) setDragOverTeamId(teamId);
  };

  const handleTeamDrop = (targetTeamId: string, event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    const taskId = event.dataTransfer.getData('application/x-task-id') || event.dataTransfer.getData('text/plain');
    if (!taskId) return;

    const offsetY = Number(event.dataTransfer.getData('application/x-task-offset-y')) || 24;
    const height = Number(event.dataTransfer.getData('application/x-task-height')) || 72;
    const columnRect = event.currentTarget.getBoundingClientRect();
    const nextTop = clampTaskTop(event.clientY - columnRect.top - offsetY, height);
    const nextDayIndex = showAllDays
      ? teams.flatMap((team) => team.events).find((task) => task.id === taskId)?.dayIndex ?? selectedDayIndex
      : selectedDayIndex;

    setTeams((prev) => {
      let movingTask: TaskEvent | null = null;
      const withoutTask = prev.map((team) => {
        const eventToMove = team.events.find((task) => task.id === taskId);
        if (!eventToMove) return team;
        movingTask = {
          ...eventToMove,
          top: nextTop,
          dayIndex: nextDayIndex,
          updatedAt: new Date().toISOString(),
        };
        return { ...team, events: team.events.filter((task) => task.id !== taskId) };
      });

      if (!movingTask) return prev;
      return withoutTask.map((team) =>
        team.id === targetTeamId ? { ...team, events: [...team.events, movingTask as TaskEvent] } : team
      );
    });

    setSelectedTaskId(taskId);
    setDragOverTeamId(null);
    window.setTimeout(() => setDraggingTaskId(null), 80);
  };

  return (
    <section className="task-page">
      <div className="task-calendar-shell">
        <header className="task-topline">
          <button className="task-month-btn" onClick={resetTasks} title="Reset tasks">
            August 2022 <ChevronDown size={12} />
          </button>

          <div className="task-period-controls">
            <button onClick={() => changeDay(DEFAULT_DAY_INDEX)}>Today</button>
            <button className="task-square-btn" onClick={() => changeDay(selectedDayIndex - 1)}><ChevronLeft size={13} /></button>
            <button className={showAllDays ? 'active' : ''} onClick={() => setShowAllDays((value) => !value)}>
              {showAllDays ? 'Selected Day' : 'W31 - W32'}
            </button>
            <button className="task-square-btn" onClick={() => changeDay(selectedDayIndex + 1)}><ChevronRight size={13} /></button>
          </div>

          <div className="task-share-controls">
            <span>SHOW</span>
            <button className={showAllDays ? 'active' : ''} onClick={() => setShowAllDays((value) => !value)}>
              2 Weeks <ChevronDown size={11} />
            </button>
            <button className="task-share-btn" onClick={shareTasks}>
              <Share2 size={12} /> Share
            </button>
            {shareMessage && <small className="task-share-status">{shareMessage}</small>}
          </div>
        </header>

        <div className="task-day-strip">
          {dayOptions.map((day, index) => (
            <button
              key={`${day.dow}-${day.date}`}
              className={index === selectedDayIndex && !showAllDays ? 'active' : ''}
              onClick={() => changeDay(index)}
            >
              <span>{day.dow}</span>
              <strong>{day.date}</strong>
              {dayCounts[index] > 0 && <em>{dayCounts[index]}</em>}
            </button>
          ))}
        </div>

        <div className={`task-board-frame ${detailOpen ? 'detail-open' : ''}`}>
          <div className="task-teams-label">TEAMS</div>
          <aside className="task-time-rail">
            {hours.map((hour) => (
              <span key={hour}>{hour}</span>
            ))}
          </aside>

          <div className="task-timeline">
            <div className="task-current-time">
              <span>{currentTimeLabel}</span>
            </div>
            {visibleTeams.map((team) => (
              <div
                key={team.id}
                className={`task-team-column ${dragOverTeamId === team.id ? 'drag-over' : ''}`}
                onDragOver={(event) => handleTeamDragOver(team.id, event)}
                onDragLeave={() => setDragOverTeamId((current) => (current === team.id ? null : current))}
                onDrop={(event) => handleTeamDrop(team.id, event)}
              >
                <div className="task-team-heading">
                  <span>{team.title}</span>
                  <small>{team.events.length || team.count}</small>
                </div>
                <div className={`task-map-panel ${team.map}`}>
                  <MapPin size={15} />
                </div>
                <div className="task-column-lines" />
                {team.events.map((event) => (
                  <TaskCard
                    key={event.id}
                    event={event}
                    selected={detailOpen && selectedTaskId === event.id}
                    isDragging={draggingTaskId === event.id}
                    onOpen={() => openTask(event.id)}
                    onDragStart={(dragEvent) => handleTaskDragStart(event, dragEvent)}
                    onDragEnd={handleTaskDragEnd}
                  />
                ))}
              </div>
            ))}
            {visibleTaskCount === 0 && (
              <div className="task-empty-state">
                <strong>No tasks</strong>
                <span>{dayOptions[selectedDayIndex].dow} {dayOptions[selectedDayIndex].date}</span>
              </div>
            )}
          </div>

          {detailOpen && selectedTask && selectedDetails && (
            <aside className="task-detail-panel">
              <button className="task-detail-close" onClick={() => setDetailOpen(false)}>
                <X size={15} />
              </button>

              <div className="task-detail-title">
                <span className="task-detail-icon"><Gift size={15} /></span>
                <input
                  className="task-title-input"
                  value={selectedTask.title}
                  onChange={(event) => changeTitle(event.target.value)}
                />
              </div>

              <div className="task-detail-meta">
                <span><Users size={13} /> ASSIGNED TO</span>
                <strong>{selectedDetails.guests.length} GUESTS</strong>
                <select
                  className="task-yes-select"
                  value={selectedDetails.yesCount}
                  onChange={(event) => patchSelectedTask({ yesCount: Number(event.target.value) })}
                >
                  {Array.from({ length: selectedDetails.guests.length + 1 }, (_, index) => (
                    <option key={index} value={index}>{index} YES</option>
                  ))}
                </select>
              </div>

              <div className="task-edit-grid">
                <label>
                  <span><Clock3 size={12} /> TIME</span>
                  <input
                    value={selectedTask.time}
                    onChange={(event) => patchSelectedTask({ time: event.target.value })}
                  />
                </label>
                <label>
                  <span><Users size={12} /> TEAM</span>
                  <select value={selectedTeam?.id || ''} onChange={(event) => moveTaskToTeam(event.target.value)}>
                    {teams.map((team) => (
                      <option key={team.id} value={team.id}>{team.title}</option>
                    ))}
                  </select>
                </label>
                <label>
                  <span><CalendarDays size={12} /> DAY</span>
                  <select
                    value={selectedTask.dayIndex}
                    onChange={(event) => patchSelectedTask({ dayIndex: Number(event.target.value) })}
                  >
                    {dayOptions.map((day, index) => (
                      <option key={`${day.dow}-${day.date}`} value={index}>{day.dow} {day.date}</option>
                    ))}
                  </select>
                </label>
                <label>
                  <span><Tag size={12} /> COLOR</span>
                  <select value={selectedTask.tone} onChange={(event) => changeTone(event.target.value as TaskTone)}>
                    {toneOptions.map((option) => (
                      <option key={option.tone} value={option.tone}>{option.label}</option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="task-guest-grid">
                {selectedDetails.guests.map((guest) => (
                  <div key={guest.name} className="task-guest">
                    <span style={{ background: guest.color }}>{guest.initials}</span>
                    <div>
                      <strong>{guest.name}</strong>
                      {guest.role && <small>{guest.role}</small>}
                    </div>
                    <button type="button" onClick={() => removeMember(guest.name)} title="Remove member">
                      <X size={11} />
                    </button>
                  </div>
                ))}
              </div>

              <div className="task-detail-section">
                <h4><ListChecks size={13} /> DESCRIPTION</h4>
                <textarea
                  className="task-description-input"
                  value={selectedTask.description ?? ''}
                  placeholder={selectedDetails.description}
                  onChange={(event) => patchSelectedTask({ description: event.target.value })}
                />
              </div>

              <div className="task-detail-section">
                <h4><CheckSquare size={13} /> CHECKLIST</h4>
                {selectedDetails.checklist.map((item) => (
                  <div key={item.id} className={`task-check-row ${item.done ? 'done' : ''}`}>
                    <button
                      type="button"
                      className="task-check-toggle"
                      onClick={() => toggleChecklist(item.id)}
                    >
                      {item.done && <Check size={10} />}
                    </button>
                    <input
                      value={item.text}
                      onChange={(event) => updateChecklistText(item.id, event.target.value)}
                    />
                    <button
                      type="button"
                      className="task-check-delete"
                      onClick={() => deleteChecklistItem(item.id)}
                      title="Delete checklist item"
                    >
                      <X size={11} />
                    </button>
                  </div>
                ))}
                {addingChecklist ? (
                  <div className="task-check-add-form">
                    <input
                      value={newChecklistText}
                      placeholder="Checklist item..."
                      onChange={(event) => setNewChecklistText(event.target.value)}
                      onKeyDown={(event) => {
                        if (event.key === 'Enter') addChecklistItem();
                        if (event.key === 'Escape') {
                          setAddingChecklist(false);
                          setNewChecklistText('');
                        }
                      }}
                      autoFocus
                    />
                    <button onClick={addChecklistItem}><Check size={12} /></button>
                  </div>
                ) : (
                  <button className="task-add-more" onClick={() => setAddingChecklist(true)}><Plus size={12} /> Add more</button>
                )}
              </div>

              <div className="task-actions-grid">
                <button className={selectedTask.done ? 'active' : ''} onClick={toggleDone}><Check size={13} /> {selectedTask.done ? 'Done' : 'Mark as done'}</button>
                <button onClick={addMember}><UserPlus size={13} /> Add a member</button>
                <button onClick={duplicateTask}><Copy size={13} /> Duplicate</button>
                <button className={selectedTask.reminder ? 'active' : ''} onClick={toggleReminder}><Bell size={13} /> Remind me</button>
                <button onClick={() => setAddingChecklist(true)}><ListChecks size={13} /> Checklist</button>
                <button className="danger" onClick={deleteTask}><Trash2 size={13} /> Delete</button>
              </div>
            </aside>
          )}
        </div>

        <div className="task-floating-time">
          <Clock3 size={14} />
          {currentTimeLabel}
        </div>

        {!detailOpen && (
          <button className="task-open-detail-btn" onClick={createTask} title="Create task">
            <Plus size={24} />
          </button>
        )}
      </div>
    </section>
  );
}
