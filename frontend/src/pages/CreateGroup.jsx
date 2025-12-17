import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { v4 as uuidv4 } from 'uuid';
import { toast } from 'react-toastify';
import ParticipantForm from '../components/ParticipantForm';

// Mock storage
const getGroups = () => JSON.parse(localStorage.getItem('groups')) || [];
const saveGroups = (groups) => localStorage.setItem('groups', JSON.stringify(groups));

function CreateGroup() {
  const [participants, setParticipants] = useState([]);
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const { register, handleSubmit } = useForm();

  const addParticipant = (data) => {
    setParticipants([...participants, { ...data, id: uuidv4() }]);
    toast.success('Участник добавлен');
  };

  const createMutation = useMutation({
    mutationFn: (data) => {
      if (participants.length < 2) {
        throw new Error('Нужны хотя бы 2 участника');
      }
      const newGroup = { id: uuidv4(), name: data.name, participants, matches: [] };
      const updated = [...getGroups(), newGroup];
      saveGroups(updated);
      return newGroup;
    },
    onSuccess: (newGroup) => {
      queryClient.invalidateQueries(['groups']);
      toast.success('Группа создана');
      navigate(`/group/${newGroup.id}`);
    },
    onError: (err) => toast.error(err.message),
  });

  return (
    <div>
      <h2>Создать группу</h2>
      <form onSubmit={handleSubmit(createMutation.mutate)}>
        <input {...register('name', { required: true })} placeholder="Название группы" />
        <h3>Участники</h3>
        <ParticipantForm onAdd={addParticipant} />
        <ul>
          {participants.map((p) => (
            <li key={p.id}>{p.name} ({p.email})</li>
          ))}
        </ul>
        <button type="submit">Создать группу</button>
      </form>
    </div>
  );
}

export default CreateGroup;