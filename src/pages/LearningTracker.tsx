import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Plus, CheckCircle2, Circle, ChevronRight, Target, Trash2 } from 'lucide-react';

export default function LearningTracker() {
  const [projects, setProjects] = useState<any[]>([]);
  const [newProjectName, setNewProjectName] = useState('');

  useEffect(() => {
    fetch('/api/records?type=learning')
      .then((res) => res.json())
      .then((data) => setProjects(data));
  }, []);

  const handleAddProject = async () => {
    if (!newProjectName.trim()) return;

    const res = await fetch('/api/records', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: 'learning',
        content: newProjectName,
        date: new Date().toISOString(),
        metadata: { milestones: [] },
      }),
    });

    if (res.ok) {
      const data = await res.json();
      setProjects([data, ...projects]);
      setNewProjectName('');
    }
  };

  const handleDeleteProject = async (id: string) => {
    const res = await fetch(`/api/records/${id}`, {
      method: 'DELETE',
    });
    if (res.ok) {
      setProjects(projects.filter(p => p.id !== id));
    }
  };

  const handleToggleMilestone = async (projectId: string, milestoneIdx: number) => {
    const project = projects.find((p) => p.id === projectId);
    if (!project) return;

    const metadata = JSON.parse(project.metadata || '{"milestones":[]}');
    metadata.milestones[milestoneIdx].completed = !metadata.milestones[milestoneIdx].completed;

    const res = await fetch(`/api/records/${projectId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        content: project.content,
        tags: project.tags,
        metadata,
      }),
    });

    if (res.ok) {
      setProjects(projects.map((p) => (p.id === projectId ? { ...p, metadata: JSON.stringify(metadata) } : p)));
    }
  };

  const handleAddMilestone = async (projectId: string, title: string) => {
    if (!title.trim()) return;

    const project = projects.find((p) => p.id === projectId);
    if (!project) return;

    const metadata = JSON.parse(project.metadata || '{"milestones":[]}');
    metadata.milestones.push({ title, completed: false });

    const res = await fetch(`/api/records/${projectId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        content: project.content,
        tags: project.tags,
        metadata,
      }),
    });

    if (res.ok) {
      setProjects(projects.map((p) => (p.id === projectId ? { ...p, metadata: JSON.stringify(metadata) } : p)));
    }
  };

  return (
    <div className="space-y-8 pb-20">
      <header className="flex items-end justify-between">
        <div>
          <h1 className="text-4xl font-serif font-medium tracking-tight text-[#1b5e20]">Learning Tracker</h1>
          <p className="text-[#43a047] mt-2">Map your knowledge tree.</p>
        </div>
        <div className="flex items-center gap-2 glass-card p-1.5">
          <input
            type="text"
            value={newProjectName}
            onChange={(e) => setNewProjectName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleAddProject()}
            placeholder="New Project..."
            className="bg-transparent border-none text-sm focus:ring-0 outline-none px-3 w-48 text-[#1b5e20] placeholder:text-[#a5d6a7]"
          />
          <button
            onClick={handleAddProject}
            disabled={!newProjectName.trim()}
            className="p-2 btn-primary disabled:opacity-50 disabled:hover:transform-none"
          >
            <Plus size={16} />
          </button>
        </div>
      </header>

      <div className="space-y-6">
        {projects.map((project, idx) => {
          const metadata = JSON.parse(project.metadata || '{"milestones":[]}');
          const milestones = metadata.milestones || [];
          const completedCount = milestones.filter((m: any) => m.completed).length;
          const progress = milestones.length > 0 ? Math.round((completedCount / milestones.length) * 100) : 0;

          return (
            <motion.div
              key={project.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              className="glass-card glass-card-hover p-6 group relative"
            >
              <button
                onClick={() => handleDeleteProject(project.id)}
                className="absolute top-6 right-6 text-[#a5d6a7] hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <Trash2 size={16} />
              </button>
              <div className="flex items-center justify-between mb-6 pr-8">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-[#e8f5e9] flex items-center justify-center text-[#4caf50] border border-[#c8e6c9]">
                    <Target size={24} />
                  </div>
                  <div>
                    <h2 className="text-xl font-serif font-medium text-[#1b5e20]">{project.content}</h2>
                    <p className="text-sm text-[#43a047]">{milestones.length} milestones</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-sm font-medium text-[#2e7d32]">{progress}%</span>
                  <div className="w-32 h-2.5 bg-[#c8e6c9]/50 rounded-full overflow-hidden">
                    <motion.div
                      className="h-full bg-[#4caf50]"
                      initial={{ width: 0 }}
                      animate={{ width: `${progress}%` }}
                      transition={{ duration: 0.5, ease: 'easeOut' }}
                    />
                  </div>
                </div>
              </div>

              <div className="pl-16 space-y-4">
                {milestones.map((milestone: any, mIdx: number) => (
                  <div key={mIdx} className="flex items-center gap-3 group">
                    <button
                      onClick={() => handleToggleMilestone(project.id, mIdx)}
                      className="text-[#a5d6a7] hover:text-[#4caf50] transition-colors"
                    >
                      {milestone.completed ? (
                        <CheckCircle2 size={20} className="text-[#4caf50]" />
                      ) : (
                        <Circle size={20} />
                      )}
                    </button>
                    <span
                      className={`text-sm transition-colors ${
                        milestone.completed ? 'text-[#81c784] line-through' : 'text-[#2e7d32]'
                      }`}
                    >
                      {milestone.title}
                    </span>
                  </div>
                ))}

                <div className="flex items-center gap-3 mt-4">
                  <ChevronRight size={18} className="text-[#a5d6a7]" />
                  <input
                    type="text"
                    placeholder="Add milestone..."
                    className="bg-transparent border-none text-sm focus:ring-0 outline-none text-[#2e7d32] placeholder:text-[#a5d6a7]"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        handleAddMilestone(project.id, e.currentTarget.value);
                        e.currentTarget.value = '';
                      }
                    }}
                  />
                </div>
              </div>
            </motion.div>
          );
        })}

        {projects.length === 0 && (
          <div className="text-center py-20 glass-card border-dashed">
            <Target size={48} className="mx-auto text-[#a5d6a7] mb-4" />
            <h3 className="text-xl font-serif font-medium text-[#1b5e20] mb-2">No projects yet</h3>
            <p className="text-[#43a047] text-sm max-w-sm mx-auto">
              Start tracking your learning journey by creating a new project above.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
