import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import GroupList from '../components/GroupList';

// Mock storage functions
const getGroups = () => JSON.parse(localStorage.getItem('groups')) || [];
const saveGroups = (groups) => localStorage.setItem('groups', JSON.stringify(groups));

function Home() {
  const queryClient = useQueryClient();
  const { data: groups = [] } = useQuery({ queryKey: ['groups'], queryFn: getGroups });

  const deleteMutation = useMutation({
    mutationFn: (id) => {
      const updated = groups.filter((g) => g.id !== id);
      saveGroups(updated);
      return updated;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['groups']);
      toast.success('Группа удалена');
    },
  });

  return (
    <div>
      <h2>Ваши группы</h2>
      {groups.length === 0 ? <p>Нет групп. Создайте новую!</p> : <GroupList groups={groups} onDelete={deleteMutation.mutate} />}
    </div>
  );
}

export default Home;