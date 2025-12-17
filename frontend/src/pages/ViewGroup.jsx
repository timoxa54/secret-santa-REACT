import { useParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import MatchingResult from '../components/MatchingResult';
import ParticipantForm from '../components/ParticipantForm';

// Mock storage
const getGroups = () => JSON.parse(localStorage.getItem('groups')) || [];
const saveGroups = (groups) => localStorage.setItem('groups', JSON.stringify(groups));

function ViewGroup() {
  const { id } = useParams();
  const queryClient = useQueryClient();

  const { data: group } = useQuery({
    queryKey: ['group', id],
    queryFn: () => getGroups().find((g) => g.id === id) || null,
  });

  const addParticipantMutation = useMutation({
    mutationFn: (data) => {
      const updatedParticipants = [...group.participants, { ...data, id: Date.now() }];
      const updatedGroup = { ...group, participants: updatedParticipants };
      const allGroups = getGroups().map((g) => (g.id === id ? updatedGroup : g));
      saveGroups(allGroups);
      return updatedGroup;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['group', id]);
      queryClient.invalidateQueries(['groups']);
      toast.success('Участник добавлен');
    },
  });

  const matchMutation = useMutation({
    mutationFn: () => {
      if (group.participants.length < 2) throw new Error('Нужны хотя бы 2 участника');
      
      // Простой алгоритм матчинга (Fisher-Yates shuffle)
      const participants = [...group.participants];
      for (let i = participants.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [participants[i], participants[j]] = [participants[j], participants[i]];
      }
      const matches = participants.map((p, index) => ({
        giver: p.name,
        receiver: participants[(index + 1) % participants.length].name,
      }));

      const updatedGroup = { ...group, matches };
      const allGroups = getGroups().map((g) => (g.id === id ? updatedGroup : g));
      saveGroups(allGroups);
      return updatedGroup;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['group', id]);
      toast.success('Матчинг выполнен');
    },
    onError: (err) => toast.error(err.message),
  });

  if (!group) return <p>Группа не найдена</p>;

  return (
    <div>
      <h2>{group.name}</h2>
      <h3>Участники</h3>
      <ul>
        {group.participants.map((p) => (
          <li key={p.id}>{p.name} ({p.email}) - {p.wishes || 'Нет пожеланий'}</li>
        ))}
      </ul>
      <ParticipantForm onAdd={addParticipantMutation.mutate} />
      <button onClick={() => matchMutation.mutate()} disabled={matchMutation.isPending}>
        Сгенерировать матчинг
      </button>
      <h3>Результаты матчинга</h3>
      <MatchingResult matches={group.matches} />
    </div>
  );
}

export default ViewGroup;